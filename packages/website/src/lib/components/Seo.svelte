<script lang="ts">
  import { page } from '$app/state';
  import { absoluteUrl, fileAbsoluteUrl } from '#lib/seo.ts';
  import { site } from '#lib/site.ts';

  // title gets " – <business name>" added unless fullTitle; image is a cms path ("files/…"), the default banner if none.
  // canonical: a link to the page search engines should treat as the main copy (this page if not given).
  let { title, description, image, canonical, fullTitle = false }: { title: string; description: string; image?: string; canonical?: string; fullTitle?: boolean } = $props();
  const heading = $derived(fullTitle ? title : `${title} – ${site.name}`);
  const url = $derived(absoluteUrl(canonical ?? page.url.href));
</script>

<svelte:head>
  <title>{heading}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={url} />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content={site.name} />
  <meta property="og:locale" content="en_AU" />
  <meta property="og:title" content={heading} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={url} />
  <meta property="og:image" content={fileAbsoluteUrl(image ?? site.banner)} />
  <meta name="twitter:card" content="summary_large_image" />
</svelte:head>
