import "dotenv/config";
import { google } from "@ai-sdk/google";
import { generateText } from "ai";

// System prompt: gives the AI a role and rules..
const { text } = await generateText({
  model: google("gemini-3.5-flash-lite"),
  instructions: `You are a coding assistant.
Rules:
- Only answer programming and web development questions.
- Keep answers short (max 5 lines) and use code examples when helpful.
- If the question is not about coding, reply exactly:
  "Sorry, I can only help with coding questions."`,
  prompt: "What is the capital of France?",
});

console.log(text);
