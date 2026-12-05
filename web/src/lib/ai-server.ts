export interface ApiMessagePayload {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ChatBackendPayload {
  messages: ApiMessagePayload[];
  model?: string;
  imageBase64?: string;
  imageMimeType?: string;
}

const SYSTEM_INSTRUCTION =
  "You are Aniket AI, a helpful, smart, and friendly AI assistant. " +
  "You were created by Aniket Mhaske. " +
  "Respond clearly and helpfully. Use markdown formatting when appropriate.";

const VISION_SYSTEM_INSTRUCTION =
  "You are Aniket AI, a multimodal AI assistant. " +
  "Analyze images and answer questions thoroughly.";

export async function forwardToAiBackend(
  endpoint: "/api/chat" | "/api/chat/vision",
  payload: ChatBackendPayload
): Promise<{ ok: boolean; status: number; data: unknown }> {
  const rawBackendUrl = (process.env.BACKEND_URL || "").trim();
  const backendUrl = rawBackendUrl ? rawBackendUrl.replace(/\/+$/, "") : "";
  const geminiKey = (process.env.GEMINI_API_KEY || "").trim();

  // 1. Primary path (when BACKEND_URL is configured): proxy to Flask backend
  if (backendUrl) {
    try {
      const res = await fetch(`${backendUrl}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        cache: "no-store",
      });

      const json = await res.json().catch(() => null);
      if (res.ok && json) {
        return { ok: true, status: 200, data: json };
      }

      if (!geminiKey) {
        const errMsg =
          json?.error?.message ||
          `Backend returned HTTP ${res.status}. Ensure GEMINI_API_KEY is configured on the backend.`;
        return {
          ok: false,
          status: res.status || 502,
          data: { error: { code: res.status || 502, message: errMsg } },
        };
      }
    } catch {
      if (!geminiKey) {
        return {
          ok: false,
          status: 503,
          data: {
            error: {
              code: 503,
              message:
                "AI backend is unreachable. Check BACKEND_URL or set GEMINI_API_KEY in server environment variables.",
            },
          },
        };
      }
    }
  }

  if (!geminiKey) {
    return {
      ok: false,
      status: 503,
      data: {
        error: {
          code: 503,
          message:
            "AI service not configured. Set GEMINI_API_KEY (or BACKEND_URL) in your server environment variables.",
        },
      },
    };
  }

  // 2. Server-side Gemini REST API fallback (keeps GEMINI_API_KEY strictly on the server)
  const requestedModel = payload.model || "gemini-2.5-flash";
  const modelName =
    requestedModel === "gemini-1.5-flash" || requestedModel === "gemini-pro"
      ? "gemini-2.5-flash"
      : requestedModel;
  const isVision = endpoint === "/api/chat/vision" && Boolean(payload.imageBase64);

  const contents = payload.messages.map((m) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.content }],
  }));

  if (isVision && contents.length > 0 && payload.imageBase64) {
    const last = contents[contents.length - 1];
    contents[contents.length - 1] = {
      role: last.role,
      parts: [
        {
          inline_data: {
            mime_type: payload.imageMimeType || "image/jpeg",
            data: payload.imageBase64,
          },
        } as unknown as { text: string },
        ...last.parts,
      ],
    };
  }

  const geminiRes = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: isVision ? VISION_SYSTEM_INSTRUCTION : SYSTEM_INSTRUCTION }],
        },
        contents,
      }),
      cache: "no-store",
    }
  );

  const geminiJson = await geminiRes.json().catch(() => null);
  if (!geminiRes.ok) {
    const errMsg = geminiJson?.error?.message || `Gemini API error (${geminiRes.status})`;
    return {
      ok: false,
      status: geminiRes.status,
      data: { error: { code: geminiRes.status, message: errMsg } },
    };
  }

  const replyText =
    geminiJson?.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text || "")
      .join("") || "";

  if (!replyText) {
    return {
      ok: false,
      status: 502,
      data: { error: { code: 502, message: "Empty response from AI provider." } },
    };
  }

  return {
    ok: true,
    status: 200,
    data: {
      id: `${isVision ? "vision" : "chat"}_${Date.now()}`,
      choices: [
        {
          message: { role: "assistant", content: replyText },
          finishReason: "stop",
        },
      ],
    },
  };
}

