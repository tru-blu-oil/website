<script lang="ts">
  // A slug box with a button that remakes the slug from the name (for after a rename). The button is greyed out when
  // the slug already matches.
  import { RefreshCw } from 'lucide';
  import { slugify } from '#lib/slug.ts';
  let {
    name,
    value = $bindable(''),
    from,
    label,
    required = false,
    oninput,
  }: { name: string; value?: string; from: string; label?: string; required?: boolean; oninput?: () => void } = $props();
  const suggestion = $derived(slugify(from));
</script>

<div class="flex">
  <input {name} bind:value {oninput} {required} aria-label={label} class="input min-w-0 flex-1 rounded-r-none font-mono" />
  <button
    type="button"
    class="grid shrink-0 place-items-center rounded-r-lg border border-l-0 border-slate-300 bg-white px-2.5 text-slate-700 hover:bg-slate-50 disabled:cursor-default disabled:bg-white disabled:text-slate-300"
    title="Make the slug from the name"
    aria-label="Make the slug from the name"
    disabled={!suggestion || value === suggestion}
    onclick={() => ((value = suggestion), oninput?.())}
  >
    <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      {#each RefreshCw as [tag, attrs], i (i)}<svelte:element this={tag} {...attrs} />{/each}
    </svg>
  </button>
</div>
