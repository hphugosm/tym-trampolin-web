import { discardLegacyLogin, liveSite, requestPolicy, SUPABASE_URL } from "./services";

export interface Overview {
  generated_at: string;
  total_events: number;
  events_by_name: Record<string, number>;
  project_views?: Record<string, number>;
  events_by_day: { day: string; count: number }[];
  recent_events: { name: string; path: string; meta: Record<string, string>; at: string }[];
  subscriber_count: number;
  subscribers: { email: string; source: string; at: string }[];
  doom: {
    total_games: number;
    unique_players: number;
    by_mode: Record<string, number>;
    victory_rate: number;
    games_by_day: { day: string; count: number }[];
    wave_histogram: { wave: number; count: number }[];
    top_campaign: { name: string; score: number; wave: number; victory: boolean }[];
    top_bossrush: { name: string; time_sec: number; kills: number }[];
    top_daily: { name: string; score: number; wave: number }[];
  };
}

// Keep access and the short-lived overview in this document's module graph.
// The Astro router preserves it between dashboard views. A reload starts locked.
interface Session { token: string; data: Overview; received: number }
let session: Session | undefined;
let generation = 0;
const lifetime = 60_000;
export class AuthError extends Error {}

export function signedIn() { return Boolean(session); }
export function clearToken() {
  generation++;
  session = undefined;
  discardLegacyLogin();
}

async function request(action: 'tt-admin' | 'tt-finance', token: string, payload?: object) {
  if (!token || !liveSite()) throw new AuthError('unauthorized');
  const response = await fetch(`${SUPABASE_URL}/functions/v1/${action}`, {
    ...requestPolicy, method: 'POST',
    headers: { 'x-admin-token': token, ...(payload ? { 'Content-Type': 'application/json' } : {}) },
    body: payload ? JSON.stringify(payload) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  if (response.status === 401 || response.status === 403) throw new AuthError('unauthorized');
  if (!response.ok) throw new Error('server-' + response.status);
  return response.json();
}

export async function verifySession(candidate?: string, force = false): Promise<Overview> {
  const token = candidate || session?.token;
  if (!token) throw new AuthError('unauthorized');
  if (!candidate && !force && session && performance.now() - session.received < lifetime) return session.data;
  const revision = ++generation;
  const data = await request('tt-admin', token);
  if (revision !== generation) throw new DOMException('Session changed', 'AbortError');
  if (!data || !Number.isFinite(Date.parse(data.generated_at))) throw new Error('Invalid overview');
  session = { token, data, received: performance.now() };
  return data;
}

export async function financeRequest(payload: object) {
  const current = session;
  if (!current) throw new AuthError('unauthorized');
  try {
    const data = await request('tt-finance', current.token, payload);
    if (session?.token !== current.token) throw new DOMException('Session changed', 'AbortError');
    return data;
  } catch (e) {
    if (e instanceof AuthError && session?.token === current.token) {
      clearToken();
      document.dispatchEvent(new Event('tt:authfail'));
    }
    throw e;
  }
}

// Route scripts survive client-side transitions. A renderer must only act on
// its own page, after the layout has validated the current session.
export function onOverview(id: string, render: (data: Overview) => void) {
  document.addEventListener('tt:auth', () => {
    if (session && document.body.dataset.admin === id) render(session.data);
  });
}

export function fmtDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('cs-CZ', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}
export function fmtDay(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('cs-CZ', { day: '2-digit', month: '2-digit' });
}
export function fmtNum(n: number): string {
  return Number.isFinite(n) ? n.toLocaleString('cs-CZ') : '—';
}
export function esc(s: unknown): string {
  return String(s).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c] || c));
}
