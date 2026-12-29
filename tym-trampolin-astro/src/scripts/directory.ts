/** Ordinary links and both sections remain available without JavaScript. */
export function initDirectory(root: HTMLElement) {
  const filters = root.querySelector<HTMLElement>(".filters")!;
  const buttons = Array.from(filters.querySelectorAll<HTMLButtonElement>("[data-filter]"));
  const entries = root.querySelectorAll<HTMLElement>("[data-topics]");
  const count = root.querySelector<HTMLElement>("[data-count]")!;
  function render() {
    const param = new URLSearchParams(location.search).get("topic");
    const topic = buttons.some(b => b.dataset.filter === param) ? param! : "all";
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
}
