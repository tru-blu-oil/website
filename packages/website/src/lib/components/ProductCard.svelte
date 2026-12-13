<script lang="ts">
  import { resolve } from '$app/paths';
  import { productImage, type Product } from '#lib/content.ts';
  import Icon from './Icon.svelte';

  let { product }: { product: Product } = $props();
  const image = $derived(productImage(product));
</script>

<a
  href={resolve('/product/[slug]', { slug: product.slug })}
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
    <!-- One line; long names end in an ellipsis (the card's title shows the full name on hover). -->
    <h3 class="truncate font-display text-[15px] leading-snug font-semibold text-ink group-hover:text-navy">{product.name}</h3>
    <p class="mt-auto pt-1 text-xs text-slate-400">Code {product.code}</p>
  </div>
</a>
