<script lang="ts">
  // A short message in the top-right corner ("Saved.") that fades after a few seconds; click it to close it sooner.
  import { fade, fly } from 'svelte/transition';
  let { message }: { message: string | null } = $props();
  let shown = $state(false);
  $effect(() => {
    if (!message) return;
    shown = true;
    const t = setTimeout(() => (shown = false), 3000);
    return () => clearTimeout(t);
  });
</script>

<div class="pointer-events-none fixed top-4 right-4 z-50" role="status" aria-live="polite">
  {#if shown && message}
    <button
      type="button"
      class="pointer-events-auto flex items-center gap-2 rounded-xl bg-navy px-4 py-3 text-sm font-semibold text-white shadow-lg"
      in:fly={{ y: -8, duration: 150 }}
      out:fade={{ duration: 200 }}
      onclick={() => (shown = false)}
    >
      <span class="grid size-5 place-items-center rounded-full bg-white/15 text-xs" aria-hidden="true">✓</span>{message}
    </button>
  {/if}
</div>
