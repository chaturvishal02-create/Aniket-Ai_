import { NextRequest, NextResponse } from "next/server";
import { forwardToAiBackend, ChatBackendPayload } from "@/lib/ai-server";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ChatBackendPayload;
    if (!body?.messages || !Array.isArray(body.messages) || body.messages.length === 0) {
      return NextResponse.json(
        { error: { code: 400, message: "No messages provided" } },
        { status: 400 }
      );
    }

    const result = await forwardToAiBackend("/api/chat/vision", {
      messages: body.messages.slice(-20),
      model: body.model || "gemini-2.5-flash",
      imageBase64: body.imageBase64,
      imageMimeType: body.imageMimeType || "image/jpeg",
    });

    return NextResponse.json(result.data, { status: result.status });
  } catch {
    return NextResponse.json(
      { error: { code: 400, message: "Invalid JSON request body" } },
      { status: 400 }
    );
  }
}

