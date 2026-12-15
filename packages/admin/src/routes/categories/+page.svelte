<script lang="ts">
  import MoveButtons from '#lib/components/MoveButtons.svelte';
  import { enhance } from '$app/forms';
  import { goto } from '$app/navigation';
  import CountBadge from '#lib/components/CountBadge.svelte';
  import ConfirmDelete from '#lib/components/ConfirmDelete.svelte';
  let { data } = $props();
  // The whole row opens the item; its own buttons and links still do their own thing. The name link stays for keyboards.
  const open = (e: MouseEvent, href: string) => {
    if (!(e.target as Element).closest('a, button, input, form')) goto(href);
  };
  let filter = $state('');
  const shown = $derived(data.categories.filter((c) => `${c.name} ${c.slug} ${c.sub_names ?? ''}`.toLowerCase().includes(filter.trim().toLowerCase())));
</script>

<div class="flex flex-wrap items-center justify-between gap-4">
  <h1 class="text-2xl font-bold">Categories <span class="text-base font-normal text-slate-500">{shown.length} of {data.categories.length}</span></h1>
  <div class="flex gap-3">
    <input type="search" bind:value={filter} placeholder="Filter by name or sub category" class="input w-72" />
    <a href="/categories/new" class="btn btn-primary">New category</a>
  </div>
</div>

<div class="mt-6 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
  <table class="w-full text-left text-sm">
    <thead class="bg-slate-100 text-xs tracking-wide text-slate-500 uppercase">
      <tr>
        <th class="w-16 px-4 py-3"></th><th class="px-4 py-3">Name</th><th class="px-4 py-3">Sub categories</th><th class="w-px px-4 py-3">
          <span class="sr-only">Order and delete</span>
        </th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-100">
      {#each shown as c, i (c.id)}
        <tr class="cursor-pointer hover:bg-slate-50" onclick={(e) => open(e, `/categories/${c.id}`)}>
          <td class="px-4 py-2">
            <!-- The product count sits on the picture's corner, beside the name, like the count on an app icon. -->
            <div class="relative w-fit">
              <span class="absolute -top-2 -right-2 z-10 rounded-full ring-2 ring-white" title="{c.products} products"><CountBadge count={c.products} /></span>
              {#if c.tile ?? c.banner}<img src="/files/{c.tile ?? c.banner}" alt="" loading="lazy" class="size-10 rounded object-cover" />{:else}<div
                  class="size-10 rounded bg-slate-100"
                ></div>{/if}
            </div>
          </td>
          <td class="px-4 py-2">
            <a href="/categories/{c.id}" class="font-semibold text-navy hover:underline">{c.name}</a>
            <div class="text-xs text-slate-400">{c.slug}</div>
          </td>
          <td class="px-4 py-2 text-xs text-slate-600">{c.sub_names ?? '—'}</td>
          <td class="px-4 py-2">
            <!-- Hidden while filtering, when the neighbours on screen aren't the real ones. -->
            <div class="flex items-center justify-end gap-1">
              {#if !filter.trim()}
                <form method="POST" action="?/move" use:enhance>
                  <input type="hidden" name="id" value={c.id} />
                  <MoveButtons first={i === 0} last={i === shown.length - 1} label={c.name} />
                </form>
              {/if}
              <ConfirmDelete
                action="/categories/{c.id}?/delete"
                name="{c.name} and its sub categories"
                class="btn min-w-16 bg-accent px-3 py-1.5 text-xs text-white hover:bg-accent/85"
              />
            </div>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
