<script lang="ts">
  import Seo from '#lib/components/Seo.svelte';
  import { resolve } from '$app/paths';
  import CmsIcon from '#lib/components/CmsIcon.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import PageHeader from '#lib/components/PageHeader.svelte';
  import { site, tollBlending as t } from '#lib/site.ts';
</script>

<Seo title="Toll Blending" description={t.description} />

<PageHeader title={t.title} label={t.label} crumbs={[{ label: 'Toll Blending' }]}>
  <p class="mt-6 max-w-2xl text-lg leading-8 text-white/80">
    {t.intro}
  </p>
</PageHeader>

<section class="container-x py-14 sm:py-20">
  <div class="grid gap-6 md:grid-cols-3">
    {#each t.points as pt (pt.title)}
      <div class="card p-8">
        <span class="grid size-12 place-items-center rounded-xl bg-navy text-sky"><CmsIcon name={pt.icon} class="size-6" /></span>
        <h2 class="mt-6 font-display text-lg font-bold">{pt.title}</h2>
        <p class="mt-2 leading-7 text-slate-600">{pt.text}</p>
      </div>
    {/each}
  </div>
</section>

<section class="bg-white py-14 sm:py-20">
  <div class="container-x">
    <p class="label">{t.steps.label}</p>
    <h2 class="mt-2 font-display text-3xl font-bold">{t.steps.title}</h2>
    <ol class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {#each t.steps.items as s, i (s.title)}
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
        <h2 class="font-display text-3xl font-bold text-white">{t.contact.title}</h2>
        <p class="mt-3 text-white/75">{t.contact.text}</p>
      </div>
      <!-- Beside the text on desktop the buttons stack, matching the wider one's width. -->
      <div class="flex flex-wrap gap-3 lg:grid lg:shrink-0">
        <a href={site.phoneHref} class="btn btn-primary"><Icon name="phone" class="size-4" /> {site.phone.local}</a>
        <a href={resolve('/contact')} class="btn btn-ghost">Contact us</a>
      </div>
    </div>
  </div>
</section>
