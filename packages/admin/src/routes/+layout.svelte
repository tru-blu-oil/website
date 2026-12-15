<script lang="ts">
  import '../app.css';
  import { page } from '$app/state';

  let { children, data } = $props();
  type Item = { href: string; label: string; sub?: boolean; gap?: boolean };
  const nav: Item[] = $derived([
    { href: '/settings/site', label: 'Site' },
    { href: '/settings/home', label: 'Home', gap: true },
    { href: '/settings/products-page', label: 'Products' },
    { href: '/categories', label: 'Categories', sub: true },
    { href: '/products', label: 'SKUs', sub: true },
    { href: '/settings/toll-blending', label: 'Toll Blending' },
    { href: '/settings/about-page', label: 'About' },
    ...data.aboutPages.map((a) => ({ href: `/about/${a.id}`, label: a.title, sub: true })),
    { href: '/settings/contact', label: 'Contact' },
  ]);
  // The most specific menu item that matches the address.
  const current = $derived(nav.filter((n) => page.url.pathname === n.href || page.url.pathname.startsWith(n.href + '/')).sort((a, b) => b.href.length - a.href.length)[0]?.href);
</script>

<svelte:head><title>Tru-Blu Oil admin</title></svelte:head>

<div class="flex min-h-screen bg-slate-50 text-slate-900">
  <aside class="sticky top-0 flex h-screen w-56 shrink-0 flex-col bg-navy-deep text-white">
    <a href="/settings/site" class="px-5 py-6 text-lg font-bold tracking-tight">Tru-Blu <span class="text-sky">admin</span></a>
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
    <p class="mt-auto px-5 py-5 text-xs text-white/40">Saved in packages/admin/data/cms.db</p>
  </aside>
  <main class="min-w-0 flex-1 px-8 py-8">{@render children()}</main>
</div>
