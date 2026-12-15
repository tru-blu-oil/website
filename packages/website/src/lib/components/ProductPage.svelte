<script lang="ts">
  import Seo from '#lib/components/Seo.svelte';
  import { breadcrumbs, jsonLd } from '#lib/seo.ts';
  import { site } from '#lib/site.ts';
  import { resolve } from '$app/paths';
  import Icon from '#lib/components/Icon.svelte';
  import ProductCard from '#lib/components/ProductCard.svelte';
  import { categories, fileUrl, productHref, type Product } from '#lib/catalog.ts';

  // A product has a page in each place it's listed; at is the "category/sub-category" of this one.
  let { product: p, at }: { product: Product; at: string } = $props();
  const place = $derived(p.places.find((x) => `${x.category.slug}/${x.sub.slug}` === at) ?? p.places[0]);
  const others = $derived(p.places.filter((x) => x !== place));
  const placeHref = (x: { category: { slug: string }; sub?: { slug: string } }) =>
    resolve('/products/[...path]', { path: [x.category.slug, x.sub?.slug].filter(Boolean).join('/') });
  const crumbs = $derived([
    { href: resolve('/'), label: 'Home' },
    { href: resolve('/products'), label: 'Products' },
    ...(place
      ? [
          { href: placeHref({ category: place.category }), label: place.category.name },
          { href: placeHref(place), label: place.sub.name },
        ]
      : []),
  ]);
  // Section HTML is rendered from our own cms/ Markdown, so it's shown as-is.
  const sections = $derived(p.sections);
  const image = $derived(fileUrl(p.image));
  const docs = $derived(p.documents.map((d) => ({ ...d, url: fileUrl(d.url)! })));
  const related = $derived(
    categories
      .find((c) => c.slug === place?.category.slug)
      ?.subCategories.find((s) => s.slug === place?.sub.slug)
      ?.products.filter((x) => x.slug !== p.slug)
      .slice(0, 4) ?? []
  );
</script>

<!-- Copies in other places name the first place's page as the main one. -->
<Seo title={p.name} description={p.description} image={p.image} canonical={productHref(p)} />
<svelte:head>{@html jsonLd(breadcrumbs([...crumbs, { label: p.name }]))}</svelte:head>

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
      <div class="lg:sticky lg:top-36 lg:self-start">
        <div class="grid aspect-square place-items-center rounded-3xl bg-linear-to-b from-slate-50 to-slate-100 p-10 ring-1 ring-slate-200/70">
          {#if image}
            <img src={image} alt={p.name} class="max-h-full w-auto object-contain drop-shadow-xl" />
          {:else}
            <Icon name="flask" class="size-16 text-slate-400" />
          {/if}
        </div>
      </div>

      <!-- Summary -->
      <div>
        {#if place}<p class="label">{(place.sub ?? place.category).name}</p>{/if}
        <h1 class="mt-2 font-display text-3xl leading-tight font-bold sm:text-4xl">{p.name}</h1>

        {#if sections.length > 1}
          <nav class="mt-8 flex flex-wrap gap-2" aria-label="On this page">
            {#each sections as { id, label } (id)}
              <a href="#{id}" class="rounded-full px-3.5 py-1.5 text-sm text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-navy">{label}</a>
            {/each}
            {#if docs.length}<a href="#downloads" class="rounded-full px-3.5 py-1.5 text-sm text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-navy">
                Downloads
              </a>{/if}
          </nav>
        {/if}

        <div class="mt-8 flex flex-wrap gap-3">
          {#if docs[0]}
            <a href={docs[0].url} target="_blank" rel="noopener" class="btn btn-navy"><Icon name="download" class="size-4" /> Material safety data sheet</a>
          {/if}
          <a href={site.phoneHref} class="btn bg-white text-navy ring-1 ring-slate-300 hover:bg-slate-50"><Icon name="phone" class="size-4" /> Order: {site.phone.local}</a>
        </div>

        <div class="mt-10 space-y-10">
          {#each sections as { id, label, html } (id)}
            <section {id} class="scroll-mt-28">
              <h2 class="font-display text-xl font-bold">{label}</h2>
              <div class="prose-tb mt-3">{@html html}</div>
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
                      <span class="grid size-11 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent-dark"><Icon name="file" /></span>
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

          {#if others.length}
            <section>
              <h2 class="font-display text-xl font-bold">Also listed under</h2>
              <div class="mt-4 flex flex-wrap gap-2">
                {#each others as x (placeHref(x))}
                  <a href={placeHref(x)} class="inline-flex items-center gap-1 rounded-full bg-navy/5 px-3.5 py-1.5 text-sm text-navy hover:bg-navy/10">
                    {x.category.name}{#if x.sub}<Icon name="chevronRight" class="size-3.5 text-navy/40" /><span class="sr-only">, </span>{x.sub.name}{/if}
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
      {#each related as r (r.slug)}<ProductCard product={r} place={at} />{/each}
    </div>
  </section>
{/if}
