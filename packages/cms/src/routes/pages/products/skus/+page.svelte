<script lang="ts">
  import { FlaskConical } from 'lucide';
  import { goto, replaceState } from '$app/navigation';
  import { page as app } from '$app/state';
  import ConfirmDelete from '#lib/components/ConfirmDelete.svelte';
  let { data } = $props();
  // The whole row opens the item; its own buttons and links still do their own thing. The name link stays for keyboards.
  const open = (e: MouseEvent, href: string) => {
    if (!(e.target as Element).closest('a, button, input, form')) goto(href);
  };
  // The filters and page live in the address (?q=&category=&msds=&page=), so Back from a product comes back to them.
  // The browser's own address, not app.url, which lags a moment behind on Back (see Tabs.svelte).
  const start = (typeof location === 'undefined' ? app.url : new URL(location.href)).searchParams;
  let filter = $state(start.get('q') ?? '');
  let category = $state(start.get('category') ?? ''); // a category slug, or '' for all
  let msds = $state(start.get('msds') ?? ''); // 'yes', 'no', or '' for all
  let page = $state(Number(start.get('page')) || 1);
  const PER_PAGE = 25;
  const shown = $derived(
    data.products.filter(
      (p) =>
        `${p.name} ${p.slug} ${p.places ?? ''}`.toLowerCase().includes(filter.trim().toLowerCase()) &&
        (!category || (p.category_slugs ?? '').split(',').includes(category)) &&
        (!msds || (msds === 'yes') === !!p.msds)
    )
  );
  const pages = $derived(Math.max(1, Math.ceil(shown.length / PER_PAGE)));
  const current = $derived(Math.min(page, pages));
  const rows = $derived(shown.slice((current - 1) * PER_PAGE, current * PER_PAGE));
  $effect(() => {
    const url = new URL(location.href);
    for (const [k, v] of Object.entries({ q: filter.trim(), category, msds, page: current > 1 ? String(current) : '' })) {
      if (v) url.searchParams.set(k, v);
      else url.searchParams.delete(k);
    }
    if (url.href !== location.href) replaceState(url, {});
  });
</script>

{#snippet pager()}
  {#if pages > 1}
    <nav class="flex items-center justify-between gap-3 text-sm" aria-label="Pages">
      <span class="text-slate-500">{(current - 1) * PER_PAGE + 1}–{Math.min(current * PER_PAGE, shown.length)} of {shown.length}</span>
      <div class="flex items-center gap-1">
        <button type="button" class="btn-quiet btn px-3 py-1.5 text-xs" disabled={current === 1} onclick={() => (page = current - 1)}>← Previous</button>
        {#each { length: pages }, i (i)}
          <button
            type="button"
            class="btn min-w-8 px-2 py-1.5 text-xs {i + 1 === current ? 'bg-navy text-white' : 'btn-quiet'}"
            aria-current={i + 1 === current ? 'page' : undefined}
            onclick={() => (page = i + 1)}
          >
            {i + 1}
          </button>
        {/each}
        <button type="button" class="btn-quiet btn px-3 py-1.5 text-xs" disabled={current === pages} onclick={() => (page = current + 1)}>Next →</button>
      </div>
    </nav>
  {/if}
{/snippet}

<div class="page-head">
  <h1>SKUs <span class="text-base font-normal text-slate-500">{shown.length} of {data.products.length}</span></h1>
  <div class="flex items-center gap-2">
    <select bind:value={category} onchange={() => (page = 1)} class="input select-optional w-48" aria-label="Category">
      <option value="">— All categories —</option>
      {#each data.categories as c (c.id)}<option value={c.slug}>{c.name}</option>{/each}
    </select>
    <select bind:value={msds} onchange={() => (page = 1)} class="input select-optional w-40" aria-label="MSDS">
      <option value="">— Any MSDS —</option>
      <option value="yes">With MSDS</option>
      <option value="no">No MSDS</option>
    </select>
    <input type="search" bind:value={filter} oninput={() => (page = 1)} placeholder="Filter by name" class="input w-56" />
  </div>
</div>

<div class="table-card mt-6">
  <table class="table">
    <thead>
      <tr>
        <th class="thumb"><span class="sr-only">Picture</span></th><th class="w-full">Name</th><th class="w-px">
          <span class="sr-only">Delete</span>
        </th>
      </tr>
    </thead>
    <tbody>
      {#each rows as p (p.id)}
        <tr class="cursor-pointer hover:bg-slate-50" onclick={(e) => open(e, `/pages/products/skus/${p.id}`)}>
          <td>
            <!-- A tick on the picture's corner when it has an MSDS, like the product count on a category's picture. -->
            <div class="relative w-fit">
              {#if p.msds}<span
                  class="absolute -top-1.5 -right-1.5 z-10 grid size-5 place-items-center rounded-full bg-navy text-[0.6875rem] font-semibold text-white ring-2 ring-white"
                  title="Has a material safety data sheet"
                >
                  <span aria-hidden="true">✓</span><span class="sr-only">Has an MSDS</span>
                </span>{/if}
              {#if p.image}<img src="/files/{p.image}" alt="" loading="lazy" class="size-10 rounded object-contain" />{:else}<div
                  class="grid size-10 place-items-center rounded bg-slate-100 text-slate-400"
                  title="No image yet"
                >
                  <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    {#each FlaskConical as [tag, attrs], i (i)}<svelte:element this={tag} {...attrs} />{/each}
                  </svg>
                </div>{/if}
            </div>
          </td>
          <td>
            <a href="/pages/products/skus/{p.id}" class="font-semibold text-navy hover:underline">{p.name}</a>
            {#if p.is_flagship}<span class="ml-2 rounded-full bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent">Flagship</span>{/if}
            <div class="text-xs text-slate-400">{p.slug}</div>
          </td>
          <td>
            <ConfirmDelete action="/pages/products/skus/{p.id}?/delete" name={p.name} class="btn-sm btn-delete btn" />
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
<div class="table-foot">
  <p class="hint">Deletions apply straight away. On the website, products are listed flagship first, then by name.</p>
  <a href="/pages/products/skus/new" class="btn-sm btn shrink-0 btn-primary">Add product</a>
</div>

<div class="mt-4">{@render pager()}</div>
