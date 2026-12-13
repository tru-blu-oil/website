<script lang="ts">
  import { resolve } from '$app/paths';
  import { categoryBanner, listing, placePath, productImage } from '#lib/content.ts';
  import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
  import PageHero from '#lib/components/PageHero.svelte';
  import Tiles from '#lib/components/Tiles.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const place = $derived(data.place);
  const here = $derived(place.sub ?? place.category);
  const crumbs = $derived([
    { href: resolve('/products'), label: 'Products' },
    ...[{ category: place.category }, place.sub && place]
      .filter((p) => !!p)
      .map((p) => ({
        href: resolve('/products/[...path]', { path: placePath(p) }),
        label: (p.sub ?? p.category).name,
      })),
  ]);
  const items = $derived.by(() => {
    const { subs, products } = listing(place);
    return [
      ...subs.map((sub) => ({
        href: resolve('/products/[...path]', { path: placePath({ ...place, sub }) }),
        label: sub.name,
      })),
      ...products.map((p) => ({
        href: resolve('/product/[slug]', { slug: p.slug }),
        label: p.name,
        image: productImage(p),
      })),
    ];
  });
</script>

<svelte:head><title>{here.name} – Tru Blu Oil</title></svelte:head>

<PageHero title={here.name} image={categoryBanner(place.category)} />
<Breadcrumbs items={crumbs.map((c, i) => (i === crumbs.length - 1 ? { label: c.label } : c))} />
<div class="mx-auto max-w-7xl px-4 py-8 sm:px-8">
  {#if here.intro}
    <div class="prose-tb mb-8 max-w-4xl">{@html here.intro}</div>
  {/if}
  <Tiles {items} />
</div>
