<script lang="ts">
  // The sticky Save / Cancel / Delete bar at the bottom of an edit form.
  import ConfirmDelete from './ConfirmDelete.svelte';
  let { back, deleteLabel }: { back: string; deleteLabel?: string } = $props();
</script>

<div class="sticky bottom-0 z-30 -mx-8 flex items-center gap-3 border-t border-slate-200 bg-white/90 px-8 py-4 backdrop-blur xl:col-span-2">
  <button class="btn btn-primary">Save</button>
  <a href={back} class="btn-quiet btn">Cancel</a>
  {#if deleteLabel}<div class="ml-auto"><ConfirmDelete name={deleteLabel.replace(/^Delete /, '')} label={deleteLabel} class="btn-danger btn" /></div>{/if}
</div>
