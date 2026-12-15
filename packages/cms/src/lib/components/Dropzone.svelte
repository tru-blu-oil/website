<script lang="ts">
  // A drop area for files: drag them on, or click to choose. The files go in a normal file input, so they are sent
  // with the form; what's chosen is previewed until the form is saved.
  // With onchoose, the area stays as it is and the caller shows the chosen file itself.
  let {
    name,
    accept,
    multiple = false,
    prompt = 'Drop a file here, or click to choose',
    onchoose,
  }: { name: string; accept?: string; multiple?: boolean; prompt?: string; onchoose?: (file: File | null) => void } = $props();

  let input: HTMLInputElement;
  let over = $state(false);
  let chosen = $state<{ name: string; size: string; url?: string }[]>([]);
  let rejected = $state('');

  // A file matches accept="image/*,.pdf" style lists by type or extension.
  const accepts = (f: File) =>
    !accept ||
    accept.split(',').some((a) => {
      const t = a.trim().toLowerCase();
      return t.startsWith('.') ? f.name.toLowerCase().endsWith(t) : t.endsWith('/*') ? f.type.startsWith(t.slice(0, -1)) : f.type === t;
    });
  const show = () => {
    onchoose?.(input.files?.[0] ?? null);
    if (onchoose) return;
    for (const c of chosen) if (c.url) URL.revokeObjectURL(c.url);
    chosen = [...(input.files ?? [])].map((f) => ({
      name: f.name,
      size: f.size > 1e6 ? `${(f.size / 1e6).toFixed(1)} MB` : `${Math.ceil(f.size / 1e3)} KB`,
      url: f.type.startsWith('image/') ? URL.createObjectURL(f) : undefined,
    }));
  };
  const drop = (e: DragEvent) => {
    e.preventDefault();
    over = false;
    const files = [...(e.dataTransfer?.files ?? [])];
    const ok = files.filter(accepts).slice(0, multiple ? undefined : 1);
    rejected =
      files.length > ok.length
        ? `${files.length - ok.length} file${files.length - ok.length === 1 ? '' : 's'} skipped: ${accept?.includes('pdf') ? 'PDFs only' : 'images only'}${multiple ? '' : ', one at a time'}.`
        : '';
    if (!ok.length) return;
    const dt = new DataTransfer();
    for (const f of ok) dt.items.add(f);
    input.files = dt.files;
    show();
  };
  export const clear = () => {
    input.value = '';
    rejected = '';
    show();
  };
</script>

<div
  class="relative grid place-items-center gap-1 rounded-lg border-2 border-dashed px-4 py-5 text-center text-sm transition {over
    ? 'border-navy bg-navy/5'
    : 'border-slate-300 bg-white hover:border-slate-400'}"
  role="presentation"
  ondragenter={(e) => (e.preventDefault(), (over = true))}
  ondragover={(e) => e.preventDefault()}
  ondragleave={(e) => !(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node) && (over = false)}
  ondrop={drop}
>
  <!-- The input covers the area, so a click anywhere opens the file chooser. -->
  <input bind:this={input} type="file" {name} {accept} {multiple} onchange={show} class="absolute inset-0 cursor-pointer opacity-0" aria-label={prompt} />
  {#if chosen.length}
    <div class="pointer-events-none grid w-full gap-2">
      {#each chosen as c (c.name)}
        <div class="flex items-center gap-3 text-left">
          {#if c.url}<img src={c.url} alt="" class="size-12 shrink-0 rounded object-contain ring-1 ring-slate-200" />{/if}
          <span class="min-w-0 flex-1 truncate font-semibold text-slate-700">{c.name}</span>
          <span class="shrink-0 text-xs text-slate-500">{c.size}</span>
        </div>
      {/each}
      <p class="text-xs text-emerald-700">Ready: saved when you press Save.</p>
    </div>
    <button type="button" class="relative z-10 text-xs font-semibold text-slate-500 underline hover:text-navy" onclick={clear}>Don't upload</button>
  {:else}
    <svg
      class="pointer-events-none size-6 text-slate-400"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M12 13v8M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2M8 17l4-4 4 4" />
    </svg>
    <span class="pointer-events-none font-semibold text-slate-700">{prompt}</span>
  {/if}
  {#if rejected}<p class="pointer-events-none text-xs font-semibold text-accent">{rejected}</p>{/if}
</div>
