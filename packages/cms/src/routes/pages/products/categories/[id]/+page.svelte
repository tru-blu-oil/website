<script lang="ts">
  import CountBadge from '#lib/components/CountBadge.svelte';
  import MoveButtons from '#lib/components/MoveButtons.svelte';
  import FileField from '#lib/components/FileField.svelte';
  import Notice from '#lib/components/Notice.svelte';
  import SaveBar from '#lib/components/SaveBar.svelte';
  import Tabs from '#lib/components/Tabs.svelte';
  import { slugify } from '#lib/slug.ts';
  import SlugInput from '#lib/components/SlugInput.svelte';

  let { data, form } = $props();
  const c = $derived(data.category);
  // Sub categories in their new order, and those to delete; both apply on Save and start again on reload.
  // New rows (no id yet) join the list with Add; their slug follows the name until edited.
  // The category's name, for its slug button.
  let catName = $derived(data.category?.name ?? '');
  let deleting = $derived(data.subs ? ([] as string[]) : []);
  let added = 0;
  // A class, so each row's name and slug stay reactive inside the derived list (for the slug button). A new row's slug
  // follows its name until it's edited by hand.
  class Row {
    id?: string;
    key: string;
    name = $state('');
    slug = $state('');
    products?: number;
    slugTouched = false;
    constructor(x?: { id: string; name: string; slug: string; products?: number }) {
      this.key = x ? String(x.id) : `new-${++added}`;
      if (x) ({ id: this.id, name: this.name, slug: this.slug, products: this.products } = x);
    }
  }
  let subs = $derived<Row[]>(data.subs.map((x) => new Row(x)));
  const add = () => (subs = [...subs, new Row()]);
  const move = (i: number, by: number) => (subs = subs.map((x, n) => (n === i ? subs[i + by] : n === i + by ? subs[i] : x)));
</script>

<svelte:head><title>{c?.name ?? 'New category'} – Tru-Blu Oil CMS</title></svelte:head>

<!-- A fresh form for each item: going from one to another in the menu must not keep the last one's editors or files. -->
{#key c?.id}
  <div class="page-head"><h1>{c?.name ?? 'New category'}</h1></div>
  <Notice error={form?.error} />

  <form method="POST" action="?/save" enctype="multipart/form-data" class="mt-6 grid gap-6">
    {#snippet main()}
      <section class="panel grid gap-4 sm:grid-cols-2">
        <label class="field"><span>Name</span><input name="name" bind:value={catName} required class="input" /></label>
        <label class="field"><span>Slug <span class="hint">the web address</span></span><SlugInput name="slug" value={c?.slug ?? ''} from={catName} required /></label>
        <label class="field"><span>Label <span class="hint">small line above the name</span></span><input name="label" value={c?.label ?? 'Category'} class="input" /></label>
        <label class="field sm:col-span-2">
          <span>Search engine description <span class="hint">optional</span></span><textarea name="description" rows="2" class="input">{c?.description ?? ''}</textarea>
        </label>
      </section>
    {/snippet}
    {#snippet subCategories()}
      <section class="panel">
        <div class="table-card">
          <table class="table">
            <thead>
              <tr>
                <th>Name</th><th>Slug</th><th class="w-px">
                  <span class="sr-only">Order and delete</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {#each subs as s, i (s.key)}
                {@const gone = deleting.includes(s.key)}
                <tr class={gone ? 'opacity-40' : ''}>
                  {#if s.id}
                    <td>
                      <input type="hidden" name="sub_sort_{s.id}" value={i} />
                      {#if gone}<input type="hidden" name="sub_remove_{s.id}" value="on" />{/if}
                      <!-- The product count sits on the name box's corner, like the count on an app icon. -->
                      <div class="relative">
                        <input name="sub_name_{s.id}" bind:value={s.name} class="input" aria-label="Name" />
                        <span class="absolute -top-1.5 -right-1.5 rounded-full ring-2 ring-white" title="{s.products ?? 0} products"><CountBadge count={s.products ?? 0} /></span>
                      </div>
                    </td>
                    <td><SlugInput name="sub_slug_{s.id}" bind:value={s.slug} from={s.name} label="Slug" /></td>
                  {:else}
                    <td>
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
                    <td>
                      <SlugInput name="sub_new_slug" bind:value={s.slug} from={s.name} label="New sub category slug" oninput={() => (s.slugTouched = true)} />
                    </td>
                  {/if}
                  <td>
                    <div class="flex items-center gap-1">
                      <MoveButtons first={i === 0} last={i === subs.length - 1} label={s.name || 'new sub category'} onmove={(by) => move(i, by)} />
                      <button
                        type="button"
                        class="btn-sm btn min-w-16 {gone ? 'btn-quiet' : 'btn-delete'}"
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
        </div>
        <div class="table-foot">
          <p class="hint">New rows, order and deletions apply when you press Save. Deleting a sub category takes its products off it; the products themselves stay.</p>
          <button type="button" class="btn-sm btn shrink-0 btn-primary" onclick={add}>Add sub category</button>
        </div>
      </section>
    {/snippet}
    {#snippet assets()}
      <section class="panel grid content-start gap-x-6 gap-y-4 lg:grid-cols-2">
        <FileField name="banner" label="Banner" hint="1920×640" file={c?.banner} accept="image/*" />
        <FileField name="tile" label="Tile" hint="optional; the banner is used if empty" file={c?.tile} accept="image/*" />
      </section>
    {/snippet}
    <Tabs
      tabs={[
        { label: 'Main', content: main },
        { label: 'Sub categories', content: subCategories },
        { label: 'Assets', content: assets },
      ]}
    />

    <SaveBar deleteName={c ? `${c.name} and its sub categories` : undefined} />
  </form>
{/key}
