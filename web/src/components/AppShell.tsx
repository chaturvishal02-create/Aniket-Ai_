"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  History,
  Info,
  Mail,
  Menu,
  MessageSquare,
  Plus,
  Settings,
  Trash2,
  X,
} from "lucide-react";
import { useChat } from "@/lib/chat-context";
import { AniketLogo } from "./AniketLogo";
import { BackgroundOrbs } from "./BackgroundOrbs";

const NAV_ITEMS = [
  { href: "/", label: "Chatbot", icon: MessageSquare },
  { href: "/history", label: "Chat History", icon: History },
  { href: "/about", label: "About Us", icon: Info },
  { href: "/contact", label: "Contact Us", icon: Mail },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    conversations,
    activeConversationId,
    startNewChat,
    loadConversation,
    deleteConversation,
  } = useChat();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNewChat = () => {
    startNewChat();
    setMobileMenuOpen(false);
    if (pathname !== "/") {
      router.push("/");
    }
  };

  const handleSelectConversation = (id: string) => {
    loadConversation(id);
    setMobileMenuOpen(false);
    if (pathname !== "/") {
      router.push("/");
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#12121A] border-r border-white/10">
      {/* Brand header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-3"
        >
          <AniketLogo size="sm" />
          <div>
            <div className="text-sm font-bold text-[#E8E8F0]">Aniket AI</div>
            <div className="text-[11px] text-[#00E5A0]">Smart Assistant</div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-[#9898B0] hover:bg-white/10 hover:text-white"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <button
          type="button"
          onClick={handleNewChat}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#7C4DFF] to-[#448AFF] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#7C4DFF]/25 transition hover:opacity-95"
        >
          <Plus className="h-4 w-4" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="px-3 space-y-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-[#7C4DFF]/20 text-white border border-[#7C4DFF]/40"
                  : "text-[#9898B0] hover:bg-white/5 hover:text-[#E8E8F0]"
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? "text-[#B39DDB]" : ""}`} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Recent Conversations */}
      <div className="mt-5 flex-1 overflow-y-auto px-3 pb-4">
        <div className="mb-2 flex items-center justify-between px-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5A5A70]">
            Recent Chats
          </span>
          {conversations.length > 0 && (
            <Link
              href="/history"
              onClick={() => setMobileMenuOpen(false)}
              className="text-[11px] text-[#7C4DFF] hover:underline"
            >
              View All
            </Link>
          )}
        </div>

        {conversations.length === 0 ? (
          <p className="px-2 py-3 text-xs text-[#5A5A70]">
            No conversations yet. Start a new chat!
          </p>
        ) : (
          <div className="space-y-1">
            {conversations.slice(0, 12).map((conv) => {
              const isSelected =
                pathname === "/" && activeConversationId === conv.id;
              return (
                <div
                  key={conv.id}
                  className={`group flex items-center justify-between rounded-xl px-2.5 py-2 text-xs transition ${
                    isSelected
                      ? "bg-[#1A1A28] text-white border border-white/15"
                      : "text-[#9898B0] hover:bg-white/5 hover:text-[#E8E8F0]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectConversation(conv.id)}
                    className="flex-1 truncate text-left font-medium"
                  >
                    {conv.title}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteConversation(conv.id);
                    }}
                    aria-label="Delete conversation"
                    className="ml-1.5 opacity-0 group-hover:opacity-100 rounded p-1 text-[#5A5A70] transition hover:text-[#FF5252]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-white/10 px-4 py-3 text-[11px] text-[#5A5A70]">
        Built by <span className="text-[#9898B0]">Aniket Mhaske</span>
      </div>
    </div>
  );

  return (
    <div className="relative flex h-dvh w-full overflow-hidden bg-[#0A0A0F]">
      <BackgroundOrbs />

      {/* Desktop Sidebar */}
      <aside className="relative z-20 hidden w-72 shrink-0 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 h-full w-72 max-w-[85vw]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative z-10 flex flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 bg-[#12121A]/85 px-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-2 text-[#9898B0] hover:bg-white/10 hover:text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2.5 lg:hidden">
              <AniketLogo size="sm" />
              <span className="font-bold text-[#E8E8F0]">Aniket AI</span>
            </div>
            <div className="hidden lg:flex items-center gap-2 text-sm text-[#9898B0]">
              <span className="h-2 w-2 rounded-full bg-[#00E5A0]" />
              <span>Aniket AI — Multimodal Assistant</span>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/history"
              className="rounded-lg p-2 text-[#9898B0] transition hover:bg-white/10 hover:text-white"
              title="Chat History"
            >
              <History className="h-4 w-4 sm:h-5 sm:w-5" />
            </Link>
            <Link
              href="/settings"
              className="rounded-lg p-2 text-[#9898B0] transition hover:bg-white/10 hover:text-white"
              title="Settings"
            >
              <Settings className="h-4 w-4 sm:h-5 sm:w-5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}

