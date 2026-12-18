import "dotenv/config";
import { google } from "@ai-sdk/google";
import { generateText } from "ai";



const { text } = await generateText({
  model: google("gemini-3.5-flash-lite"),
  prompt: "Hello, how are you?"
});

console.log(text);