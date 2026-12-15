<script lang="ts">
  import { page } from '$app/state';
  // The error from a failed save, or "Saved." after a successful one.
  let { error }: { error?: string } = $props();
</script>

{#if error}<p class="mt-4 rounded-lg bg-accent/10 px-4 py-3 text-sm font-semibold text-accent">{error}</p>
{:else if page.url.searchParams.has('saved')}<p class="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">Saved.</p>{/if}
