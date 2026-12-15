<script lang="ts">
  import { fileUrl, productHref, type ProductCard } from '#lib/catalog.ts';
  import Icon from './Icon.svelte';

  // place: the "category/sub-category" whose copy of the product page to link to (its first place if not given).
  let { product, place }: { product: ProductCard; place?: string } = $props();
  const image = $derived(fileUrl(product.image));
</script>

<a
  href={productHref(product, place)}
  title={product.name}
  class="group flex h-full flex-col overflow-hidden card transition hover:-translate-y-1 hover:shadow-lg hover:ring-navy/20"
>
  <!-- Fixed-size picture box: every image is scaled to fit inside it. -->
  <div class="relative grid aspect-[4/3] shrink-0 place-items-center bg-white">
    {#if image}
      <img src={image} alt="" loading="lazy" class="absolute inset-0 size-full object-contain p-5 transition duration-300 group-hover:scale-105" />
    {:else}
      <div class="grid size-20 place-items-center rounded-full bg-navy/5 text-navy/40"><Icon name="flask" class="size-9" /></div>
    {/if}
  </div>
  <div class="flex flex-1 flex-col gap-1.5 border-t border-slate-100 p-4">
    <!-- Full name on phones (no hover for a tooltip); one line with an ellipsis and tooltip from tablet up. -->
    <h3 class="font-display text-[15px] leading-snug font-semibold text-ink group-hover:text-navy sm:truncate">{product.name}</h3>
  </div>
</a>
