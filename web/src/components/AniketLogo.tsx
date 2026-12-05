import React from "react";

interface AniketLogoProps {
  size?: "sm" | "md" | "lg";
  label?: string;
}

export function AniketLogo({ size = "sm", label }: AniketLogoProps) {
  const sizeClasses = {
    sm: "h-9 w-9 rounded-[10px] text-base",
    md: "h-12 w-12 rounded-2xl text-lg",
    lg: "h-24 w-24 rounded-[28px] text-4xl",
  }[size];

  const text = label ?? (size === "lg" ? "AI" : "A");

  return (
    <div
      className={`${sizeClasses} relative flex shrink-0 items-center justify-center bg-gradient-to-br from-[#7C4DFF] to-[#448AFF] font-extrabold text-white shadow-lg shadow-[#7C4DFF]/30`}
    >
      <span className="tracking-tight select-none">{text}</span>
    </div>
  );
}

