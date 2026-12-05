export type MessageRole = "USER" | "ASSISTANT" | "SYSTEM";

export interface ChatMessage {
  id: string;
  conversationId: string;
  content: string;
  role: MessageRole;
  timestamp: number;
  imageDataUrl?: string | null;
  isLoading?: boolean;
  isError?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  lastMessage: string;
}

export interface AppSettings {
  ttsRate: number;
  ttsPitch: number;
  autoSpeak: boolean;
  modelName: string;
}

export interface SelectedImage {
  dataUrl: string;
  base64: string;
  mimeType: string;
  name: string;
}

export const SUGGESTED_PROMPTS = [
  {
    emoji: "💡",
    title: "Explain something to me",
    subtitle: "Break down any complex topic",
    prompt: "Explain quantum computing in simple terms with a real-world analogy.",
  },
  {
    emoji: "✉️",
    title: "Write a professional email",
    subtitle: "Draft emails for any situation",
    prompt: "Write a polite, professional follow-up email after a job interview.",
  },
  {
    emoji: "🎨",
    title: "Generate creative ideas",
    subtitle: "Brainstorm and inspire",
    prompt: "Give me 5 creative mobile app ideas that solve everyday problems using AI.",
  },
  {
    emoji: "🖼️",
    title: "Analyze an image",
    subtitle: "Understand any visual content",
    prompt: "I want to analyze an image. Tell me how to upload or capture one here.",
  },
  {
    emoji: "💻",
    title: "Help me with programming",
    subtitle: "Debug, review, or write code",
    prompt: "Write a clean TypeScript debounce hook with an example of how to use it in React.",
  },
] as const;

