<script lang="ts">
	import { resolve } from '$app/paths';
	import { categoryBanner, listing, placePath, productImage } from '#lib/content.ts';
	import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
	import PageHero from '#lib/components/PageHero.svelte';
	import Tiles from '#lib/components/Tiles.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const place = $derived(data.place);
	const here = $derived(place.spec ?? place.sub ?? place.category);
	const intro = $derived(place.spec ? place.spec.description : (place.sub ?? place.category).intro);
	const crumbs = $derived([
		{ href: resolve('/products'), label: 'Products' },
		...[
			{ category: place.category },
			place.sub && { category: place.category, sub: place.sub },
			place.spec && place
		]
			.filter((p) => !!p)
			.map((p) => ({
				href: resolve('/products/[...path]', { path: placePath(p) }),
				label: (p.spec ?? p.sub ?? p.category).name
			}))
	]);
	const items = $derived.by(() => {
		const { subs, specs, products } = listing(place);
		const at = (extra: object) =>
			resolve('/products/[...path]', { path: placePath({ ...place, ...extra }) });
		return [
			...subs.map((sub) => ({ href: at({ sub }), label: sub.name })),
			...specs.map((spec) => ({ href: at({ spec }), label: spec.name })),
			...products.map((p) => ({
				href: resolve('/product/[slug]', { slug: p.slug }),
				label: p.name,
				image: productImage(p)
			}))
		];
	});
</script>

<svelte:head><title>{here.name} – Tru Blu Oil</title></svelte:head>

<PageHero title={here.name} image={categoryBanner(place.category)} />
<Breadcrumbs items={crumbs.map((c, i) => (i === crumbs.length - 1 ? { label: c.label } : c))} />
<div class="mx-auto max-w-7xl px-4 py-8 sm:px-8">
	{#if intro}
		<div class="prose-tb mb-8 max-w-4xl">{@html intro}</div>
	{/if}
	<Tiles {items} />
</div>
