/** Ordinary links and both sections remain available without JavaScript. */
export function initDirectory(root: HTMLElement) {
  const filters = root.querySelector<HTMLElement>(".filters")!;
  const buttons = Array.from(filters.querySelectorAll<HTMLButtonElement>("[data-filter]"));
  const entries = root.querySelectorAll<HTMLElement>("[data-topics]");
  const count = root.querySelector<HTMLElement>("[data-count]")!;
  function render() {
    const url = new URL(location.href);
    const param = url.searchParams.get("topic");
    let topic = buttons.some(b => b.dataset.filter === param) ? param! : "all";
    // A shared deep link takes priority over an incompatible topic.
    const target = document.getElementById(url.hash.slice(1));
    const group = target?.closest<HTMLElement>("[data-topics], .index-group");
    const relevant = group?.matches("[data-topics]") ? [group] : group?.querySelectorAll<HTMLElement>("[data-topics]");
    if (topic !== "all" && relevant && !Array.from(relevant).some(row => row.dataset.topics?.split(" ").includes(topic))) {
      topic = "all";
    }
    if (topic === "all" && param !== null) {
      url.searchParams.delete("topic");
      history.replaceState(null, "", url);
    }
    const restoreTarget = target?.closest("[hidden]");
    let shown = 0;
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.filter === topic));
    for (const item of entries) {
      item.hidden = topic !== "all" && !item.dataset.topics?.split(" ").includes(topic);
      if (!item.hidden) shown++;
    }
    for (const section of root.querySelectorAll<HTMLElement>(".index-group")) {
      section.hidden = !section.querySelector("[data-topics]:not([hidden])");
    }
    count.textContent = String(shown);
    document.dispatchEvent(new Event("directory:change"));
    if (restoreTarget) target?.scrollIntoView();
  }
  for(const button of buttons) {
    button.addEventListener("click", () => {
      const topic = button.dataset.filter!;
      const url = new URL(location.href);
      if (topic === "all") url.searchParams.delete("topic");
      else url.searchParams.set("topic",topic);
      url.hash = "";
      if (url.href !== location.href) history.pushState(null, "", url);
      render();
    });
  }
  render();
  filters.hidden = false;
  window.addEventListener("popstate", render);
  window.addEventListener("hashchange", render);
}
