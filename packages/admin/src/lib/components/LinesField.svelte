<script lang="ts">
  // A list of short text as a text box, one item per line; blank lines and spaces at either end are dropped.
  import { untrack } from 'svelte';

  let { label, value = $bindable() }: { label: string; value: unknown[] } = $props();
  // The text is kept as typed, so pressing Enter isn't undone before the next line is written.
  let text = $state(untrack(() => value.join('\n')));
</script>

<label class="field content-start">
  <span>{label} <span class="hint">one per line</span></span>
  <textarea
    bind:value={text}
    oninput={() =>
      (value = text
        .split(/\r\n|\r|\n/)
        .map((l) => l.trim())
        .filter(Boolean))}
    rows={Math.max(3, value.length + 1)}
    class="input"></textarea>
</label>
