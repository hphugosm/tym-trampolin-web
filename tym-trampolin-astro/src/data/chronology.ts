/** Keep the same editorial order for events within a month. */
export function timelineYears<T extends { id: string; month: string }>(events: T[]) {
  const anchors = new Set<string>();
  const years = new Map<string,T[]>();
  const ordered = [...events].sort((a,b) => a.month.localeCompare(b.month));
  for (const event of ordered) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(event.month) || !/^[a-z][a-z0-9-]*$/.test(event.id) || anchors.has(event.id)) {
      throw new Error("Check timeline date or permanent link for " + event.id);
    }
    anchors.add(event.id);
    const year = event.month.slice(0,4);
    if (!years.has(year)) years.set(year, []);
    years.get(year)!.push(event);
  }
  return [...years].reverse();
}

/** Keep each historic round next to its final. Other results appear newest first. */
export function orderedResults<T extends { id: string; date: string }>(source: T[], compact = false) {
  const featured = ["online", "final", "democracy", "evo"];
  const series = ["online", "final", "evo", "regional", "democracy"];
  const byId = new Map<string, T>();
  for (const result of source) {
    const day = result.date.length === 7 ? result.date + "-01" : result.date;
    const value = Date.parse(day);
    if (!/^\d{4}-\d\d-\d\d$/.test(day) || !Number.isFinite(value)
        || new Date(value).toISOString().slice(0, 10) !== day || byId.has(result.id)) {
      throw new Error("Check result date or identifier for " + result.id);
    }
    byId.set(result.id, result);
  }
  if (compact) return featured.map(id => {
    const item = byId.get(id);
    if (!item) throw new Error("Missing featured result " + id);
    return item;
  });
  return [...source].sort((a, b) => {
    const year = b.date.slice(0, 4).localeCompare(a.date.slice(0, 4));
    if (year) return year;
    const rank = series.indexOf(a.id) - series.indexOf(b.id);
    return rank || b.date.localeCompare(a.date);
  });
}
