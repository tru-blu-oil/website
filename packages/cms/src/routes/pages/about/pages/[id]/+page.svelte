<script lang="ts">
  import Documents from '#lib/components/Documents.svelte';
  import Notice from '#lib/components/Notice.svelte';
  import RichText from '#lib/components/RichText.svelte';
  import SaveBar from '#lib/components/SaveBar.svelte';
  import Tabs from '#lib/components/Tabs.svelte';
  import { slugify } from '#lib/slug.ts';

  let { data, form } = $props();
  const a = $derived(data.about);
  // A new page's slug follows its title until it's edited by hand (as for products).
  let title = $derived(data.about?.title ?? '');
  let slug = $derived(data.about?.slug ?? '');
  let slugTouched = $derived(!!data.about);
</script>

<svelte:head><title>{a?.title ?? 'New page'} – Tru-Blu Oil admin</title></svelte:head>

<!-- A fresh form for each item: going from one to another in the menu must not keep the last one's editors or files. -->
{#key a?.id}
  <div class="page-head"><h1>{a?.title ?? 'New page'}</h1></div>
  <Notice error={form?.error} />

  <form method="POST" action="?/save" enctype="multipart/form-data" class="mt-6 grid gap-6">
    {#snippet main()}
      <section class="panel grid gap-4 sm:grid-cols-2">
        <label class="field">
          <span>Title</span><input name="title" value={title} oninput={(e) => ((title = e.currentTarget.value), slugTouched || (slug = slugify(title)))} required class="input" />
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
        <label class="field"><span>Label <span class="hint">small line above the title</span></span><input name="label" value={a?.label ?? 'About Tru-Blu'} class="input" /></label>
        <label class="field">
          <span>Card title <span class="hint">on the About page; the title if blank</span></span><input name="card_title" value={a?.card_title ?? ''} class="input" />
        </label>
        <label class="field sm:col-span-2">
          <span>Card text <span class="hint">a sentence on the About page's card</span></span><textarea name="card_text" rows="2" class="input">{a?.card_text ?? ''}</textarea>
        </label>
        <label class="field sm:col-span-2">
          <span>Search engine description <span class="hint">optional</span></span><textarea name="seo_description" rows="2" class="input">{a?.seo_description ?? ''}</textarea>
        </label>
      </section>
    {/snippet}
    {#snippet content()}
      <section class="panel grid gap-2">
        <RichText name="content" value={a?.content} />
      </section>
    {/snippet}
    {#snippet downloads()}
      <Documents documents={data.documents} />
    {/snippet}
    <Tabs
      tabs={[
        { label: 'Main', content: main },
        { label: 'Content', content },
        { label: 'Downloads', content: downloads },
      ]}
    />
    <SaveBar back="/pages/about?tab=pages" deleteLabel={a ? `Delete ${a.title}` : undefined} />
  </form>
{/key}
