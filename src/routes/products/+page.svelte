<script lang="ts">
	import { resolve } from '$app/paths';
	import { categoryBanner, topCategories } from '#lib/content.ts';
	import PageHero from '#lib/components/PageHero.svelte';
	import Tiles from '#lib/components/Tiles.svelte';

	const items = topCategories().map((c) => ({
		href: resolve('/category/[slug]', { slug: c.slug }),
		label: c.name,
		image: categoryBanner(c.slug)
	}));
</script>

<svelte:head><title>Products – Tru Blu Oil</title></svelte:head>

<PageHero title="Products" />
<div class="mx-auto max-w-7xl px-4 py-10 sm:px-8">
	<Tiles {items} />
</div>
