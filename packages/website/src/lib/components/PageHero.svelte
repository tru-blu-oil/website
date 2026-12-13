<script lang="ts">
  import { siteImage } from '#lib/content.ts';

  let { title, image }: { title: string; image?: string } = $props();
  const fallback = siteImage('hero');
  const bg = $derived(image ?? fallback);
</script>

<section
  class="relative flex h-64 items-end bg-navy bg-cover bg-center pb-6 sm:h-80"
  style:background-image={bg ? `url(${bg})` : 'linear-gradient(135deg, #262262 0%, #3b3a86 55%, #1b1a48 100%)'}
>
  <div class="w-full bg-navy/65 sm:w-auto sm:min-w-[45%]">
    <div class="px-6 py-5 sm:px-10">
      <h1 class="font-display text-2xl font-bold text-white sm:text-3xl">{title}</h1>
      <span class="mt-3 block h-1 w-16 bg-gold"></span>
    </div>
  </div>
</section>
