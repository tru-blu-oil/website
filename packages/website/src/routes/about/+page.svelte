<script lang="ts">
  import { resolve } from '$app/paths';
  import { aboutPages } from '#lib/about.ts';
  import Icon from '#lib/components/Icon.svelte';
  import PageHeader from '#lib/components/PageHeader.svelte';
  import { siteImage } from '#lib/content.ts';

  const certified = siteImage('card-certified');
  const facts = [
    { value: '1979', label: 'Family-owned and blending since' },
    { value: '50,000 sq ft', label: 'Modern site in Bayswater, Victoria' },
    { value: '28 blenders', label: 'From 500 L to 40,000 L' },
    { value: '3 ISO standards', label: 'Quality, safety and environment' },
  ];
</script>

<svelte:head><title>About Tru-Blu – Tru Blu Oil</title></svelte:head>

<PageHeader title="About Tru-Blu" eyebrow="Lubrication synergy" crumbs={[{ label: 'About' }]} />

<section class="container-x py-14 sm:py-20">
  <div class="grid gap-12 lg:grid-cols-2 lg:items-center">
    <div>
      <p class="eyebrow">Who we are</p>
      <h2 class="mt-2 font-display text-3xl font-bold sm:text-4xl">An independent Australian blender for over 45 years</h2>
      <p class="mt-5 text-lg leading-8 text-slate-600">
        Tru-Blu Oil Australia is a family-owned company that began in 1979 making viscosity index improvers. Today we blend a complete range of automotive, agricultural, marine,
        trucking, mining and industrial lubricants, and toll blend for other brands in Australia and overseas.
      </p>
      <a href={resolve('/about/[page]', { page: 'company-profile' })} class="mt-8 btn btn-navy">Read our company profile <Icon name="arrowRight" class="size-4" /></a>
    </div>
    <dl class="grid grid-cols-2 gap-4">
      {#each facts as f (f.label)}
        <div class="card p-6">
          <dd class="font-display text-2xl font-extrabold text-navy">{f.value}</dd>
          <dt class="mt-1 text-sm text-slate-500">{f.label}</dt>
        </div>
      {/each}
    </dl>
  </div>
</section>

<section class="bg-white py-14 sm:py-20">
  <div class="container-x">
    <div class="flex flex-wrap items-end justify-between gap-6">
      <div>
        <p class="eyebrow">More about us</p>
        <h2 class="mt-2 font-display text-3xl font-bold">Policies, certification and customers</h2>
      </div>
      {#if certified}<img src={certified} alt="ISO 9001, 14001 and 45001 certification marks" class="h-14 w-auto" />{/if}
    </div>
    <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {#each aboutPages as p (p.slug)}
        <a
          href={resolve('/about/[page]', { page: p.slug })}
          class="group flex flex-col rounded-2xl bg-slate-50 p-7 ring-1 ring-slate-200/70 transition hover:bg-white hover:shadow-lg"
        >
          <h3 class="font-display text-lg font-bold group-hover:text-navy">{p.title}</h3>
          <p class="mt-2 flex-1 text-sm leading-6 text-slate-600">{p.summary}</p>
          <span class="mt-5 flex items-center gap-2 text-sm font-semibold text-navy group-hover:gap-3">Read more <Icon name="arrowRight" class="size-4" /></span>
        </a>
      {/each}
    </div>
  </div>
</section>
