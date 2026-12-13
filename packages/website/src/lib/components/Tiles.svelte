<script lang="ts">
  let { items }: { items: { href: string; label: string; image?: string }[] } = $props();
</script>

<ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
  {#each items as item (item.href)}
    <li>
      <a
        href={item.href}
        class="flex h-full min-h-20 items-center gap-4 rounded border-l-4 border-gold bg-navy px-5 py-4 font-display font-semibold text-white shadow transition hover:-translate-y-0.5 hover:bg-navy-dark hover:shadow-lg"
      >
        {#if item.image}<img src={item.image} alt="" class="size-14 rounded bg-white object-contain" />{/if}
        <span>{item.label}</span>
      </a>
    </li>
  {/each}
</ul>
