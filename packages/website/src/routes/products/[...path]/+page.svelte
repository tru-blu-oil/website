<script lang="ts">
  import Seo from '#lib/components/Seo.svelte';
  import { resolve } from '$app/paths';
  import Icon from '#lib/components/Icon.svelte';
  import PageHeader from '#lib/components/PageHeader.svelte';
  import ProductCard from '#lib/components/ProductCard.svelte';
  import ProductPage from '#lib/components/ProductPage.svelte';
  import { categories, fileUrl } from '#lib/catalog.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const category = $derived(data.category);
  const sub = $derived(data.sub);
  const categoryHref = $derived(resolve('/products/[...path]', { path: category.slug }));
  const subHref = (slug: string) => resolve('/products/[...path]', { path: `${category.slug}/${slug}` });

  // A category page shows each sub category as a section with its products; a sub category page shows just its own.
  const groups = $derived(sub ? [sub] : category.subCategories);
  const subs = $derived(category.subCategories);
  const title = $derived(sub?.name ?? category.name);
  const crumbs = $derived([{ href: resolve('/products'), label: 'Products' }, ...(sub ? [{ href: categoryHref, label: category.name }] : []), { label: title }]);
  const others = $derived(categories.filter((c) => c.slug !== category.slug));

  // On a category page, the side menu marks the section currently scrolled to (the last one whose
  // heading has passed under the header), like the About menu marks the current page.
  let active = $state<string>();
  const spy = () => {
    if (sub) return;
    active = subs.findLast((s) => (document.getElementById(s.slug)?.getBoundingClientRect().top ?? Infinity) <= 200)?.slug ?? subs[0]?.slug;
  };
  $effect(spy);
</script>

<!-- The tab keeps the full name ("Other Grease", not "Other") so it makes sense on its own. -->
<svelte:window onscroll={spy} />

{#if data.product}
  <ProductPage product={data.product} at={`${category.slug}/${sub?.slug}`} />
{:else}
  <Seo title={sub ? `${sub.name} – ${category.name}` : category.name} description={sub?.description ?? category.description} image={category.banner} />

  <PageHeader {title} label={sub ? category.name : category.label} image={fileUrl(category.banner)} {crumbs} />

  <div class="container-x grid gap-10 py-12 lg:grid-cols-[15rem_1fr] lg:py-16">
    <!-- Side navigation: the sub categories here, then the other categories -->
    <aside class="order-last lg:order-first">
      <nav class="space-y-8 lg:sticky lg:top-36" aria-label="Product categories">
        {#if subs.length}
          <div>
            <a href={categoryHref} class="font-display text-sm font-bold text-ink hover:text-navy">{category.name}</a>
            <ul class="mt-3 space-y-0.5 border-l border-slate-200">
              {#each subs as s (s.slug)}
                <li>
                  <a
                    href={sub ? subHref(s.slug) : `#${s.slug}`}
                    class="-ml-px block border-l-2 py-1.5 pl-4 text-sm transition {(sub ? sub.slug : active) === s.slug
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
          <p class="font-display text-sm font-bold text-ink">Other categories</p>
          <ul class="mt-3 space-y-1.5">
            {#each others as c (c.slug)}
              <li><a href={resolve('/products/[...path]', { path: c.slug })} class="text-sm text-slate-600 hover:text-navy">{c.name}</a></li>
            {/each}
          </ul>
        </div>
      </nav>
    </aside>

    <div class="min-w-0 space-y-14">
      {#each groups as g (g.slug)}
        <section id={g.slug} class="scroll-mt-28">
          {#if !sub}
            <div class="mb-5 flex items-end justify-between gap-4 border-b border-slate-200 pb-3">
              <h2 class="font-display text-xl font-bold">{g.name}</h2>
              <a href={subHref(g.slug)} class="flex shrink-0 items-center gap-1 text-sm font-semibold text-navy hover:gap-2">
                View <span class="sr-only">{g.name}</span>
                <Icon name="arrowRight" class="size-4" />
              </a>
            </div>
          {/if}
          {#if g.products.length}
            <div class="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {#each g.products as p (p.slug)}<ProductCard product={p} place={`${category.slug}/${g.slug}`} />{/each}
            </div>
          {:else}
            <p class="text-sm text-slate-500">Products coming soon — <a href={resolve('/contact')} class="font-semibold text-navy">ask our team</a>.</p>
          {/if}
        </section>
      {/each}
    </div>
  </div>
{/if}
