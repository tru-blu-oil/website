<script lang="ts">
  import { resolve } from '$app/paths';
  import Icon from '#lib/components/Icon.svelte';
  import ProductCard from '#lib/components/ProductCard.svelte';
  import { placePath, productDocuments, productImage, productPlace, productPlaces, relatedProducts } from '#lib/content.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const p = $derived(data.product);
  const place = $derived(productPlace(p));
  const places = $derived(productPlaces(p));
  const placeHref = (x: { category: { slug: string }; sub?: { slug: string } }) => resolve('/products/[...path]', { path: placePath(x as never) });
  const crumbs = $derived([
    { href: resolve('/'), label: 'Home' },
    { href: resolve('/products'), label: 'Products' },
    ...(place ? [{ href: placeHref({ category: place.category }), label: place.category.name }] : []),
    ...(place?.sub ? [{ href: placeHref(place), label: place.sub.name }] : []),
  ]);
  // Content comes from our own CMS (admin-only), so its HTML is rendered as-is.
  const sections = $derived(
    (
      [
        ['description', 'Description', p.description],
        ['applications', 'Applications', p.applications],
        ['benefits', 'Benefits', p.benefits],
        ['specifications', 'Specifications', p.spec_details],
        ['packaging', 'Packaging', p.packaging],
      ] as const
    ).filter(([, , body]) => body)
  );
  const image = $derived(productImage(p));
  const docs = $derived(productDocuments(p));
  const related = $derived(relatedProducts(p));
</script>

<svelte:head>
  <title>{p.name} – Tru Blu Oil</title>
  <meta name="description" content="{p.name} ({p.code}) from Tru-Blu Oil{place ? `, ${(place.sub ?? place.category).name}` : ''}. Safety data sheet and specifications." />
</svelte:head>

<div class="bg-white pt-20">
  <div class="container-x py-8 sm:py-12">
    <nav aria-label="Breadcrumb">
      <ol class="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
        {#each crumbs as c, i (c.href)}
          {#if i > 0}<li aria-hidden="true"><Icon name="chevronRight" class="size-3.5 opacity-60" /></li>{/if}
          <li><a href={c.href} class="hover:text-navy">{c.label}</a></li>
        {/each}
      </ol>
    </nav>

    <div class="mt-8 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
      <!-- Image -->
      <div class="lg:sticky lg:top-28 lg:self-start">
        <div class="grid aspect-square place-items-center rounded-3xl bg-linear-to-b from-slate-50 to-slate-100 p-10 ring-1 ring-slate-200/70">
          {#if image}
            <img src={image} alt={p.name} class="max-h-full w-auto object-contain drop-shadow-xl" />
          {:else}
            <div class="text-center text-slate-400">
              <Icon name="flask" class="mx-auto size-16" />
              <p class="mt-3 text-sm">Image coming soon</p>
            </div>
          {/if}
        </div>
      </div>

      <!-- Summary -->
      <div>
        {#if place}<p class="eyebrow">{(place.sub ?? place.category).name}</p>{/if}
        <h1 class="mt-2 font-display text-3xl leading-tight font-bold sm:text-4xl">{p.name}</h1>
        <p class="mt-3 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">Product code {p.code}</p>

        {#if sections.length > 1}
          <nav class="mt-8 flex flex-wrap gap-2" aria-label="On this page">
            {#each sections as [id, label] (id)}
              <a href="#{id}" class="rounded-full px-3.5 py-1.5 text-sm text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-navy">{label}</a>
            {/each}
            {#if docs.length}<a href="#downloads" class="rounded-full px-3.5 py-1.5 text-sm text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-navy">
                Downloads
              </a>{/if}
          </nav>
        {/if}

        <div class="mt-8 flex flex-wrap gap-3">
          {#if docs[0]}
            <a href={docs[0].url} target="_blank" rel="noopener" class="btn btn-navy"><Icon name="download" class="size-4" /> Safety data sheet</a>
          {/if}
          <a href="tel:+61397204400" class="btn bg-white text-navy ring-1 ring-slate-300 hover:bg-slate-50"><Icon name="phone" class="size-4" /> Order: (03) 9720 4400</a>
        </div>

        <div class="mt-10 space-y-10">
          {#each sections as [id, label, body] (id)}
            <section {id} class="scroll-mt-28">
              <h2 class="font-display text-xl font-bold">{label}</h2>
              <div class="prose-tb mt-3">{@html body}</div>
            </section>
          {/each}
          {#if p.more}<div class="prose-tb">{@html p.more}</div>{/if}

          {#if docs.length}
            <section id="downloads" class="scroll-mt-28">
              <h2 class="font-display text-xl font-bold">Downloads</h2>
              <ul class="mt-4 space-y-3">
                {#each docs as doc (doc.url)}
                  <li>
                    <a href={doc.url} target="_blank" rel="noopener" class="group flex items-center gap-4 card p-4 transition hover:shadow-md hover:ring-navy/20">
                      <span class="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-red/10 text-brand-red"><Icon name="file" /></span>
                      <span class="min-w-0 flex-1 text-sm font-semibold text-ink group-hover:text-navy">
                        {doc.label}<span class="block text-xs font-normal text-slate-400">PDF</span>
                      </span>
                      <Icon name="download" class="size-5 text-slate-400 group-hover:text-navy" />
                    </a>
                  </li>
                {/each}
              </ul>
            </section>
          {/if}

          {#if places.length > 1}
            <section>
              <h2 class="font-display text-xl font-bold">Also listed under</h2>
              <div class="mt-4 flex flex-wrap gap-2">
                {#each places as x (placePath(x))}
                  <a href={placeHref(x)} class="rounded-full bg-navy/5 px-3.5 py-1.5 text-sm text-navy hover:bg-navy/10">
                    {x.category.name}{#if x.sub}<span class="text-navy/50"> · </span>{x.sub.name}{/if}
                  </a>
                {/each}
              </div>
            </section>
          {/if}
        </div>
      </div>
    </div>
  </div>
</div>

{#if related.length}
  <section class="container-x py-16">
    <div class="flex items-end justify-between gap-4">
      <h2 class="font-display text-2xl font-bold">Related products</h2>
      {#if place}<a href={placeHref(place)} class="flex items-center gap-1 text-sm font-semibold text-navy hover:gap-2">View all <Icon name="arrowRight" class="size-4" /></a>{/if}
    </div>
    <div class="mt-6 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
      {#each related as r (r.code)}<ProductCard product={r} />{/each}
    </div>
  </section>
{/if}
