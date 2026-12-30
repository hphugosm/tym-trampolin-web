<script>
  import { modal } from '../../../features/finance/modal';
  export let text = 'Opravdu?';
  export let confirmLabel = 'Smazat';
  export let onConfirm = () => {};
  export let onCancel = () => {};
</script>

<dialog class="fin-confirm" use:modal={onCancel} aria-labelledby="confirm-title">
  <p id="confirm-title" style="color:#fff; margin-bottom:18px;">{text}</p>
  <div style="display:flex; gap:8px; justify-content:flex-end;">
    <button class="dash-btn" on:click={onCancel}>Zrušit</button>
    <button class="fin-add" style="background:var(--color-rose); border-color:var(--color-rose);" on:click={onConfirm}>{confirmLabel}</button>
  </div>
</dialog>
