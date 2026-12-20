export const MODELS = [
  { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite" },
  { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash" },
];

export const DEFAULT_MODEL = MODELS[0].id;
export const SYSTEM_PROMPT = "You are a patient coding tutor. Explain concepts clearly, use small examples, and help students understand their code. Ask for missing details when needed.";

export function isSupportedModel(id) {
  return MODELS.some((model) => model.id === id);
}

export function buildMessages(chats, prompt) {
  const messages = [];
  for (const chat of chats) {
    if (!chat.user_prompt || !chat.ai_response) continue;
    messages.push({ role: "user", content: chat.user_prompt });
    messages.push({ role: "assistant", content: chat.ai_response });
  }
  messages.push({ role: "user", content: prompt });
  return messages;
}
