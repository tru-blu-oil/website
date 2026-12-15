<script lang="ts">
  import { afterNavigate } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { fileUrl } from '#lib/catalog.ts';
  import { site } from '#lib/site.ts';
  import Icon from './Icon.svelte';

  // On the home page the header floats over the hero until you scroll.
  let { overlay = false }: { overlay?: boolean } = $props();

  const logo = fileUrl(site.logo);
  const nav = [
    { href: resolve('/products'), label: 'Products' },
    { href: resolve('/toll-blending'), label: 'Toll Blending' },
    { href: resolve('/about'), label: 'About' },
    { href: resolve('/contact'), label: 'Contact' },
  ];

  let open = $state(false);
  let scrollY = $state(0);
  const solid = $derived(!overlay || scrollY > 40 || open);
  const active = (href: string) =>
    page.url.pathname === href ||
    page.url.pathname.startsWith(href + '/') ||
    // Category pages belong to Products.
    (href === resolve('/products') && !!page.route.id?.startsWith('/categories'));

  afterNavigate(() => (open = false));
</script>

<svelte:window bind:scrollY />

<header class="fixed inset-x-0 top-0 z-40 transition-colors duration-300 {solid ? 'bg-white/90 shadow-sm ring-1 ring-slate-200/70 backdrop-blur-md' : 'bg-transparent'}">
  <div class="container-x flex h-20 items-center gap-6">
    <!-- From lg up the logo is taller than the bar and hangs below it. -->
    <a href={resolve('/')} class="shrink-0 self-start pt-2" aria-label="Tru-Blu Oil home">
      {#if logo}<img src={logo} alt="Tru-Blu Lubrication Synergy" class="h-16 w-auto drop-shadow-md lg:h-28" />{/if}
    </a>

    <nav class="ml-auto hidden items-center gap-1 lg:flex" aria-label="Main">
      {#each nav as item (item.href)}
        <a
          href={item.href}
          class="relative flex items-center gap-1 rounded-full px-4 py-2 font-display text-sm font-semibold transition {solid
            ? 'text-ink hover:bg-slate-100'
            : 'text-white hover:bg-white/15'} {active(item.href) ? (solid ? 'text-navy' : '') : ''}"
          aria-current={active(item.href) ? 'page' : undefined}
        >
          {item.label}
          {#if active(item.href)}<span class="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-accent"></span>{/if}
        </a>
      {/each}
    </nav>

    <div class="ml-auto flex items-center gap-2 lg:ml-2">
      <a
        href={resolve('/products') + '#search'}
        class="grid size-10 place-items-center rounded-full transition {solid ? 'text-ink hover:bg-slate-100' : 'text-white hover:bg-white/15'}"
        aria-label="Search products"
      >
        <Icon name="search" />
      </a>
      <a href={site.phoneHref} class="btn hidden btn-primary !px-5 !py-2.5 sm:inline-flex">
        <Icon name="phone" class="size-4" />
        {site.phone.local}
      </a>
      <button
        class="grid size-10 place-items-center rounded-full lg:hidden {solid ? 'text-ink' : 'text-white'}"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        onclick={() => (open = !open)}
      >
        <Icon name={open ? 'close' : 'menu'} class="size-6" />
      </button>
    </div>
  </div>

  {#if open}
    <nav class="max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-slate-200 bg-white lg:hidden" aria-label="Mobile">
      <div class="container-x divide-y divide-slate-100 py-2">
        {#each nav as item (item.href)}
          <a href={item.href} class="block py-4 font-display font-semibold text-ink">{item.label}</a>
        {/each}
        <a href={site.phoneHref} class="my-4 btn btn-primary"><Icon name="phone" class="size-4" /> Call {site.phone.local}</a>
      </div>
    </nav>
  {/if}
</header>
