<script lang="ts">
  // Downloads, as a list: each has its label, then its PDF beside a drop area (dropping a PDF replaces it). Add makes
  // a new one; ↑ ↓ set the order the website lists them in. Everything applies when the form is saved.
  import FileField from './FileField.svelte';
  import MoveButtons from './MoveButtons.svelte';
  let { documents }: { documents: { id: string; label: string; file: string }[] } = $props();
  // Saved downloads by id, new ones as new:<n>, in screen order; both start again when the page reloads.
  type Item = { key: string; doc?: { id: string; label: string; file: string } };
  let items = $derived<Item[]>(documents.map((doc) => ({ key: doc.id, doc })));
  let deleting = $derived(documents ? ([] as string[]) : []);
  let next = 0;
  const move = (i: number, by: number) => (items = items.map((x, n) => (n === i ? items[i + by] : n === i + by ? items[i] : x)));
  const PDF = 'application/pdf,.pdf';
</script>

<section class="panel grid content-start gap-3">
  <h2 class="text-sm font-semibold text-slate-700">Downloads</h2>
  {#each items as item, i (item.key)}
    {@const d = item.doc}
    {@const gone = deleting.includes(item.key)}
    {@const n = item.key.slice(4)}
    <div class="grid gap-2 rounded-lg border border-slate-200 bg-slate-50/60 p-3 {gone ? 'opacity-40' : ''}">
      <input type="hidden" name="doc_order" value={item.key} />
      {#if d}
        {#if gone}<input type="hidden" name="remove_doc_{d.id}" value="on" />{/if}
        <label class="field"><span>Label</span><input name="doc_label_{d.id}" value={d.label} class="input" /></label>
        <FileField name="doc_file_{d.id}" file={d.file} accept={PDF} removable={false} />
      {:else}
        <input type="hidden" name="new_doc" value={n} />
        <label class="field">
          <span>Label <span class="hint">optional: the file name is used if empty</span></span><input name="new_doc_label_{n}" class="input" />
        </label>
        <FileField name="new_doc_file_{n}" accept={PDF} />
      {/if}
      <div class="flex items-center justify-end gap-1">
        <MoveButtons first={i === 0} last={i === items.length - 1} label={d?.label || 'new download'} onmove={(by) => move(i, by)} />
        <button
          type="button"
          class="btn-sm btn min-w-16 {gone ? 'btn-quiet' : 'btn-delete'}"
          onclick={() => (d ? (deleting = gone ? deleting.filter((x) => x !== item.key) : [...deleting, item.key]) : (items = items.filter((x) => x !== item)))}
        >
          {gone ? 'Undo' : 'Delete'}
        </button>
      </div>
    </div>
  {/each}
  {#if !items.length}<p class="hint">No downloads yet.</p>{/if}
  <div class="table-foot mt-0">
    <p class="hint">Shown on the website in this order. Order, new downloads and deletions apply when you press Save.</p>
    <button type="button" class="btn-sm btn shrink-0 btn-primary" onclick={() => (items = [...items, { key: `new:${++next}` }])}>Add download</button>
  </div>
</section>
