export function describeGenerationError(error) {
  const cause = error?.lastError ?? error?.cause ?? error;
  const status = cause?.statusCode ?? error?.statusCode ?? null;
  const name = cause?.name ?? error?.name;
  if (name === "TimeoutError" || name === "AbortError" || error?.name === "TimeoutError") {
    return { status, message: "Gemini took too long to respond. Try again or select Flash-Lite." };
  }
  if (status === 429) {
    return { status, message: "Gemini rate limit or quota reached. Check your Google AI Studio quota and try later." };
  }
  if (status === 401 || status === 403) {
    return { status, message: "Gemini denied access. Check the API key and project permissions." };
  }
  if (status === 404) {
    return { status, message: "The selected Gemini model is unavailable for this request. Try Flash-Lite or check model access." };
  }
  if (status === 503 || status === 500) {
    return { status, message: "Gemini is temporarily unavailable. Please try again later." };
  }
  return { status, message: "Gemini could not respond. Check the server terminal and API configuration, then try again." };
}
