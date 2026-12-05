import type { Metadata } from "next";
import React from "react";
import { AniketLogo } from "@/components/AniketLogo";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Aniket AI, its multimodal capabilities, architecture, and developer Aniket Mhaske.",
};

const FEATURES = [
  { icon: "🤖", title: "Multimodal AI", desc: "Text, image & voice interaction" },
  { icon: "🗣️", title: "Voice Interaction", desc: "Web Speech recognition & TTS" },
  { icon: "🖼️", title: "Image Analysis", desc: "Vision AI understanding" },
  { icon: "💬", title: "Chat History", desc: "Persistent conversations" },
  { icon: "🔒", title: "Secure Backend", desc: "API keys never exposed to clients" },
  { icon: "🌙", title: "Premium Dark UI", desc: "Responsive glassmorphism design" },
];

const TECH_STACK = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Flask Backend",
  "Google Gemini",
  "Web Speech API",
  "Kotlin / Android",
];

export default function AboutPage() {
  return (
    <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-6">
      <div className="mx-auto flex max-w-3xl flex-col items-center">
        <AniketLogo size="lg" />
        <h1 className="mt-5 text-3xl font-bold text-[#E8E8F0]">Aniket AI</h1>
        <p className="mt-1 text-base font-medium text-[#7C4DFF]">
          Your Smart AI Assistant
        </p>
        <span className="mt-1 text-xs text-[#5A5A70]">Version 1.0.0 (Web &amp; Android)</span>

        {/* Features Card */}
        <div className="mt-8 w-full rounded-2xl border border-white/15 bg-[#1A1A25] p-6">
          <h2 className="text-lg font-bold text-[#E8E8F0]">Features</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex items-start gap-3">
                <span className="text-2xl">{f.icon}</span>
                <div>
                  <div className="text-sm font-semibold text-[#E8E8F0]">
                    {f.title}
                  </div>
                  <div className="text-xs text-[#9898B0]">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Developer Card */}
        <div className="mt-5 flex w-full flex-col items-center rounded-2xl border border-white/15 bg-[#1A1A25] p-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#7C4DFF] to-[#448AFF] text-xl font-bold text-white shadow-lg shadow-[#7C4DFF]/30">
            AM
          </div>
          <h2 className="mt-3 text-lg font-bold text-[#E8E8F0]">Aniket Mhaske</h2>
          <p className="text-sm text-[#9898B0]">
            Android Developer &amp; AI Engineer
          </p>
          <p className="mt-3 text-xs leading-relaxed text-[#5A5A70]">
            Built with Kotlin, Jetpack Compose, Next.js, TypeScript, and Google Gemini AI.
          </p>
        </div>

        {/* Tech Stack Card */}
        <div className="mt-5 w-full rounded-2xl border border-white/15 bg-[#1A1A25] p-6">
          <h2 className="text-lg font-bold text-[#E8E8F0]">Tech Stack</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {TECH_STACK.map((tag) => (
              <span
                key={tag}
                className="rounded-lg border border-[#7C4DFF]/30 bg-[#7C4DFF]/15 px-3 py-1.5 text-xs font-medium text-[#B39DDB]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <p className="mt-8 text-xs text-[#5A5A70]">
          © 2026 Aniket Mhaske. All rights reserved.
        </p>
      </div>
    </div>
  );
}

