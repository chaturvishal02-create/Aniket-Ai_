"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AppSettings,
  ChatMessage,
  Conversation,
  SelectedImage,
} from "./types";
import {
  DEFAULT_SETTINGS,
  loadAllMessages,
  loadConversations,
  loadSettings,
  saveAllMessages,
  saveConversations,
  saveSettings,
} from "./storage";

interface ChatContextValue {
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  selectedImage: SelectedImage | null;
  inputText: string;
  settings: AppSettings;
  hydrated: boolean;
  setInputText: (text: string) => void;
  setSelectedImage: (img: SelectedImage | null) => void;
  clearError: () => void;
  startNewChat: () => string;
  loadConversation: (id: string) => void;
  sendMessage: (textOverride?: string) => Promise<void>;
  stopGeneration: () => void;
  regenerateLastResponse: () => Promise<void>;
  renameConversation: (id: string, title: string) => void;
  deleteConversation: (id: string) => void;
  clearAllHistory: () => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
}

const ChatContext = createContext<ChatContextValue | undefined>(undefined);

function generateId(prefix = "id"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messagesMap, setMessagesMap] = useState<Record<string, ChatMessage[]>>({});
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(null);
  const [inputText, setInputText] = useState("");
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const id = queueMicrotask
      ? (() => {
          let cancelled = false;
          queueMicrotask(() => {
            if (cancelled) return;
            setConversations(loadConversations());
            setMessagesMap(loadAllMessages());
            setSettings(loadSettings());
            setHydrated(true);
          });
          return () => {
            cancelled = true;
          };
        })()
      : undefined;
    return id;
  }, []);

  const persistConversations = useCallback((next: Conversation[]) => {
    const sorted = [...next].sort((a, b) => b.updatedAt - a.updatedAt);
    setConversations(sorted);
    saveConversations(sorted);
  }, []);

  const persistMessagesMap = useCallback((next: Record<string, ChatMessage[]>) => {
    setMessagesMap(next);
    saveAllMessages(next);
  }, []);

  const messages = useMemo(() => {
    if (!activeConversationId) return [];
    return messagesMap[activeConversationId] || [];
  }, [activeConversationId, messagesMap]);

  const startNewChat = useCallback(() => {
    abortRef.current?.abort();
    setIsLoading(false);
    setError(null);
    setSelectedImage(null);
    setInputText("");
    setActiveConversationId(null);
    return "";
  }, []);

  const loadConversation = useCallback((id: string) => {
    abortRef.current?.abort();
    setIsLoading(false);
    setError(null);
    setSelectedImage(null);
    setActiveConversationId(id);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsLoading(false);
    if (activeConversationId) {
      setMessagesMap((prev) => {
        const current = prev[activeConversationId] || [];
        const cleaned = current.filter((m) => !m.isLoading);
        const next = { ...prev, [activeConversationId]: cleaned };
        saveAllMessages(next);
        return next;
      });
    }
  }, [activeConversationId]);

  const executeAiRequest = useCallback(
    async (
      convId: string,
      historyForApi: ChatMessage[],
      imageToSend: SelectedImage | null,
      loadingId: string
    ) => {
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const apiMessages = historyForApi
          .filter((m) => !m.isLoading && !m.isError)
          .slice(-20)
          .map((m) => ({
            role: m.role === "USER" ? ("user" as const) : ("assistant" as const),
            content: m.content,
          }));

        const endpoint = imageToSend ? "/api/chat/vision" : "/api/chat";
        const body = imageToSend
          ? {
              messages: apiMessages,
              model: settings.modelName,
              imageBase64: imageToSend.base64,
              imageMimeType: imageToSend.mimeType,
            }
          : {
              messages: apiMessages,
              model: settings.modelName,
            };

        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: controller.signal,
        });

        const data = await res.json().catch(() => null);

        if (!res.ok) {
          const msg =
            data?.error?.message || `Server error: ${res.status} ${res.statusText}`;
          throw new Error(msg);
        }

        const replyText: string | undefined = data?.choices?.[0]?.message?.content;
        if (!replyText) {
          throw new Error("Empty response from AI service.");
        }

        const aiMsg: ChatMessage = {
          id: generateId("ai"),
          conversationId: convId,
          content: replyText,
          role: "ASSISTANT",
          timestamp: Date.now(),
        };

        setMessagesMap((prev) => {
          const current = (prev[convId] || []).filter((m) => m.id !== loadingId);
          const next = { ...prev, [convId]: [...current, aiMsg] };
          saveAllMessages(next);
          return next;
        });

        setConversations((prev) => {
          const next = prev
            .map((c) =>
              c.id === convId
                ? { ...c, lastMessage: replyText.slice(0, 60), updatedAt: Date.now() }
                : c
            )
            .sort((a, b) => b.updatedAt - a.updatedAt);
          saveConversations(next);
          return next;
        });

        if (settings.autoSpeak && typeof window !== "undefined" && "speechSynthesis" in window) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(replyText);
          utterance.rate = settings.ttsRate;
          utterance.pitch = settings.ttsPitch;
          window.speechSynthesis.speak(utterance);
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : "Network error. Please check your connection.";

        const errorMsg: ChatMessage = {
          id: generateId("err"),
          conversationId: convId,
          content: `⚠️ ${message}`,
          role: "ASSISTANT",
          isError: true,
          timestamp: Date.now(),
        };

        setMessagesMap((prev) => {
          const current = (prev[convId] || []).filter((m) => m.id !== loadingId);
          const next = { ...prev, [convId]: [...current, errorMsg] };
          saveAllMessages(next);
          return next;
        });
        setError(message);
      } finally {
        setIsLoading(false);
        abortRef.current = null;
      }
    },
    [settings.autoSpeak, settings.modelName, settings.ttsPitch, settings.ttsRate]
  );

  const sendMessage = useCallback(
    async (textOverride?: string) => {
      if (isLoading) return;
      const rawText = textOverride !== undefined ? textOverride : inputText;
      const trimmed = rawText.trim();
      const imageToSend = selectedImage;

      if (!trimmed && !imageToSend) return;

      const now = Date.now();
      let convId = activeConversationId;
      let nextConversations = conversations;

      if (!convId) {
        convId = generateId("conv");
        const autoTitle = trimmed ? trimmed.slice(0, 40) : "Image Analysis";
        const newConv: Conversation = {
          id: convId,
          title: autoTitle,
          createdAt: now,
          updatedAt: now,
          lastMessage: trimmed ? trimmed.slice(0, 60) : "[Image]",
        };
        nextConversations = [newConv, ...conversations];
        setActiveConversationId(convId);
      } else {
        const existingCount = (messagesMap[convId] || []).length;
        nextConversations = conversations.map((c) => {
          if (c.id !== convId) return c;
          const shouldAutoTitle =
            existingCount === 0 && c.title === "New Chat" && trimmed.length > 0;
          return {
            ...c,
            title: shouldAutoTitle ? trimmed.slice(0, 40) : c.title,
            lastMessage: (trimmed || "[Image]").slice(0, 60),
            updatedAt: now,
          };
        });
      }

      persistConversations(nextConversations);

      const displayContent = trimmed || "Analyze this image.";
      const userMsg: ChatMessage = {
        id: generateId("usr"),
        conversationId: convId,
        content: displayContent,
        role: "USER",
        timestamp: now,
        imageDataUrl: imageToSend?.dataUrl || null,
      };

      const loadingId = `loading_${generateId("load")}`;
      const loadingMsg: ChatMessage = {
        id: loadingId,
        conversationId: convId,
        content: "",
        role: "ASSISTANT",
        timestamp: now + 1,
        isLoading: true,
      };

      const existingMessages = messagesMap[convId] || [];
      const historyForApi = [...existingMessages, userMsg];
      const nextMessages = [...historyForApi, loadingMsg];

      persistMessagesMap({
        ...messagesMap,
        [convId]: nextMessages,
      });

      setInputText("");
      setSelectedImage(null);
      setError(null);
      setIsLoading(true);

      await executeAiRequest(convId, historyForApi, imageToSend, loadingId);
    },
    [
      activeConversationId,
      conversations,
      executeAiRequest,
      inputText,
      isLoading,
      messagesMap,
      persistConversations,
      persistMessagesMap,
      selectedImage,
    ]
  );

  const regenerateLastResponse = useCallback(async () => {
    if (isLoading || !activeConversationId) return;
    const current = messagesMap[activeConversationId] || [];
    const lastUserIndex = [...current].reverse().findIndex((m) => m.role === "USER");
    if (lastUserIndex === -1) return;

    const actualUserIdx = current.length - 1 - lastUserIndex;
    const trimmedHistory = current.slice(0, actualUserIdx + 1);
    const loadingId = `loading_${generateId("load")}`;
    const loadingMsg: ChatMessage = {
      id: loadingId,
      conversationId: activeConversationId,
      content: "",
      role: "ASSISTANT",
      timestamp: Date.now(),
      isLoading: true,
    };

    persistMessagesMap({
      ...messagesMap,
      [activeConversationId]: [...trimmedHistory, loadingMsg],
    });
    setIsLoading(true);
    setError(null);

    await executeAiRequest(activeConversationId, trimmedHistory, null, loadingId);
  }, [activeConversationId, executeAiRequest, isLoading, messagesMap, persistMessagesMap]);

  const renameConversation = useCallback(
    (id: string, title: string) => {
      const clean = title.trim();
      if (!clean) return;
      const next = conversations.map((c) =>
        c.id === id ? { ...c, title: clean, updatedAt: Date.now() } : c
      );
      persistConversations(next);
    },
    [conversations, persistConversations]
  );

  const deleteConversation = useCallback(
    (id: string) => {
      const nextConvs = conversations.filter((c) => c.id !== id);
      persistConversations(nextConvs);
      const nextMap = { ...messagesMap };
      delete nextMap[id];
      persistMessagesMap(nextMap);
      if (activeConversationId === id) {
        setActiveConversationId(null);
      }
    },
    [activeConversationId, conversations, messagesMap, persistConversations, persistMessagesMap]
  );

  const clearAllHistory = useCallback(() => {
    abortRef.current?.abort();
    setIsLoading(false);
    persistConversations([]);
    persistMessagesMap({});
    setActiveConversationId(null);
  }, [persistConversations, persistMessagesMap]);

  const updateSettings = useCallback(
    (partial: Partial<AppSettings>) => {
      const next = { ...settings, ...partial };
      setSettings(next);
      saveSettings(next);
    },
    [settings]
  );

  const value: ChatContextValue = {
    conversations,
    activeConversationId,
    messages,
    isLoading,
    error,
    selectedImage,
    inputText,
    settings,
    hydrated,
    setInputText,
    setSelectedImage,
    clearError,
    startNewChat,
    loadConversation,
    sendMessage,
    stopGeneration,
    regenerateLastResponse,
    renameConversation,
    deleteConversation,
    clearAllHistory,
    updateSettings,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return ctx;
}

