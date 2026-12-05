"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  RefreshCw,
  Share2,
  Square,
  Volume2,
} from "lucide-react";
import { ChatMessage } from "@/lib/types";
import { MarkdownRenderer } from "./MarkdownRenderer";

interface ChatBubbleProps {
  message: ChatMessage;
  isLast: boolean;
  isSpeaking: boolean;
  onSpeak: (content: string) => void;
  onRegenerate: () => void;
}

function formatTime(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function ChatBubble({
  message,
  isLast,
  isSpeaking,
  onSpeak,
  onRegenerate,
}: ChatBubbleProps) {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const isUser = message.role === "USER";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleShare = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: "Aniket AI Response",
          text: message.content,
        });
      } else {
        await navigator.clipboard.writeText(message.content);
      }
      setShared(true);
      setTimeout(() => setShared(false), 1800);
    } catch {
      // User cancelled share or clipboard blocked
    }
  };

  if (message.isLoading) {
    return (
      <div className="flex flex-col items-start">
        <div className="mb-1.5 flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#7C4DFF] to-[#448AFF] text-[11px] font-bold text-white">
            A
          </div>
          <span className="text-xs font-medium text-[#9898B0]">Aniket AI</span>
        </div>
        <div className="rounded-[20px] rounded-tl-[4px] border border-white/15 bg-[#1A1A28] px-5 py-4">
          <div className="flex items-center gap-1.5">
            <span
              className="animate-pulse-dot h-2 w-2 rounded-full bg-[#7C4DFF]"
              style={{ animationDelay: "0ms" }}
            />
            <span
              className="animate-pulse-dot h-2 w-2 rounded-full bg-[#7C4DFF]"
              style={{ animationDelay: "200ms" }}
            />
            <span
              className="animate-pulse-dot h-2 w-2 rounded-full bg-[#448AFF]"
              style={{ animationDelay: "400ms" }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col ${isUser ? "items-end" : "items-start"} animate-in fade-in duration-200`}
    >
      {!isUser && (
        <div className="mb-1.5 flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#7C4DFF] to-[#448AFF] text-[11px] font-bold text-white shadow-sm shadow-[#7C4DFF]/30">
            A
          </div>
          <span className="text-xs font-medium text-[#9898B0]">Aniket AI</span>
        </div>
      )}

      {message.imageDataUrl && (
        <div className="mb-2 overflow-hidden rounded-2xl border border-white/15 bg-[#12121A]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={message.imageDataUrl}
            alt="Uploaded attachment"
            className="max-h-56 max-w-[260px] object-cover"
          />
        </div>
      )}

      <div
        className={`max-w-[88%] sm:max-w-[78%] md:max-w-[72%] px-4 py-3 shadow-md ${
          isUser
            ? "rounded-[20px] rounded-tr-[4px] bg-gradient-to-r from-[#7C4DFF] to-[#448AFF] text-white shadow-[#7C4DFF]/20"
            : "rounded-[20px] rounded-tl-[4px] border border-white/15 bg-[#1A1A28] text-[#E8E8F0]"
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap text-sm sm:text-[15px] leading-relaxed">
            {message.content}
          </p>
        ) : message.isError ? (
          <p className="whitespace-pre-wrap text-sm sm:text-[15px] leading-relaxed text-[#FF5252]">
            {message.content}
          </p>
        ) : (
          <MarkdownRenderer content={message.content} />
        )}
      </div>

      <span className="mt-1 px-1 text-[11px] text-[#5A5A70]">
        {formatTime(message.timestamp)}
      </span>

      {!isUser && !message.isLoading && (
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-white/15 bg-[#1A1A25] px-2.5 text-[11px] font-medium text-[#9898B0] transition hover:border-[#7C4DFF]/50 hover:text-[#E8E8F0]"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-[#00E5A0]" />
                <span className="text-[#00E5A0]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onSpeak(message.content)}
            className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-white/15 bg-[#1A1A25] px-2.5 text-[11px] font-medium text-[#9898B0] transition hover:border-[#7C4DFF]/50 hover:text-[#E8E8F0]"
          >
            {isSpeaking ? (
              <>
                <Square className="h-3 w-3 text-[#FF5252] fill-[#FF5252]" />
                <span className="text-[#FF5252]">Stop</span>
              </>
            ) : (
              <>
                <Volume2 className="h-3 w-3" />
                <span>Speak</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-white/15 bg-[#1A1A25] px-2.5 text-[11px] font-medium text-[#9898B0] transition hover:border-[#7C4DFF]/50 hover:text-[#E8E8F0]"
          >
            {shared ? (
              <>
                <Check className="h-3 w-3 text-[#00E5A0]" />
                <span className="text-[#00E5A0]">Shared</span>
              </>
            ) : (
              <>
                <Share2 className="h-3 w-3" />
                <span>Share</span>
              </>
            )}
          </button>

          {isLast && (
            <button
              type="button"
              onClick={onRegenerate}
              className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-white/15 bg-[#1A1A25] px-2.5 text-[11px] font-medium text-[#9898B0] transition hover:border-[#7C4DFF]/50 hover:text-[#E8E8F0]"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

