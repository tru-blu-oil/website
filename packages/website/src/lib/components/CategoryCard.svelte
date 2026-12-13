<script lang="ts">
  import { resolve } from '$app/paths';
  import { categoryBanner, productCount, type Category } from '#lib/content.ts';
  import Icon from './Icon.svelte';

  let { category }: { category: Category } = $props();
  const image = $derived(categoryBanner(category));
  const count = $derived(productCount(category));
</script>

<a
  href={resolve('/products/[...path]', { path: category.slug })}
  class="group relative isolate flex aspect-square items-end overflow-hidden rounded-2xl bg-navy shadow-sm sm:aspect-[4/3]"
>
  {#if image}<img src={image} alt="" loading="lazy" class="absolute inset-0 -z-10 size-full object-cover transition duration-500 group-hover:scale-105" />{/if}
  <div class="absolute inset-0 -z-10 bg-linear-to-t from-navy-deep via-navy-deep/50 to-transparent"></div>
  <div class="flex w-full items-end justify-between gap-3 p-3.5 sm:p-5">
    <div>
      <h3 class="font-display text-[15px] leading-tight font-bold text-white sm:text-lg">{category.name}</h3>
      <p class="mt-1 text-sm text-white/70">{count} product{count === 1 ? '' : 's'}</p>
    </div>
    <span class="hidden size-9 shrink-0 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition group-hover:bg-accent group-hover:text-navy-deep sm:grid">
      <Icon name="arrowRight" class="size-4" />
    </span>
  </div>
</a>
