<script lang="ts">
  import Documents from '#lib/components/Documents.svelte';
  import Notice from '#lib/components/Notice.svelte';
  import RichText from '#lib/components/RichText.svelte';
  import SaveBar from '#lib/components/SaveBar.svelte';

  let { data, form } = $props();
  const a = $derived(data.about);
</script>

<svelte:head><title>{a?.title ?? 'New page'} – Tru-Blu Oil admin</title></svelte:head>

<!-- A fresh form for each item: going from one to another in the menu must not keep the last one's editors or files. -->
{#key a?.id}
  <a href="/about" class="text-sm text-slate-500 hover:text-navy">← About pages</a>
  <h1 class="mt-2 text-2xl font-bold">{a?.title ?? 'New page'}</h1>
  <Notice error={form?.error} />

  <form method="POST" action="?/save" enctype="multipart/form-data" class="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
    <div class="grid content-start gap-6">
      <section class="panel grid gap-4 sm:grid-cols-2">
        <label class="field"><span>Title</span><input name="title" value={a?.title ?? ''} required class="input" /></label>
        <label class="field"><span>Slug <span class="hint">the web address</span></span><input name="slug" value={a?.slug ?? ''} required class="input font-mono" /></label>
        <label class="field"><span>Label <span class="hint">small line above the title</span></span><input name="label" value={a?.label ?? 'About Tru-Blu'} class="input" /></label>
        <label class="field"><span>Order <span class="hint">lower comes first</span></span><input type="number" name="sort" value={a?.sort ?? 0} class="input" /></label>
        <label class="field sm:col-span-2">
          <span>Search engine description <span class="hint">optional</span></span><textarea name="seo_description" rows="2" class="input">{a?.seo_description ?? ''}</textarea>
        </label>
      </section>
      <section class="panel grid gap-2">
        <h2 class="text-sm font-semibold text-slate-700">Content</h2>
        <RichText name="content" value={a?.content} />
      </section>
    </div>
    <Documents documents={data.documents} />
    <SaveBar back="/about" deleteLabel={a ? `Delete ${a.title}` : undefined} />
  </form>
{/key}
