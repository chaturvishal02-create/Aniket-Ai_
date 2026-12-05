"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ChevronRight,
  Cpu,
  Info,
  Lock,
  Mic,
  Shield,
  Trash2,
  User,
  Volume2,
} from "lucide-react";
import { useChat } from "@/lib/chat-context";

interface HealthStatus {
  status: string;
  flaskBackendConfigured?: boolean;
  flaskBackendReachable: boolean;
  flaskGeminiConfigured?: boolean;
  hasServerGeminiKey: boolean;
}

export default function SettingsPage() {
  const { settings, updateSettings, clearAllHistory } = useChat();
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [health, setHealth] = useState<HealthStatus | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((data: HealthStatus) => setHealth(data))
      .catch(() => setHealth(null));
  }, []);

  const testVoice = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      "Hello! I am Aniket AI, your smart AI assistant."
    );
    utterance.rate = settings.ttsRate;
    utterance.pitch = settings.ttsPitch;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6 pb-10">
        <div>
          <h1 className="text-2xl font-bold text-[#E8E8F0]">Settings</h1>
          <p className="mt-1 text-sm text-[#9898B0]">
            Configure AI, voice playback, and privacy preferences.
          </p>
        </div>

        {/* App Information */}
        <section>
          <h2 className="mb-2.5 px-1 text-xs font-semibold uppercase tracking-wider text-[#7C4DFF]">
            App Information
          </h2>
          <div className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-[#1A1A25]">
            <SettingRow
              icon={<Info className="h-4 w-4 text-[#448AFF]" />}
              iconBg="bg-[#448AFF]/10"
              title="App Version"
              subtitle="1.0.0 (Web + Android)"
            />
            <SettingRow
              icon={<Cpu className="h-4 w-4 text-[#7C4DFF]" />}
              iconBg="bg-[#7C4DFF]/10"
              title="AI Model"
              subtitle="Gemini 1.5 Flash (Multimodal)"
            />
            <SettingRow
              icon={<User className="h-4 w-4 text-[#00E5A0]" />}
              iconBg="bg-[#00E5A0]/10"
              title="Developer"
              subtitle="Aniket Mhaske"
            />
          </div>
        </section>

        {/* AI & Backend Status */}
        <section>
          <h2 className="mb-2.5 px-1 text-xs font-semibold uppercase tracking-wider text-[#7C4DFF]">
            AI &amp; Backend Connection
          </h2>
          <div className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-[#1A1A25]">
            <SettingRow
              icon={<Activity className="h-4 w-4 text-[#00E5A0]" />}
              iconBg="bg-[#00E5A0]/10"
              title="AI Backend Status"
              subtitle={
                health === null
                  ? "Checking..."
                  : health.flaskBackendReachable
                    ? health.flaskGeminiConfigured
                      ? "Connected to Flask Backend — Gemini Ready"
                      : "Connected to Flask Backend — Set GEMINI_API_KEY"
                    : health.hasServerGeminiKey
                      ? "Serverless Gemini API — Ready"
                      : "Not configured — Set GEMINI_API_KEY or BACKEND_URL"
              }
            />
            <SettingRow
              icon={<Lock className="h-4 w-4 text-[#7C4DFF]" />}
              iconBg="bg-[#7C4DFF]/10"
              title="API Security"
              subtitle="Server-side proxy & environment variables (keys never exposed)"
            />
          </div>
        </section>

        {/* Voice & TTS Settings */}
        <section>
          <h2 className="mb-2.5 px-1 text-xs font-semibold uppercase tracking-wider text-[#7C4DFF]">
            Voice &amp; Text-to-Speech
          </h2>
          <div className="space-y-4 rounded-2xl border border-white/15 bg-[#1A1A25] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7C4DFF]/10 text-[#7C4DFF]">
                  <Mic className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-medium text-[#E8E8F0]">
                    Auto-Speak AI Responses
                  </div>
                  <div className="text-xs text-[#5A5A70]">
                    Automatically read replies aloud
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.autoSpeak}
                onChange={(e) => updateSettings({ autoSpeak: e.target.checked })}
                className="h-4 w-4 accent-[#7C4DFF]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs text-[#9898B0]">
                <span>Speech Speed</span>
                <span>{settings.ttsRate.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.6"
                max="1.6"
                step="0.1"
                value={settings.ttsRate}
                onChange={(e) =>
                  updateSettings({ ttsRate: parseFloat(e.target.value) })
                }
                className="w-full accent-[#7C4DFF]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs text-[#9898B0]">
                <span>Voice Pitch</span>
                <span>{settings.ttsPitch.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="0.6"
                max="1.6"
                step="0.1"
                value={settings.ttsPitch}
                onChange={(e) =>
                  updateSettings({ ttsPitch: parseFloat(e.target.value) })
                }
                className="w-full accent-[#448AFF]"
              />
            </div>

            <button
              type="button"
              onClick={testVoice}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#12121A] px-3.5 py-2 text-xs font-medium text-[#E8E8F0] transition hover:border-[#7C4DFF]"
            >
              <Volume2 className="h-4 w-4 text-[#448AFF]" />
              <span>Test Voice Output</span>
            </button>
          </div>
        </section>

        {/* Data & Privacy */}
        <section>
          <h2 className="mb-2.5 px-1 text-xs font-semibold uppercase tracking-wider text-[#7C4DFF]">
            Data &amp; Privacy
          </h2>
          <div className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-[#1A1A25]">
            <button
              type="button"
              onClick={() => setClearDialogOpen(true)}
              className="flex w-full items-center justify-between p-4 text-left transition hover:bg-white/5"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF5252]/10 text-[#FF5252]">
                  <Trash2 className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-medium text-[#E8E8F0]">
                    Clear All Conversations
                  </div>
                  <div className="text-xs text-[#5A5A70]">
                    Permanently delete all local chats
                  </div>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[#5A5A70]" />
            </button>

            <SettingRow
              icon={<Shield className="h-4 w-4 text-[#00E5A0]" />}
              iconBg="bg-[#00E5A0]/10"
              title="Data Storage"
              subtitle="Saved locally in your browser (localStorage)"
            />
          </div>
        </section>

        {/* Links */}
        <section className="flex flex-wrap gap-3">
          <Link
            href="/about"
            className="rounded-xl border border-white/15 bg-[#1A1A25] px-4 py-2.5 text-xs font-medium text-[#E8E8F0] hover:border-[#7C4DFF]"
          >
            About Aniket AI
          </Link>
          <Link
            href="/contact"
            className="rounded-xl border border-white/15 bg-[#1A1A25] px-4 py-2.5 text-xs font-medium text-[#E8E8F0] hover:border-[#7C4DFF]"
          >
            Send Feedback / Contact Us
          </Link>
        </section>
      </div>

      {clearDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#1A1A25] p-5">
            <h3 className="text-base font-semibold text-[#E8E8F0]">
              Clear All Conversations?
            </h3>
            <p className="mt-2 text-sm text-[#9898B0]">
              All conversations and messages will be permanently deleted.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setClearDialogOpen(false)}
                className="rounded-xl px-4 py-2 text-sm text-[#9898B0] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAllHistory();
                  setClearDialogOpen(false);
                }}
                className="rounded-xl bg-[#FF5252] px-4 py-2 text-sm font-semibold text-white"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingRow({
  icon,
  iconBg,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-center gap-3.5 p-4">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-[#E8E8F0]">{title}</div>
        <div className="text-xs text-[#5A5A70] break-words">{subtitle}</div>
      </div>
    </div>
  );
}

