"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type ScratchItem = {
  id: string;
  date: string;
  text: string;
  image?: { src: string; alt: string };
  link?: { href: string; label: string };
};

type NoteSummary = {
  slug: string;
  title: string;
  date: string;
  category: string;
  draft: boolean;
};

type Note = NoteSummary & {
  subtitle: string;
  excerpt: string;
  tags: string;
  cover: string;
  coverAlt: string;
  polaroid: string;
  featured: boolean;
  demo: boolean;
  content: string;
};

type SaveResult = { local?: boolean; github?: boolean; error?: string; src?: string; slug?: string };

function blank(): Note {
  return {
    slug: "",
    title: "",
    subtitle: "",
    excerpt: "",
    date: new Date().toISOString().slice(0, 10),
    category: "notes",
    tags: "",
    cover: "",
    coverAlt: "",
    polaroid: "",
    featured: false,
    draft: false,
    demo: false,
    content: "",
  };
}

function slugify(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

async function send(url: string, init?: RequestInit): Promise<SaveResult> {
  const res = await fetch(url, init);
  const data = (await res.json().catch(() => ({}))) as SaveResult;
  if (!res.ok) throw new Error(data.error || "Could not save.");
  return data;
}

function savedAs(result: SaveResult) {
  if (result.github) return "Saved to the repo. The public site updates when the deploy finishes.";
  if (result.local) return "Saved in this project.";
  return "Saved.";
}

const field =
  "mt-1 w-full border-b border-border bg-transparent py-2 text-fg outline-none focus:border-accent";

export function WriteRoom({
  notes,
  scratch,
  initialNote,
}: {
  notes: NoteSummary[];
  scratch: ScratchItem[];
  initialNote?: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"notes" | "scratch">("notes");
  const [list, setList] = useState(notes);
  const [note, setNote] = useState<Note | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [items, setItems] = useState(scratch);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const fileMode = useRef<"body" | "cover" | "scratch">("body");

  useEffect(() => {
    if (initialNote) void openNote(initialNote);
    // The note id comes from the writing page link and should open once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialNote]);

  async function openNote(slug: string) {
    setBusy(true);
    setStatus("");
    try {
      const data = await send(`/api/owner/posts?slug=${encodeURIComponent(slug)}`);
      setNote(data as Note);
      setIsNew(false);
      setSlugTouched(true);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Could not open that note.");
    } finally {
      setBusy(false);
    }
  }

  async function upload(file: File) {
    const body = new FormData();
    body.append("file", file);
    const data = await send("/api/owner/upload", { method: "POST", body });
    if (!data.src) throw new Error("Upload did not return an image.");
    return data;
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setStatus("Uploading…");
    try {
      const data = await upload(file);
      const src = data.src || "";
      if (fileMode.current === "cover" && note) {
        setNote({ ...note, cover: src, coverAlt: note.coverAlt || note.title });
      } else if (fileMode.current === "scratch") {
        const text = window.prompt("Caption for this picture?")?.trim();
        if (!text) {
          setStatus("Picture uploaded, but it needs a caption to go on the scratchpad.");
          return;
        }
        const next = [
          { id: `s-${Date.now().toString(36)}`, date: new Date().toISOString().slice(0, 10), text, image: { src, alt: text } },
          ...items,
        ];
        const saved = await send("/api/owner/scratch", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ items: next }),
        });
        setItems(next);
        setStatus(savedAs(saved));
        router.refresh();
      } else if (note && bodyRef.current) {
        const el = bodyRef.current;
        const snippet = `\n\n<Inline src="${src}" alt="" ratio="16/9" />\n\n`;
        const start = el.selectionStart ?? note.content.length;
        const end = el.selectionEnd ?? start;
        const content = note.content.slice(0, start) + snippet + note.content.slice(end);
        setNote({ ...note, content });
      }
      if (fileMode.current !== "scratch") setStatus(savedAs(data));
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function saveNote() {
    if (!note) return;
    setBusy(true);
    setStatus("Saving…");
    try {
      const slug = note.slug || slugify(note.title);
      const saved = await send("/api/owner/posts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...note, slug }),
      });
      const next = { ...note, slug: saved.slug || slug };
      setNote(next);
      setIsNew(false);
      setList((current) => {
        const row = { slug: next.slug, title: next.title, date: next.date, category: next.category, draft: next.draft };
        const without = current.filter((item) => item.slug !== next.slug);
        return [row, ...without];
      });
      setStatus(savedAs(saved));
      router.refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteNote() {
    if (!note?.slug || !window.confirm("Delete this note?")) return;
    setBusy(true);
    try {
      const saved = await send(`/api/owner/posts?slug=${encodeURIComponent(note.slug)}`, { method: "DELETE" });
      setList((current) => current.filter((item) => item.slug !== note.slug));
      setNote(null);
      setStatus(savedAs(saved));
      router.refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Could not delete.");
    } finally {
      setBusy(false);
    }
  }

  async function saveScratch(next: ScratchItem[]) {
    setBusy(true);
    try {
      const saved = await send("/api/owner/scratch", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ items: next }),
      });
      setItems(next);
      setStatus(savedAs(saved));
      router.refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Could not save the scratchpad.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8">
      <div className="flex gap-5 border-b border-border pb-2 font-hand text-2xl">
        <button type="button" className={tab === "notes" ? "text-fg" : "text-muted"} onClick={() => setTab("notes")}>
          notes
        </button>
        <button type="button" className={tab === "scratch" ? "text-fg" : "text-muted"} onClick={() => setTab("scratch")}>
          scratchpad
        </button>
      </div>

      {status && <p className="mt-4 text-accent">{status}</p>}
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(event) => onFile(event.target.files?.[0])}
      />

      {tab === "notes" && !note && (
        <div className="mt-6">
          <button
            type="button"
            className="font-hand text-2xl text-accent"
            onClick={() => {
              setNote(blank());
              setIsNew(true);
              setSlugTouched(false);
              setStatus("");
            }}
          >
            + new note
          </button>
          <ul className="mt-6 divide-y divide-border">
            {list.map((item) => (
              <li key={item.slug}>
                <button type="button" className="flex w-full items-baseline justify-between gap-4 py-3 text-left" onClick={() => openNote(item.slug)}>
                  <span>
                    <span className="text-fg">{item.title}</span>
                    {item.draft && <span className="ml-2 font-mono text-[0.7rem] uppercase tracking-wider text-muted">draft</span>}
                  </span>
                  <span className="shrink-0 font-mono text-xs text-faint">{item.date}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === "notes" && note && (
        <form
          className="mt-6 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void saveNote();
          }}
        >
          <button type="button" className="text-muted" onClick={() => setNote(null)}>
            ← all notes
          </button>
          <label className="block">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">title</span>
            <input
              className={field}
              value={note.title}
              required
              onChange={(event) => {
                const title = event.target.value;
                setNote({ ...note, title, slug: isNew && !slugTouched ? slugify(title) : note.slug });
              }}
            />
          </label>
          <label className="block">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">slug</span>
            <input
              className={field}
              value={note.slug}
              required
              disabled={!isNew}
              onChange={(event) => {
                setSlugTouched(true);
                setNote({ ...note, slug: slugify(event.target.value) });
              }}
            />
          </label>
          <label className="block">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">subtitle</span>
            <input className={field} value={note.subtitle} onChange={(event) => setNote({ ...note, subtitle: event.target.value })} />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">date</span>
              <input className={field} type="date" value={note.date} onChange={(event) => setNote({ ...note, date: event.target.value })} />
            </label>
            <label className="block">
              <span className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">category</span>
              <input className={field} value={note.category} onChange={(event) => setNote({ ...note, category: event.target.value })} />
            </label>
          </div>
          <label className="block">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">tags</span>
            <input className={field} value={note.tags} placeholder="notes, life" onChange={(event) => setNote({ ...note, tags: event.target.value })} />
          </label>
          <label className="block">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">excerpt</span>
            <input className={field} value={note.excerpt} onChange={(event) => setNote({ ...note, excerpt: event.target.value })} />
          </label>
          <label className="block">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">cover image</span>
            <input className={field} value={note.cover} placeholder="/images/…" onChange={(event) => setNote({ ...note, cover: event.target.value })} />
          </label>
          <div className="flex flex-wrap gap-4 pt-1">
            <button
              type="button"
              className="font-hand text-xl text-accent"
              onClick={() => {
                fileMode.current = "cover";
                fileRef.current?.click();
              }}
            >
              upload cover
            </button>
            <label className="flex items-center gap-2 text-muted">
              <input type="checkbox" checked={note.featured} onChange={(event) => setNote({ ...note, featured: event.target.checked })} />
              featured
            </label>
            <label className="flex items-center gap-2 text-muted">
              <input type="checkbox" checked={note.draft} onChange={(event) => setNote({ ...note, draft: event.target.checked })} />
              draft, hidden from the site
            </label>
          </div>
          <label className="block">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">note</span>
            <textarea
              ref={bodyRef}
              className="mt-2 min-h-72 w-full rounded border border-border bg-card/40 p-3 text-fg outline-none focus:border-accent"
              value={note.content}
              onChange={(event) => setNote({ ...note, content: event.target.value })}
              placeholder="Write in Markdown. Blank line for a new paragraph."
            />
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              className="font-hand text-xl text-accent"
              onClick={() => {
                fileMode.current = "body";
                fileRef.current?.click();
              }}
            >
              + insert image
            </button>
            <button type="submit" disabled={busy} className="rounded-full border border-border-strong px-4 py-1.5 font-hand text-2xl text-fg disabled:opacity-50">
              {note.draft ? "save draft" : "publish"}
            </button>
            {!isNew && (
              <a className="text-muted" href={`/preview/${note.slug}`}>
                preview
              </a>
            )}
            {!isNew && (
              <button type="button" className="text-muted" onClick={() => void deleteNote()}>
                delete
              </button>
            )}
          </div>
        </form>
      )}

      {tab === "scratch" && (
        <div className="mt-6">
          <button
            type="button"
            className="font-hand text-2xl text-accent"
            onClick={() => {
              fileMode.current = "scratch";
              fileRef.current?.click();
            }}
          >
            + add a picture
          </button>
          <ScratchComposer
            busy={busy}
            onAdd={(text) => {
              const next = [{ id: `s-${Date.now().toString(36)}`, date: new Date().toISOString().slice(0, 10), text }, ...items];
              void saveScratch(next);
            }}
          />
          <ul className="mt-6 space-y-4">
            {items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-4 border-b border-border pb-3">
                <span>
                  <span className="text-fg">{item.text}</span>
                  {item.image && <span className="mt-1 block font-mono text-xs text-faint">{item.image.src}</span>}
                </span>
                <button type="button" className="text-muted" onClick={() => void saveScratch(items.filter((row) => row.id !== item.id))}>
                  delete
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function ScratchComposer({ busy, onAdd }: { busy: boolean; onAdd: (text: string) => void }) {
  const [text, setText] = useState("");
  return (
    <form
      className="mt-4 flex gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const next = text.trim();
        if (!next) return;
        onAdd(next);
        setText("");
      }}
    >
      <input
        className={field}
        value={text}
        placeholder="a line for the margin"
        onChange={(event) => setText(event.target.value)}
      />
      <button type="submit" disabled={busy} className="font-hand text-2xl text-fg disabled:opacity-50">
        add
      </button>
    </form>
  );
}
