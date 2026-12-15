<script lang="ts">
  import type { Snapshot } from './$types';
  import { goto } from '$app/navigation';
  import ConfirmDelete from '#lib/components/ConfirmDelete.svelte';
  let { data } = $props();
  // The whole row opens the item; its own buttons and links still do their own thing. The name link stays for keyboards.
  const open = (e: MouseEvent, href: string) => {
    if (!(e.target as Element).closest('a, button, input, form')) goto(href);
  };
  let filter = $state('');
  let page = $state(1);
  const PER_PAGE = 25;
  const shown = $derived(data.products.filter((p) => `${p.name} ${p.slug} ${p.places ?? ''}`.toLowerCase().includes(filter.trim().toLowerCase())));
  const pages = $derived(Math.max(1, Math.ceil(shown.length / PER_PAGE)));
  const current = $derived(Math.min(page, pages));
  const rows = $derived(shown.slice((current - 1) * PER_PAGE, current * PER_PAGE));
  // Back from a product returns to the same filter and page.
  export const snapshot: Snapshot<{ filter: string; page: number }> = { capture: () => ({ filter, page }), restore: (v) => ({ filter, page } = v) };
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

<div class="flex flex-wrap items-center justify-between gap-4">
  <h1 class="text-2xl font-bold">Products <span class="text-base font-normal text-slate-500">{shown.length} of {data.products.length}</span></h1>
  <div class="flex gap-3">
    <input type="search" bind:value={filter} oninput={() => (page = 1)} placeholder="Filter by name or category" class="input w-72" />
    <a href="/products/new" class="btn btn-primary">New product</a>
  </div>
</div>

<div class="mt-6 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
  <table class="w-full text-left text-sm">
    <thead class="bg-slate-100 text-xs tracking-wide text-slate-500 uppercase">
      <tr>
        <th class="w-16 px-4 py-3"></th><th class="px-4 py-3">Name</th><th class="px-4 py-3">Listed under</th><th class="px-4 py-3">MSDS</th><th class="w-px px-4 py-3">
          <span class="sr-only">Delete</span>
        </th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-100">
      {#each rows as p (p.id)}
        <tr class="cursor-pointer hover:bg-slate-50" onclick={(e) => open(e, `/products/${p.id}`)}>
          <td class="px-4 py-2">
            {#if p.image}<img src="/files/{p.image}" alt="" loading="lazy" class="size-10 rounded object-contain" />{:else}<div class="size-10 rounded bg-slate-100"></div>{/if}
          </td>
          <td class="px-4 py-2">
            <a href="/products/{p.id}" class="font-semibold text-navy hover:underline">{p.name}</a>
            {#if p.is_flagship}<span class="ml-2 rounded-full bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent">Flagship</span>{/if}
            <div class="text-xs text-slate-400">{p.slug}</div>
          </td>
          <td class="px-4 py-2 text-xs text-slate-600">{p.places ?? '—'}</td>
          <td class="px-4 py-2 text-xs">{p.msds ? '✓' : ''}</td>
          <td class="px-4 py-2">
            <ConfirmDelete action="/products/{p.id}?/delete" name={p.name} class="btn min-w-16 bg-accent px-3 py-1.5 text-xs text-white hover:bg-accent/85" />
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<div class="mt-4">{@render pager()}</div>
