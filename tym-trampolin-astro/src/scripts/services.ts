import config from "../data/public-api.json";
// Public configuration. The server must authorise every operation independently.
export const SUPABASE_URL = config.origin;
export function liveSite() {
  return import.meta.env.PROD && typeof location !== "undefined" &&
    ["https://tymtrampolin.cz", "https://www.tymtrampolin.cz"].includes(location.origin);
}

export const requestPolicy = {
  referrerPolicy: "no-referrer",
  credentials: "omit",
  redirect: "error",
  cache: "no-store",
} as const;

// Retire the pre-RC persistent login and cached subscriber list without reading them.
export function discardLegacyLogin() {
  try { localStorage.removeItem("tt_admin_token_v1"); } catch { /* storage disabled */ }
  try { sessionStorage.removeItem("tt_admin_overview_cache_v1"); } catch { /* storage disabled */ }
}
