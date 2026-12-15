<script lang="ts">
  // The Save / Delete bar at the bottom of an edit form: a card the width of the panels, floating just above the
  // bottom of the window while the form is longer than the screen.
  import ConfirmDelete from './ConfirmDelete.svelte';
  // deleteName is what the Delete button's dialog names (the button itself just says Delete).
  let { deleteName }: { deleteName?: string } = $props();
</script>

<div class="sticky bottom-4 z-30 flex items-center gap-3 rounded-xl bg-white/90 px-6 py-4 shadow-lg ring-1 ring-slate-200 backdrop-blur">
  <button class="btn btn-primary">Save</button>
  {#if deleteName}<div class="ml-auto"><ConfirmDelete name={deleteName} class="btn-danger btn" /></div>{/if}
</div>
