export interface GeminiErrorResponse {
  error: string;
  status: number;
}

export function isGeminiApiKeyConfigured(value: string | undefined): boolean {
  return Boolean(value?.trim());
}

export function getGeminiErrorResponse(error: unknown): GeminiErrorResponse {
  const status = typeof error === "object" && error !== null && "status" in error && typeof error.status === "number"
    ? error.status
    : 0;
  const message = error instanceof Error ? error.message.toLowerCase() : "";

  if (status === 401 || status === 403 || message.includes("api key") || message.includes("api_key_invalid")) {
    return {
      error: "Gemini rejected the configured API key or its permissions. Check GEMINI_API_KEY and the Google AI Studio API key restrictions.",
      status: 503,
    };
  }
  if (status === 404 || message.includes("model not found") || message.includes("not_found")) {
    return {
      error: "The configured Gemini model is unavailable. Check GEMINI_MODEL and its access in Google AI Studio.",
      status: 503,
    };
  }
  if (status === 429 || message.includes("quota") || message.includes("resource_exhausted")) {
    return {
      error: "The Gemini free-tier quota is temporarily exhausted. Please try again when the quota resets.",
      status: 429,
    };
  }
  if (status === 400) {
    return {
      error: "Gemini could not process this image request. Check that the image is supported and try another image.",
      status: 400,
    };
  }
  return {
    error: "Gemini is temporarily unavailable. Please try image analysis again shortly.",
    status: 502,
  };
}
