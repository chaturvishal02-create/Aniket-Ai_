import React from "react";

export function BackgroundOrbs() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      <div className="animate-orb-slow absolute -top-28 -left-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(124,77,255,0.18)_0%,transparent_70%)] blur-2xl" />
      <div className="animate-orb-reverse absolute top-1/4 -right-24 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(68,138,255,0.16)_0%,transparent_70%)] blur-2xl" />
      <div className="animate-orb-slow absolute -bottom-32 left-1/3 h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(124,77,255,0.10)_0%,transparent_70%)] blur-3xl" />
    </div>
  );
}

