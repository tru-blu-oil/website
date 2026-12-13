<script lang="ts">
  import { resolve } from '$app/paths';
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
  let scrollY = $state(0);
  // Like the old site: over the banner at the top, then a fixed translucent white bar.
  const stuck = $derived(scrollY > 120);
</script>

<svelte:window bind:scrollY />

<header class="inset-x-0 top-0 z-20 {stuck ? 'fixed h-[87px] border-b border-[#eaeaea] bg-white/80' : 'absolute'}">
  <div class="relative mx-auto flex max-w-[1200px] items-start justify-between px-[15px]">
    <a href={resolve('/')} aria-label="Tru Blu Oil home" class="mt-[17px] ml-[10px] shrink-0">
      {#if logo}<img src={logo} alt="Tru-Blu Lubrication Synergy" class="h-[70px] w-auto md:h-[110px]" />{/if}
    </a>

    <button class="mt-6 md:hidden {stuck ? 'text-[#333]' : 'text-white'}" aria-label="Menu" aria-expanded={open} onclick={() => (open = !open)}>
      <svg class="size-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
    </button>

    <nav class="{open ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col bg-navy/95 md:static md:-mr-[10px] md:flex md:flex-row md:bg-transparent">
      {#each nav as item (item.href)}
        <a
          href={resolve(item.href)}
          onclick={() => (open = false)}
          class="px-[25px] py-[19px] font-display text-[18px] leading-[45px] font-semibold uppercase md:py-[19px] {stuck
            ? 'text-white md:text-[#333]'
            : 'text-white [text-shadow:1px_0_0_#000,0_-1px_0_#000,0_1px_0_#000,-1px_0_0_#000]'}"
        >
          {item.label}
        </a>
      {/each}
    </nav>
  </div>
</header>
