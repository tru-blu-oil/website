<script lang="ts">
  import { PAGES } from '#lib/settings.ts';
</script>

<h1 class="text-2xl font-bold">Page Data</h1>
<p class="mt-1 text-sm text-slate-500">Headings, labels and short text on each page, as in each folder's 01-data.yaml.</p>
<div class="mt-6 divide-y divide-slate-100 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
  {#each Object.entries(PAGES) as [key, title] (key)}
    {#if key !== 'site'}<a href="/settings/{key}" class="block px-5 py-3 font-semibold text-navy hover:bg-slate-50">{title}</a>{/if}
  {/each}
</div>
