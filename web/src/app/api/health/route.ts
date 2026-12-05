import { NextResponse } from "next/server";

export async function GET() {
  const rawBackendUrl = (process.env.BACKEND_URL || "").trim();
  const backendUrl = rawBackendUrl ? rawBackendUrl.replace(/\/+$/, "") : "";
  const hasServerGeminiKey = Boolean((process.env.GEMINI_API_KEY || "").trim());
  let flaskReachable = false;
  let flaskGeminiConfigured = false;

  if (backendUrl) {
    try {
      const res = await fetch(`${backendUrl}/health`, {
        method: "GET",
        cache: "no-store",
        signal: AbortSignal.timeout(2500),
      });
      if (res.ok) {
        flaskReachable = true;
        const data = await res.json().catch(() => null);
        flaskGeminiConfigured = Boolean(data?.geminiConfigured);
      }
    } catch {
      flaskReachable = false;
    }
  }

  return NextResponse.json({
    status: "ok",
    service: "Aniket AI Web",
    flaskBackendConfigured: Boolean(backendUrl),
    flaskBackendReachable: flaskReachable,
    flaskGeminiConfigured,
    hasServerGeminiKey,
  });
}
