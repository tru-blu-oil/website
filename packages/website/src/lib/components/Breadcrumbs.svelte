<script lang="ts">
  let { items }: { items: { href?: string; label: string }[] } = $props();
</script>

<nav aria-label="Breadcrumb" class="mx-auto max-w-7xl px-4 pt-3 text-sm text-navy sm:px-8">
  {#each items as item, i (i)}
    {#if i > 0}<span class="mx-1">&gt;</span>{/if}
    {#if item.href}<a href={item.href} class="hover:underline">{item.label}</a>{:else}<span>
        {item.label}
      </span>{/if}
  {/each}
</nav>
