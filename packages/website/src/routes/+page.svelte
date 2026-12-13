<script lang="ts">
  import { resolve } from '$app/paths';
  import { siteImage, slides } from '#lib/content.ts';

  const images = slides();
  const statement = siteImage('statement');
  // The old site's slider: a new picture every 9 seconds.
  let current = $state(0);
  $effect(() => {
    const id = setInterval(() => (current = (current + 1) % images.length), 9000);
    return () => clearInterval(id);
  });
  const cards = [
    {
      title: 'Tru-Blu Products',
      image: siteImage('card-products'),
      label: 'Products',
      href: resolve('/products'),
      text: 'We produce a range of lubricant oils for a variety of uses including: Automotive, Marine, Industrial, Garden and Agricultural. We are also distributors for Therminol and Fyrquel products.',
    },
    {
      title: 'Industry Certified',
      image: siteImage('card-certified'),
      label: 'Certified',
      href: resolve('/about'),
      text: 'Tru Blu Oil products meet and often exceed Industry Certifications such as SAE, API, ACEA, ISO guidelines. We are certified and comply with the requirements of ISO9001, ISO45001, and ISO14001.',
    },
    {
      title: 'Toll Blender',
      image: siteImage('card-toll-blending'),
      label: 'Toll Blending',
      href: resolve('/toll-blending'),
      text: 'Extend your product range with confidence by leveraging our Industry experience and Quality Assurance.',
    },
  ];
</script>

<svelte:head><title>Tru Blu Oil – Contact (03) 9720 4400</title></svelte:head>

<section class="relative h-[232px] overflow-hidden bg-navy sm:h-[376px] md:h-[495px] lg:h-[600px]">
  {#each images as src, i (src)}
    <div class="absolute inset-0 bg-cover bg-center transition-opacity duration-1000" class:opacity-0={i !== current} style:background-image="url({src})"></div>
  {/each}
  {#if statement}
    <img src={statement} alt="Blending Lubricants in Australia since 1979" class="absolute bottom-[8.33%] left-1/2 w-[95%] max-w-[1300px] -translate-x-1/2" />
  {/if}
</section>

<section class="mx-auto grid max-w-[1230px] pb-[65px] md:grid-cols-3">
  {#each cards as card (card.title)}
    <a href={card.href} class="mt-[50px] block text-center">
      {#if card.image}<img src={card.image} alt={card.label} class="mx-auto h-[80px] w-[300px]" />{/if}
      <h4
        class="mt-[30px] mb-[16px] px-[35px] font-display text-[19px] leading-[23.75px] font-semibold text-ink after:mx-auto after:mt-[20px] after:block after:h-[3px] after:w-[40px] after:bg-accent"
      >
        {card.title}
      </h4>
      <p class="mb-[20px] px-[35px] pt-[5px] pb-[20px] leading-[23.8px] text-[#787878]">{card.text}</p>
    </a>
  {/each}
</section>
<div class="h-[176px] bg-[#f8f9f9]"></div>
