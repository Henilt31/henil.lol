import Image from "next/image";
import { cn } from "@/lib/utils";
import { blurMap } from "@/lib/blur-map";

type Ratio = "3/2" | "2/3" | "16/9" | "1/1" | "4/5" | "4/3";

const ratioClass: Record<Ratio, string> = {
  "3/2": "aspect-[3/2]",
  "2/3": "aspect-[2/3]",
  "16/9": "aspect-[16/9]",
  "1/1": "aspect-square",
  "4/5": "aspect-[4/5]",
  "4/3": "aspect-[4/3]",
};

/** Small, understated handwritten caption. */
export function Caption({ children }: { children: React.ReactNode }) {
  return <figcaption className="mt-2 font-hand text-lg leading-snug text-muted">{children}</figcaption>;
}

type FrameProps = {
  src: string;
  alt: string;
  ratio?: Ratio;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  rounded?: boolean;
};

/** The base image frame — thin border, soft warm shadow, no layout shift. */
function Frame({
  src,
  alt,
  ratio = "3/2",
  sizes = "(min-width: 768px) 700px, 100vw",
  priority,
  className,
  imgClassName,
  rounded = true,
}: FrameProps) {
  const blur = blurMap[src];
  return (
    <div
      className={cn(
        "relative overflow-hidden border border-border-strong/70 bg-card",
        rounded && "rounded-[var(--radius)]",
        "shadow-[0_1px_2px_rgba(24,20,12,0.06),0_10px_30px_-18px_rgba(24,20,12,0.35)]",
        ratioClass[ratio],
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        placeholder={blur ? "blur" : "empty"}
        blurDataURL={blur}
        data-zoomable
        data-zoom-src={src}
        className={cn("cursor-zoom-in object-cover", imgClassName)}
      />
    </div>
  );
}

type PhotoProps = {
  src: string;
  alt: string;
  caption?: string;
  ratio?: Ratio;
  priority?: boolean;
};

/** 1 · Full-width photograph — spans the whole reading column. */
export function FullBleed({ src, alt, caption, ratio = "16/9", priority }: PhotoProps) {
  return (
    <figure className="not-prose my-9">
      <Frame src={src} alt={alt} ratio={ratio} priority={priority} />
      {caption && <Caption>{caption}</Caption>}
    </figure>
  );
}

/** 4 · Inline image — default in-flow photograph. */
export function Inline({ src, alt, caption, ratio = "3/2" }: PhotoProps) {
  return (
    <figure className="not-prose my-8">
      <Frame src={src} alt={alt} ratio={ratio} />
      {caption && <Caption>{caption}</Caption>}
    </figure>
  );
}

/** 2 · Notebook photograph — inset, taped-in feel with a hairline mat. */
export function Notebook({ src, alt, caption, ratio = "3/2" }: PhotoProps) {
  return (
    <figure className="not-prose my-9">
      <div className="rounded-[10px] border border-border bg-card p-2.5 shadow-[0_1px_0_rgba(255,255,255,0.4)_inset,0_12px_28px_-20px_rgba(24,20,12,0.5)]">
        <Frame src={src} alt={alt} ratio={ratio} rounded={false} className="rounded-[4px]" />
        {caption && <figcaption className="px-1 pt-2 font-hand text-lg text-muted">{caption}</figcaption>}
      </div>
    </figure>
  );
}

/** 3 · Polaroid — small, centered, gently rotated with a thick bottom margin. */
export function Polaroid({
  src,
  alt,
  caption,
  rotate = -2,
  ratio = "1/1",
}: PhotoProps & { rotate?: number }) {
  return (
    <figure className="not-prose my-10 flex justify-center">
      <div
        className="w-[min(20rem,80%)] rounded-[3px] border border-border bg-[color-mix(in_srgb,var(--card)_85%,white)] p-3 pb-10 shadow-[0_14px_34px_-18px_rgba(24,20,12,0.6)] transition-transform duration-500 hover:rotate-0"
        style={{ rotate: `${rotate}deg` }}
      >
        <Frame src={src} alt={alt} ratio={ratio} rounded={false} sizes="320px" />
        {caption && (
          <figcaption className="mt-3 text-center font-hand text-xl leading-tight text-muted">
            {caption}
          </figcaption>
        )}
      </div>
    </figure>
  );
}

/** 8 · Small floated photograph — wraps alongside text on larger screens. */
export function Float({
  src,
  alt,
  caption,
  side = "right",
  ratio = "4/5",
}: PhotoProps & { side?: "left" | "right" }) {
  return (
    <figure
      className={cn(
        "not-prose my-3 w-full sm:w-[15rem]",
        side === "right" ? "sm:float-right sm:ml-7" : "sm:float-left sm:mr-7",
      )}
    >
      <Frame src={src} alt={alt} ratio={ratio} sizes="(min-width: 640px) 15rem, 100vw" />
      {caption && <Caption>{caption}</Caption>}
    </figure>
  );
}

type Item = { src: string; alt: string };

/** 5 · Two-image composition — side by side, stacks on mobile. */
export function Duo({ items = [], caption, ratio = "4/5" }: { items?: Item[]; caption?: string; ratio?: Ratio }) {
  return (
    <figure className="not-prose my-9">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.slice(0, 2).map((it, i) => (
          <Frame key={i} src={it.src} alt={it.alt} ratio={ratio} sizes="(min-width: 640px) 340px, 100vw" />
        ))}
      </div>
      {caption && <Caption>{caption}</Caption>}
    </figure>
  );
}

/** 6 · Three-image composition — one tall lead, two stacked, collapses on mobile. */
export function Trio({ items = [], caption }: { items?: Item[]; caption?: string }) {
  const [a, b, c] = items;
  return (
    <figure className="not-prose my-9">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {a && (
          <Frame src={a.src} alt={a.alt} ratio="4/5" className="sm:row-span-2 sm:h-full" sizes="(min-width: 640px) 340px, 100vw" />
        )}
        <div className="grid gap-3">
          {b && <Frame src={b.src} alt={b.alt} ratio="3/2" sizes="(min-width: 640px) 340px, 100vw" />}
          {c && <Frame src={c.src} alt={c.alt} ratio="3/2" sizes="(min-width: 640px) 340px, 100vw" />}
        </div>
      </div>
      {caption && <Caption>{caption}</Caption>}
    </figure>
  );
}

/** 7 · Image gallery — a responsive grid of small photographs. */
export function Gallery({ items = [], caption }: { items?: Item[]; caption?: string }) {
  return (
    <figure className="not-prose my-9">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((it, i) => (
          <Frame key={i} src={it.src} alt={it.alt} ratio="1/1" sizes="(min-width: 640px) 220px, 45vw" />
        ))}
      </div>
      {caption && <Caption>{caption}</Caption>}
    </figure>
  );
}
