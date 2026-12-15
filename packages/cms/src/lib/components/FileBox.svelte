<script lang="ts">
  // The 6rem box left of a drop area: the image, a PDF icon, or a "none" placeholder. An optional button sits on it
  // (Delete, Undo) so the box never changes size.
  let {
    url,
    image = false,
    name,
    fresh = false,
    faded = false,
    button,
  }: { url?: string; image?: boolean; name?: string; fresh?: boolean; faded?: boolean; button?: { label: string; red: boolean; onclick: () => void } } = $props();
  // PDFs preview in a window on the page: a chosen one exists only in this page (Chrome can't open it in a new tab),
  // and saved ones open the same way so they behave alike.
  let preview = $state<HTMLDialogElement>();
  const inPage = $derived(!!url && !image);
</script>

<div class="relative size-24 shrink-0">
  {#if url && image}
    <img
      src={url}
      alt=""
      class="size-24 rounded-md bg-slate-50 object-contain transition {fresh ? 'ring-2 ring-emerald-500' : 'ring-1 ring-slate-200'} {faded ? 'opacity-25 grayscale' : ''}"
    />
  {:else}
    <svelte:element
      this={inPage ? 'button' : 'div'}
      type={inPage ? 'button' : undefined}
      role={inPage ? 'button' : undefined}
      onclick={inPage ? () => preview?.showModal() : undefined}
      class="grid size-24 place-items-center content-center gap-1 rounded-md p-1 {url ? 'cursor-pointer' : ''} text-center text-xs transition {url
        ? `bg-slate-50 font-semibold text-navy ${fresh ? 'ring-2 ring-emerald-500 hover:ring-emerald-600' : 'ring-1 ring-slate-200 hover:ring-navy/40'}`
        : 'border-2 border-dashed border-slate-200 text-slate-400'} {faded ? 'opacity-25' : ''}"
    >
      <svg
        class="size-7 {url ? 'text-accent' : ''}"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        {#if image}<rect width="18" height="18" x="3" y="3" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />{:else}<path
            d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"
          /><path d="M14 2v4a2 2 0 0 0 2 2h4M16 13H8M16 17H8M10 9H8" />{/if}
      </svg>
      <span class="w-full truncate">{url ? (name ?? 'Open PDF') : image ? 'No image' : 'No PDF'}</span>
    </svelte:element>
  {/if}
  {#if button}
    <button
      type="button"
      class="absolute right-1 bottom-1 min-w-13 rounded px-1.5 py-0.5 text-center text-xs font-semibold {button.red
        ? 'bg-accent text-white hover:bg-accent/85'
        : 'bg-white text-slate-700 ring-1 ring-slate-300'}"
      onclick={button.onclick}
    >
      {button.label}
    </button>
  {/if}
</div>
{#if inPage}
  <dialog bind:this={preview} class="m-auto h-[90vh] w-[min(64rem,92vw)] rounded-xl p-0 shadow-2xl backdrop:bg-navy/50" onclick={(e) => e.target === preview && preview?.close()}>
    <div class="flex h-full flex-col">
      <div class="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-2">
        <span class="truncate text-sm font-semibold text-slate-700">
          {name ?? 'PDF'}
          {#if fresh}<span class="hint">not saved yet</span>{/if}
        </span>
        <button type="button" class="btn-quiet btn px-3 py-1.5 text-xs" onclick={() => preview?.close()}>Close</button>
      </div>
      <iframe src={url} title={name ?? 'PDF preview'} class="min-h-0 flex-1"></iframe>
    </div>
  </dialog>
{/if}
