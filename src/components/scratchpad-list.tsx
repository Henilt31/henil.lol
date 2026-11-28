import Image from "next/image";
import { getScratchpad } from "@/lib/scratchpad";
import { formatDate } from "@/lib/utils";
import { blurMap } from "@/lib/blur-map";
import { ExternalLink } from "./ui/external-link";
import { Reveal } from "./ui/reveal";

export function ScratchpadList() {
  return (
    <ul className="space-y-8">
      {getScratchpad().map((item, i) => (
        <li key={item.id}>
          <Reveal delay={i * 0.02}>
            <article className="grid grid-cols-[1.25rem_1fr] gap-x-3">
              <span aria-hidden className="pt-1.5 font-mono text-accent-2">
                →
              </span>
              <div>
                <p className="text-[1.05rem] leading-relaxed text-fg">{item.text}</p>
                {item.image && (
                  <div className="relative mt-3 aspect-[3/2] max-w-sm overflow-hidden rounded border border-border">
                    <Image
                      src={item.image.src}
                      alt={item.image.alt}
                      fill
                      sizes="(min-width: 640px) 384px, 100vw"
                      placeholder={blurMap[item.image.src] ? "blur" : "empty"}
                      blurDataURL={blurMap[item.image.src]}
                      data-zoomable
                      data-zoom-src={item.image.src}
                      className="cursor-zoom-in object-cover"
                    />
                  </div>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <time className="meta normal-case text-faint" dateTime={item.date}>
                    {formatDate(item.date)}
                  </time>
                  {item.link && (
                    <ExternalLink href={item.link.href} showArrow className="meta normal-case text-accent">
                      {item.link.label}
                    </ExternalLink>
                  )}
                </div>
              </div>
            </article>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
