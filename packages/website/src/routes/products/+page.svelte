<script lang="ts">
  import { resolve } from '$app/paths';
  import { categoryTile, products, topCategories } from '#lib/content.ts';
  import PageHero from '#lib/components/PageHero.svelte';
  import Tiles from '#lib/components/Tiles.svelte';

  const categories = topCategories().map((c) => ({ href: resolve('/products/[...path]', { path: c.slug }), label: c.name, image: categoryTile(c) }));
  let query = $state('');
  const matches = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => `${p.name} ${p.code}`.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((p) => ({ href: resolve('/product/[slug]', { slug: p.slug }), label: p.name }));
  });
</script>

<svelte:head><title>Products – Tru Blu Oil</title></svelte:head>

<PageHero title="Products" />
<div class="mx-auto max-w-[1200px] pt-[41px]">
  <input
    type="search"
    bind:value={query}
    placeholder="Product Search by Keyword"
    aria-label="Product search by keyword"
    class="relative left-[10px] h-[46px] w-full border border-navy/70 p-[8px] text-[14px] text-ink placeholder:text-ink"
  />
</div>
<div class="mt-[50px]">
  {#if query.trim()}
    {#if matches.length}<Tiles items={matches} />{:else}<p class="text-center text-[#787878]">No products match “{query.trim()}”.</p>{/if}
  {:else}
    <ul class="mx-auto grid max-w-[1200px] gap-y-[15px] md:grid-cols-3">
      {#each categories as c (c.href)}
        <li class="text-center">
          <a href={c.href} class="mx-auto block w-[300px]">
            {#if c.image}<img src={c.image} alt={c.label} class="block h-[80px] w-[300px]" />{:else}{c.label}{/if}
          </a>
        </li>
      {/each}
    </ul>
  {/if}
</div>
