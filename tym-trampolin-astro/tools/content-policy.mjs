// Static Pages cannot configure response headers. Work on the actual emitted
// documents, including compatibility pages and the Svelte hydration scripts
// that Astro's dashboard router can load after the first page.
import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import api from "../src/data/public-api.json" with { type: "json" };

function hashes(html) {
  const values = new Set();
  for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (/\bsrc\s*=|application\/ld\+json/i.test(attributes) || !body.trim()) continue;
    const digest = createHash("sha256").update(body.replace(/\r\n?/g, "\n")).digest("base64");
    values.add("'sha256-" + digest + "'");
  }
  return values;
}

/** @param {URL} dir */
export async function protectDocuments(dir) {
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(api.origin) || !/^sb_publishable_[a-zA-Z0-9_-]+$/.test(api.apiKey))
    throw new Error("Expected Supabase project origin and publishable client key");
  const root = fileURLToPath(dir);
  const adminHashes = new Set();
  const pages = [];
  for (const entry of (await readdir(root, { recursive: true, withFileTypes: true }))) {
    if (!entry.isFile() || !entry.name.endsWith(".html")) continue;
    const file = join(entry.parentPath, entry.name);
    const path = relative(root,file).split(sep).join("/");
    const html = await readFile(file, "utf8");
    const scripts = hashes(html);
    const admin = path.startsWith("admin/");
    if (admin) for (const hash of scripts) adminHashes.add(hash);
    if (path === "tym_trampolin_doom.html" && (!html.includes(api.origin) || !html.includes(api.apiKey)))
      throw new Error("Archive score client and portfolio configuration differ");
    pages.push({file, path, html, scripts, admin});
  }
  for (const {file, path, html, scripts, admin} of pages) {
    const allowed = [...(admin ? adminHashes : scripts)].sort();
    const policy = [
      "default-src 'self'", "base-uri 'none'", "object-src 'none'", "form-action 'self' mailto:",
      "frame-src 'self'", "worker-src 'self' blob:", "img-src 'self' data: blob:", "font-src 'self' data:",
      "media-src 'self' blob:", "style-src 'self' 'unsafe-inline'",
      ["script-src 'self'", ...allowed].join(" "),
      "script-src-attr 'none'",
      "connect-src 'self' data: blob:" + (path === "kilometry-jdes.html" ? "" : " " + api.origin),
    ].join("; ");
    const tag = '<meta http-equiv="Content-Security-Policy" content="' + policy + '">';
    const charset = /<head[^>]*>\s*<meta\s+charset=[^>]+>/i;
    let secured = html.replace(charset, prefix => prefix + tag);
    if (secured === html && /^<!doctype html><title>Redirecting/i.test(html)) {
      secured = html.replace(/^<!doctype html>/i,'$&<meta charset="utf-8">' + tag);
    }
    if (secured === html) throw new Error("Cannot locate document head in " + path);
    await writeFile(file, secured);
  }
}
