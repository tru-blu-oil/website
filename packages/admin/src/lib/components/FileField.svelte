<script lang="ts">
  // An upload: a box showing the current file (or that there is none) beside a drop area. A chosen file shows in the
  // box until Save, with Undo. Where a file is optional (removable), Delete clears it on Save.
  import Dropzone from './Dropzone.svelte';
  import FileBox from './FileBox.svelte';

  let {
    name,
    label,
    file,
    accept,
    hint,
    removable = true,
    removeName = `remove_${name}`,
  }: { name: string; label?: string; file?: string | null; accept?: string; hint?: string; removable?: boolean; removeName?: string } = $props();
  const image = $derived(!!accept?.startsWith('image'));
  let zone: Dropzone;
  let picked = $state<{ name: string; url: string } | null>(null);
  let removing = $state(false);
  const choose = (f: File | null) => {
    if (picked) URL.revokeObjectURL(picked.url);
    removing = false;
    picked = f && { name: f.name, url: URL.createObjectURL(f) };
  };
</script>

<div class="field">
  {#if label}
    <span>
      {label}
      {#if hint}<span class="hint">{hint}</span>{/if}
    </span>
  {/if}
  <div class="flex items-stretch gap-3">
    {#if picked}
      <FileBox url={picked.url} {image} name={picked.name} fresh button={{ label: 'Undo', red: false, onclick: () => zone.clear() }} />
    {:else}
      <FileBox
        url={file ? `/files/${file}` : undefined}
        {image}
        faded={removing}
        button={file && removable ? { label: removing ? 'Undo' : 'Delete', red: !removing, onclick: () => (removing = !removing) } : undefined}
      />
      {#if removing}<input type="hidden" name={removeName} value="on" />{/if}
    {/if}
    <!-- The drop area matches the height of the box beside it. -->
    <div class="min-w-0 flex-1 [&>div]:h-full [&>div]:min-h-24 [&>div]:py-2">
      <Dropzone
        bind:this={zone}
        {name}
        {accept}
        onchoose={choose}
        prompt={file ? `Drop a new ${image ? 'image' : 'PDF'} to replace it, or click` : `Drop ${image ? 'an image' : 'a PDF'} here, or click to choose`}
      />
    </div>
  </div>
</div>
