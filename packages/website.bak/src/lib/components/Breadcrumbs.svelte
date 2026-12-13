<script lang="ts">
  let { items }: { items: { href?: string; label: string }[] } = $props();
</script>

<nav aria-label="Breadcrumb" class="mx-auto -mt-[10px] max-w-[1200px] px-[15px] pt-[11px] text-[14px] leading-[22.4px] text-navy">
  {#each items as item, i (i)}
    {#if i > 0}&nbsp;&gt;&nbsp;{/if}{#if item.href}<a href={item.href}>{item.label}</a>{:else}<span>{item.label}</span>{/if}
  {/each}
</nav>
