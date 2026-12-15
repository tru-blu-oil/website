<script lang="ts">
  // An icon chosen in cms/ (any Lucide icon), drawn from icons.json, which holds just the icons the pages use.
  import iconsJson from '#lib/cms/icons.json';
  import type { IconDrawings } from 'sync/types';

  let { name, class: cls = 'size-5' }: { name: string; class?: string } = $props();
  const drawing = $derived((iconsJson as unknown as IconDrawings)[name] ?? []);
</script>

<svg class="lucide {cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  {#each drawing as [tag, attrs], i (i)}<svelte:element this={tag} {...attrs} />{/each}
</svg>
