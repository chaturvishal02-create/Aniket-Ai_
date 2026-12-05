import { AppSettings, ChatMessage, Conversation } from "./types";

const CONVERSATIONS_KEY = "aniket_ai_conversations_v1";
const MESSAGES_KEY = "aniket_ai_messages_v1";
const SETTINGS_KEY = "aniket_ai_settings_v1";

export const DEFAULT_SETTINGS: AppSettings = {
  ttsRate: 1.0,
  ttsPitch: 1.0,
  autoSpeak: false,
  modelName: "gemini-2.5-flash",
};

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function loadConversations(): Conversation[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(CONVERSATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Conversation[];
    return parsed.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

export function saveConversations(conversations: Conversation[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadAllMessages(): Record<string, ChatMessage[]> {
  if (!isBrowser()) return {};
  try {
    const raw = window.localStorage.getItem(MESSAGES_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, ChatMessage[]>;
  } catch {
    return {};
  }
}

export function saveAllMessages(map: Record<string, ChatMessage[]>): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(MESSAGES_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSettings(): AppSettings {
  if (!isBrowser()) return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

