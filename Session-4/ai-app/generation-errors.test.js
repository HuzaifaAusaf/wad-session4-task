import test from "node:test";
import assert from "node:assert/strict";
import { describeGenerationError } from "./generation-errors.js";

test("reports timeout and provider status without exposing raw errors", () => {
  assert.match(describeGenerationError({ name: "TimeoutError" }).message, /too long/);
  assert.match(describeGenerationError({ statusCode: 429 }).message, /quota/);
  assert.match(describeGenerationError({ lastError: { statusCode: 404 } }).message, /unavailable/);
  assert.doesNotMatch(describeGenerationError({ message: "secret-key" }).message, /secret-key/);
});
