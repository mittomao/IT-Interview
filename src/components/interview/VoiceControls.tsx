"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Mic, MicOff, Volume2, VolumeX } from "lucide-react";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

interface VoiceControlsProps {
  latestLeaderMessage?: string;
  disabled?: boolean;
  onTranscript: (text: string) => void;
}

const subscribeNoop = () => () => {};

export function VoiceControls({
  latestLeaderMessage,
  disabled = false,
  onTranscript,
}: VoiceControlsProps) {
  const [isListening, setIsListening] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const hasSpeechInput = useSyncExternalStore(
    subscribeNoop,
    () => getSpeechRecognitionCtor() !== null,
    () => false
  );
  const hasSpeechOutput = useSyncExternalStore(
    subscribeNoop,
    () => "speechSynthesis" in window,
    () => false
  );
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const lastSpokenRef = useRef<string>("");

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (!autoSpeak || !hasSpeechOutput || !latestLeaderMessage) return;
    if (lastSpokenRef.current === latestLeaderMessage) return;

    lastSpokenRef.current = latestLeaderMessage;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(latestLeaderMessage);
    utterance.lang = "vi-VN";
    utterance.rate = 1.02;
    window.speechSynthesis.speak(utterance);
  }, [autoSpeak, hasSpeechOutput, latestLeaderMessage]);

  function toggleListening() {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    const recognition = new Ctor();
    recognition.lang = "vi-VN";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let finalChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal && res[0]?.transcript) {
          finalChunk += `${res[0].transcript.trim()} `;
        }
      }
      if (finalChunk.trim()) {
        onTranscript(finalChunk.trim());
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  }

  function toggleAutoSpeak() {
    if (autoSpeak && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setAutoSpeak((prev) => !prev);
  }

  if (!hasSpeechInput && !hasSpeechOutput) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {hasSpeechInput && (
        <button
          type="button"
          disabled={disabled}
          onClick={toggleListening}
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
            isListening
              ? "animate-pulse border-red-400 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300"
              : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          }`}
        >
          {isListening ? (
            <MicOff className="h-3.5 w-3.5" />
          ) : (
            <Mic className="h-3.5 w-3.5" />
          )}
          <span>{isListening ? "Đang nghe..." : "Nói trả lời"}</span>
        </button>
      )}

      {hasSpeechOutput && (
        <button
          type="button"
          onClick={toggleAutoSpeak}
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
            autoSpeak
              ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
              : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          }`}
        >
          {autoSpeak ? (
            <Volume2 className="h-3.5 w-3.5" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" />
          )}
          <span>{autoSpeak ? "Đang bật đọc câu hỏi" : "Đọc câu hỏi"}</span>
        </button>
      )}
    </div>
  );
}
