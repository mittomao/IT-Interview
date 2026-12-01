import test from "node:test";
import assert from "node:assert/strict";
import {
  buildEvaluationReport,
  getReadinessLevel,
  LEVEL_WEIGHTS,
} from "../src/lib/scoring/rubric.ts";
import {
  chatRequestSchema,
  evaluatorAiOutputSchema,
  leaderTurnResponseSchema,
} from "../src/lib/validators/interview.ts";
import { pickRandomTopics } from "../src/lib/ai/topics.ts";

test("getReadinessLevel phân loại đúng ngưỡng Pass / Borderline / Fail", () => {
  assert.equal(getReadinessLevel(70), "Pass");
  assert.equal(getReadinessLevel(100), "Pass");
  assert.equal(getReadinessLevel(69), "Borderline");
  assert.equal(getReadinessLevel(55), "Borderline");
  assert.equal(getReadinessLevel(54), "Fail");
  assert.equal(getReadinessLevel(0), "Fail");
});

test("Tổng trọng số mỗi level luôn bằng 100%", () => {
  for (const [level, weights] of Object.entries(LEVEL_WEIGHTS)) {
    const sum = Object.values(weights).reduce((acc, v) => acc + v, 0);
    assert.equal(sum, 100, `Tổng trọng số của ${level} phải bằng 100`);
  }
});

test("buildEvaluationReport tính điểm tổng chính xác theo trọng số Junior", () => {
  const report = buildEvaluationReport("Junior", {
    summary: "Ứng viên có nền tảng khá tốt.",
    criteriaScores: {
      technical: { score: 80, comment: "Nắm chắc kiến thức nền." },
      problemSolving: { score: 70, comment: "Phân tích rõ ràng." },
      practicalExperience: { score: 60, comment: "Có dự án thực tế." },
      communication: { score: 80, comment: "Trình bày mạch lạc." },
      attitude: { score: 90, comment: "Cầu thị." },
    },
    strengths: ["Nền tảng tốt"],
    weaknesses: ["Thiếu kinh nghiệm scale"],
    recommendations: ["Ôn thêm caching"],
    questionResults: [],
  });

  // 80*0.35 + 70*0.25 + 60*0.15 + 80*0.15 + 90*0.10 = 28 + 17.5 + 9 + 12 + 9 = 75.5 -> 76
  assert.equal(report.totalScore, 76);
  assert.equal(report.readiness, "Pass");
  assert.equal(report.criteria.length, 5);
});

test("leaderTurnResponseSchema validate đúng dữ liệu AI Tech Leader", () => {
  const valid = leaderTurnResponseSchema.safeParse({
    message: "Hãy giải thích cách hoạt động của Event Loop trong Node.js.",
    currentRound: 2,
    difficulty: "medium",
    difficultyAction: "probe",
    answerAssessment: "partial",
    hint: "Nhắc tới Call Stack, Callback Queue và Microtask Queue.",
    turnFeedback: "Bạn mới nêu được Call Stack, còn thiếu phần Microtask.",
    sampleAnswer: "Event Loop điều phối tác vụ bất đồng bộ...",
    isCompleted: false,
  });
  assert.equal(valid.success, true);

  const invalidRound = leaderTurnResponseSchema.safeParse({
    message: "Test",
    currentRound: 6,
    difficulty: "medium",
    difficultyAction: "maintain",
    answerAssessment: null,
    hint: null,
    turnFeedback: null,
    sampleAnswer: null,
    isCompleted: false,
  });
  assert.equal(invalidRound.success, false);
});

test("chatRequestSchema & evaluatorAiOutputSchema từ chối dữ liệu không hợp lệ", () => {
  const emptyChat = chatRequestSchema.safeParse({
    config: { mode: "mock", role: "Backend", level: "Junior" },
    currentRound: 1,
    currentDifficulty: "medium",
    messages: [{ sender: "candidate", round: 1, content: "   " }],
  });
  assert.equal(emptyChat.success, false);

  const emptyStrengthsEval = evaluatorAiOutputSchema.safeParse({
    summary: "Ứng viên chưa trả lời được câu hỏi nào.",
    criteriaScores: {
      technical: { score: 0, comment: "Chưa thể hiện kiến thức." },
      problemSolving: { score: 0, comment: "Chưa có dữ liệu." },
      practicalExperience: { score: 0, comment: "Chưa chia sẻ dự án." },
      communication: { score: 20, comment: "Trả lời quá ngắn." },
      attitude: { score: 40, comment: "Cần cố gắng hợp tác hơn." },
    },
    strengths: [],
    weaknesses: ["Chưa chuẩn bị kiến thức và giới thiệu bản thân"],
    recommendations: ["Ôn lại kiến thức nền và chuẩn bị phần giới thiệu"],
    questionResults: [],
  });
  assert.equal(emptyStrengthsEval.success, true);

  const invalidEval = evaluatorAiOutputSchema.safeParse({
    summary: "OK",
    criteriaScores: {
      technical: { score: 150, comment: "Vượt thang 100" },
    },
  });
  assert.equal(invalidEval.success, false);
});

test("pickRandomTopics trả về đúng số lượng và né các chủ đề đã hỏi", () => {
  const topics = pickRandomTopics({
    role: "Backend",
    round: 2,
    excludeTexts: [
      "Hãy giải thích về RESTful API design, HTTP status codes và Idempotency",
      "SQL Index (B-Tree, Composite Index) hoạt động ra sao?",
    ],
    count: 2,
  });

  assert.equal(topics.length, 2);
  assert.notEqual(topics[0], topics[1]);
  assert.equal(
    topics.some((t) => t.includes("RESTful API design")),
    false
  );
});
