<script lang="ts" module>
  // Every Lucide icon's drawing, fetched once when the first picker appears.
  type Drawing = [string, Record<string, string>][];
  // By name: [drawing, other names to search by].
  let loading: Promise<Record<string, [Drawing, string]>> | undefined;
  const load = () => (loading ??= fetch('/icons.json').then((r) => r.json()));
</script>

<script lang="ts">
  // A searchable dropdown of every Lucide icon, each drawn next to its name.
  import { onMount, tick } from 'svelte';

  let { value = $bindable(), label }: { value: string; label: string } = $props();
  let icons = $state<Record<string, [Drawing, string]>>({});
  let open = $state(false);
  let query = $state('');
  let root: HTMLDivElement;
  let search = $state<HTMLInputElement>();
  onMount(() => void load().then((x) => (icons = x)));

  const words = $derived(
    query
      .trim()
      .toLowerCase()
      .split(/[\s-]+/)
      .filter(Boolean)
  );
  // Every word must appear in the name or one of its other names. Best first: the exact name, then names that start
  // with the search, then other names that contain it, then matches on other names only.
  const rank = (n: string) => (n === words.join('-') ? 0 : n.startsWith(words.join('-')) ? 1 : words.every((w) => n.includes(w)) ? 2 : 3);
  const matches = $derived(
    Object.keys(icons)
      .filter((n) => words.every((w) => n.includes(w) || icons[n][1].includes(w)))
      .sort((a, b) => rank(a) - rank(b))
  );
  const shown = $derived(matches.slice(0, 150));
  const toggle = async () => {
    open = !open;
    query = '';
    await tick();
    search?.focus();
  };
  const pick = (name: string) => ((value = name), (open = false), root.querySelector('button')?.focus());
</script>

{#snippet draw(name: string, cls: string)}
  <svg class={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    {#each icons[name]?.[0] ?? [] as [tag, attrs], i (i)}<svelte:element this={tag} {...attrs} />{/each}
  </svg>
{/snippet}

<svelte:window onclick={(e) => open && !root.contains(e.target as Node) && (open = false)} />

<div bind:this={root} class="relative" onkeydown={(e) => e.key === 'Escape' && (open = false)} role="presentation">
  <button type="button" class="input flex items-center gap-2 text-left" aria-haspopup="listbox" aria-expanded={open} aria-label="{label}: {value}" onclick={toggle}>
    {@render draw(value, 'size-5 shrink-0 text-navy')}
    <span class="flex-1 truncate">{value}</span>
    <svg class="size-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
  </button>
  {#if open}
    <div class="absolute z-20 mt-1 w-[30rem] max-w-[calc(100vw-4rem)] rounded-lg bg-white p-2 shadow-lg ring-1 ring-slate-200">
      <input
        bind:this={search}
        bind:value={query}
        type="search"
        placeholder="Search {Object.keys(icons).length || ''} icons by name, e.g. truck, drop, leaf"
        class="input"
        aria-label="Search icons"
        onkeydown={(e) => e.key === 'Enter' && (e.preventDefault(), shown[0] && pick(shown[0]))}
      />
      <ul role="listbox" aria-label={label} class="mt-2 grid max-h-80 grid-cols-3 gap-0.5 overflow-y-auto">
        {#each shown as name (name)}
          <li role="option" aria-selected={name === value}>
            <button
              type="button"
              class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-slate-100 {name === value ? 'bg-navy/5 font-semibold text-navy' : ''}"
              onclick={() => pick(name)}
            >
              {@render draw(name, 'size-5 shrink-0 text-navy')}
              <span class="truncate">{name}</span>
            </button>
          </li>
        {:else}
          <li class="col-span-3 px-2 py-3 text-sm text-slate-500">{Object.keys(icons).length ? 'No icons match.' : 'Loading icons…'}</li>
        {/each}
      </ul>
      {#if matches.length > shown.length}<p class="hint mt-2 px-1">Showing {shown.length} of {matches.length}; type more to narrow it down.</p>{/if}
    </div>
  {/if}
</div>
