/** Native modal focus containment, Escape and focus return, with backdrop dismissal. */
export function modal(dialog: HTMLDialogElement, dismiss: () => void) {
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
    },
  };
}
