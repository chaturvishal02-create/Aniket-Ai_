"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  MessageSquare,
  Pencil,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useChat } from "@/lib/chat-context";

export default function HistoryPage() {
  const router = useRouter();
  const {
    conversations,
    loadConversation,
    renameConversation,
    deleteConversation,
    clearAllHistory,
  } = useChat();

  const [searchQuery, setSearchQuery] = useState("");
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [clearAllOpen, setClearAllOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<{
    id: string;
    title: string;
  } | null>(null);

  const filtered = conversations.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      c.title.toLowerCase().includes(q) ||
      c.lastMessage.toLowerCase().includes(q)
    );
  });

  const handleOpen = (id: string) => {
    loadConversation(id);
    router.push("/");
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#E8E8F0]">Chat History</h1>
            <p className="mt-1 text-sm text-[#9898B0]">
              Search, rename, or restore your previous conversations.
            </p>
          </div>
          {conversations.length > 0 && (
            <button
              type="button"
              onClick={() => setClearAllOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#FF5252]/40 bg-[#FF5252]/10 px-3.5 py-2 text-xs font-semibold text-[#FF5252] transition hover:bg-[#FF5252]/20"
            >
              <Trash2 className="h-4 w-4" />
              <span>Clear All</span>
            </button>
          )}
        </div>

        {/* Search Input */}
        <div className="relative mt-5">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#9898B0]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            className="w-full rounded-2xl border border-white/15 bg-[#1A1A25] py-3 pr-10 pl-11 text-sm text-[#E8E8F0] placeholder-[#5A5A70] outline-none transition focus:border-[#7C4DFF]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-1 text-[#9898B0] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Conversation List */}
        {filtered.length === 0 ? (
          <div className="mt-16 flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-[#1A1A25] text-[#5A5A70]">
              <MessageSquare className="h-8 w-8" />
            </div>
            <p className="mt-4 text-base font-medium text-[#9898B0]">
              {searchQuery ? "No matching conversations found" : "No conversations yet"}
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {filtered.map((conv) => (
              <div
                key={conv.id}
                className="flex items-center gap-3 rounded-2xl border border-white/15 bg-[#1A1A25] p-4 transition hover:border-[#7C4DFF]/50"
              >
                <button
                  type="button"
                  onClick={() => handleOpen(conv.id)}
                  className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C4DFF]/20 to-[#448AFF]/20 text-[#7C4DFF]">
                    <MessageSquare className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm sm:text-base font-semibold text-[#E8E8F0]">
                      {conv.title}
                    </div>
                    {conv.lastMessage && (
                      <div className="truncate text-xs text-[#9898B0]">
                        {conv.lastMessage}
                      </div>
                    )}
                    <div className="mt-0.5 text-[11px] text-[#5A5A70]">
                      {new Date(conv.updatedAt).toLocaleDateString([], {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                  </div>
                </button>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setRenameTarget({ id: conv.id, title: conv.title })
                    }
                    title="Rename"
                    className="rounded-lg p-2 text-[#9898B0] transition hover:bg-white/10 hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTargetId(conv.id)}
                    title="Delete"
                    className="rounded-lg p-2 text-[#9898B0] transition hover:bg-[#FF5252]/15 hover:text-[#FF5252]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Single Modal */}
      {deleteTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#1A1A25] p-5">
            <h3 className="text-base font-semibold text-[#E8E8F0]">Delete Chat</h3>
            <p className="mt-2 text-sm text-[#9898B0]">
              This conversation will be permanently deleted.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="rounded-xl px-4 py-2 text-sm text-[#9898B0] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteConversation(deleteTargetId);
                  setDeleteTargetId(null);
                }}
                className="rounded-xl bg-[#FF5252] px-4 py-2 text-sm font-semibold text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Modal */}
      {clearAllOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#1A1A25] p-5">
            <h3 className="text-base font-semibold text-[#E8E8F0]">
              Clear All History
            </h3>
            <p className="mt-2 text-sm text-[#9898B0]">
              All conversations will be permanently deleted. This cannot be undone.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setClearAllOpen(false)}
                className="rounded-xl px-4 py-2 text-sm text-[#9898B0] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAllHistory();
                  setClearAllOpen(false);
                }}
                className="rounded-xl bg-[#FF5252] px-4 py-2 text-sm font-semibold text-white"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rename Modal */}
      {renameTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#1A1A25] p-5">
            <h3 className="text-base font-semibold text-[#E8E8F0]">Rename Chat</h3>
            <input
              type="text"
              value={renameTarget.title}
              onChange={(e) =>
                setRenameTarget({ ...renameTarget, title: e.target.value })
              }
              className="mt-3 w-full rounded-xl border border-white/15 bg-[#12121A] px-3.5 py-2.5 text-sm text-[#E8E8F0] outline-none focus:border-[#7C4DFF]"
              autoFocus
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="rounded-xl px-4 py-2 text-sm text-[#9898B0] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  renameConversation(renameTarget.id, renameTarget.title);
                  setRenameTarget(null);
                }}
                className="rounded-xl bg-[#7C4DFF] px-4 py-2 text-sm font-semibold text-white"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

