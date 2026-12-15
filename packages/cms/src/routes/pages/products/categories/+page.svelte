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
</script>

<div class="page-head"><h1>Categories <span class="text-base font-normal text-slate-500">{data.categories.length}</span></h1></div>

<div class="table-card mt-6">
  <table class="table">
    <thead>
      <tr>
        <th class="thumb"><span class="sr-only">Picture</span></th><th class="w-full">Name</th><th class="w-px">
          <span class="sr-only">Order and delete</span>
        </th>
      </tr>
    </thead>
    <tbody>
      {#each data.categories as c, i (c.id)}
        <tr class="cursor-pointer hover:bg-slate-50" onclick={(e) => open(e, `/pages/products/categories/${c.id}`)}>
          <td>
            <!-- The product count sits on the picture's corner, beside the name, like the count on an app icon. -->
            <div class="relative w-fit">
              <span class="absolute -top-1.5 -right-1.5 z-10 rounded-full ring-2 ring-white" title="{c.products} products"><CountBadge count={c.products} /></span>
              {#if c.tile ?? c.banner}<img src="/files/{c.tile ?? c.banner}" alt="" loading="lazy" class="size-10 rounded object-cover" />{:else}<div
                  class="size-10 rounded bg-slate-100"
                ></div>{/if}
            </div>
          </td>
          <td>
            <a href="/pages/products/categories/{c.id}" class="font-semibold text-navy hover:underline">{c.name}</a>
            <div class="text-xs text-slate-400">{c.slug}</div>
          </td>
          <td>
            <div class="flex items-center justify-end gap-1">
              <form method="POST" action="?/move" use:enhance>
                <input type="hidden" name="id" value={c.id} />
                <MoveButtons first={i === 0} last={i === data.categories.length - 1} label={c.name} />
              </form>
              <ConfirmDelete action="/pages/products/categories/{c.id}?/delete" name="{c.name} and its sub categories" class="btn-sm btn-delete btn" />
            </div>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
<div class="table-foot">
  <p class="hint">Order and deletions apply straight away. This order is used for the website's Products page, menu and footer.</p>
  <a href="/pages/products/categories/new" class="btn-sm btn shrink-0 btn-primary">Add category</a>
</div>
