import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import ejs from "ejs";
import { homeTemplate } from "./home-template.js";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import { describeGenerationError } from "./generation-errors.js";
import { MODELS, DEFAULT_MODEL, SYSTEM_PROMPT, isSupportedModel, buildMessages } from "./chat-config.js";

const app = express();
// The template is bundled as a module for Vercel Functions.
const renderHome = ejs.compile(homeTemplate);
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

// Reuse a connection across requests on warm Vercel instances.
let connectionPromise;
async function ensureDatabase() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing");
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 5,
    }).finally(() => { connectionPromise = undefined; });
  }
  await connectionPromise;
}

function databaseUnavailable(res, selectedModel = DEFAULT_MODEL, prompt = "") {
  return res.status(503).type("html").send(renderHome({
    chats: [], models: MODELS, selectedModel, prompt,
    error: "Chat history is temporarily unavailable. Please try again.",
  }));
}

app.get("/", async (req, res) => {
  try {
    await ensureDatabase();
  } catch (error) {
    console.error("Database connection failed:", error.name);
    return databaseUnavailable(res);
  }
  const chats = await Chat.find({ chat_id: req.chatId }).sort({ createdAt: 1, _id: 1 }).lean();
  res.type("html").send(renderHome({ chats, models: MODELS, selectedModel: DEFAULT_MODEL, error: null }));
});

app.post("/new", async (req, res) => {
  const prompt = typeof req.body.prompt === "string" ? req.body.prompt.trim() : "";
  const model = req.body.model;
  try {
    await ensureDatabase();
  } catch (error) {
    console.error("Database connection failed:", error.name);
    return databaseUnavailable(res, isSupportedModel(model) ? model : DEFAULT_MODEL, prompt);
  }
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

export default app;

if (!process.env.VERCEL) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Server is running at http://localhost:${port}`));
}
