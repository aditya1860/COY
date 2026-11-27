"use client";

import { useEffect } from "react";
import type { SwipeDirection } from "@/types/discover";

interface UseKeyboardSwipeOptions {
  enabled: boolean;
  onSwipe: (direction: SwipeDirection) => void;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") {
    return true;
  }
  return target.isContentEditable;
}

export function useKeyboardSwipe({ enabled, onSwipe }: UseKeyboardSwipeOptions) {
  useEffect(() => {
    if (!enabled) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditableElement(event.target)) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        onSwipe("PASS");
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        onSwipe("LIKE");
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled, onSwipe]);
}
