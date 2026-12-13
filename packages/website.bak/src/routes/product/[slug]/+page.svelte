<script lang="ts">
  import { resolve } from '$app/paths';
  import { categoryBanner, placePath, productDocuments, productImage, productPlace } from '#lib/content.ts';
  import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
  import PageHero from '#lib/components/PageHero.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const p = $derived(data.product);
  const place = $derived(productPlace(p));
  const crumbs = $derived([
    { href: resolve('/products'), label: 'Products' },
    ...(place
      ? [{ category: place.category }, place.sub && place]
          .filter((x) => !!x)
          .map((x) => ({
            href: resolve('/products/[...path]', { path: placePath(x) }),
            label: (x.sub ?? x.category).name,
          }))
      : []),
    { label: p.name },
  ]);
  // Content comes from our own CMS (admin-only), so its HTML is rendered as-is.
  const sections = $derived(
    [
      ['Product Description', p.description],
      ['Applications', p.applications],
      ['Benefits', p.benefits],
      ['Specifications', p.spec_details],
      ['Packaging', p.packaging],
    ].filter(([, body]) => body) as [string, string][]
  );
  const image = $derived(productImage(p));
  const docs = $derived(productDocuments(p));
</script>

<svelte:head><title>{p.name} – Tru Blu Oil</title></svelte:head>

<PageHero title={p.name} image={categoryBanner(place?.category)} />
<Breadcrumbs items={crumbs} />

<article class="prose-tb mx-auto max-w-[1200px] px-[15px]">
  {#each sections as [title, body] (title)}
    <h2>{title}</h2>
    {@html body}
  {/each}
  {#if p.more}{@html p.more}{/if}
  {#if docs.length}
    <h2>Downloads</h2>
    {#each docs as doc (doc.url)}
      <a href={doc.url} target="_blank" rel="noopener" class="block">{doc.label}</a>
    {/each}
  {/if}
  {#if image}<img src={image} alt={p.name} class="mt-[16px] mr-[20px] mb-[20px] w-[300px]" />{/if}
</article>
