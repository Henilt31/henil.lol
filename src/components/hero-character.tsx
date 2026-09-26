"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";

const noop = () => () => {};

function greetingWord() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return "morning";
  if (h >= 12 && h < 17) return "afternoon";
  if (h >= 17 && h < 21) return "evening";
  return "night";
}

/**
 * The little illustrated me — with a speech bubble that greets by the
 * visitor's own clock (morning / afternoon / evening / night). The greeting
 * is read through useSyncExternalStore so SSR and hydration always agree.
 */
export function HeroCharacter() {
  const word = useSyncExternalStore(noop, greetingWord, () => "morning");

  return (
    <div className="relative mx-auto w-[17rem] max-w-full select-none sm:mx-0 sm:w-[19rem]">
      <div className="mx-auto mb-1 w-fit rounded-[50%] border border-fg/60 bg-card px-5 py-2 shadow-[0_2px_10px_-6px_rgba(24,20,12,0.4)]">
        <span className="font-hand text-[1.35rem] leading-none text-fg">good </span>
        <span className="font-hand text-[1.35rem] leading-none text-accent-2">{word}.</span>
      </div>
      {/* Two transparent line-art versions — the white ground is gone, so the
          drawing sits straight on the page in either theme (no box). */}
      <Image
        src="/images/character-clean.png"
        alt="An illustration of me at a laptop with a cup of coffee."
        width={312}
        height={262}
        priority
        className="h-auto w-full dark:hidden"
      />
      <Image
        src="/images/character-dark.png"
        alt=""
        aria-hidden
        width={312}
        height={262}
        priority
        className="hidden h-auto w-full dark:block"
      />
    </div>
  );
}
