<script lang="ts">
  import { siteImage } from '#lib/content.ts';

  // The old site's title bar comes in three shapes: listings (300px, the title box overhangs it),
  // text pages (grows to fit the title) and the contact page (title higher, no underline).
  let { title, image, variant = 'listing' }: { title: string; image?: string; variant?: 'listing' | 'page' | 'contact' } = $props();
  const fallback = siteImage('titlebar');
  const bg = $derived(image ?? fallback);
</script>

<section
  class="mb-[10px] bg-[0_0] bg-navy bg-cover {variant === 'page' ? 'min-h-[300px] pt-[180px] pb-[57px]' : variant === 'contact' ? 'h-[300px] pt-[105px]' : 'h-[300px] pt-[180px]'}"
  style:background-image={bg && `url(${bg})`}
>
  <div class="mx-auto max-w-[1200px] px-[15px]">
    <h1
      class="bg-linear-to-r from-navy/70 to-transparent p-[28px] font-display text-[30px] leading-[37.5px] font-semibold text-white [text-shadow:1px_0_0_#000,0_-1px_0_#000,0_1px_0_#000,-1px_0_0_#000] {variant ===
      'contact'
        ? ''
        : 'after:mt-[15px] after:mb-[19px] after:block after:h-[3px] after:w-[80px] after:bg-[#ffd200]'}"
    >
      {title}
    </h1>
  </div>
</section>
