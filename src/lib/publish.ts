import fs from "node:fs";
import path from "node:path";

const GITHUB_API = "https://api.github.com";

function repoPath(rel: string): string {
  const clean = rel.replace(/\\/g, "/").replace(/^\/+/, "");
  if (clean.includes("..") || (!clean.startsWith("content/") && !clean.startsWith("public/images/"))) {
    throw new Error("That file is outside the notebook.");
  }
  return clean;
}

function localPath(rel: string): string {
  const clean = repoPath(rel);
  const full = path.resolve(/*turbopackIgnore: true*/ process.cwd(), ...clean.split("/"));
  const root = path.resolve(/*turbopackIgnore: true*/ process.cwd());
  if (full !== root && !full.startsWith(root + path.sep)) {
    throw new Error("That file is outside the notebook.");
  }
  return full;
}

function readOnly(err: unknown): boolean {
  const code = (err as NodeJS.ErrnoException).code;
  return code === "EROFS" || code === "EPERM" || code === "EACCES";
}

function githubConfig() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  const repo = process.env.GITHUB_REPO || "Henilt31/henil.lol";
  const branch = process.env.GITHUB_BRANCH || "master";
  return { token, repo, branch };
}

function githubHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
    "User-Agent": "henil-owner",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

async function existingSha(rel: string, token: string, repo: string, branch: string): Promise<string | undefined> {
  const url = `${GITHUB_API}/repos/${repo}/contents/${rel}?ref=${encodeURIComponent(branch)}`;
  const res = await fetch(url, { headers: githubHeaders(token) });
  if (res.status === 404) return undefined;
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 180);
    throw new Error(`Could not read ${rel} from GitHub (${res.status}). ${detail}`);
  }
  const data = (await res.json()) as { sha?: string };
  return data.sha;
}

async function commitToGithub(rel: string, body: Buffer | string, message: string) {
  const cfg = githubConfig();
  if (!cfg) return false;
  const sha = await existingSha(rel, cfg.token, cfg.repo, cfg.branch);
  const content = Buffer.isBuffer(body) ? body.toString("base64") : Buffer.from(body, "utf8").toString("base64");
  const res = await fetch(`${GITHUB_API}/repos/${cfg.repo}/contents/${rel}`, {
    method: "PUT",
    headers: githubHeaders(cfg.token),
    body: JSON.stringify({ message, content, branch: cfg.branch, sha }),
  });
  if (res.status === 409 || res.status === 422) {
    const detail = await res.text();
    if (/identical|already exists/i.test(detail) || res.status === 409) return true;
    throw new Error(`GitHub rejected ${rel}. ${detail.slice(0, 180)}`);
  }
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 180);
    throw new Error(`GitHub save failed (${res.status}). ${detail}`);
  }
  return true;
}

async function deleteFromGithub(rel: string, message: string) {
  const cfg = githubConfig();
  if (!cfg) return false;
  const sha = await existingSha(rel, cfg.token, cfg.repo, cfg.branch);
  if (!sha) return false;
  const res = await fetch(`${GITHUB_API}/repos/${cfg.repo}/contents/${rel}`, {
    method: "DELETE",
    headers: githubHeaders(cfg.token),
    body: JSON.stringify({ message, sha, branch: cfg.branch }),
  });
  if (!res.ok && res.status !== 404) {
    const detail = (await res.text()).slice(0, 180);
    throw new Error(`GitHub delete failed (${res.status}). ${detail}`);
  }
  return true;
}

export type StoreResult = { local: boolean; github: boolean };

/** Write a notebook file on disk when possible, and commit it when GITHUB_TOKEN is set. */
export async function storeProjectFile(rel: string, body: Buffer | string, message: string): Promise<StoreResult> {
  const clean = repoPath(rel);
  let local = false;
  let localError: unknown;
  try {
    const full = localPath(clean);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, body);
    local = true;
  } catch (err) {
    localError = err;
  }

  const github = await commitToGithub(clean, body, message);
  if (process.env.VERCEL && !github) {
    throw new Error("The live site only keeps a change after it is committed. Set GITHUB_TOKEN on Vercel (contents permission on this repo).");
  }
  if (!local && !github) {
    if (localError && !readOnly(localError)) throw localError;
    throw new Error("Nowhere to save. On the live site, set GITHUB_TOKEN so a publish commits to the repo and Vercel rebuilds.");
  }
  return { local, github };
}

export async function removeProjectFile(rel: string, message: string): Promise<StoreResult> {
  const clean = repoPath(rel);
  let local = false;
  try {
    const full = localPath(clean);
    if (fs.existsSync(full)) fs.unlinkSync(full);
    local = true;
  } catch (err) {
    if (!readOnly(err)) throw err;
  }
  const github = await deleteFromGithub(clean, message);
  if (process.env.VERCEL && !github) {
    throw new Error("The live site only keeps a change after it is committed. Set GITHUB_TOKEN on Vercel (contents permission on this repo).");
  }
  if (!local && !github) {
    throw new Error("Could not delete that file. On the live site, set GITHUB_TOKEN.");
  }
  return { local, github };
}

export function noteSlug(input: string): string | null {
  const slug = input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  return slug;
}
