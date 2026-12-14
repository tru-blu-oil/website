<script lang="ts">
  import './layout.css';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import Footer from '#lib/components/Footer.svelte';
  import Header from '#lib/components/Header.svelte';
  import { fileUrl } from '#lib/catalog.ts';
  import { site } from '#lib/site.ts';
  import type { LayoutProps } from './$types';

  let { children }: LayoutProps = $props();
  const favicon = fileUrl(site.favicon);
  const home = $derived(page.url.pathname === resolve('/') || page.url.pathname === resolve('/') + '/');
</script>

<svelte:head>
  {#if favicon}<link rel="icon" href={favicon} />{/if}
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Open+Sans:wght@400;600;700&display=swap" />
  <meta name="theme-color" content="#262262" />
</svelte:head>

<a href="#main" class="sr-only z-50 rounded bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
<div class="flex min-h-screen flex-col bg-slate-50/60 font-sans text-ink antialiased">
  <Header overlay={home} />
  <main id="main" class="flex-1">{@render children()}</main>
  <Footer />
</div>
