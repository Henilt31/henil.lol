"use client";

import { Moon, Sun } from "lucide-react";

/**
 * Toggles the `.dark` class on <html> and persists the choice.
 * Icon state is handled purely by CSS (`dark:` variants), so no React
 * state is needed — which keeps hydration clean and the control instant.
 */
export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.classList.contains("dark") ? "light" : "dark";
    root.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("theme", next);
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="toggle color theme"
      title="toggle color theme"
      className="group relative -m-2 inline-flex h-9 w-9 items-center justify-center rounded-full p-2 text-muted transition-colors hover:text-fg"
    >
      <span className="relative block h-[18px] w-[18px]">
        <Sun
          className="absolute inset-0 h-[18px] w-[18px] rotate-0 scale-100 transition-all duration-500 dark:-rotate-90 dark:scale-0"
          strokeWidth={1.6}
          aria-hidden
        />
        <Moon
          className="absolute inset-0 h-[18px] w-[18px] rotate-90 scale-0 transition-all duration-500 dark:rotate-0 dark:scale-100"
          strokeWidth={1.6}
          aria-hidden
        />
      </span>
    </button>
  );
}
