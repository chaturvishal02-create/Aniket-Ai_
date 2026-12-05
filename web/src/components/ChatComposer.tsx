"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  Image as ImageIcon,
  Mic,
  MicOff,
  Send,
  Square,
  X,
} from "lucide-react";
import { useChat } from "@/lib/chat-context";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function ChatComposer() {
  const {
    inputText,
    setInputText,
    selectedImage,
    setSelectedImage,
    isLoading,
    sendMessage,
    stopGeneration,
  } = useChat();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [inputText]);

  // Cleanup camera & speech recognition on unmount
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      recognitionRef.current?.stop();
    };
  }, []);

  const handleImageFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setVoiceNotice("Please select a valid image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
      setSelectedImage({
        dataUrl,
        base64,
        mimeType: file.type || "image/jpeg",
        name: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  const openCamera = async () => {
    setCameraError(null);
    setCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError(
        "Camera permission denied or unavailable. You can upload an image from your device instead."
      );
    }
  };

  const closeCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOpen(false);
    setCameraError(null);
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    const base64 = dataUrl.split(",")[1];
    setSelectedImage({
      dataUrl,
      base64,
      mimeType: "image/jpeg",
      name: `camera_${Date.now()}.jpg`,
    });
    closeCamera();
  };

  const toggleVoiceInput = () => {
    setVoiceNotice(null);
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const RecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!RecognitionCtor) {
      setVoiceNotice(
        "Voice recognition is not supported in this browser. Try Chrome or Edge."
      );
      return;
    }

    const recognition = new RecognitionCtor();
    recognition.lang = navigator.language || "en-US";
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0]?.transcript || "")
        .join(" ")
        .trim();
      if (transcript) {
        setInputText(inputText ? `${inputText} ${transcript}` : transcript);
      }
    };

    recognition.onerror = () => {
      setIsRecording(false);
      setVoiceNotice("Could not capture voice. Check microphone permissions.");
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
    setIsRecording(true);
    recognition.start();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && (inputText.trim() || selectedImage)) {
        void sendMessage();
      }
    }
  };

  const canSend = Boolean(inputText.trim() || selectedImage);

  return (
    <div className="border-t border-white/10 bg-[#12121A]/95 backdrop-blur-md px-3 py-3 sm:px-6">
      <div className="mx-auto max-w-4xl">
        {voiceNotice && (
          <div className="mb-2 flex items-center justify-between rounded-xl border border-[#FFAB40]/30 bg-[#FFAB40]/10 px-3 py-1.5 text-xs text-[#FFAB40]">
            <span>{voiceNotice}</span>
            <button
              type="button"
              onClick={() => setVoiceNotice(null)}
              className="ml-2 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {isRecording && (
          <div className="mb-2 flex items-center gap-2 rounded-xl border border-[#7C4DFF]/40 bg-[#7C4DFF]/15 px-3 py-1.5 text-xs text-[#E8E8F0]">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#FF5252]" />
            <span>Listening... Speak now. Click the mic button to stop.</span>
          </div>
        )}

        {selectedImage && (
          <div className="mb-2.5 inline-flex items-start gap-2 rounded-2xl border border-[#7C4DFF]/40 bg-[#1A1A25] p-2">
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedImage.dataUrl}
                alt={selectedImage.name}
                className="h-20 w-20 rounded-xl object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                aria-label="Remove selected image"
                className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#FF5252] text-white shadow hover:bg-[#ff3838]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        <div className="flex items-end gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleImageFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Upload image"
            aria-label="Upload image"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#9898B0] transition hover:bg-white/10 hover:text-[#E8E8F0]"
          >
            <ImageIcon className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={openCamera}
            title="Capture photo"
            aria-label="Capture photo"
            className="hidden sm:flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#9898B0] transition hover:bg-white/10 hover:text-[#E8E8F0]"
          >
            <Camera className="h-5 w-5" />
          </button>

          <div className="relative flex-1">
            <textarea
              ref={textareaRef}
              rows={1}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message Aniket AI..."
              className="w-full resize-none rounded-3xl border border-white/15 bg-[#1A1A25] px-4 py-3 text-sm sm:text-[15px] text-[#E8E8F0] placeholder-[#5A5A70] outline-none transition focus:border-[#7C4DFF]"
            />
          </div>

          <button
            type="button"
            onClick={toggleVoiceInput}
            disabled={isLoading}
            title={isRecording ? "Stop recording" : "Voice input"}
            aria-label={isRecording ? "Stop recording" : "Voice input"}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition ${
              isRecording
                ? "bg-[#FF5252]/20 text-[#FF5252] ring-1 ring-[#FF5252]"
                : "text-[#9898B0] hover:bg-white/10 hover:text-[#E8E8F0]"
            } disabled:opacity-40`}
          >
            {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              if (isLoading) {
                stopGeneration();
              } else if (canSend) {
                void sendMessage();
              }
            }}
            disabled={!isLoading && !canSend}
            aria-label={isLoading ? "Stop generation" : "Send message"}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition ${
              isLoading
                ? "bg-[#FF5252] hover:bg-[#ff3b3b]"
                : canSend
                  ? "bg-gradient-to-br from-[#7C4DFF] to-[#448AFF] shadow-lg shadow-[#7C4DFF]/30 hover:opacity-95"
                  : "bg-[#5A5A70]/60 cursor-not-allowed"
            }`}
          >
            {isLoading ? (
              <Square className="h-4 w-4 fill-white" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Camera Capture Modal */}
      {cameraOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-[#1A1A25] p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#E8E8F0]">Capture Photo</h3>
              <button
                type="button"
                onClick={closeCamera}
                className="rounded-lg p-1 text-[#9898B0] hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {cameraError ? (
              <p className="py-8 text-center text-sm text-[#FF5252]">{cameraError}</p>
            ) : (
              <div className="overflow-hidden rounded-xl bg-black">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="aspect-video w-full object-cover"
                />
              </div>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeCamera}
                className="rounded-xl border border-white/15 px-4 py-2 text-sm text-[#9898B0] hover:text-white"
              >
                Cancel
              </button>
              {!cameraError && (
                <button
                  type="button"
                  onClick={capturePhoto}
                  className="rounded-xl bg-gradient-to-r from-[#7C4DFF] to-[#448AFF] px-4 py-2 text-sm font-semibold text-white"
                >
                  Capture &amp; Attach
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

