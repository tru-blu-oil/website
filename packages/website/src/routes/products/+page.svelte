<script lang="ts">
  import CategoryCard from '#lib/components/CategoryCard.svelte';
  import PageHeader from '#lib/components/PageHeader.svelte';
  import SearchBox from '#lib/components/SearchBox.svelte';
  import { categories, products } from '#lib/catalog.ts';
  import { productsPage as t } from '#lib/site.ts';
</script>

<svelte:head>
  <title>Products – Tru Blu Oil</title>
  <meta name="description" content="Browse Tru-Blu Oil's {products.length} lubricants by industry, or search by product name." />
</svelte:head>

<PageHeader title={t.title} label={t.label} crumbs={[{ label: 'Products' }]}>
  <div class="mt-8 max-w-xl"><SearchBox /></div>
</PageHeader>

<section class="container-x py-14 sm:py-20">
  <h2 class="font-display text-2xl font-bold">{t.browse.title}</h2>
  <div class="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
    {#each categories as c (c.slug)}<CategoryCard category={c} />{/each}
  </div>
</section>
