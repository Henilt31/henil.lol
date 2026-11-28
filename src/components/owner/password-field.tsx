"use client";

import { useState } from "react";

export function PasswordField() {
  const [shown, setShown] = useState(false);

  return (
    <div className="relative">
      <input
        name="password"
        type={shown ? "text" : "password"}
        required
        autoFocus
        autoComplete="current-password"
        className="mt-2 w-full border-b border-border-strong bg-transparent py-2 pr-16 text-lg text-fg outline-none focus:border-accent"
      />
      <button
        type="button"
        onClick={() => setShown((value) => !value)}
        aria-label={shown ? "Hide password" : "Show password"}
        aria-pressed={shown}
        className="absolute right-0 top-1/2 -translate-y-1/2 font-hand text-xl text-muted hover:text-accent"
      >
        {shown ? "hide" : "show"}
      </button>
    </div>
  );
}
