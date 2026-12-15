<script lang="ts">
  import Seo from '#lib/components/Seo.svelte';
  import { resolve } from '$app/paths';
  import { fileUrl } from '#lib/catalog.ts';
  import { aboutPages } from '#lib/site.ts';
  import PageHeader from '#lib/components/PageHeader.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<Seo title={data.page.title} description={data.page.description} />

<PageHeader title={data.page.title} label={data.page.label} crumbs={[{ href: resolve('/about'), label: 'About' }, { label: data.page.title }]} />

<div class="container-x grid gap-10 py-12 lg:grid-cols-[15rem_1fr] lg:py-16">
  <nav class="order-last lg:order-first" aria-label="About pages">
    <ul class="space-y-0.5 border-l border-slate-200 lg:sticky lg:top-36">
      {#each aboutPages as p (p.slug)}
        <li>
          <a
            href={resolve('/about/[page]', { page: p.slug })}
            aria-current={p.slug === data.page.slug ? 'page' : undefined}
            class="-ml-px block border-l-2 py-1.5 pl-4 text-sm transition {p.slug === data.page.slug
              ? 'border-accent font-semibold text-navy'
              : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-ink'}"
          >
            {p.title}
          </a>
        </li>
      {/each}
    </ul>
  </nav>
  <!-- Our own copy of the old site's text, so it is rendered as-is. -->
  <article class="prose-tb max-w-3xl card p-6 sm:p-10">
    {@html data.page.html}
    {#if data.page.documents.length}<h2>Downloads</h2>{/if}
    {#each data.page.documents as d (d.url)}<p><a class="pdf" href={fileUrl(d.url)} target="_blank" rel="noopener">{d.label}</a></p>{/each}
  </article>
</div>
