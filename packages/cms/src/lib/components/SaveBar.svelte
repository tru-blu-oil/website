<script lang="ts">
  // The Save / Cancel / Delete bar at the bottom of an edit form: a card the width of the panels, floating just above the
  // bottom of the window while the form is longer than the screen.
  import ConfirmDelete from './ConfirmDelete.svelte';
  let { back, deleteLabel }: { back: string; deleteLabel?: string } = $props();
</script>

<div class="sticky bottom-4 z-30 flex items-center gap-3 rounded-xl bg-white/90 px-6 py-4 shadow-lg ring-1 ring-slate-200 backdrop-blur">
  <button class="btn btn-primary">Save</button>
  <a href={back} class="btn-quiet btn">Cancel</a>
  {#if deleteLabel}<div class="ml-auto"><ConfirmDelete name={deleteLabel.replace(/^Delete /, '')} label={deleteLabel} class="btn-danger btn" /></div>{/if}
</div>
