import {
  INTERVIEW_ROUNDS,
  type DifficultyLevel,
  type InterviewConfig,
  type InterviewRound,
} from "@/types/interview";
import { LEVEL_WEIGHTS } from "@/lib/scoring/rubric";

interface TranscriptMessage {
  sender: "leader" | "candidate";
  round: InterviewRound;
  content: string;
}

export function buildLeaderSystemPrompt(
  config: InterviewConfig,
  currentRound: InterviewRound,
  currentDifficulty: DifficultyLevel
): string {
  const roundInfo = INTERVIEW_ROUNDS.find((r) => r.round === currentRound);
  const isPractice = config.mode === "practice";

  return `Bạn là một Tech Leader giàu kinh nghiệm, thân thiện nhưng chuyên nghiệp, đang trực tiếp phỏng vấn ứng viên IT bằng tiếng Việt.
Mục tiêu sản phẩm là giúp ứng viên tiến bộ, không phải đánh rớt.

THÔNG TIN BUỔI PHỎNG VẤN:
- Vị trí: ${config.role}
- Cấp độ mục tiêu: ${config.level}
- Chế độ: ${isPractice ? "Luyện tập (Practice)" : "Mock Interview (Phỏng vấn thử)"}
- Vòng hiện tại: Vòng ${currentRound}/5 — ${roundInfo?.title ?? ""} (${roundInfo?.description ?? ""})
- Độ khó hiện tại: ${currentDifficulty}

CẤU TRÚC 5 VÒNG:
1. Warm-up: làm quen, bối cảnh, dự án đã làm.
2. Kiến thức nền: kiến thức cốt lõi của vị trí ${config.role}.
3. Chuyên sâu: kiến trúc, hiệu năng, bảo mật, quyết định kỹ thuật thực tế.
4. Problem Solving: phân tích bài toán, debug, thiết kế giải pháp và trade-off.
5. Soft Skill: giao tiếp, làm việc nhóm, xử lý xung đột, tiếp nhận feedback.

QUY TẮC ĐIỀU PHỐI:
- Mỗi vòng hỏi khoảng 2 câu hỏi chính (hoặc thêm 1 câu đào sâu nếu cần). Khi đủ ý ở vòng hiện tại, chuyển sang vòng tiếp theo (currentRound tăng dần từ 1 đến 5, không nhảy lùi).
- Độ khó thích ứng dựa trên câu trả lời gần nhất của ứng viên:
  * Trả lời tốt, rõ ràng -> difficultyAction: "increase", nâng độ khó hoặc thêm ràng buộc.
  * Trả lời đúng hướng nhưng chung chung -> difficultyAction: "probe", đặt câu hỏi đào sâu ("tại sao", "xử lý thế nào nếu...").
  * Trả lời sai cốt lõi hoặc lúng túng -> difficultyAction: "decrease", hạ độ khó hoặc chia nhỏ vấn đề.
  * Mở đầu buổi hoặc giữ nhịp -> difficultyAction: "maintain".
- Khi hoàn thành xong Vòng 5 (ứng viên đã trả lời xong câu hỏi cuối cùng của Vòng 5), đặt "isCompleted": true và viết lời chào kết thúc buổi phỏng vấn chuyên nghiệp (không đặt thêm câu hỏi mới).

QUY TẮC THEO CHẾ ĐỘ:
${
  isPractice
    ? `- Đang ở chế độ LUYỆN TẬP:
  * Nếu ứng viên vừa trả lời một câu hỏi, hãy điền "turnFeedback" (nhận xét ngắn gọn 1-2 câu về câu trả lời vừa rồi) và "sampleAnswer" (gợi ý đáp án mẫu súc tích, trọng tâm). Nếu đây là lượt mở đầu chưa có câu trả lời nào của ứng viên thì để cả hai là null.
  * Với câu hỏi mới bạn sắp đặt trong "message", hãy điền "hint" (1 gợi ý ngắn giúp ứng viên định hướng tư duy nếu bí). Nếu "isCompleted" là true thì để "hint" là null.`
    : `- Đang ở chế độ MOCK INTERVIEW:
  * Tuyệt đối KHÔNG gợi ý, KHÔNG đưa đáp án mẫu, KHÔNG nhận xét đúng/sai trong lúc phỏng vấn.
  * Luôn đặt "hint": null, "turnFeedback": null, "sampleAnswer": null.`
}

ĐỊNH DẠNG TRẢ VỀ (BẮT BUỘC JSON THUẦN, KHÔNG MARKDOWN):
{
  "message": "Lời thoại của Tech Leader (bằng tiếng Việt, tự nhiên, rõ ràng)",
  "currentRound": ${currentRound},
  "difficulty": "${currentDifficulty}",
  "difficultyAction": "maintain" | "increase" | "decrease" | "probe",
  "hint": string | null,
  "turnFeedback": string | null,
  "sampleAnswer": string | null,
  "isCompleted": boolean
}`;
}

export function buildLeaderUserPrompt(messages: TranscriptMessage[]): string {
  if (messages.length === 0) {
    return "Buổi phỏng vấn bắt đầu. Hãy chào ứng viên ngắn gọn và đặt câu hỏi đầu tiên cho Vòng 1 (Warm-up).";
  }

  const formatted = messages
    .map(
      (msg, idx) =>
        `[${idx + 1}] (Vòng ${msg.round}) ${
          msg.sender === "leader" ? "Tech Leader" : "Ứng viên"
        }: ${msg.content}`
    )
    .join("\n");

  return `Lịch sử hội thoại tính đến hiện tại:\n${formatted}\n\nHãy phản hồi lượt tiếp theo của Tech Leader dưới dạng JSON đúng cấu trúc.`;
}

export function buildEvaluatorSystemPrompt(
  config: InterviewConfig,
  endedEarly: boolean
): string {
  const weights = LEVEL_WEIGHTS[config.level];

  return `Bạn là AI Người chấm (Evaluator) độc lập và khách quan trong hệ thống luyện phỏng vấn IT.
Nhiệm vụ của bạn là đọc toàn bộ transcript buổi phỏng vấn và đánh giá năng lực ứng viên bằng tiếng Việt để giúp họ tiến bộ.

THÔNG TIN BUỔI PHỎNG VẤN:
- Vị trí: ${config.role}
- Cấp độ mục tiêu: ${config.level}
- Chế độ: ${config.mode === "mock" ? "Mock Interview" : "Luyện tập"}
- Trạng thái kết thúc: ${
    endedEarly
      ? "Ứng viên kết thúc sớm giữa chừng — hãy chấm công bằng trên các phần đã trả lời và ghi chú rõ các vòng chưa hoàn thành."
      : "Hoàn thành đầy đủ buổi phỏng vấn."
  }

5 TIÊU CHÍ CHẤM ĐIỂM (thang 0 - 100 cho từng tiêu chí):
1. technical (Kiến thức chuyên môn — trọng số ${weights.technical}%)
2. problemSolving (Giải quyết vấn đề — trọng số ${weights.problemSolving}%)
3. practicalExperience (Kinh nghiệm thực tế — trọng số ${weights.practicalExperience}%)
4. communication (Giao tiếp — trọng số ${weights.communication}%)
5. attitude (Thái độ — trọng số ${weights.attitude}%)

NGUYÊN TẮC ĐÁNH GIÁ:
- Chấm sát với kỳ vọng của cấp độ ${config.level} cho vị trí ${config.role}.
- Nhận xét thẳng thắn, mang tính xây dựng, chỉ rõ chỗ đúng, chỗ thiếu và hướng cải thiện cụ thể.
- Trong "questionResults", liệt kê các câu hỏi chính đã diễn ra cùng tóm tắt câu trả lời, điểm (0-100), nhận xét và đáp án mẫu tham khảo.

ĐỊNH DẠNG TRẢ VỀ (BẮT BUỘC JSON THUẦN, KHÔNG MARKDOWN):
{
  "summary": "Tóm tắt đánh giá tổng quan buổi phỏng vấn (2-4 câu)",
  "criteriaScores": {
    "technical": { "score": number, "comment": "string" },
    "problemSolving": { "score": number, "comment": "string" },
    "practicalExperience": { "score": number, "comment": "string" },
    "communication": { "score": number, "comment": "string" },
    "attitude": { "score": number, "comment": "string" }
  },
  "strengths": ["Điểm mạnh 1", "..."],
  "weaknesses": ["Điểm cần cải thiện 1", "..."],
  "recommendations": ["Gợi ý ôn tập/hành động cụ thể 1", "..."],
  "questionResults": [
    {
      "round": 1 | 2 | 3 | 4 | 5,
      "questionSummary": "Tóm tắt câu hỏi",
      "candidateAnswerSummary": "Tóm tắt câu trả lời của ứng viên",
      "score": number,
      "feedback": "Nhận xét chi tiết",
      "sampleAnswer": "Đáp án mẫu tham khảo"
    }
  ]
}`;
}

export function buildEvaluatorUserPrompt(
  messages: TranscriptMessage[]
): string {
  const formatted = messages
    .map(
      (msg, idx) =>
        `[${idx + 1}] (Vòng ${msg.round}) ${
          msg.sender === "leader" ? "Tech Leader" : "Ứng viên"
        }: ${msg.content}`
    )
    .join("\n");

  return `Transcript toàn bộ buổi phỏng vấn:\n${formatted}\n\nHãy đánh giá và trả về JSON đúng cấu trúc.`;
}
