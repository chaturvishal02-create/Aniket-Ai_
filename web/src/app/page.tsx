"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  MessageSquare,
  Pencil,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import { useChat } from "@/lib/chat-context";
import { SUGGESTED_PROMPTS } from "@/lib/types";
import { AniketLogo } from "@/components/AniketLogo";
import { ChatBubble } from "@/components/ChatBubble";
import { ChatComposer } from "@/components/ChatComposer";

export default function HomeChatbotPage() {
  const {
    conversations,
    activeConversationId,
    messages,
    error,
    settings,
    clearError,
    sendMessage,
    startNewChat,
    loadConversation,
    renameConversation,
    regenerateLastResponse,
  } = useChat();

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameValue, setRenameValue] = useState("");

  const activeConversation = conversations.find(
    (c) => c.id === activeConversationId
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSpeak = (messageId: string, content: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speakingMessageId === messageId) {
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(content);
    utterance.rate = settings.ttsRate;
    utterance.pitch = settings.ttsPitch;
    utterance.onend = () => setSpeakingMessageId(null);
    utterance.onerror = () => setSpeakingMessageId(null);
    setSpeakingMessageId(messageId);
    window.speechSynthesis.speak(utterance);
  };

  const handleOpenRename = () => {
    if (!activeConversation) return;
    setRenameValue(activeConversation.title);
    setRenameOpen(true);
  };

  return (
    <div className="flex flex-1 min-h-0 flex-col">
      {/* Active conversation sub-header */}
      {activeConversation && messages.length > 0 && (
        <div className="flex items-center justify-between border-b border-white/10 bg-[#12121A]/60 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="h-4 w-4 shrink-0 text-[#7C4DFF]" />
            <h1 className="truncate text-sm font-semibold text-[#E8E8F0]">
              {activeConversation.title}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenRename}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#1A1A25] px-2.5 py-1 text-xs text-[#9898B0] transition hover:text-white"
            >
              <Pencil className="h-3 w-3" />
              <span className="hidden sm:inline">Rename</span>
            </button>
            <button
              type="button"
              onClick={() => startNewChat()}
              className="inline-flex items-center gap-1 rounded-lg bg-[#7C4DFF]/20 border border-[#7C4DFF]/40 px-2.5 py-1 text-xs font-medium text-[#B39DDB] transition hover:bg-[#7C4DFF]/30"
            >
              <Plus className="h-3 w-3" />
              <span>New Chat</span>
            </button>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="mx-auto mt-3 w-full max-w-4xl px-4">
          <div className="flex items-center justify-between rounded-xl border border-[#FF5252]/40 bg-[#FF5252]/10 px-4 py-2.5 text-xs sm:text-sm text-[#FF5252]">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={clearError}
              className="ml-3 rounded p-1 hover:bg-[#FF5252]/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Scrollable Area: Welcome Hero OR Active Chat Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        {messages.length === 0 ? (
          <div className="mx-auto flex max-w-4xl flex-col items-center">
            {/* Hero Section (matching HomeScreen.kt) */}
            <div className="mt-4 sm:mt-8 flex flex-col items-center text-center">
              <AniketLogo size="lg" />
              <h1 className="mt-5 text-2xl sm:text-4xl font-bold tracking-tight text-[#E8E8F0]">
                Hello! I&apos;m Aniket AI.
              </h1>
              <p className="mt-2 text-base sm:text-lg text-[#9898B0]">
                How can I help you today?
              </p>
              <span className="mt-1.5 text-xs font-semibold uppercase tracking-widest text-[#7C4DFF]">
                Your Smart AI Assistant
              </span>
            </div>

            {/* Suggested Prompt Cards */}
            <div className="mt-8 w-full">
              <h2 className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-[#9898B0]">
                Suggested
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {SUGGESTED_PROMPTS.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => void sendMessage(item.prompt)}
                    className="group flex flex-col items-start rounded-2xl border border-white/15 bg-[#1A1A25] p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#7C4DFF]/60 hover:bg-[#1F1F2E]"
                  >
                    <span className="text-2xl">{item.emoji}</span>
                    <span className="mt-2.5 text-sm font-semibold text-[#E8E8F0] group-hover:text-white">
                      {item.title}
                    </span>
                    <span className="mt-1 text-xs text-[#5A5A70] group-hover:text-[#9898B0]">
                      {item.subtitle}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Recent Conversations Preview */}
            {conversations.length > 0 && (
              <div className="mt-8 w-full">
                <div className="mb-3 flex items-center justify-between px-1">
                  <h2 className="text-sm font-semibold text-[#E8E8F0]">
                    Recent Chats
                  </h2>
                  <Link
                    href="/history"
                    className="text-xs font-medium text-[#7C4DFF] hover:underline"
                  >
                    View All
                  </Link>
                </div>
                <div className="space-y-2">
                  {conversations.slice(0, 4).map((conv) => (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => loadConversation(conv.id)}
                      className="flex w-full items-center gap-3 rounded-2xl border border-white/15 bg-[#1A1A25] p-3.5 text-left transition hover:border-[#7C4DFF]/50 hover:bg-[#1F1F2E]"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7C4DFF]/25 to-[#448AFF]/25 text-[#7C4DFF]">
                        <MessageSquare className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-[#E8E8F0]">
                          {conv.title}
                        </div>
                        {conv.lastMessage && (
                          <div className="truncate text-xs text-[#5A5A70]">
                            {conv.lastMessage}
                          </div>
                        )}
                      </div>
                      <span className="shrink-0 text-[11px] text-[#5A5A70]">
                        {new Date(conv.updatedAt).toLocaleDateString([], {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mx-auto max-w-4xl space-y-5">
            {messages.map((msg, idx) => (
              <ChatBubble
                key={msg.id}
                message={msg}
                isLast={idx === messages.length - 1}
                isSpeaking={speakingMessageId === msg.id}
                onSpeak={(content) => handleSpeak(msg.id, content)}
                onRegenerate={() => void regenerateLastResponse()}
              />
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Intelligent Composer */}
      <ChatComposer />

      {/* Rename Modal */}
      {renameOpen && activeConversation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#1A1A25] p-5 shadow-2xl">
            <h3 className="text-base font-semibold text-[#E8E8F0]">Rename Chat</h3>
            <input
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              placeholder="Chat name"
              className="mt-3 w-full rounded-xl border border-white/15 bg-[#12121A] px-3.5 py-2.5 text-sm text-[#E8E8F0] outline-none focus:border-[#7C4DFF]"
              autoFocus
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameOpen(false)}
                className="rounded-xl px-4 py-2 text-sm text-[#9898B0] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (renameValue.trim()) {
                    renameConversation(activeConversation.id, renameValue);
                  }
                  setRenameOpen(false);
                }}
                className="rounded-xl bg-[#7C4DFF] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
              >
                Rename
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
