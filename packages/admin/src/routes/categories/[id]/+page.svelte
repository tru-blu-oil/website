<script lang="ts">
  import CountBadge from '#lib/components/CountBadge.svelte';
  import MoveButtons from '#lib/components/MoveButtons.svelte';
  import FileField from '#lib/components/FileField.svelte';
  import Notice from '#lib/components/Notice.svelte';
  import SaveBar from '#lib/components/SaveBar.svelte';
  import { slugify } from '#lib/slug.ts';

  let { data, form } = $props();
  const c = $derived(data.category);
  // Sub categories in their new order, and those to delete; both apply on Save and start again on reload.
  // New rows (no id yet) join the list with Add; their slug follows the name until edited.
  type Row = { id?: string; key: string; name: string; slug: string; products?: number; slugTouched?: boolean };
  let subs = $derived<Row[]>(data.subs.map((x) => ({ ...x, key: String(x.id) })));
  let deleting = $derived(data.subs ? ([] as string[]) : []);
  let added = 0;
  // A class, so a new row's name and slug stay reactive inside the derived list.
  class NewRow {
    key = `new-${++added}`;
    name = $state('');
    slug = $state('');
    slugTouched = false;
  }
  const add = () => (subs = [...subs, new NewRow()]);
  const move = (i: number, by: number) => (subs = subs.map((x, n) => (n === i ? subs[i + by] : n === i + by ? subs[i] : x)));
</script>

<svelte:head><title>{c?.name ?? 'New category'} – Tru-Blu Oil admin</title></svelte:head>

<!-- A fresh form for each item: going from one to another in the menu must not keep the last one's editors or files. -->
{#key c?.id}
  <a href="/categories" class="text-sm text-slate-500 hover:text-navy">← Categories</a>
  <h1 class="mt-2 text-2xl font-bold">{c?.name ?? 'New category'}</h1>
  <Notice error={form?.error} />

  <form method="POST" action="?/save" enctype="multipart/form-data" class="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
    <div class="grid content-start gap-6">
      <section class="panel grid gap-4 sm:grid-cols-2">
        <label class="field"><span>Name</span><input name="name" value={c?.name ?? ''} required class="input" /></label>
        <label class="field"><span>Slug <span class="hint">the web address</span></span><input name="slug" value={c?.slug ?? ''} required class="input font-mono" /></label>
        <label class="field"><span>Label <span class="hint">small line above the name</span></span><input name="label" value={c?.label ?? 'Category'} class="input" /></label>
        <label class="field"><span>Order <span class="hint">lower comes first</span></span><input type="number" name="sort" value={c?.sort ?? 0} class="input" /></label>
        <label class="field sm:col-span-2">
          <span>Search engine description <span class="hint">optional</span></span><textarea name="description" rows="2" class="input">{c?.description ?? ''}</textarea>
        </label>
      </section>

      <section class="panel">
        <h2 class="text-sm font-semibold text-slate-700">Sub categories</h2>
        <table class="mt-3 w-full text-left text-sm">
          <thead class="text-xs tracking-wide text-slate-500 uppercase">
            <tr>
              <th class="py-2 pr-2">Name</th><th class="py-2 pr-2">Slug</th><th class="w-px py-2">
                <span class="sr-only">Order and delete</span>
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            {#each subs as s, i (s.key)}
              {@const gone = deleting.includes(s.key)}
              <tr class={gone ? 'opacity-40' : ''}>
                {#if s.id}
                  <td class="py-2 pr-2">
                    <input type="hidden" name="sub_sort_{s.id}" value={i} />
                    {#if gone}<input type="hidden" name="sub_remove_{s.id}" value="on" />{/if}
                    <!-- The product count sits on the name box's corner, like the count on an app icon. -->
                    <div class="relative">
                      <input name="sub_name_{s.id}" value={s.name} class="input" aria-label="Name" />
                      <span class="absolute -top-2 -right-2 rounded-full ring-2 ring-white" title="{s.products ?? 0} products"><CountBadge count={s.products ?? 0} /></span>
                    </div>
                  </td>
                  <td class="py-2 pr-2"><input name="sub_slug_{s.id}" value={s.slug} class="input font-mono" aria-label="Slug" /></td>
                {:else}
                  <td class="py-2 pr-2">
                    <input type="hidden" name="sub_new_sort" value={i} />
                    <!-- svelte-ignore a11y_autofocus -->
                    <input
                      name="sub_new_name"
                      bind:value={s.name}
                      oninput={() => !s.slugTouched && (s.slug = slugify(s.name))}
                      placeholder="New sub category"
                      class="input"
                      aria-label="New sub category name"
                      autofocus
                    />
                  </td>
                  <td class="py-2 pr-2">
                    <input name="sub_new_slug" bind:value={s.slug} oninput={() => (s.slugTouched = true)} class="input font-mono" aria-label="New sub category slug" />
                  </td>
                {/if}
                <td class="py-2">
                  <div class="flex items-center gap-1">
                    <MoveButtons first={i === 0} last={i === subs.length - 1} label={s.name || 'new sub category'} onmove={(by) => move(i, by)} />
                    <button
                      type="button"
                      class="btn min-w-16 px-3 py-1.5 text-xs {gone ? 'btn-quiet' : 'bg-accent text-white hover:bg-accent/85'}"
                      onclick={() => (s.id ? (deleting = gone ? deleting.filter((x) => x !== s.key) : [...deleting, s.key]) : (subs = subs.filter((x) => x !== s)))}
                    >
                      {gone ? 'Undo' : 'Delete'}
                    </button>
                  </div>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
        <div class="mt-3 flex items-start justify-between gap-4">
          <p class="hint">New rows, order and deletions apply when you press Save. Deleting a sub category takes its products off it; the products themselves stay.</p>
          <button type="button" class="btn shrink-0 btn-primary px-3 py-1.5 text-xs" onclick={add}>Add sub category</button>
        </div>
      </section>
    </div>

    <section class="panel grid content-start gap-4">
      <FileField name="banner" label="Banner" hint="1920×640" file={c?.banner} accept="image/*" />
      <FileField name="tile" label="Tile" hint="optional; the banner is used if empty" file={c?.tile} accept="image/*" />
    </section>

    <SaveBar back="/categories" deleteLabel={c ? `Delete ${c.name} and its sub categories` : undefined} />
  </form>
{/key}
