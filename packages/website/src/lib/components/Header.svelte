<script lang="ts">
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { siteImage } from '#lib/content.ts';

  const logo = siteImage('logo');
  const nav = [
    { href: '/products', label: 'Products' },
    { href: '/toll-blending', label: 'Toll Blending' },
    { href: '/about', label: 'About Us' },
    { href: '/sales', label: 'Sales' },
    { href: '/contact', label: 'Contact Us' },
  ] as const;
  let open = $state(false);
</script>

<header class="absolute inset-x-0 top-0 z-20">
  <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-8">
    <a href={resolve('/')} aria-label="Tru Blu Oil home">
      {#if logo}
        <img src={logo} alt="Tru-Blu Lubrication Synergy" class="h-16 w-auto sm:h-24" />
      {:else}
        <span class="inline-flex flex-col items-center rounded-[50%] border-4 border-white bg-navy px-5 py-2 leading-none text-white shadow-lg">
          <span class="text-[9px] font-bold tracking-widest">LUBRICATION</span>
          <span class="font-display text-2xl font-black text-brand-red italic [text-shadow:1px_1px_0_#fff]"> TRU-BLU </span>
          <span class="text-[9px] font-bold tracking-widest">SYNERGY</span>
        </span>
      {/if}
    </a>

    <button class="text-white md:hidden" aria-label="Menu" aria-expanded={open} onclick={() => (open = !open)}>
      <svg class="size-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </button>

    <nav class="{open ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col bg-navy/95 md:static md:flex md:flex-row md:bg-transparent">
      {#each nav as item (item.href)}
        <a
          href={resolve(item.href)}
          onclick={() => (open = false)}
          class="px-5 py-3 font-display text-[15px] font-bold tracking-wide text-white uppercase [text-shadow:0_1px_3px_rgb(0_0_0/0.6)] hover:text-gold md:px-4"
          class:text-gold={page.url.pathname.startsWith(resolve(item.href))}
        >
          {item.label}
        </a>
      {/each}
    </nav>
  </div>
</header>
