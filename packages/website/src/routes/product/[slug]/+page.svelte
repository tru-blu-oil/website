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

<article class="mx-auto grid max-w-7xl gap-10 px-4 py-6 sm:px-8 lg:grid-cols-[1fr_18rem]">
  <div class="prose-tb">
    {#each sections as [title, body] (title)}
      <h2>{title}</h2>
      {@html body}
    {/each}
    {#if p.more}{@html p.more}{/if}
  </div>

  <aside class="space-y-6 lg:pt-8">
    {#if image}
      <img src={image} alt={p.name} class="mx-auto w-full max-w-72" />
    {/if}
    {#if docs.length}
      <div>
        <h2 class="mb-3 font-display text-xl font-bold">Downloads</h2>
        <ul class="space-y-2">
          {#each docs as doc (doc.url)}
            <li>
              <a href={doc.url} class="flex items-center gap-2 text-navy hover:underline" target="_blank" rel="noopener">
                <svg class="size-5 shrink-0 text-brand-red" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6 2h9l5 5v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm8 1.5V8h4.5L14 3.5Z" />
                </svg>
                {doc.label}
              </a>
            </li>
          {/each}
        </ul>
      </div>
    {/if}
    <p class="text-sm text-slate-600">
      Code: <span class="font-semibold">{p.code}</span><br />
      Need help choosing? Call <a href="tel:+61397204400" class="text-navy">03 9720 4400</a>.
    </p>
  </aside>
</article>
