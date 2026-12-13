<script lang="ts">
  import { resolve } from '$app/paths';
  import { aboutPages } from '#lib/about.ts';
  import { siteImage, topCategories } from '#lib/content.ts';
  import Icon from './Icon.svelte';

  const logo = siteImage('logo');
  const categories = topCategories();
  const company = [
    { href: resolve('/toll-blending'), label: 'Toll Blending' },
    { href: resolve('/about'), label: 'About Tru-Blu' },
    ...aboutPages.map((p) => ({ href: resolve('/about/[page]', { page: p.slug }), label: p.title })),
    { href: resolve('/contact'), label: 'Contact' },
  ];
</script>

<footer class="bg-navy-deep text-slate-300">
  <div class="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_1.4fr_1fr]">
    <div>
      {#if logo}<img src={logo} alt="Tru-Blu Lubrication Synergy" class="h-16 w-auto" />{/if}
      <p class="mt-5 max-w-sm text-sm leading-6 text-slate-400">
        Australian-owned lubricant blender since 1979, making automotive, industrial, marine and agricultural oils, greases and toll-blended private label products.
      </p>
      <ul class="mt-6 space-y-3 text-sm">
        <li>
          <a href="tel:+61397204400" class="flex items-center gap-3 hover:text-white"><Icon name="phone" class="size-4 text-accent" /> (03) 9720 4400</a>
        </li>
        <li>
          <a href="mailto:orders@trubluoil.com.au" class="flex items-center gap-3 hover:text-white"><Icon name="mail" class="size-4 text-accent" /> orders@trubluoil.com.au</a>
        </li>
        <li class="flex items-start gap-3"><Icon name="pin" class="mt-0.5 size-4 shrink-0 text-accent" /> 6 Dunlop Court, Bayswater VIC 3153</li>
      </ul>
    </div>

    <div>
      <h2 class="font-display text-sm font-semibold tracking-wider text-white uppercase">Products</h2>
      <ul class="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
        {#each categories as c (c.slug)}
          <li><a href={resolve('/products/[...path]', { path: c.slug })} class="hover:text-white">{c.name}</a></li>
        {/each}
      </ul>
    </div>

    <div>
      <h2 class="font-display text-sm font-semibold tracking-wider text-white uppercase">Company</h2>
      <ul class="mt-5 space-y-2.5 text-sm">
        {#each company as l (l.href)}
          <li><a href={l.href} class="hover:text-white">{l.label}</a></li>
        {/each}
      </ul>
    </div>
  </div>

  <div class="border-t border-white/10">
    <div class="container-x flex flex-col gap-2 py-6 text-xs text-slate-500 sm:flex-row sm:justify-between">
      <p>© {new Date().getFullYear()} Tru-Blu Oil Australia Pty Ltd</p>
      <p>ISO 9001 · ISO 14001 · ISO 45001 certified</p>
    </div>
  </div>
</footer>
