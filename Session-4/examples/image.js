import "dotenv/config";
import { google } from "@ai-sdk/google";
import { generateImage } from "ai";
import { writeFile } from "node:fs/promises";

const { image } = await generateImage({
  model: google.image("gemini-2.5-flash-image"),
  prompt: "A cute robot teaching JavaScript to students in a classroom",
  aspectRatio: "16:9"
});

await writeFile("image.png", image.uint8Array);
console.log("Saved image.png");
