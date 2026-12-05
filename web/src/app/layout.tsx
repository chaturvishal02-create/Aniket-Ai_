import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ChatProvider } from "@/lib/chat-context";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: {
    default: "Aniket AI — Your Smart AI Assistant",
    template: "%s | Aniket AI",
  },
  description:
    "Aniket AI is a modern multimodal AI assistant supporting real-time chat, image analysis, and voice interaction. Built by Aniket Mhaske.",
  keywords: [
    "Aniket AI",
    "AI Chatbot",
    "Multimodal AI",
    "Gemini AI",
    "Voice AI",
    "Image Analysis",
    "Aniket Mhaske",
  ],
  authors: [{ name: "Aniket Mhaske" }],
  openGraph: {
    title: "Aniket AI — Your Smart AI Assistant",
    description:
      "Real-time multimodal AI assistant for text, image understanding, and voice interaction.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full dark antialiased">
      <body className="min-h-full bg-[#0A0A0F] text-[#E8E8F0] font-sans selection:bg-[#7C4DFF]/40 selection:text-white">
        <ChatProvider>
          <AppShell>{children}</AppShell>
        </ChatProvider>
      </body>
    </html>
  );
}
