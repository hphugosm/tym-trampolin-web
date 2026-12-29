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
  function save(values: Record<string,string>) {
    const safe = clean(new URLSearchParams(values));
    root.dataset.studyQuery = safe.toString();
    const url = new URL(location.href);
    for (const key of keys) {
      if (safe.has(key)) url.searchParams.set(key, safe.get(key)!);
      else url.searchParams.delete(key);
    }
    url.hash = root.id;
    if (url.href !== location.href) history.replaceState(history.state, "", url);
    root.dispatchEvent(new Event("study:change"));
  }
  return { read, save };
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
