<script lang="ts">
	import { resolve } from '$app/paths';
	import {
		categoryBanner,
		categoryPath,
		childCategories,
		md,
		productImage,
		productsIn
	} from '#lib/content.ts';
	import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
	import PageHero from '#lib/components/PageHero.svelte';
	import Tiles from '#lib/components/Tiles.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const c = $derived(data.category);
	const crumbs = $derived([
		{ href: resolve('/products'), label: 'Products' },
		...categoryPath(c.slug).map((x) => ({
			href: x.slug === c.slug ? undefined : resolve('/category/[slug]', { slug: x.slug }),
			label: x.name
		}))
	]);
	const items = $derived([
		...childCategories(c.slug).map((x) => ({
			href: resolve('/category/[slug]', { slug: x.slug }),
			label: x.name
		})),
		...productsIn(c.slug).map((p) => ({
			href: resolve('/product/[slug]', { slug: p.slug }),
			label: p.name,
			image: productImage(p)
		}))
	]);
</script>

<svelte:head><title>{c.name} – Tru Blu Oil</title></svelte:head>

<PageHero title={c.name} image={categoryBanner(c.slug)} />
<Breadcrumbs items={crumbs} />
<div class="mx-auto max-w-7xl px-4 py-8 sm:px-8">
	{#if c.intro}
		<div class="prose-tb mb-8 max-w-4xl">{@html md(c.intro)}</div>
	{/if}
	<Tiles {items} />
</div>
