import test from "node:test";
import assert from "node:assert/strict";
import { MODELS, DEFAULT_MODEL, isSupportedModel, buildMessages } from "./chat-config.js";

test("only configured models are accepted", () => {
  assert.ok(isSupportedModel(DEFAULT_MODEL));
  for (const model of MODELS) assert.ok(isSupportedModel(model.id));
  assert.equal(isSupportedModel("unknown-model"), false);
  assert.equal(isSupportedModel(undefined), false);
});

test("history is sent in order before the new question", () => {
  assert.deepEqual(buildMessages([
    { user_prompt: "What is a loop?", ai_response: "A repetition." },
    { user_prompt: "Example?", ai_response: "A for loop." },
  ], "Explain it"), [
    { role: "user", content: "What is a loop?" },
    { role: "assistant", content: "A repetition." },
    { role: "user", content: "Example?" },
    { role: "assistant", content: "A for loop." },
    { role: "user", content: "Explain it" },
  ]);
});

test("first question works without history and incomplete turns are skipped", () => {
  assert.deepEqual(buildMessages([{ user_prompt: "Incomplete" }], "Hello"), [
    { role: "user", content: "Hello" },
  ]);
});
