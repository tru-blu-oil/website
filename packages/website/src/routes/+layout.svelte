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

<div class="flex min-h-screen flex-col font-sans text-ink">
  <Header />
  <main class="flex-1">{@render children()}</main>
  <footer class="bg-navy-dark py-8 text-center text-sm text-white/80">
    <nav class="flex flex-wrap justify-center">
      {#each links as l, i (l.href)}
        {#if i > 0}<span class="text-white/40" aria-hidden="true">|</span>{/if}
        <a href={resolve(l.href)} class="px-6 text-white hover:text-gold">{l.label}</a>
      {/each}
    </nav>
    <p class="mt-4 px-4">
      © {new Date().getFullYear()} Tru Blu Oil :: 6 Dunlop Court, Bayswater, Victoria, AUSTRALIA 3153 :: <a href="tel:+61397204400" class="hover:text-gold">+61 3 9720 4400</a>
    </p>
  </footer>
</div>
