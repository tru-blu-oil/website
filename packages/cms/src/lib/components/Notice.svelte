<script lang="ts">
  // The error from a failed save (a successful one shows a toast instead).
  let { error }: { error?: string } = $props();
</script>

{#if error}<p class="mt-4 rounded-lg bg-accent/10 px-4 py-3 text-sm font-semibold text-accent">{error}</p>{/if}
