<script lang="ts">
  import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
  import PageHero from '#lib/components/PageHero.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<svelte:head><title>{data.page.title} – Tru Blu Oil</title></svelte:head>

<PageHero title={data.page.title} />
<Breadcrumbs items={[{ label: data.page.title }]} />
<!-- Our own copy of the old site's text, so it is rendered as-is. -->
<div class="prose-tb mx-auto max-w-[1200px] px-[15px]">{@html data.page.html}</div>
