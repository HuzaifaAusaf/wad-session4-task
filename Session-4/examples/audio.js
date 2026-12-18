import "dotenv/config";
import { google } from "@ai-sdk/google";
import { generateSpeech } from "ai";
import { writeFile } from "node:fs/promises";

const { audio } = await generateSpeech({
  model: google.speech("gemini-2.5-flash-preview-tts"),
  text: "Hello students! Today we will learn how to use AI in our web apps.",
  voice: "Kore"
});

await writeFile("audio.wav", audio.uint8Array);
console.log("Saved audio.wav");
