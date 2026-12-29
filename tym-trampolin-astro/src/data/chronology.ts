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
