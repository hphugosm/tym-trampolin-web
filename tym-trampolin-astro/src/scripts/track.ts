import config from "../data/public-api.json";
import { discardLegacyLogin, liveSite, requestPolicy, SUPABASE_URL } from "./services";

export const SUPABASE_KEY = config.apiKey;
export const production = liveSite();

// The publishable API key identifies the application. It is not a user JWT.
export function insert(table: "tt_events" | "tt_subscribers", row: object) {
  if (!production) throw new Error("Local preview");
  return fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    ...requestPolicy, method: "POST",
    headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Prefer: "return=minimal" },
    body: JSON.stringify(row),
    keepalive: table === "tt_events",
    signal: AbortSignal.timeout(12000),
  });
}

const events = {
  academic_download: ["document", "locale"],
  partner_cta_click: ["intent", "placement"],
  press_kit_download: [],
  project_detail_view: ["project", "locale"],
  external_game_click: ["project"],
  sponsor_email_click: [],
  media_download_logo: [],
  account_copy: [],
  newsletter_signup: ["source"],
  page_view: ["locale"],
  project_open: ["project", "source", "locale"],
  project_demo_click: ["project"],
} as const;
export type TrackEventName = keyof typeof events;
type Metadata = Record<string, string>;
interface TrackEvent { name: TrackEventName; meta: Metadata; ts: number; path: string }
declare global {
  interface Window { __ttEvents: TrackEvent[] }
}

function readMeta(el: HTMLElement): unknown {
  try { return JSON.parse(el.dataset.trackMeta || "{}"); } catch { return {}; }
}

// Only build-time attributes and closed UI values enter the event payload.
// This deliberately excludes the address bar, referrer, form fields and search terms.
export function track(name: TrackEventName, input?: unknown) {
  if (!Object.hasOwn(events, name) || !path || optOut) return;
  const meta: Metadata = {};
  if (input && typeof input === "object") {
    for (const key of events[name]) {
      const value = (input as Record<string, unknown>)[key];
      if (typeof value === "string" && /^[a-z][a-z0-9-]{0,47}$/.test(value)) meta[key] = value;
    }
  }
  const ts = Date.now();
  if (!production) {
    // A small local queue for offline QA only.
    (window.__ttEvents ??= []).push({ name, meta, ts, path });
    if (window.__ttEvents.length > 100) window.__ttEvents.shift();
    return;
  }
  try {
    void insert("tt_events", { name, meta, path, client_ts: new Date(ts).toISOString() })
      .catch(() => { /* An analytics failure must not block navigation. */ });
  } catch { /* Optional telemetry on browsers without timeout support. */ }
}

discardLegacyLogin();
const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
const excluded = document.querySelector<HTMLMetaElement>('meta[name="robots"]')?.content.includes("noindex");
const advertised = canonical ? new URL(canonical.href).pathname : "";
const path = !excluded && /^\/[a-z0-9_/-]{0,240}$/.test(advertised) ? advertised : "";
const optOut = (navigator as Navigator & {globalPrivacyControl?: boolean}).globalPrivacyControl === true ||
  navigator.doNotTrack === "1";

function wire() {
  if (!path || optOut || document.body.dataset.pageTracked) return;
  document.body.dataset.pageTracked = "1";
  track("page_view", { locale: document.documentElement.lang });
  for (const el of document.querySelectorAll<HTMLElement>("[data-track]")) {
    const name = el.dataset.track as TrackEventName;
    const meta = readMeta(el);
    el.addEventListener("click", () => track(name, meta));
  }
  const marker = document.querySelector<HTMLElement>("[data-track-view]");
  if (marker) track(marker.dataset.trackView as TrackEventName, readMeta(marker));
}

wire();
