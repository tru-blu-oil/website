<script lang="ts">
  import { resolve } from '$app/paths';
  import { fileUrl } from '#lib/catalog.ts';
  import { site } from '#lib/site.ts';
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';
  import { breadcrumbs, jsonLd } from '#lib/seo.ts';

  type Crumb = { href?: string; label: string };
  let { title, image, crumbs = [], label, children }: { title: string; image?: string; crumbs?: Crumb[]; label?: string; children?: Snippet } = $props();
  const bg = $derived(image ?? fileUrl(site.banner));
  const trail = $derived([{ href: resolve('/'), label: 'Home' }, ...crumbs]);
</script>

<svelte:head>{@html jsonLd(breadcrumbs(trail))}</svelte:head>

<!-- One height for every banner from tablet up (the tallest: a title plus an intro or the search box), so titles line up across pages. -->
<section class="relative isolate z-20 bg-navy-deep pt-20 sm:min-h-121">
  <!-- On phones the photo fills only a 2:1 area behind the breadcrumbs and title, then fades into navy, so a
       wide panorama isn't blown up to the banner's full height; from tablet up it fills the banner. -->
  {#if bg}<img src={bg} alt="" class="absolute inset-x-0 top-20 -z-10 aspect-[2/1] w-full object-cover object-right opacity-60 sm:inset-y-0 sm:aspect-auto sm:h-full" />{/if}
  <div class="absolute inset-x-0 top-20 -z-10 aspect-[2/1] bg-linear-to-b from-transparent via-transparent to-navy-deep sm:hidden"></div>
  <div class="absolute inset-0 -z-10 bg-linear-to-r from-navy-deep via-navy/85 to-navy/30"></div>
  <div class="container-x py-14 sm:py-20">
    <nav aria-label="Breadcrumb">
      <ol class="flex flex-wrap items-center gap-1.5 text-sm text-white/70">
        {#each trail as c, i (i)}
          {#if i > 0}<li aria-hidden="true"><Icon name="chevronRight" class="size-3.5 opacity-60" /></li>{/if}
          <li>
            {#if c.href && i < trail.length - 1}<a href={c.href} class="hover:text-white">{c.label}</a>{:else}<span class="text-white" aria-current="page">{c.label}</span>{/if}
          </li>
        {/each}
      </ol>
    </nav>
    {#if label}<p class="mt-6 label !text-sky">{label}</p>{/if}
    <h1 class="mt-3 max-w-3xl font-display text-3xl leading-tight font-bold text-white sm:text-5xl">{title}</h1>
    <span class="mt-5 block h-1 w-16 rounded-full bg-accent"></span>
    {@render children?.()}
  </div>
</section>
