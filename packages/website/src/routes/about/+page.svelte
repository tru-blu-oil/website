<script lang="ts">
  import { resolve } from '$app/paths';
  import { aboutPages } from '#lib/about.ts';
  import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
  import PageHero from '#lib/components/PageHero.svelte';
</script>

<svelte:head><title>About Us – Tru Blu Oil</title></svelte:head>

<PageHero title="About Us" variant="page" />
<Breadcrumbs items={[{ label: 'About Us' }]} />
<div class="prose-tb mx-auto max-w-[1200px] px-[15px]">
  <h1>About Us</h1>
  <ul class="!list-none">
    {#each aboutPages as p (p.slug)}
      <li><a href={resolve('/about/[page]', { page: p.slug })}>{p.title}</a></li>
    {/each}
  </ul>
</div>
