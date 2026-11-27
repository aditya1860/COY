"use client";

import { useState } from "react";
import { UserRound } from "lucide-react";

interface ProfileImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

export function ProfileImage({ src, alt, className = "", priority = false }: ProfileImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-surface-subtle text-ink-subtle ${className}`}
      >
        <UserRound className="h-12 w-12 opacity-60" aria-hidden="true" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      className={`select-none object-cover ${className}`}
    />
  );
}
