import "dotenv/config";
import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import readline from "node:readline/promises";



// A small terminal chat that remembers the conversation
// Type "exit" to quit.
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const messages = [];

while (true) {
  const input = await rl.question("You: ");
  if (input === "exit") break;

  messages.push({ role: "user", content: input });

  const { text } = await generateText({
    model: google("gemini-3.5-flash-lite"),
    instructions: "You are a helpful assistant. Keep answers short.",
    messages: messages
  });

  messages.push({ role: "assistant", content: text });
  console.log("AI:", text);
}

rl.close();
