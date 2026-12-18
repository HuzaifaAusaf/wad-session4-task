import "dotenv/config";
import { google } from "@ai-sdk/google";
import { experimental_generateVideo as generateVideo } from "ai";
import { writeFile } from "node:fs/promises";



const { video } = await generateVideo({
  model: google.video("veo-3.1-fast-generate-preview"),
  prompt: "A paper airplane flying over a city at sunset, cinematic",
  aspectRatio: "16:9",
  duration: 8,
  providerOptions: {
    google: { pollTimeoutMs: 600000 } // video takes a few minutes, wait up to 10 min
  }
});

await writeFile("video.mp4", video.uint8Array);
console.log("Saved video.mp4");
