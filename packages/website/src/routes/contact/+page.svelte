<script lang="ts">
  import Seo from '#lib/components/Seo.svelte';
  import CmsIcon from '#lib/components/CmsIcon.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import PageHeader from '#lib/components/PageHeader.svelte';
  import { contact as t, site } from '#lib/site.ts';
</script>

<Seo title="Contact" description={t.description} />

<PageHeader title={t.title} label={t.label} crumbs={[{ label: 'Contact' }]}>
  <p class="mt-6 max-w-2xl text-lg leading-8 text-white/80">{t.intro}</p>
</PageHeader>

<section class="container-x grid gap-6 py-14 sm:py-20 lg:grid-cols-3">
  {#each t.tiles as tile, n (n)}
    {#if tile.kind === 'phone'}
      <a href={site.phoneHref} class="group card p-8 transition hover:shadow-lg">
        <span class="grid size-12 place-items-center rounded-xl bg-navy text-sky"><CmsIcon name={tile.icon} class="size-6" /></span>
        <h2 class="mt-6 font-display text-lg font-bold">{tile.title}</h2>
        <p class="mt-1 text-2xl font-semibold text-navy">{site.phone.local}</p>
        <p class="mt-1 text-sm text-slate-500">{tile.note} {site.phone.international}</p>
      </a>
    {:else if tile.kind === 'email'}
      <div class="card p-8">
        <span class="grid size-12 place-items-center rounded-xl bg-navy text-sky"><CmsIcon name={tile.icon} class="size-6" /></span>
        <h2 class="mt-6 font-display text-lg font-bold">{tile.title}</h2>
        <p class="mt-1"><a href="mailto:{site.email.orders}" class="font-semibold text-navy hover:underline">{site.email.orders}</a></p>
        <p class="mt-1 text-sm text-slate-500">{tile.notes.orders}</p>
        <p class="mt-3"><a href="mailto:{site.email.sales}" class="font-semibold text-navy hover:underline">{site.email.sales}</a></p>
        <p class="mt-1 text-sm text-slate-500">{tile.notes.sales}</p>
      </div>
    {:else}
      <a href={site.mapUrl} target="_blank" rel="noopener" class="group card p-8 transition hover:shadow-lg">
        <span class="grid size-12 place-items-center rounded-xl bg-navy text-sky"><CmsIcon name={tile.icon} class="size-6" /></span>
        <h2 class="mt-6 font-display text-lg font-bold">{tile.title}</h2>
        <p class="mt-1 text-slate-700">
          {#each site.address.lines as line, i (i)}{#if i}<br />{/if}{line}{/each}
        </p>
        <p class="mt-3 flex items-center gap-1 text-sm font-semibold text-navy group-hover:gap-2">{tile.link} <Icon name="arrowRight" class="size-4" /></p>
      </a>
    {/if}
  {/each}
</section>

<section class="container-x pb-14 sm:pb-20">
  <div class="flex flex-col gap-4 card p-8 sm:flex-row sm:items-center">
    <span class="grid size-12 shrink-0 place-items-center rounded-xl bg-sky text-navy"><CmsIcon name={t.tip.icon} class="size-6" /></span>
    <p class="leading-7 text-slate-600">
      <strong class="text-ink">{t.tip.title}</strong>
      {t.tip.text}
    </p>
  </div>
</section>
