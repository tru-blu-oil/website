<script lang="ts">
  // One field of a page's data, shaped by its value: text, number, checkbox, a group of fields, or a list.
  // Lists can be added to, reordered and trimmed; a new item has the same fields as the others, empty.
  import { page as app } from '$app/state';
  import { ABOUT_PAGE_FIELDS, SITE_PAGE_FIELDS, CHOICES, COUNT_FIELDS, FIXED_LISTS, HINTS, labelFor, WIDE_LISTS } from '#lib/settings.ts';
  import DataField from './DataField.svelte';
  import FileField from './FileField.svelte';
  import IconSelect from './IconSelect.svelte';
  import LinesField from './LinesField.svelte';
  import MoveButtons from './MoveButtons.svelte';

  type Value = string | number | boolean | null | Value[] | { [k: string]: Value };
  // page and parent locate the field, for help that only applies in some places.
  let { name, value = $bindable(), page, parent = '', full = false }: { name: string; value: Value; page: string; parent?: string; full?: boolean } = $props();
  const path = $derived(/^\d+$/.test(name) ? parent : parent ? `${parent}.${name}` : name);

  const label = $derived(labelFor(name));
  // In a wide list item these stay half width, so the icon sits beside the title.
  const SIDE_BY_SIDE = ['icon', 'title'];
  const fixed = $derived(!!FIXED_LISTS[page]?.includes(path));
  const wide = $derived(!!WIDE_LISTS[page]?.includes(path));
  const aboutPage = $derived(!!ABOUT_PAGE_FIELDS[page]?.includes(path));
  const sitePage = $derived(!!SITE_PAGE_FIELDS[page]?.includes(path));
  type SiteGroup = { group: string; pages: { path: string; title: string }[] };
  const siteGroups = $derived((app.data.sitePages ?? []) as SiteGroup[]);
  const aboutPages = $derived((app.data.aboutPages ?? []) as { title: string; slug: string }[]);
  const hint = $derived(
    COUNT_FIELDS[page]?.includes(path) ? '{count} is replaced with the number of products' : aboutPage ? 'the About page it opens' : sitePage ? 'the page it opens' : HINTS[name]
  );
  const isObject = (v: Value): v is { [k: string]: Value } => !!v && typeof v === 'object' && !Array.isArray(v);
  // An empty value with the same shape: the fields of every item, so a new item has all of them.
  const blank = (v: Value): Value =>
    Array.isArray(v) ? [] : isObject(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)])) : typeof v === 'boolean' ? false : typeof v === 'number' ? 0 : '';
  const template = (items: Value[]): Value => (items.some(isObject) ? blank(Object.assign({}, ...items.filter(isObject))) : '');
  const move = (items: Value[], i: number, by: number) => items.splice(i + by, 0, items.splice(i, 1)[0]);
  // An optional image: its value is the file id, or "new:<key>" until one is saved, so Save can tell which upload is whose.
  $effect(() => {
    if (name === 'image' && !value) value = `new:${crypto.randomUUID()}`;
  });
</script>

{#if Array.isArray(value) && !value.some((v) => v && typeof v === 'object')}
  <LinesField {label} bind:value />
{:else if Array.isArray(value)}
  {@const items = value}
  <fieldset class="grid gap-3 sm:col-span-2">
    <legend class="mb-2 text-sm font-semibold text-slate-700">{label}</legend>
    {#each items as _, i (i)}
      <!-- Fields on the left, move buttons in the right-hand column. The card reaches into the blank right-hand space
           its container keeps (pr-20 / pr-[5.5rem]), so its fields line up with the fields around it. -->
      <div class="-mx-3 grid gap-3 rounded-lg border border-slate-200 bg-slate-50/60 px-[11px] py-3 sm:-mr-[4.75rem] sm:grid-cols-[minmax(0,1fr)_3.25rem]">
        <div class="grid min-w-0 gap-3 sm:grid-cols-2">
          {#if isObject(items[i])}
            {#each Object.keys(items[i] as object) as k (k)}<DataField name={k} bind:value={(items[i] as Record<string, Value>)[k]} {page} parent={path} full={wide} />{/each}
          {:else}
            <input value={String(items[i] ?? '')} oninput={(e) => (items[i] = e.currentTarget.value)} class="input sm:col-span-2" aria-label="{label} {i + 1}" />
          {/if}
        </div>
        <div><MoveButtons first={i === 0} last={i === items.length - 1} label="{label} {i + 1}" onmove={(by) => move(items, i, by)} /></div>
        {#if !fixed}<button type="button" class="btn justify-self-end bg-accent px-3 py-1.5 text-xs text-white hover:bg-accent/85 sm:col-span-2" onclick={() => items.splice(i, 1)}>
            Delete
          </button>{/if}
      </div>
    {/each}
    {#if !fixed}<button type="button" class="btn-quiet btn justify-self-start" onclick={() => items.push(template(items))}>Add {label.toLowerCase().replace(/s$/, '')}</button>{/if}
  </fieldset>
{:else if isObject(value)}
  {@const group = value}
  <!-- The wide right padding is the blank space beside fields where list items have their move buttons. -->
  <fieldset class="grid gap-3 rounded-lg border border-slate-200 p-4 sm:col-span-2 sm:grid-cols-2 sm:pr-20">
    <legend class="px-1 text-sm font-semibold text-slate-700">{label}</legend>
    {#each Object.keys(group) as k (k)}<DataField name={k} bind:value={group[k]} {page} parent={path} />{/each}
  </fieldset>
{:else if name === 'image' && typeof value === 'string'}
  <div class="sm:col-span-2">
    <FileField name="up_{value}" removeName="rm_{value}" label="Image" hint="optional; shown under the text" file={value.startsWith('new:') ? null : value} accept="image/*" />
  </div>
{:else if typeof value === 'boolean'}
  <label class="flex items-center gap-2 self-end pb-2 text-sm font-semibold text-slate-700 {full ? 'sm:col-span-2' : ''}">
    <input type="checkbox" bind:checked={value} />
    {label}
  </label>
{:else}
  {@const long = typeof value === 'string' && (value.length > 70 || ['text', 'intro'].includes(name))}
  <label class="field content-start {long || (full && !SIDE_BY_SIDE.includes(name)) ? 'sm:col-span-2' : ''}">
    <span>
      {label}
      {#if hint}<span class="hint">{hint}</span>{/if}
    </span>
    {#if name === 'icon'}
      <IconSelect bind:value={value as string} {label} />
    {:else if aboutPage}
      <select bind:value class="input">
        {#each aboutPages as p (p.slug)}<option value={p.slug}>{p.title}</option>{/each}
      </select>
    {:else if sitePage}
      <select bind:value class="input">
        <!-- A page that's no longer on the site stays listed, so saving doesn't quietly change it. -->
        {#if value && !siteGroups.some((g) => g.pages.some((p) => p.path === value))}<option {value}>{value} (not found)</option>{/if}
        {#each siteGroups as g (g.group)}
          <optgroup label={g.group}>
            {#each g.pages as p (p.path)}<option value={p.path}>{p.title}</option>{/each}
          </optgroup>
        {/each}
      </select>
    {:else if CHOICES[name]}
      <select bind:value class="input">
        {#each CHOICES[name] as c (c)}<option>{c}</option>{/each}
      </select>
    {:else if typeof value === 'number'}
      <input type="number" bind:value class="input" />
    {:else if long}
      <textarea bind:value rows="3" class="input"></textarea>
    {:else}
      <input bind:value class="input" />
    {/if}
  </label>
{/if}
