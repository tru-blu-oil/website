<script lang="ts">
  // Downloads, as a list: each has its label, then its PDF beside a drop area (dropping a PDF replaces it). Add makes
  // a new one. Everything applies when the form is saved.
  import FileField from './FileField.svelte';
  let { documents }: { documents: { id: string; label: string; file: string }[] } = $props();
  let added = $derived(documents ? ([] as number[]) : []);
  let deleting = $derived(documents ? ([] as string[]) : []);
  let next = 0;
  const PDF = 'application/pdf,.pdf';
</script>

<section class="panel grid content-start gap-3">
  <h2 class="text-sm font-semibold text-slate-700">Downloads</h2>
  {#each documents as d (d.id)}
    {@const gone = deleting.includes(d.id)}
    <div class="grid gap-2 rounded-lg border border-slate-200 bg-slate-50/60 p-3 {gone ? 'opacity-40' : ''}">
      {#if gone}<input type="hidden" name="remove_doc_{d.id}" value="on" />{/if}
      <label class="field"><span>Label</span><input name="doc_label_{d.id}" value={d.label} class="input" /></label>
      <FileField name="doc_file_{d.id}" file={d.file} accept={PDF} removable={false} />
      <button
        type="button"
        class="btn min-w-16 justify-self-end px-3 py-1.5 text-xs {gone ? 'btn-quiet' : 'bg-accent text-white hover:bg-accent/85'}"
        onclick={() => (deleting = gone ? deleting.filter((x) => x !== d.id) : [...deleting, d.id])}
      >
        {gone ? 'Undo' : 'Delete'}
      </button>
    </div>
  {/each}
  {#each added as key (key)}
    <div class="grid gap-2 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
      <input type="hidden" name="new_doc" value={key} />
      <label class="field">
        <span>Label <span class="hint">optional: the file name is used if empty</span></span><input name="new_doc_label_{key}" class="input" />
      </label>
      <FileField name="new_doc_file_{key}" accept={PDF} />
      <button type="button" class="btn justify-self-end bg-accent px-3 py-1.5 text-xs text-white hover:bg-accent/85" onclick={() => (added = added.filter((k) => k !== key))}>
        Delete
      </button>
    </div>
  {/each}
  {#if !documents.length && !added.length}<p class="hint">No downloads yet.</p>{/if}
  <button type="button" class="btn justify-self-end btn-primary px-3 py-1.5 text-xs" onclick={() => (added = [...added, ++next])}>Add download</button>
</section>
