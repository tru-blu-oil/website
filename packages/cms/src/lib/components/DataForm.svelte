<script lang="ts">
  // A page's data as form fields in tabs, sent with the form as JSON in "data". Key it on the page so it resets.
  // Plain fields go on a Main tab; each group or list gets a tab of its own; extras add tabs such as images.
  // Every tab stays in the page (only hidden), so Save sends all of them.
  import type { Snippet } from 'svelte';
  import { untrack } from 'svelte';
  import { labelFor } from '#lib/settings.ts';
  import DataField from './DataField.svelte';

  let { initial, page, extras = [] }: { initial: Record<string, unknown>; page: string; extras?: { label: string; content: Snippet }[] } = $props();
  let values = $state(structuredClone(untrack(() => initial)) as Record<string, never>);

  const isGroup = (v: unknown) => !!v && typeof v === 'object' && !(Array.isArray(v) && !v.some((x) => x && typeof x === 'object'));
  const keys = Object.keys(untrack(() => initial));
  const plain = keys.filter((k) => !isGroup(initial[k]));
  const tabs = [...(plain.length ? ['Main'] : []), ...keys.filter((k) => isGroup(initial[k])).map(labelFor), ...untrack(() => extras).map((e) => e.label)];
  // The open tab is remembered for this page, so it's still open after Save reloads the page.
  const tabKey = `tab:${untrack(() => page)}`;
  let tab = $state(0);
  $effect(() => {
    const saved = Number(sessionStorage.getItem(tabKey));
    if (saved > 0 && saved < tabs.length) tab = saved;
  });
  $effect(() => sessionStorage.setItem(tabKey, String(tab)));
</script>

<input type="hidden" name="data" value={JSON.stringify(values)} />
<div class="grid gap-4">
  {#if tabs.length > 1}
    <div class="flex flex-wrap gap-1 border-b border-slate-200" role="tablist">
      {#each tabs as t, i (t)}
        <button
          type="button"
          role="tab"
          aria-selected={tab === i}
          class="-mb-px rounded-t-lg border-b-2 px-4 py-2 text-sm font-semibold {tab === i ? 'border-navy text-navy' : 'border-transparent text-slate-500 hover:text-navy'}"
          onclick={() => (tab = i)}
        >
          {t}
        </button>
      {/each}
    </div>
  {/if}

  {#snippet panel(i: number, body: Snippet)}
    <!-- The wide right padding is the blank space beside fields where list items have their move buttons. -->
    <section class="panel grid content-start gap-x-3 gap-y-4 sm:grid-cols-2 sm:pr-[5.5rem]" role="tabpanel" hidden={tab !== i}>{@render body()}</section>
  {/snippet}

  {#if plain.length}
    {#snippet main()}{#each plain as k (k)}<DataField name={k} bind:value={values[k]} {page} />{/each}{/snippet}
    {@render panel(0, main)}
  {/if}
  {#each keys.filter((k) => isGroup(initial[k])) as k, n (k)}
    {#snippet group()}
      {#if Array.isArray(values[k])}
        <DataField name={k} bind:value={values[k]} {page} />
      {:else}
        {#each Object.keys(values[k]) as c (c)}<DataField name={c} bind:value={(values[k] as Record<string, never>)[c]} {page} parent={k} />{/each}
      {/if}
    {/snippet}
    {@render panel((plain.length ? 1 : 0) + n, group)}
  {/each}
  {#each extras as e, n (e.label)}
    <section class="panel grid content-start gap-4" role="tabpanel" hidden={tab !== tabs.length - extras.length + n}>{@render e.content()}</section>
  {/each}
</div>
