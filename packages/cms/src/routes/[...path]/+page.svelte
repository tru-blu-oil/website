<script lang="ts">
  import MoveButtons from '#lib/components/MoveButtons.svelte';
  import Preview from '#lib/components/Preview.svelte';
  import { tick } from 'svelte';
  import DataForm from '#lib/components/DataForm.svelte';
  import FileField from '#lib/components/FileField.svelte';
  import Notice from '#lib/components/Notice.svelte';
  import SaveBar from '#lib/components/SaveBar.svelte';
  import { goto } from '$app/navigation';

  let { data, form } = $props();
  // The slides in their new order (saved ones by id, new ones as files), and those to delete, until Save.
  // All start again when the page reloads.
  type Slide = { id?: string; file?: File; url: string };
  let order = $derived<Slide[]>(((data.value.slides as string[] | undefined) ?? []).map((id) => ({ id, url: `/files/${id}` })));
  let removing = $derived(data.value.slides ? ([] as Slide[]) : []);
  // The position of the slide open in the preview window.
  let viewing = $state<number>();
  let slidePreview = $state<Preview>();
  const view = async (i: number) => {
    viewing = i;
    await tick();
    slidePreview?.open();
  };
  const move = (i: number, by: number) => (order = order.map((s, n) => (n === i ? order[i + by] : n === i + by ? order[i] : s)));
  // New photos join the end of the list; the hidden input carries their files, in list order, with the form.
  let newFiles: HTMLInputElement | undefined = $state();
  let over = $state(false);
  const fresh = $derived(order.filter((s) => s.file));
  const add = (files: FileList | File[]) => {
    order = [...order, ...[...files].filter((f) => f.type.startsWith('image/')).map((file) => ({ file, url: URL.createObjectURL(file) }))];
  };
  $effect(() => {
    if (!newFiles) return; // only the Home page has slides
    const dt = new DataTransfer();
    for (const s of fresh) dt.items.add(s.file!);
    newFiles.files = dt.files;
  });
  const drop = (e: DragEvent) => {
    e.preventDefault();
    over = false;
    add(e.dataTransfer?.files ?? []);
  };
  // About pages in their new order, and those to delete; both apply on Save and start again on reload, like sub categories.
  let pageOrder = $derived(data.aboutList);
  let pageDeleting = $derived(data.aboutList ? ([] as string[]) : []);
  const movePage = (i: number, by: number) => (pageOrder = pageOrder.map((p, n) => (n === i ? pageOrder[i + by] : n === i + by ? pageOrder[i] : p)));
  // Not 'form': the Pages tab sits inside the page's own Save form, so that would ignore every click.
  const openRow = (e: MouseEvent, href: string) => {
    if (!(e.target as Element).closest('a, button, input, dialog')) goto(href);
  };
  const remove = (s: Slide) => {
    if (s.file) return (order = order.filter((x) => x !== s));
    removing = removing.includes(s) ? removing.filter((x) => x !== s) : [...removing, s];
  };
</script>

<svelte:head><title>{data.title} – Tru-Blu Oil CMS</title></svelte:head>

<div class="page-head"><h1>{data.title}</h1></div>
<Notice error={form?.error} />

{#snippet images()}
  <div class="grid gap-x-6 gap-y-4 lg:grid-cols-2">
    {#each data.images as i (i.key)}<FileField name={i.key} label={i.label} hint={i.hint} file={data.value[i.key] as string | null} accept="image/*" removable={false} />{/each}
  </div>
{/snippet}
{#snippet slideList()}
  <p class="hint">1920×1080, shown in this order. New photos are uploaded when you press Save.</p>
  <input bind:this={newFiles} type="file" name="new_slides" multiple hidden />
  <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
    {#each order as s, i (s.url)}
      {@const gone = removing.includes(s)}
      <div class="relative">
        <input type="hidden" name="slide_order" value={s.id ?? `new:${fresh.indexOf(s)}`} />
        {#if gone}<input type="hidden" name="remove_slide_{s.id}" value="on" />{/if}
        <button type="button" class="block w-full cursor-pointer" onclick={() => view(i)} aria-label="Open slide {i + 1}">
          <img
            src={s.url}
            alt=""
            loading="lazy"
            class="aspect-video w-full rounded object-cover transition hover:ring-2 hover:ring-navy/40 {gone ? 'opacity-25 grayscale' : ''} {s.file
              ? 'ring-2 ring-emerald-500'
              : ''}"
          />
        </button>
        <div class="absolute top-1 left-1"><MoveButtons overlay sideways first={i === 0} last={i === order.length - 1} label="slide {i + 1}" onmove={(by) => move(i, by)} /></div>
        <button
          type="button"
          class="absolute right-1 bottom-1 min-w-13 rounded px-1.5 py-0.5 text-center text-xs font-semibold {gone
            ? 'bg-white text-slate-700 ring-1 ring-slate-300'
            : 'bg-accent text-white hover:bg-accent/85'}"
          onclick={() => remove(s)}
        >
          {gone ? 'Undo' : 'Delete'}
        </button>
      </div>
    {/each}
    {#if viewing !== undefined && order[viewing]}{#key order[viewing].url}<Preview
          bind:this={slidePreview}
          url={order[viewing].url}
          image
          name="Slide {viewing + 1}"
          fresh={!!order[viewing].file}
        />{/key}{/if}
    <!-- The drop area is the last tile, the size of a slide. -->
    <label
      class="relative grid aspect-video cursor-pointer place-items-center content-center gap-1 rounded border-2 border-dashed p-2 text-center text-xs font-semibold text-slate-600 transition {over
        ? 'border-navy bg-navy/5'
        : 'border-slate-300 bg-white hover:border-slate-400'}"
      ondragenter={(e) => (e.preventDefault(), (over = true))}
      ondragover={(e) => e.preventDefault()}
      ondragleave={(e) => !(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node) && (over = false)}
      ondrop={drop}
    >
      <svg class="size-6 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 13v8M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2M8 17l4-4 4 4" />
      </svg>
      Drop photos here, or click
      <input type="file" accept="image/*" multiple class="sr-only" onchange={(e) => (add(e.currentTarget.files ?? []), (e.currentTarget.value = ''))} />
    </label>
  </div>
{/snippet}

{#snippet aboutPages()}
  <div>
    <div class="table-card">
      <table class="table">
        <thead>
          <tr>
            <th>Title</th><th>Card title</th><th class="w-px"><span class="sr-only">Order and delete</span></th>
          </tr>
        </thead>
        <tbody>
          {#each pageOrder as p, i (p.id)}
            {@const gone = pageDeleting.includes(p.id)}
            <tr class="cursor-pointer hover:bg-slate-50 {gone ? 'opacity-50' : ''}" onclick={(e) => openRow(e, `/pages/about/pages/${p.id}`)}>
              <td>
                <input type="hidden" name="page_order" value={p.id} />
                {#if gone}<input type="hidden" name="page_delete" value={p.id} />{/if}
                <a href="/pages/about/pages/{p.id}" class="font-semibold text-navy hover:underline {gone ? 'line-through' : ''}">{p.title}</a>
                <div class="text-xs text-slate-400">{p.slug}</div>
              </td>
              <td class="text-xs text-slate-600">{p.card_title || p.title}</td>
              <td>
                <div class="flex items-center justify-end gap-1">
                  <MoveButtons first={i === 0} last={i === pageOrder.length - 1} label={p.title} onmove={(by) => movePage(i, by)} />
                  <button
                    type="button"
                    class="btn-sm btn min-w-16 {gone ? 'btn-quiet' : 'btn-delete'}"
                    aria-label={gone ? `Undo delete ${p.title}` : `Delete ${p.title}`}
                    onclick={() => (pageDeleting = gone ? pageDeleting.filter((x) => x !== p.id) : [...pageDeleting, p.id])}
                  >
                    {gone ? 'Undo' : 'Delete'}
                  </button>
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <div class="table-foot">
      <p class="hint">Order and deletions apply when you press Save. This order is used for the website's About menu, the footer and the cards on the About page.</p>
      <a href="/pages/about/pages/new" class="btn-sm btn shrink-0 btn-primary">Add page</a>
    </div>
  </div>
{/snippet}

{#key data.key}
  <form method="POST" enctype="multipart/form-data" class="mt-6 grid gap-6">
    <DataForm
      initial={data.data}
      page={data.key}
      extras={[
        ...(data.images.length ? [{ label: 'Images', content: images }] : []),
        ...(data.key === 'home' ? [{ label: 'Slides', content: slideList }] : []),
        ...(data.key === 'about-page' ? [{ label: 'Pages', content: aboutPages }] : []),
      ]}
    />
    <SaveBar />
  </form>
{/key}
