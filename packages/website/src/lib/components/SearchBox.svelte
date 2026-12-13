<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { categories, productImage, products } from '#lib/content.ts';
  import Icon from './Icon.svelte';

  // Searches product names and codes as you type; Enter opens the first result.
  let { id = 'search', placeholder = 'Search by product name or code…' }: { id?: string; placeholder?: string } = $props();

  let query = $state('');
  const results = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return products
      .filter((p) => `${p.name} ${p.code}`.toLowerCase().includes(q))
      .sort((a, b) => Number(!a.name.toLowerCase().startsWith(q)) - Number(!b.name.toLowerCase().startsWith(q)) || a.name.localeCompare(b.name))
      .slice(0, 8);
  });
  const total = $derived(query.trim().length < 2 ? 0 : products.filter((p) => `${p.name} ${p.code}`.toLowerCase().includes(query.trim().toLowerCase())).length);
  // A typed category name ("marine") also offers its page.
  const groups = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 3) return [];
    return categories.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 3);
  });

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (results[0]) goto(resolve('/product/[slug]', { slug: results[0].slug }));
  }
</script>

<form class="relative" role="search" onsubmit={submit}>
  <label for={id} class="sr-only">Search products</label>
  <Icon name="search" class="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-slate-400" />
  <input
    {id}
    type="search"
    bind:value={query}
    {placeholder}
    autocomplete="off"
    class="h-14 w-full rounded-full border-0 bg-white pr-5 pl-13 text-[15px] text-ink shadow-lg ring-1 ring-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-accent focus:outline-none"
  />
  {#if query.trim().length >= 2}
    <div class="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden card text-left shadow-xl">
      {#each groups as c (c.slug)}
        <a href={resolve('/products/[...path]', { path: c.slug })} class="flex items-center gap-3 border-b border-slate-100 px-5 py-3 text-sm hover:bg-slate-50">
          <span class="rounded-full bg-navy/10 px-2 py-0.5 text-xs font-semibold text-navy">Category</span>
          <span class="font-semibold text-ink">{c.name}</span>
        </a>
      {/each}
      {#each results as p (p.code)}
        {@const img = productImage(p)}
        <a href={resolve('/product/[slug]', { slug: p.slug })} class="flex items-center gap-4 px-5 py-2.5 hover:bg-slate-50">
          <span class="grid size-10 shrink-0 place-items-center rounded-lg bg-slate-50">
            {#if img}<img src={img} alt="" class="max-h-9 w-auto" />{:else}<Icon name="flask" class="size-4 text-slate-300" />{/if}
          </span>
          <span class="min-w-0">
            <span class="block truncate text-sm font-semibold text-ink">{p.name}</span>
            <span class="block text-xs text-slate-400">Code {p.code}</span>
          </span>
        </a>
      {:else}
        {#if !groups.length}
          <p class="px-5 py-4 text-sm text-slate-500">
            No products match “{query.trim()}”. Try a grade like 15W40, or <a href={resolve('/contact')} class="font-semibold text-navy">ask us</a>.
          </p>
        {/if}
      {/each}
      {#if total > results.length}
        <p class="border-t border-slate-100 bg-slate-50 px-5 py-2.5 text-xs text-slate-500">Showing {results.length} of {total} — keep typing to narrow it down.</p>
      {/if}
    </div>
  {/if}
</form>
