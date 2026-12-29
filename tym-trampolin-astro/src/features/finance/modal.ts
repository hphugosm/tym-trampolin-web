/** Contain focus, close on Escape or backdrop and restore the trigger after Svelte unmounts. */
export function modal(dialog: HTMLDialogElement, dismiss: () => void) {
  const trigger = document.activeElement;
  function handleBackdrop(event: MouseEvent) {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dismiss();
  }
  dialog.showModal();
  dialog.addEventListener("cancel", dismiss);
  dialog.addEventListener("click", handleBackdrop);
  return {
    destroy() {
      dialog.removeEventListener("cancel", dismiss);
      dialog.removeEventListener("click", handleBackdrop);
      dialog.close();
      // The DOM node sometimes disappears before the browser can restore focus.
      queueMicrotask(() => {
        if (document.activeElement !== document.body) return;
        const target = trigger instanceof HTMLElement && trigger.isConnected && trigger !== document.body
          ? trigger : document.querySelector<HTMLElement>(".fin-addwrap .fin-add");
        target?.focus({preventScroll: true});
      });
    },
  };
}
