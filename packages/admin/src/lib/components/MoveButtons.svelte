<script lang="ts">
  // ↑ ↓ (← → with sideways, for things laid out in a row) side by side, joined as one control. With onmove they act on the page; without, they submit the
  // form with dir=up|down. They match the height of the buttons beside them: Delete, beside a row or on an image.
  let {
    first,
    last,
    label,
    onmove,
    overlay = false,
    sideways = false,
  }: { first: boolean; last: boolean; label: string; onmove?: (by: -1 | 1) => void; overlay?: boolean; sideways?: boolean } = $props();
  const look = $derived(
    overlay ? 'bg-navy/85 text-white hover:bg-navy divide-white/30' : 'bg-white text-slate-700 hover:[&>button:not(:disabled)]:bg-slate-100 divide-slate-300 ring-1 ring-slate-300'
  );
</script>

<div class="inline-flex shrink-0 divide-x overflow-hidden rounded-md text-xs font-semibold {look}">
  {#each [-1, 1] as const as by (by)}
    <button
      type={onmove ? 'button' : 'submit'}
      name={onmove ? undefined : 'dir'}
      value={onmove ? undefined : by < 0 ? 'up' : 'down'}
      class="px-2 disabled:opacity-30 {overlay ? 'py-0.5' : 'py-1.5'}"
      disabled={by < 0 ? first : last}
      onclick={onmove && (() => onmove(by))}
      aria-label="Move {label} {sideways ? (by < 0 ? 'earlier' : 'later') : by < 0 ? 'up' : 'down'}"
    >
      {sideways ? (by < 0 ? '←' : '→') : by < 0 ? '↑' : '↓'}
    </button>
  {/each}
</div>
