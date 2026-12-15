<script lang="ts">
  // A file shown in a window on the page (an image whole, a PDF in a viewer). Open it with open().
  let { url, image = false, name, fresh = false }: { url: string; image?: boolean; name?: string; fresh?: boolean } = $props();
  let dialog = $state<HTMLDialogElement>();
  export const open = () => dialog?.showModal();
</script>

<dialog bind:this={dialog} class="m-auto h-[90vh] w-[min(64rem,92vw)] rounded-xl p-0 shadow-2xl backdrop:bg-navy/50" onclick={(e) => e.target === dialog && dialog?.close()}>
  <div class="flex h-full flex-col">
    <div class="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-2">
      <span class="truncate text-sm font-semibold text-slate-700">
        {name ?? (image ? 'Image' : 'PDF')}
        {#if fresh}<span class="hint">not saved yet</span>{/if}
      </span>
      <button type="button" class="btn-quiet btn px-3 py-1.5 text-xs" onclick={() => dialog?.close()}>Close</button>
    </div>
    {#if image}
      <div class="grid min-h-0 flex-1 place-items-center bg-slate-100 p-4"><img src={url} alt={name ?? ''} class="max-h-full max-w-full object-contain" /></div>
    {:else}
      <iframe src={url} title={name ?? 'PDF preview'} class="min-h-0 flex-1"></iframe>
    {/if}
  </div>
</dialog>
