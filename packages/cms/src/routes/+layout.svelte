<script lang="ts">
  import '../app.css';
  import { page } from '$app/state';
  import Toast from '#lib/components/Toast.svelte';

  let { children, data } = $props();
  type Item = { href: string; label: string; sub?: boolean; gap?: boolean };
  const nav: Item[] = $derived([
    { href: '/site', label: 'Site' },
    { href: '/pages/home', label: 'Home', gap: true },
    { href: '/pages/products', label: 'Products' },
    { href: '/pages/products/categories', label: 'Categories', sub: true },
    { href: '/pages/products/skus', label: 'SKUs', sub: true },
    { href: '/pages/toll-blending', label: 'Toll Blending' },
    { href: '/pages/about', label: 'About' },
    ...data.aboutPages.map((a) => ({ href: `/pages/about/pages/${a.id}`, label: a.title, sub: true })),
    { href: '/pages/contact', label: 'Contact' },
  ]);
  // The most specific menu item that matches the address.
  const current = $derived(nav.filter((n) => page.url.pathname === n.href || page.url.pathname.startsWith(n.href + '/')).sort((a, b) => b.href.length - a.href.length)[0]?.href);
</script>

<svelte:head><title>Tru-Blu Oil CMS</title></svelte:head>

<div class="flex min-h-screen bg-slate-50 text-slate-900">
  <aside class="sticky top-0 flex h-screen w-56 shrink-0 flex-col bg-navy-deep text-white">
    <a href="/site" class="px-5 py-6 text-lg font-bold tracking-tight">Tru-Blu <span class="text-sky">CMS</span></a>
    <nav class="grid gap-0.5 overflow-y-auto px-3 pb-4">
      {#each nav as n (n.href)}
        {#if n.gap}<hr class="my-2 border-white/15" />{/if}
        <a
          href={n.href}
          class="rounded-lg py-1.5 font-medium {n.sub ? 'ml-3 pr-3 pl-4 text-xs' : 'px-3 text-sm'} {current === n.href
            ? 'bg-white/10 text-white'
            : 'text-white/70 hover:bg-white/5 hover:text-white'}"
          aria-current={current === n.href ? 'page' : undefined}
        >
          {n.label}
        </a>
      {/each}
    </nav>
    <p class="mt-auto px-5 py-5 text-xs text-white/40">Saved in packages/cms/data/cms.db</p>
  </aside>
  <!-- Every screen is one page-width column, centred. -->
  <Toast message={data.flash} />
  <main class="min-w-0 flex-1 px-8 py-8"><div class="mx-auto max-w-5xl">{@render children()}</div></main>
</div>
