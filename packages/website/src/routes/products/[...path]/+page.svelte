<script lang="ts">
  import { resolve } from '$app/paths';
  import Icon from '#lib/components/Icon.svelte';
  import PageHeader from '#lib/components/PageHeader.svelte';
  import ProductCard from '#lib/components/ProductCard.svelte';
  import { categoryBanner, listing, productsIn, topCategories } from '#lib/content.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const place = $derived(data.place);
  const categoryHref = $derived(resolve('/products/[...path]', { path: place.category.slug }));
  const subHref = (slug: string) => resolve('/products/[...path]', { path: `${place.category.slug}/${slug}` });

  // On a category page, sub categories become sections (each with its products) and
  // products listed straight under the category sit in the order the old site had them.
  const items = $derived(listing(place));
  const groups = $derived(
    place.sub
      ? [{ sub: place.sub, products: productsIn(place) }]
      : items.reduce<{ sub?: (typeof items)[number]['sub']; products: ReturnType<typeof productsIn> }[]>((acc, i) => {
          if (i.sub) acc.push({ sub: i.sub, products: productsIn({ category: place.category, sub: i.sub }) });
          else if (acc.at(-1)?.sub === undefined && acc.length) acc.at(-1)!.products.push(i.product);
          else acc.push({ products: [i.product] });
          return acc;
        }, [])
  );
  const subs = $derived(items.flatMap((i) => (i.sub ? [i.sub] : [])));
  const title = $derived(place.sub?.name ?? place.category.name);
  const crumbs = $derived([{ href: resolve('/products'), label: 'Products' }, ...(place.sub ? [{ href: categoryHref, label: place.category.name }] : []), { label: title }]);
  const others = $derived(topCategories().filter((c) => c.slug !== place.category.slug));
</script>

<svelte:head><title>{title} – Tru Blu Oil</title></svelte:head>

<PageHeader {title} eyebrow={place.sub ? place.category.name : 'Industry'} image={categoryBanner(place.category)} {crumbs} />

<div class="container-x grid gap-10 py-12 lg:grid-cols-[15rem_1fr] lg:py-16">
  <!-- Side navigation: the sub categories here, then the other industries -->
  <aside class="order-last lg:order-first">
    <nav class="space-y-8 lg:sticky lg:top-28" aria-label="Product categories">
      {#if subs.length || place.sub}
        <div>
          <a href={categoryHref} class="font-display text-sm font-bold text-ink hover:text-navy">{place.category.name}</a>
          <ul class="mt-3 space-y-0.5 border-l border-slate-200">
            {#each place.sub ? listing({ category: place.category }).flatMap((i) => (i.sub ? [i.sub] : [])) : subs as s (s.slug)}
              <li>
                <a
                  href={place.sub ? subHref(s.slug) : `#${s.slug}`}
                  class="-ml-px block border-l-2 py-1.5 pl-4 text-sm transition {place.sub?.slug === s.slug
                    ? 'border-accent font-semibold text-navy'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-ink'}"
                >
                  {s.name}
                </a>
              </li>
            {/each}
          </ul>
        </div>
      {/if}
      <div>
        <p class="font-display text-sm font-bold text-ink">Other industries</p>
        <ul class="mt-3 space-y-1.5">
          {#each others as c (c.slug)}
            <li><a href={resolve('/products/[...path]', { path: c.slug })} class="text-sm text-slate-600 hover:text-navy">{c.name}</a></li>
          {/each}
        </ul>
      </div>
    </nav>
  </aside>

  <div class="min-w-0 space-y-14">
    {#if place.sub?.intro || (!place.sub && place.category.intro)}
      <div class="prose-tb max-w-3xl card p-6 sm:p-8">{@html place.sub?.intro ?? place.category.intro}</div>
    {/if}
    {#each groups as g, i (g.sub?.slug ?? `products-${i}`)}
      <section id={g.sub?.slug} class="scroll-mt-28">
        {#if g.sub && !place.sub}
          <div class="mb-5 flex items-end justify-between gap-4 border-b border-slate-200 pb-3">
            <h2 class="font-display text-xl font-bold">{g.sub.name}</h2>
            <a href={subHref(g.sub.slug)} class="flex shrink-0 items-center gap-1 text-sm font-semibold text-navy hover:gap-2">
              View <span class="sr-only">{g.sub.name}</span>
              <Icon name="arrowRight" class="size-4" />
            </a>
          </div>
        {/if}
        {#if g.products.length}
          <div class="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {#each g.products as p (p.code)}<ProductCard product={p} />{/each}
          </div>
        {:else}
          <p class="text-sm text-slate-500">Products coming soon — <a href={resolve('/contact')} class="font-semibold text-navy">ask our team</a>.</p>
        {/if}
      </section>
    {/each}
  </div>
</div>
