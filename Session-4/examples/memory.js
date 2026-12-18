import "dotenv/config";
import { google } from "@ai-sdk/google";
import { generateText } from "ai";



// Conversation memory: the AI does not remember anything by itself.
// We send the whole chat history every time, using `messages` instead of `prompt`

const messages = [
  { role: "user", content: "My name is Ali and I am learning Express." },
  { role: "assistant", content: "Nice to meet you, Ali! Express is a great choice." },
  { role: "user", content: "What is my name and what am I learning?" }
];

const { text } = await generateText({
  model: google("gemini-3.5-flash-lite"),
  instructions: "You are a helpful assistant. Keep answers short.",
  messages: messages
});

console.log(text);

// To continue the chat, push the AI reply and the next question, then call again:
messages.push({ role: "assistant", content: text });
messages.push({ role: "user", content: "Give me one tip for it." });

const second = await generateText({
  model: google("gemini-3.5-flash-lite"),
  instructions: "You are a helpful assistant. Keep answers short.",
  messages: messages
});

console.log(second.text);
