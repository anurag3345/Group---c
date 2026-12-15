import assert from "node:assert/strict";
import test from "node:test";
import {
  evaluateQuiz,
  getReadableError,
  getQuizAnswerIndex,
  parseInlineMarkdown,
  parseMarkdownText,
  parseAIResponse,
} from "../src/utils/aiResponse.js";

test("keeps ordinary sentences unchanged", () => {
  const sentence = "The meeting starts at 10:30.";
  assert.equal(parseAIResponse(sentence), sentence);
});

test("parses structured JSON strings including nested arrays", () => {
  assert.deepEqual(
    parseAIResponse('{"questions":[{"options":["A","B"]}]}'),
    { questions: [{ options: ["A", "B"] }] },
  );
  assert.deepEqual(parseAIResponse('[{"term":"日本語"}]'), [{ term: "日本語" }]);
});

test("keeps scalar JSON strings and malformed JSON as text", () => {
  assert.equal(parseAIResponse('"hello"'), '"hello"');
  assert.equal(parseAIResponse("{not valid json"), "{not valid json");
});

test("formats markdown emphasis and list markers into readable text parts", () => {
  assert.deepEqual(parseInlineMarkdown("A **clear** and *simple* answer"), [
    { type: "text", text: "A " },
    { type: "strong", text: "clear" },
    { type: "text", text: " and " },
    { type: "emphasis", text: "simple" },
    { type: "text", text: " answer" },
  ]);
  assert.deepEqual(parseMarkdownText("# Key points\n- **First** point\n2) Next point"), [
    { type: "heading", parts: [{ type: "text", text: "Key points" }] },
    { type: "bullet", parts: [
      { type: "strong", text: "First" },
      { type: "text", text: " point" },
    ] },
    { type: "numbered", number: "2", parts: [{ type: "text", text: "Next point" }] },
  ]);
});

test("preserves empty responses", () => {
  assert.equal(parseAIResponse(""), "");
  assert.equal(parseAIResponse("   "), "   ");
});

test("formats backend validation errors without rendering objects", () => {
  assert.equal(
    getReadableError(
      { response: { data: { detail: [{ loc: ["body", "text"], msg: "Field required" }] } } },
      "Request failed",
    ),
    "text: Field required",
  );
  assert.equal(
    getReadableError({ response: { data: { detail: "AI unavailable" } } }, "Request failed"),
    "AI unavailable",
  );
});

test("keeps quiz answer indexes intact and scores the selected options", () => {
  const questions = [
    { question: "First?", options: ["A", "B"], answer_index: 1 },
    { question: "Second?", options: ["C", "D"], answer_index: 0 },
  ];
  assert.equal(getQuizAnswerIndex(questions[0]), 1);
  assert.deepEqual(evaluateQuiz(questions, { 0: 1, 1: 1 }), {
    scoreable: true,
    answeredCount: 2,
    correctCount: 1,
  });
  assert.equal(
    evaluateQuiz([{ options: ["Only"], answer_index: 4 }], { 0: 0 }).scoreable,
    false,
  );
});
