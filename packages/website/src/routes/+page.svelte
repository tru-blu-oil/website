<script lang="ts">
  import { resolve } from '$app/paths';
  import { siteImage } from '#lib/content.ts';

  const hero = siteImage('hero');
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

<section
  class="relative flex h-[34rem] items-center justify-center bg-navy bg-cover bg-center px-4"
  style:background-image={hero ? `url(${hero})` : 'linear-gradient(160deg, #1b1a48 0%, #262262 40%, #4b3a5e 75%, #c97b2a 100%)'}
>
  <h2 class="text-center font-display text-3xl font-bold text-navy [text-shadow:0_0_12px_rgb(255_255_255/0.6)] sm:text-5xl" class:text-white={!hero}>
    Blending Lubricants in Australia since 1979
  </h2>
</section>

<section class="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-8 md:grid-cols-3">
  {#each cards as card (card.title)}
    <a href={card.href} class="group block text-center">
      {#if card.image}
        <img src={card.image} alt={card.label} class="mx-auto h-auto w-full max-w-sm" />
      {:else}
        <div
          class="flex h-24 items-center bg-linear-to-r from-navy from-60% to-slate-400 px-5 font-display text-2xl text-white [clip-path:polygon(0_0,72%_0,80%_50%,72%_100%,0_100%)] group-hover:from-navy-dark"
        >
          {card.label}
        </div>
      {/if}
      <h3 class="mt-6 font-display text-lg font-semibold">{card.title}</h3>
      <span class="mx-auto mt-3 block h-0.5 w-12 bg-accent"></span>
      <p class="mt-4 text-sm leading-relaxed text-slate-600">{card.text}</p>
    </a>
  {/each}
</section>
