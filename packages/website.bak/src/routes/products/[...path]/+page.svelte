<script lang="ts">
  import { resolve } from '$app/paths';
  import { categoryBanner, listing, placePath } from '#lib/content.ts';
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
  const items = $derived(
    listing(place).map(({ sub, product }) =>
      sub
        ? { href: resolve('/products/[...path]', { path: placePath({ ...place, sub }) }), label: sub.name }
        : { href: resolve('/product/[slug]', { slug: product.slug }), label: product.name }
    )
  );
</script>

<svelte:head><title>{here.name} – Tru Blu Oil</title></svelte:head>

<PageHero title={here.name} image={categoryBanner(place.category)} />
<Breadcrumbs items={crumbs.map((c, i) => (i === crumbs.length - 1 ? { label: c.label } : c))} />
{#if here.intro}
  <div class="prose-tb mx-auto mt-[20px] max-w-[1200px] px-[15px]">{@html here.intro}</div>
{/if}
<div class="mt-[59px] mb-[23px]"><Tiles {items} /></div>
