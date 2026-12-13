<script lang="ts">
  import './layout.css';
  import { resolve } from '$app/paths';
  import Header from '#lib/components/Header.svelte';
  import { siteImage } from '#lib/content.ts';
  import type { LayoutProps } from './$types';

  let { children }: LayoutProps = $props();
  const favicon = siteImage('favicon');
  const links = [
    { href: '/', label: 'Home' },
    { href: '/products', label: 'Products' },
    { href: '/toll-blending', label: 'Toll Blending' },
    { href: '/about', label: 'About Us' },
    { href: '/contact', label: 'Contact Us' },
  ] as const;
</script>

<svelte:head>
  {#if favicon}<link rel="icon" href={favicon} />{/if}
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;900&family=Open+Sans:wght@400;600;700&display=swap" />
</svelte:head>

<div class="flex min-h-screen flex-col font-sans text-[14px] leading-[21px] text-ink">
  <Header />
  <main class="flex-1 pb-[50px]">{@render children()}</main>
  <footer class="bg-navy-dark px-4 pt-[15px] pb-[30px] text-center">
    <nav class="flex flex-wrap justify-center pt-[17px] text-[13px] leading-[12px]">
      {#each links as l (l.href)}
        <a href={resolve(l.href)} class="border-r border-white/40 px-[31.5px] text-white/90 last:border-0">{l.label}</a>
      {/each}
    </nav>
    <p class="mt-[28px] leading-[23.8px] text-white/80">
      © {new Date().getFullYear()} Tru Blu Oil :: 6 Dunlop Court, Bayswater, Victoria, AUSTRALIA 3153 :: +61 3 9720 4400
    </p>
  </footer>
</div>
