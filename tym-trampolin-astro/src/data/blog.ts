import { getCollection, render, type CollectionEntry } from "astro:content";
import slugs from "../i18n/blog-slugs.json";
import { blogPath, type Locale } from "../i18n/routes";

export function blogHref(locale: Locale, slug: string) {
  const mapping = slugs as Record<string, Record<Locale, string>>;
  const canonical = Object.entries(mapping).find(([id, pair]) => id === slug || Object.values(pair).includes(slug));
  return blogPath(locale, canonical?.[1][locale] ?? slug);
}

export type BlogEntry = CollectionEntry<"blog">;

// The article and its extra are separate Markdown files. Give each heading
// namespace its own IDs so repeated headings cannot break the table of contents.
export async function renderBlogPart(
  entry: BlogEntry | CollectionEntry<"blogExtras">,
  prefix: "article" | "extra",
) {
  const rendered = entry.rendered;
  if (!rendered) return render(entry);
  const { headings } = await render(entry);
  const ids = new Map(headings.map(({ slug }) => [slug, `${prefix}-${slug}`]));
  const html = rendered.html
    .replace(/(<h[1-6]\b[^>]*?\bid=")([^"]+)(")/g, (_, before, id, after) =>
      before + (ids.get(id) ?? id) + after)
    .replace(/(<a\b[^>]*?\bhref="#)([^"]+)(")/g, (_, before, id, after) =>
      before + (ids.get(id) ?? id) + after);
  return render({
    ...entry,
    rendered: {
      ...rendered, html,
      metadata: {
        ...rendered.metadata,
        imagePaths: rendered.metadata?.imagePaths ?? [],
        headings: headings.map((heading) => ({ ...heading, slug: ids.get(heading.slug)! })),
      },
    },
  });
}

export function blogIdentity(entry: BlogEntry) {
  const match = /^([a-z0-9]+(?:-[a-z0-9]+)*)\/(en|cs)$/.exec(entry.id);
  if (!match) throw new Error(`Blog: use <article-slug>/en.md or cs.md, got ${entry.id}`);
  return { slug: match[1], locale: match[2] as Locale };
}

export async function publishedBlogEntries() {
  const entries = await getCollection("blog", ({ data }) => !data.draft);
  return entries
    .filter((entry) => new Date(entry.data.publishedAt).getTime() <= Date.now())
    .sort((a, b) =>
      b.data.publishedAt.localeCompare(a.data.publishedAt) || a.id.localeCompare(b.id),
    );
}

export function blogAlternates(entry: BlogEntry, entries: BlogEntry[]) {
  const { slug } = blogIdentity(entry);
  return Object.fromEntries(entries
    .filter((item) => blogIdentity(item).slug === slug)
    .map((item) => {
      const { locale } = blogIdentity(item);
      return [locale, blogHref(locale, slug)];
    })) as Partial<Record<Locale, string>>;
}

export function blogDate(value: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "cs" ? "cs-CZ" : "en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(value));
}

export function readingMinutes(...bodies: (string | undefined)[]) {
  const words = bodies.join(" ").replace(/<[^>]*>/g, "").match(/\S+/g)?.length ?? 0;
  return Math.max(1, Math.ceil(words / 200));
}

export const blogCopy = {
  en: {
    eyebrow: "From the school magazine",
    intro: "Articles by Hugo Kubíček, with room for everything that did not fit on the printed page.",
    print: "In the magazine",
    printNote: "The original article, with a reference to its issue.",
    extra: "Beyond the page",
    extraNote: "Additional context, sources, images, and follow-up notes.",
    archive: "Article archive",
    empty: "The first article is still to come.",
    emptyNote: "This is where school magazine articles and their web extras will appear.",
    projects: "Explore our projects",
    all: "All articles",
    reading: "min read",
    published: "Published",
    updated: "Updated",
    source: "Originally in",
    openIssue: "Open magazine issue",
    pages: "Pages",
    onPage: "In this article",
    body: "Article",
    extraLabel: "Web extra",
    extraIntro: "Additional material accompanying the magazine article.",
    en: "English",
    cs: "Czech",
    back: "Back to TT Blog",
  },
  cs: {
    eyebrow: "Ze školního časopisu",
    intro: "Články Huga Kubíčka a prostor pro všechno, co se na papír nevešlo.",
    print: "V časopisu",
    printNote: "Původní článek s odkazem na číslo, ve kterém vyšel.",
    extra: "Na webu navíc",
    extraNote: "Další souvislosti, zdroje, obrázky a poznámky k tématu.",
    archive: "Archiv článků",
    empty: "První článek teprve přijde.",
    emptyNote: "Tady najdete texty ze školního časopisu a jejich webové doplnění.",
    projects: "Prohlédnout naše projekty",
    all: "Všechny články",
    reading: "min čtení",
    published: "Publikováno",
    updated: "Aktualizováno",
    source: "Původně v",
    openIssue: "Otevřít číslo časopisu",
    pages: "Strany",
    onPage: "V tomto článku",
    body: "Článek",
    extraLabel: "Webové doplnění",
    extraIntro: "Doplňující materiály k článku ze školního časopisu.",
    en: "Anglicky",
    cs: "Česky",
    back: "Zpět na TT Blog",
  },
};

// Verified against the public publisher pages on 29 December 2026.
// These are external publication records. The portfolio does not republish their bodies.
export const publishedWriting = [
  {
    title: 'The AI Trick That Works by Refusing to Help You',
    href: 'https://sites.google.com/acga.cz/shake-magazine-october-2026/home/tech-corner',
    lang: 'en', language: 'EN',
    issue: {en: 'October 2026', cs: 'Říjen 2026'},
    description: {en: 'An explanation of research on AI assistance and learning, with a practical suggestion to pause before asking for help.', cs: 'Srozumitelné představení výzkumu o pomoci AI při učení a praktický návrh zastavit se před žádostí o nápovědu.'},
  },
  {
    title: 'Bailar para Aprender Español: Un Día de Flamenco',
    href: 'https://sites.google.com/acga.cz/shake-magazine-october-2026/home/un-d%C3%ADa-de-flamenco',
    lang: 'es', language: 'ES / EN',
    issue: {en: 'October 2026', cs: 'Říjen 2026'},
    description: {en: 'A report in Spanish and English on a school outing exploring flamenco, language and Spanish culture.', cs: 'Reportáž ve španělštině a angličtině ze školní akce věnované flamencu, jazyku a španělské kultuře.'},
  },
  {
    title: 'Tým Trampolín mezi nejlepšími v Energetické olympiádě',
    href: 'https://sites.google.com/acga.cz/shakemagazinenovember2026/home/t%C3%BDm-trampol%C3%ADn-mezi-nejlep%C5%A1%C3%ADmi-v-energetick%C3%A9-olympi%C3%A1d%C4%9B',
    lang: 'cs', language: 'CS',
    issue: {en: 'November 2026', cs: 'Listopad 2026'},
    description: {en: 'A first-person report on the team’s final-round energy design challenge. Official round-specific results are documented separately in the portfolio.', cs: 'Autorská reportáž o finálové výzvě při navrhování energetiky modelového ostrova. Přesné výsledky jednotlivých kol dokládá samostatně portfolio.'},
  },
];

export async function publishedBlogRoutes(locale: Locale) {
  const entries = await publishedBlogEntries();
  return entries.filter(entry => blogIdentity(entry).locale === locale).map(entry => {
    const path = blogHref(locale, blogIdentity(entry).slug);
    const post = path.split("/").filter(Boolean).at(-1)!;
    return { params: { post }, props: { entry } };
  });
}
