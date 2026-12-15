<script lang="ts">
  import Documents from '#lib/components/Documents.svelte';
  import FileField from '#lib/components/FileField.svelte';
  import Notice from '#lib/components/Notice.svelte';
  import RichText from '#lib/components/RichText.svelte';
  import SaveBar from '#lib/components/SaveBar.svelte';
  import Tabs from '#lib/components/Tabs.svelte';
  import { SECTIONS } from '#lib/sections.ts';
  import { slugify } from '#lib/slug.ts';

  let { data, form } = $props();
  const p = $derived(data.product);
  // Reset when another product loads; a new product's slug follows its name until it's edited by hand.
  let name = $derived(data.product?.name ?? '');
  let slug = $derived(data.product?.slug ?? '');
  let slugTouched = $derived(!!data.product);
</script>

<svelte:head><title>{p?.name ?? 'New product'} – Tru-Blu Oil admin</title></svelte:head>

<!-- A fresh form for each item: going from one to another in the menu must not keep the last one's editors or files. -->
{#key p?.id}
  <div class="page-head"><h1>{p?.name ?? 'New product'}</h1></div>

  <Notice error={form?.error} />

  <form method="POST" action="?/save" enctype="multipart/form-data" class="mt-6 grid gap-6">
    {#snippet main()}
      <section class="panel grid gap-4 sm:grid-cols-2">
        <label class="field">
          <span>Name</span><input name="name" value={name} oninput={(e) => ((name = e.currentTarget.value), slugTouched || (slug = slugify(name)))} required class="input" />
        </label>
        <label class="field">
          <span>Slug <span class="hint">the web address</span></span><input
            name="slug"
            value={slug}
            oninput={(e) => ((slug = e.currentTarget.value), (slugTouched = true))}
            required
            class="input font-mono"
          />
        </label>
        <label class="field sm:col-span-2">
          <span>Search engine description <span class="hint">optional; made from the description if empty</span></span><textarea name="seo_description" rows="2" class="input"
            >{p?.seo_description ?? ''}</textarea
          >
        </label>
        <label class="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input type="checkbox" name="is_flagship" checked={!!p?.is_flagship} /> Flagship <span class="hint">listed first in its sub categories</span>
        </label>
      </section>
    {/snippet}
    {#snippet text()}
      {#each SECTIONS as [id, label] (id)}
        <section class="panel grid gap-2">
          <h2 class="text-sm font-semibold text-slate-700">{label}</h2>
          <RichText name={id} value={p?.[id]} />
        </section>
      {/each}
    {/snippet}
    {#snippet assets()}
      <div class="grid content-start gap-6 lg:grid-cols-2">
        <section class="panel grid content-start gap-4">
          <FileField name="image" label="Image" file={p?.image} accept="image/*" />
          <FileField name="msds" label="Material safety data sheet" file={p?.msds} accept="application/pdf" />
        </section>
        <Documents documents={data.documents} />
      </div>
    {/snippet}
    {#snippet listed()}
      <section class="panel grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <p class="hint sm:col-span-2 lg:col-span-3">One sub category at most in each category. Categories the product isn't in are greyed out.</p>
        <!-- One sub category at most per category: a product is never in two sub categories of the same category. -->
        {#each data.categories as c (c.id)}
          <label class="field">
            <span>{c.name}</span>
            <select name="places" class="input select-optional">
              <option value="">— Not listed —</option>
              {#each c.subs as s (s.id)}<option value={s.id} selected={data.places.includes(s.id)}>{s.name}</option>{/each}
            </select>
          </label>
        {/each}
      </section>
    {/snippet}
    <Tabs
      tabs={[
        { label: 'Main', content: main },
        { label: 'Text', content: text },
        { label: 'Assets', content: assets },
        { label: 'Listed under', content: listed },
      ]}
    />

    <SaveBar back="/pages/products/skus" deleteLabel={p ? `Delete ${p.name}` : undefined} />
  </form>
{/key}
