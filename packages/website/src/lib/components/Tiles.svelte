<script lang="ts">
  // The old site's grey buttons, three to a row.
  let { items }: { items: { href: string; label: string }[] } = $props();
</script>

<ul class="mx-auto grid max-w-[1200px] gap-y-[32px] md:grid-cols-3">
  {#each items as item (item.href)}
    <li class="px-[35px]">
      <a
        href={item.href}
        class="flex min-h-[60px] items-center justify-center rounded-[5px] border border-[#ebebeb] bg-[#ebebeb] px-[25px] py-[18px] text-center text-[16px] text-[#666] transition-colors hover:border-[#dcdcdc] hover:bg-[#dcdcdc]"
      >
        {item.label}
      </a>
    </li>
  {/each}
</ul>
