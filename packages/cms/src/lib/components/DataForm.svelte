<script lang="ts">
  // A page's data as form fields in tabs, sent with the form as JSON in "data". Key it on the page so it resets.
  // Plain fields go on a Main tab; each group or list gets a tab of its own; extras add tabs such as images.
  // Every tab stays in the page (only hidden), so Save sends all of them.
  import type { Snippet } from 'svelte';
  import { untrack } from 'svelte';
  import { labelFor } from '#lib/settings.ts';
  import DataField from './DataField.svelte';
  import Tabs from './Tabs.svelte';

  let { initial, page, extras = [] }: { initial: Record<string, unknown>; page: string; extras?: { label: string; content: Snippet }[] } = $props();
  let values = $state(structuredClone(untrack(() => initial)) as Record<string, never>);

  const isGroup = (v: unknown) => !!v && typeof v === 'object' && !(Array.isArray(v) && !v.some((x) => x && typeof x === 'object'));
  const keys = Object.keys(untrack(() => initial));
  const plain = keys.filter((k) => !isGroup(initial[k]));
  const groups = keys.filter((k) => isGroup(initial[k]));
</script>

<input type="hidden" name="data" value={JSON.stringify(values)} />
{#snippet main()}
  <!-- The wide right padding is the blank space beside fields where list items have their move buttons. -->
  <section class="panel grid content-start gap-x-3 gap-y-4 sm:grid-cols-2 sm:pr-[5.5rem]">
    {#each plain as k (k)}<DataField name={k} bind:value={values[k]} {page} />{/each}
  </section>
{/snippet}
{#snippet group(k: string)}
  <section class="panel grid content-start gap-x-3 gap-y-4 sm:grid-cols-2 sm:pr-[5.5rem]">
    {#if Array.isArray(values[k])}
      <DataField name={k} bind:value={values[k]} {page} />
    {:else}
      {#each Object.keys(values[k]) as c (c)}<DataField name={c} bind:value={(values[k] as Record<string, never>)[c]} {page} parent={k} />{/each}
    {/if}
  </section>
{/snippet}
{#snippet extra(body: Snippet)}<section class="panel grid content-start gap-4">{@render body()}</section>{/snippet}

<Tabs
  tabs={[
    ...(plain.length ? [{ label: 'Main', content: main }] : []),
    ...groups.map((k) => ({ label: labelFor(k), content: group, arg: k })),
    ...extras.map((e) => ({ label: e.label, content: extra, arg: e.content })),
  ]}
/>
