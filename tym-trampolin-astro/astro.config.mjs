// @ts-check
import { protectDocuments } from "./tools/content-policy.mjs";
import { copyFile, writeFile } from "node:fs/promises";
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import svelte from "@astrojs/svelte";
import legacyFiles from "./src/i18n/legacy-files.json" with { type: "json" };
import paths from "./src/i18n/paths.json" with { type: "json" };
import members from "./src/i18n/members.json" with { type: "json" };
import blogSlugs from "./src/i18n/blog-slugs.json" with { type: "json" };
const pairs = Object.entries(paths)
  .filter(([key]) => key !== "missing")
  .map(([, pair]) => pair);
/** @type {Set<string>} */
let builtPaths = new Set();
/** @param {string} pathname @returns {Partial<Record<'en' | 'cs', string>> | null} */
function alternates(pathname) {
  for (const pair of pairs) {
    if (Object.values(pair).includes(pathname)) return pair;
  }
  for (const projectBase of [paths.projects.en, paths.projects.cs]) {
    if (pathname.startsWith(projectBase)) {
      const slug = pathname.slice(projectBase.length);
      if (slug && !slug.slice(0, -1).includes("/"))
        return { en: paths.projects.en + slug, cs: paths.projects.cs + slug };
    }
  }
  for (const base of Object.values(members)) {
    if (!pathname.startsWith(base)) continue;
    const slug = pathname.slice(base.length);
    if (slug && !slug.slice(0, -1).includes("/"))
      return { en: members.en + slug, cs: members.cs + slug };
  }
  for (const base of [paths.blog.en, paths.blog.cs]) {
    if (!pathname.startsWith(base)) continue;
    const slug = pathname.slice(base.length);
    if (!slug || slug.slice(0, -1).includes("/")) continue;
    const slugs = Object.values(blogSlugs).find(pair => Object.values(pair).includes(slug.slice(0, -1)));
    // Only advertise translations that were actually published.
    return Object.fromEntries(Object.entries(paths.blog)
      .map(([locale, prefix]) => [locale, prefix + (slugs ? (locale === "cs" ? slugs.cs : slugs.en) + "/" : slug)])
      .filter(([, path]) => builtPaths.has(path)));
  }
  return null;
}
export default defineConfig({
  site: "https://tymtrampolin.cz",
  trailingSlash: "always",
  integrations: [
    {
      name: "published-language-routes",
      hooks: {
        "astro:build:done": ({ pages }) => {
          builtPaths = new Set(pages.map(({ pathname }) => `/${pathname.replace(/^\/|\/$/g, "")}/`));
        },
      },
    },
    sitemap({
      filter: (page) => Boolean(alternates(new URL(page).pathname)),
      serialize: (item) => {
        const pair = alternates(new URL(item.url).pathname);
        return pair
          ? {
              ...item,
              links: Object.entries(pair).map(([lang, path]) => ({
                lang,
                url: new URL(path, "https://tymtrampolin.cz").href,
              })),
            }
          : undefined;
      },
    }),
    {
      name: "compatibility-files",
      hooks: {
        "astro:build:done": async ({dir}) => {
          // Named HTML files from the original public sitemap predate the
          // Astro directory routes. None belongs in the current sitemap.
          for (const [file, dest] of Object.entries(legacyFiles)) {
            if (!/^[\w-]+\.html$/.test(file) || !/^\/[a-z0-9/#-]+$/.test(dest)) throw Error("Invalid legacy page");
            const html = `<!doctype html><html lang="cs"><head><meta charset="utf-8"><title>Tým Trampolín</title>` +
              `<meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${dest}">` +
              `<link rel="canonical" href="https://tymtrampolin.cz${dest.split("#")[0]}"></head>` +
              `<body><a href="${dest}">Přejít na novou adresu</a></body></html>`;
            await writeFile(new URL(file, dir), html, {flag:"wx"});
          }
          await copyFile(new URL("sitemap-0.xml",dir), new URL("sitemap.xml",dir));
          await copyFile(new URL("HymnaTT_original.mp3",dir), new URL("HymnaTT.mp3",dir));
          await protectDocuments(dir);
        },
      },
    },
    svelte(),
  ],
  vite: { plugins: [tailwindcss()] },
  build: { assets: "_assets" },
});
