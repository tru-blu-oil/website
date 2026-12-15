<script lang="ts">
  // Tabs inside a form. Every panel stays in the page (only hidden), so Save sends all of them. The open tab is in the
  // address (?tab=phone), so it survives Save and can be linked to. If the browser rejects a field on a hidden tab
  // (a required Name left empty), that tab opens so the browser can show why.
  import type { Snippet } from 'svelte';
  import { tick, untrack } from 'svelte';
  import { replaceState } from '$app/navigation';
  import { page as app } from '$app/state';

  // A tab's content is a snippet, given arg if it has one (one snippet can then draw several tabs).
  let { tabs }: { tabs: { label: string; content: Snippet<[never]>; arg?: unknown }[] } = $props();
  const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  // The browser's own address: on Back, SvelteKit's page.url can still be the page we came from when this runs.
  const fromAddress = () => {
    const url = typeof location === 'undefined' ? app.url : (app.url, new URL(location.href));
    return Math.max(0, tabs.map((t) => slug(t.label)).indexOf(url.searchParams.get('tab') ?? ''));
  };
  let tab = $state(untrack(fromAddress));
  // Follow the address too when it changes without reloading the screen (a link to ?tab=steps from the same page).
  $effect(() => {
    tab = fromAddress();
  });
  const open = (i: number) => {
    tab = i;
    const url = new URL(app.url.href);
    if (i) url.searchParams.set('tab', slug(tabs[i].label));
    else url.searchParams.delete('tab');
    url.searchParams.delete('saved');
    replaceState(url, {});
  };
  let panels: HTMLElement[] = $state([]);
  const invalid = async (e: Event) => {
    const i = panels.findIndex((p) => p?.contains(e.target as Node));
    if (i < 0 || i === tab) return;
    open(i);
    await tick();
    (e.target as HTMLInputElement).reportValidity();
  };
</script>

<div class="grid gap-4" oninvalidcapture={invalid}>
  <!-- Sent with the form, so Save can come back to this tab (see tabParam). -->
  {#if tab}<input type="hidden" name="tab" value={slug(tabs[tab].label)} />{/if}
  {#if tabs.length > 1}
    <div class="flex flex-wrap gap-1 border-b border-slate-200" role="tablist">
      {#each tabs as t, i (t.label)}
        <button
          type="button"
          role="tab"
          aria-selected={tab === i}
          class="-mb-px rounded-t-lg border-b-2 px-4 py-2 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-navy/40 {tab === i
            ? 'border-navy text-navy'
            : 'border-transparent text-slate-500 hover:text-navy'}"
          onclick={() => open(i)}
        >
          {t.label}
        </button>
      {/each}
    </div>
  {/if}
  {#each tabs as t, i (t.label)}
    <div class="grid content-start gap-6" role="tabpanel" hidden={tab !== i} bind:this={panels[i]}>{@render t.content(t.arg as never)}</div>
  {/each}
</div>
