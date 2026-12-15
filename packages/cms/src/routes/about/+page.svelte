<script lang="ts">
  let { data } = $props();
</script>

<div class="flex items-center justify-between gap-4">
  <h1 class="text-2xl font-bold">About pages</h1>
  <a href="/about/new" class="btn btn-primary">New page</a>
</div>
<div class="mt-6 divide-y divide-slate-100 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
  {#each data.pages as p (p.id)}
    <a href="/about/{p.id}" class="block px-5 py-3 hover:bg-slate-50">
      <span class="font-semibold text-navy">{p.title}</span> <span class="text-xs text-slate-400">/about/{p.slug}</span>
    </a>
  {/each}
</div>
