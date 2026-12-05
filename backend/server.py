"""
Aniket AI — Secure Backend API
================================
Proxies requests to Google Gemini (or any AI provider) so the API key
is NEVER embedded in the Android APK.

Dependencies:
    pip install flask google-generativeai Pillow

Environment Variables (set before running):
    GEMINI_API_KEY   – your Google AI Studio API key
    FLASK_SECRET_KEY – any random secret string
    PORT             – optional, defaults to 5000
    ALLOWED_ORIGINS  – comma-separated allowed CORS origins

Usage:
    python server.py
"""

import os
import json
import base64
import logging
import urllib.request
import urllib.error
from io import BytesIO
from pathlib import Path
from dotenv import load_dotenv
from flask import Flask, request, jsonify, abort, render_template_string
from flask_cors import CORS
from PIL import Image

try:
    import google.generativeai as genai
except ImportError as exc:
    genai = None
    _GENAI_IMPORT_ERROR = str(exc)
else:
    _GENAI_IMPORT_ERROR = None

# Load environment variables securely from backend/.env
ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=ENV_PATH, override=True)

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("AniketAI-Backend")

app = Flask(__name__)
app.secret_key = os.environ.get("FLASK_SECRET_KEY", "change-me-in-production")

# CORS – restrict via ALLOWED_ORIGINS in production, allow localhost dev by default
allowed_origins_raw = os.environ.get("ALLOWED_ORIGINS", "*")
allowed_origins = (
    [o.strip() for o in allowed_origins_raw.split(",") if o.strip()]
    if allowed_origins_raw != "*"
    else "*"
)
CORS(app, resources={r"/api/*": {"origins": allowed_origins}})

# Initialize Gemini (never log or expose the API key)
def _get_gemini_api_key() -> str:
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not key or key == "YOUR_API_KEY_HERE":
        return ""
    return key

GEMINI_API_KEY = _get_gemini_api_key()
if GEMINI_API_KEY:
    if genai:
        genai.configure(api_key=GEMINI_API_KEY)
        logger.info("Gemini SDK initialized successfully.")
    else:
        logger.info("Gemini REST API mode initialized (SDK unavailable: %s).", _GENAI_IMPORT_ERROR)
else:
    logger.warning("GEMINI_API_KEY is not set in backend/.env — AI responses will return 503 until configured.")

# Models
TEXT_MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
VISION_MODEL = os.environ.get("GEMINI_VISION_MODEL", "gemini-2.5-flash")

# Rate limiting (simple in-memory, use Redis in production)
from collections import defaultdict, deque
import time

request_counts: dict = defaultdict(deque)
RATE_LIMIT = 30          # requests
RATE_WINDOW = 60         # seconds

def is_rate_limited(client_ip: str) -> bool:
    now = time.time()
    window = request_counts[client_ip]
    # Remove old entries
    while window and window[0] < now - RATE_WINDOW:
        window.popleft()
    if len(window) >= RATE_LIMIT:
        return True
    window.append(now)
    return False


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def build_gemini_contents(messages: list[dict]) -> list:
    """Convert API message list to Gemini content format."""
    contents = []
    for msg in messages:
        role = "user" if msg.get("role") == "user" else "model"
        contents.append({"role": role, "parts": [{"text": msg.get("content", "")}]})
    return contents


def decode_image(base64_str: str, mime_type: str):
    """Decode base64 image for Gemini vision."""
    image_data = base64.b64decode(base64_str)
    img = Image.open(BytesIO(image_data))
    return img


def call_gemini_rest(model_name: str, system_instruction: str, contents: list[dict]) -> str:
    """Call Google Gemini REST API directly (fallback when gRPC/cygrpc DLL is blocked)."""
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{model_name}:generateContent?key={GEMINI_API_KEY}"
    )
    payload = {
        "system_instruction": {"parts": [{"text": system_instruction}]},
        "contents": contents,
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="ignore")
        raise RuntimeError(f"Gemini API HTTP {e.code}: {err_body}") from e

    candidates = data.get("candidates", [])
    if not candidates:
        raise RuntimeError("Empty response from Gemini API.")
    parts = candidates[0].get("content", {}).get("parts", [])
    return "".join(p.get("text", "") for p in parts)


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@app.before_request
def apply_rate_limit():
    client_ip = request.headers.get("X-Forwarded-For", request.remote_addr)
    if request.path.startswith("/api/") and is_rate_limited(client_ip):
        abort(429)


@app.route("/", methods=["GET"])
def index():
    configured = bool(GEMINI_API_KEY)
    return render_template_string(
        """
        <!doctype html>
        <html lang="en">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>Aniket AI Backend</title>
          <style>
            body { font-family: system-ui, sans-serif; background: #0A0A0F; color: #E8E8F0; margin: 0; padding: 32px; }
            .card { max-width: 640px; margin: auto; background: #16161F; border: 1px solid #2A2A3C; border-radius: 16px; padding: 24px; }
            h1 { margin-top: 0; color: #B39DDB; }
            .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; }
            .ok { background: #00E5A022; color: #00E5A0; }
            .warn { background: #FFAB4022; color: #FFAB40; }
            code { background: #0A0A0F; padding: 2px 6px; border-radius: 6px; }
            a { color: #448AFF; }
          </style>
        </head>
        <body>
          <div class="card">
            <h1>Aniket AI Backend</h1>
            <p>Status: <span class="badge ok">Running</span>
               Gemini API: <span class="badge {{ 'ok' if configured else 'warn' }}">{{ 'Configured' if configured else 'Needs GEMINI_API_KEY' }}</span></p>
            <ul>
              <li>Health check: <a href="/health">/health</a></li>
              <li>Chat API: <code>POST /api/chat</code></li>
              <li>Vision API: <code>POST /api/chat/vision</code></li>
            </ul>
          </div>
        </body>
        </html>
        """,
        configured=configured,
    )


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "service": "Aniket AI Backend",
        "geminiConfigured": bool(GEMINI_API_KEY),
    })


@app.route("/api/chat", methods=["POST"])
def chat():
    """Text-only chat endpoint."""
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": {"code": 400, "message": "Invalid JSON"}}), 400

    messages = data.get("messages", [])
    if not messages:
        return jsonify({"error": {"code": 400, "message": "No messages provided"}}), 400

    if not GEMINI_API_KEY:
        return jsonify({"error": {"code": 503, "message": "AI service not configured. Set GEMINI_API_KEY in backend/.env and restart the backend."}}), 503

    try:
        system_prompt = (
            "You are Aniket AI, a helpful, smart, and friendly AI assistant. "
            "You were created by Aniket Mhaske. "
            "Respond clearly and helpfully. Use markdown formatting when appropriate."
        )
        contents = build_gemini_contents(messages)
        if genai:
            model = genai.GenerativeModel(
                model_name=TEXT_MODEL,
                system_instruction=system_prompt,
            )
            response = model.generate_content(contents)
            reply_text = response.text
        else:
            reply_text = call_gemini_rest(TEXT_MODEL, system_prompt, contents)

        return jsonify({
            "id": f"chat_{int(time.time())}",
            "choices": [
                {
                    "message": {"role": "assistant", "content": reply_text},
                    "finishReason": "stop"
                }
            ]
        })

    except Exception as e:
        logger.error(f"Chat error: {e}")
        return jsonify({"error": {"code": 500, "message": str(e)}}), 500


@app.route("/api/chat/vision", methods=["POST"])
def chat_vision():
    """Multimodal chat endpoint (text + image)."""
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": {"code": 400, "message": "Invalid JSON"}}), 400

    messages = data.get("messages", [])
    image_base64 = data.get("imageBase64")
    image_mime = data.get("imageMimeType", "image/jpeg")

    if not GEMINI_API_KEY:
        return jsonify({"error": {"code": 503, "message": "AI service not configured. Set GEMINI_API_KEY in backend/.env and restart the backend."}}), 503

    try:
        system_prompt = (
            "You are Aniket AI, a multimodal AI assistant. "
            "Analyze images and answer questions thoroughly."
        )
        last_user_text = next(
            (m["content"] for m in reversed(messages) if m.get("role") == "user"),
            "Describe this image."
        )

        if genai:
            model = genai.GenerativeModel(
                model_name=VISION_MODEL,
                system_instruction=system_prompt,
            )
            parts = []
            if image_base64:
                img = decode_image(image_base64, image_mime)
                parts.append(img)
            parts.append(last_user_text)
            response = model.generate_content(parts)
            reply_text = response.text
        else:
            rest_parts: list[dict] = []
            if image_base64:
                rest_parts.append({
                    "inline_data": {
                        "mime_type": image_mime,
                        "data": image_base64,
                    }
                })
            rest_parts.append({"text": last_user_text})
            reply_text = call_gemini_rest(
                VISION_MODEL,
                system_prompt,
                [{"role": "user", "parts": rest_parts}],
            )

        return jsonify({
            "id": f"vision_{int(time.time())}",
            "choices": [
                {
                    "message": {"role": "assistant", "content": reply_text},
                    "finishReason": "stop"
                }
            ]
        })

    except Exception as e:
        logger.error(f"Vision error: {e}")
        return jsonify({"error": {"code": 500, "message": str(e)}}), 500


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug = os.environ.get("FLASK_DEBUG", "0") == "1"
    logger.info(f"Starting Aniket AI Backend on port {port}")
    app.run(host="0.0.0.0", port=port, debug=debug)

