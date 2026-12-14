<script lang="ts">
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import PageHeader from '#lib/components/PageHeader.svelte';
  import SearchBox from '#lib/components/SearchBox.svelte';
  import { site } from '#lib/site.ts';
</script>

<svelte:head><title>Page not found – {site.name}</title></svelte:head>

<PageHeader title={page.status === 404 ? 'We couldn’t find that page' : 'Something went wrong'} crumbs={[{ label: String(page.status) }]} />
<section class="container-x max-w-2xl py-16 text-center">
  <p class="text-slate-600">The page may have moved. Search for a product, or head back to the product range.</p>
  <div class="mt-8"><SearchBox id="search-404" /></div>
  <a href={resolve('/products')} class="mt-8 btn btn-navy">Browse all products</a>
</section>
