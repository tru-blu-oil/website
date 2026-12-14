<script lang="ts">
  import Seo from '#lib/components/Seo.svelte';
  import { resolve } from '$app/paths';
  import Icon from '#lib/components/Icon.svelte';
  import PageHeader from '#lib/components/PageHeader.svelte';
  import { fileUrl } from '#lib/catalog.ts';
  import { about as t, site } from '#lib/site.ts';

  const certified = fileUrl(site.certified);
</script>

<Seo title={t.title} description={t.description} />

<PageHeader title={t.title} label={t.label} crumbs={[{ label: 'About' }]} />

<section class="container-x py-14 sm:py-20">
  <div class="grid gap-12 lg:grid-cols-2 lg:items-center">
    <div>
      <p class="label">{t.intro.label}</p>
      <h2 class="mt-2 font-display text-3xl font-bold sm:text-4xl">{t.intro.title}</h2>
      <p class="mt-5 text-lg leading-8 text-slate-600">
        {t.intro.text}
      </p>
      <a href={resolve('/about/[page]', { page: t.intro.page })} class="mt-8 btn btn-navy">{t.intro.button} <Icon name="arrowRight" class="size-4" /></a>
    </div>
    <dl class="grid grid-cols-2 gap-4">
      {#each t.facts as f (f.label)}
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
        <p class="label">{t.links.label}</p>
        <h2 class="mt-2 font-display text-3xl font-bold">{t.links.title}</h2>
      </div>
      {#if certified}<img src={certified} alt="ISO 9001, 14001 and 45001 certification marks" class="h-14 w-auto" />{/if}
    </div>
    <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {#each t.links.items as l (l.page)}
        <a
          href={resolve('/about/[page]', { page: l.page })}
          class="group flex flex-col rounded-2xl bg-slate-50 p-7 ring-1 ring-slate-200/70 transition hover:bg-white hover:shadow-lg"
        >
          <h3 class="font-display text-lg font-bold group-hover:text-navy">{l.title}</h3>
          <p class="mt-2 flex-1 text-sm leading-6 text-slate-600">{l.text}</p>
          <span class="mt-5 flex items-center gap-2 text-sm font-semibold text-navy group-hover:gap-3">{t.links.button} <Icon name="arrowRight" class="size-4" /></span>
        </a>
      {/each}
    </div>
  </div>
</section>
