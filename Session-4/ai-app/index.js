import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import ejs from "ejs";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import { describeGenerationError } from "./generation-errors.js";
import { MODELS, DEFAULT_MODEL, SYSTEM_PROMPT, isSupportedModel, buildMessages } from "./chat-config.js";

const app = express();
// Read the template from a fixed path so Vercel can trace it into the function.
const renderHome = ejs.compile(readFileSync(path.join(process.cwd(), "views", "home.ejs"), "utf8"));
app.use(express.static("public"));
app.use(express.urlencoded({ extended: false, limit: "16kb" }));

// A random, HTTP-only cookie keeps each browser's conversation separate.
app.use((req, res, next) => {
  const cookie = (req.headers.cookie || "").split(";").map((part) => part.trim())
    .find((part) => part.startsWith("chat_id="))?.slice("chat_id=".length);
  const validId = cookie && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(cookie);
  req.chatId = validId ? cookie : randomUUID();
  if (!validId) {
    res.cookie("chat_id", req.chatId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: "/",
    });
  }
  next();
});

const chatSchema = new mongoose.Schema({
  chat_id: { type: String, index: true },
  user_prompt: { type: String, required: true, trim: true },
  ai_response: { type: String, trim: true },
  model: { type: String },
  status: { type: String, enum: ["pending", "completed", "failed"] },
}, { timestamps: true });

const Chat = mongoose.model("chat", chatSchema);

app.get("/", async (req, res) => {
  const chats = await Chat.find({ chat_id: req.chatId }).sort({ createdAt: 1, _id: 1 }).lean();
  res.type("html").send(renderHome({ chats, models: MODELS, selectedModel: DEFAULT_MODEL, error: null }));
});

app.post("/new", async (req, res) => {
  const prompt = typeof req.body.prompt === "string" ? req.body.prompt.trim() : "";
  const model = req.body.model;
  if (!prompt || prompt.length > 5000 || !isSupportedModel(model)) {
    const chats = await Chat.find({ chat_id: req.chatId }).sort({ createdAt: 1, _id: 1 }).lean();
    return res.status(400).type("html").send(renderHome({
      chats, models: MODELS, selectedModel: isSupportedModel(model) ? model : DEFAULT_MODEL,
      error: "Enter a prompt of up to 5,000 characters and select a supported model.",
    }));
  }

  // Use the most recent 20 complete turns in chronological order.
  const recent = await Chat.find({ chat_id: req.chatId, ai_response: { $type: "string", $ne: "" } })
    .sort({ createdAt: -1, _id: -1 }).limit(20).lean();
  const messages = buildMessages(recent.reverse(), prompt);
  // Save the question before calling Gemini so it survives provider failures.
  const chat = await Chat.create({ chat_id: req.chatId, user_prompt: prompt, model, status: "pending" });
  let text;
  try {
    ({ text } = await generateText({
      model: google(model),
      system: SYSTEM_PROMPT,
      messages,
      timeout: 90000,
      maxRetries: 1,
      ...(model === "gemini-3.8-flash" ? {
        providerOptions: { google: { thinkingConfig: { thinkingLevel: "low" } } },
      } : {}),
    }));
  } catch (error) {
    await Chat.updateOne({ _id: chat._id }, { $set: { status: "failed" } });
    const failure = describeGenerationError(error);
    console.error("Chat generation failed:", { model, status: failure.status, type: error.name });
    const chats = await Chat.find({ chat_id: req.chatId }).sort({ createdAt: 1, _id: 1 }).lean();
    return res.status(502).type("html").send(renderHome({
      chats, models: MODELS, selectedModel: model,
      error: failure.message,
    }));
  }
  await Chat.updateOne({ _id: chat._id }, { $set: { ai_response: text, status: "completed" } });
  return res.redirect(303, "/");
});

app.use((error, req, res, next) => {
  console.error("Request failed:", error.message);
  res.status(500).send("Something went wrong. Please try again.");
});

const port = process.env.PORT || 3000;
mongoose.connect(process.env.MONGO_URI).then(() => {
  app.listen(port, () => console.log(`Server is running at http://localhost:${port}`));
}).catch((error) => {
  console.error("Database connection failed:", error.message);
  process.exitCode = 1;
});
