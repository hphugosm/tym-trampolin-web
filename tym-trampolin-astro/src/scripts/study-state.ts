// A held arrow key or rapid selection must not exhaust the browser's
// history rate limit. Render and share immediately, coalesce only URL writes.
let pending: URL | undefined;
// Allow short bursts. During a sustained hold, limit writes to ~7 per second.
const slot=140;
let timer=0, next=-Infinity;
function syncAddress(url:URL) {
  pending=url;
  clearTimeout(timer);
  const write=()=>{
    if(pending && pending.href!==location.href) {
      history.replaceState(history.state,"",pending);
      next=Math.max(next,performance.now()-7*slot)+slot;
    }
    pending=undefined;
  };
  const wait=next-performance.now();
  if(wait<=0) write();
  else timer=window.setTimeout(write,wait);
}
if(typeof window!=="undefined")window.addEventListener("popstate",()=>{clearTimeout(timer);pending=undefined;});

// Experiments exchange only a small, explicit set of public choices. Neither
// referrers nor unrelated query parameters are copied to a language/share link.
export function studyState(root: HTMLElement, allowed: Record<string, readonly string[]>) {
  const keys = Object.keys(allowed);
  function clean(params: URLSearchParams) {
    const safe = new URLSearchParams();
    for (const key of keys) {
      const value = params.get(key);
      if (value !== null && allowed[key].includes(value)) safe.set(key, value);
    }
    return safe;
  }
  function read() {
    const safe = clean(new URLSearchParams(location.search));
    root.dataset.studyQuery = safe.toString();
    return safe;
  }
  // While a slider moves or an animation plays, update copyable targets
  // without writing the clock to history on every frame.
  function preview(values: Record<string,string>) {
    const safe = clean(new URLSearchParams(values));
    root.dataset.studyQuery = safe.toString();
    root.dispatchEvent(new Event("study:change",{bubbles:true}));
    return safe;
  }
  function save(values: Record<string,string>) {
    const safe=preview(values);
    const url = new URL(pending?.href??location.href);
    for (const key of keys) {
      if (safe.has(key)) url.searchParams.set(key, safe.get(key)!);
      else url.searchParams.delete(key);
    }
    url.hash = root.id;
    syncAddress(url);
  }
  return { read, preview, save };
}

export function translatedQuery() {
  const params = new URLSearchParams();
  document.querySelectorAll<HTMLElement>("[data-study-query]").forEach(root => {
    new URLSearchParams(root.dataset.studyQuery).forEach((value,key) => params.set(key,value));
  });
  const button = document.querySelector<HTMLElement>("#project-index [data-filter][aria-pressed=true]");
  if (button && button.dataset.filter && button.dataset.filter !== "all") params.set("topic", button.dataset.filter);
  return params.toString();
}
