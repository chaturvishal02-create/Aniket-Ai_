"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, Send, User } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Failed to submit message.");
      }
      setSubmittedId(data.id);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#E8E8F0]">Contact Us</h1>
        <p className="mt-1.5 text-sm text-[#9898B0]">
          Have feedback, bug reports, or questions about Aniket AI? Send a message below.
        </p>

        {/* Developer Info Card */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-[#1A1A25] p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7C4DFF]/15 text-[#7C4DFF]">
              <User className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs text-[#9898B0]">Developer</div>
              <div className="text-sm font-semibold text-[#E8E8F0]">Aniket Mhaske</div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-[#1A1A25] p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#448AFF]/15 text-[#448AFF]">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs text-[#9898B0]">Support</div>
              <div className="text-sm font-semibold text-[#E8E8F0]">Aniket AI Web &amp; APK</div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="mt-6 rounded-2xl border border-white/15 bg-[#1A1A25] p-6">
          {submittedId ? (
            <div className="flex flex-col items-center py-8 text-center">
              <CheckCircle2 className="h-12 w-12 text-[#00E5A0]" />
              <h2 className="mt-3 text-lg font-bold text-[#E8E8F0]">
                Message Received!
              </h2>
              <p className="mt-1 text-sm text-[#9898B0]">
                Thank you for reaching out. Reference ID:{" "}
                <span className="font-mono text-xs text-[#B39DDB]">{submittedId}</span>
              </p>
              <button
                type="button"
                onClick={() => setSubmittedId(null)}
                className="mt-5 rounded-xl bg-gradient-to-r from-[#7C4DFF] to-[#448AFF] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-xl border border-[#FF5252]/40 bg-[#FF5252]/10 px-4 py-2.5 text-xs text-[#FF5252]">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#9898B0]">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aniket Mhaske"
                    className="w-full rounded-xl border border-white/15 bg-[#12121A] px-3.5 py-2.5 text-sm text-[#E8E8F0] placeholder-[#5A5A70] outline-none focus:border-[#7C4DFF]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#9898B0]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-white/15 bg-[#12121A] px-3.5 py-2.5 text-sm text-[#E8E8F0] placeholder-[#5A5A70] outline-none focus:border-[#7C4DFF]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#9898B0]">
                  Subject
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Feedback, Feature Request, or Bug Report"
                  className="w-full rounded-xl border border-white/15 bg-[#12121A] px-3.5 py-2.5 text-sm text-[#E8E8F0] placeholder-[#5A5A70] outline-none focus:border-[#7C4DFF]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#9898B0]">
                  Message
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here..."
                  className="w-full resize-none rounded-xl border border-white/15 bg-[#12121A] px-3.5 py-2.5 text-sm text-[#E8E8F0] placeholder-[#5A5A70] outline-none focus:border-[#7C4DFF]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7C4DFF] to-[#448AFF] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#7C4DFF]/25 transition hover:opacity-95 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? "Sending..." : "Send Message"}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

