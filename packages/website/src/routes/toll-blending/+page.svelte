<script lang="ts">
  import { site } from '#lib/site.ts';
  import { resolve } from '$app/paths';
  import Icon, { type IconName } from '#lib/components/Icon.svelte';
  import PageHeader from '#lib/components/PageHeader.svelte';

  const points: { icon: IconName; title: string; text: string }[] = [
    { icon: 'flask', title: 'Quality ingredients', text: 'Only high quality base oils and additives, sourced from the top local and global suppliers.' },
    { icon: 'factory', title: 'Experienced team', text: 'Our chemists and blenders make sure every batch is a quality product.' },
    {
      icon: 'shield',
      title: 'Tested every batch',
      text: 'Every oil is tested after blending against API, SAE and ASTM standards, as well as our own strict quality standards.',
    },
  ];
  const steps = [
    { title: 'Talk to us', text: 'Tell us about the product, volumes and packaging you need.' },
    { title: 'Formulate', text: 'Our chemists match or develop the specification with you.' },
    { title: 'Blend and test', text: 'We blend in our Bayswater plant and test every batch.' },
    { title: 'Pack and brand', text: 'Filled and labelled under your own private label.' },
  ];
</script>

<svelte:head><title>Toll Blending – Tru Blu Oil</title></svelte:head>

<PageHeader title="Toll blending" eyebrow="Services" crumbs={[{ label: 'Toll Blending' }]}>
  <p class="mt-6 max-w-2xl text-lg leading-8 text-white/80">
    Tailor-made lubricants, blended to your needs, with the largest blending capacity of any independent lubricant manufacturer in Australia.
  </p>
</PageHeader>

<section class="container-x py-14 sm:py-20">
  <div class="grid gap-6 md:grid-cols-3">
    {#each points as pt (pt.title)}
      <div class="card p-8">
        <span class="grid size-12 place-items-center rounded-xl bg-navy text-sky"><Icon name={pt.icon} class="size-6" /></span>
        <h2 class="mt-6 font-display text-lg font-bold">{pt.title}</h2>
        <p class="mt-2 leading-7 text-slate-600">{pt.text}</p>
      </div>
    {/each}
  </div>
</section>

<section class="bg-white py-14 sm:py-20">
  <div class="container-x">
    <p class="eyebrow">How it works</p>
    <h2 class="mt-2 font-display text-3xl font-bold">From enquiry to your branded product</h2>
    <ol class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {#each steps as s, i (s.title)}
        <li class="relative rounded-2xl bg-slate-50 p-7 ring-1 ring-slate-200/70">
          <span class="font-display text-4xl font-extrabold text-accent">{String(i + 1).padStart(2, '0')}</span>
          <h3 class="mt-3 font-display text-lg font-bold">{s.title}</h3>
          <p class="mt-2 text-sm leading-6 text-slate-600">{s.text}</p>
        </li>
      {/each}
    </ol>
  </div>
</section>

<section class="container-x py-14 sm:py-20">
  <div class="rounded-3xl bg-navy px-8 py-12 sm:px-14">
    <div class="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
      <div class="max-w-xl">
        <h2 class="font-display text-3xl font-bold text-white">Let’s talk about your product</h2>
        <p class="mt-3 text-white/75">Speak with our sales and technical staff about a custom solution.</p>
      </div>
      <!-- Beside the text on desktop the buttons stack, matching the wider one's width. -->
      <div class="flex flex-wrap gap-3 lg:grid lg:shrink-0">
        <a href={site.phoneHref} class="btn btn-primary"><Icon name="phone" class="size-4" /> {site.phone}</a>
        <a href={resolve('/contact')} class="btn btn-ghost">Contact us</a>
      </div>
    </div>
  </div>
</section>
