<script lang="ts">
  import Seo from '#lib/components/Seo.svelte';
  import { business, jsonLd } from '#lib/seo.ts';
  import { resolve } from '$app/paths';
  import CategoryCard from '#lib/components/CategoryCard.svelte';
  import type { Path } from '$app/types';
  import CmsIcon from '#lib/components/CmsIcon.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import SearchBox from '#lib/components/SearchBox.svelte';
  import { categories, fileUrl } from '#lib/catalog.ts';
  import { home as t, site } from '#lib/site.ts';

  const slides = t.slides.map((s) => ({
    src: fileUrl(s.src)!,
    srcset: s.sizes.map((z) => `${fileUrl(z.src)} ${z.width}w`).join(', '),
    preview: s.preview,
  }));
  // The converter checks every page in cms/01-home is a real page on the site.
  const link = (page: string) => resolve(page as Path);
  const certified = fileUrl(site.certified);

  // Starts on a random picture once the page is running in the browser (the prerendered page can't
  // pick one, so the hero fades in from navy), then a new picture every 7 seconds unless reduced motion is on.
  let current = $state(-1);
  $effect(() => {
    current = Math.floor(Math.random() * slides.length);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => (current = (current + 1) % slides.length), 7000);
    return () => clearInterval(id);
  });

  // Only the slide on screen and the next one download their photo (sized for the screen, via srcset),
  // so the rest cost nothing until they're due. Until a photo arrives, its tiny blurred preview shows.
  const wanted = $state(slides.map(() => false));
  const loaded = $state(slides.map(() => false));
  $effect(() => {
    if (current < 0) return;
    wanted[current] = true;
    wanted[(current + 1) % slides.length] = true;
  });
</script>

<Seo title="{site.name} – Australian lubricant blender since 1979" description={t.description} fullTitle />
<svelte:head>{@html jsonLd(business())}</svelte:head>

<!-- Hero -->
<!-- Layers: photos (z-0) < facts strip (z-20) < hero text and search (z-30), so the facts strip can
     overlap the photo while search results still drop over the strip.
     Phones show the wide photos as a full-width 16:9 band under the header, so they aren't cropped
     to a narrow tall slice; from tablet up they fill the hero behind the text. -->
<section class="relative bg-navy-deep sm:flex sm:min-h-[88svh] sm:items-center">
  {#each slides as slide, i (slide.src)}
    <div
      class="absolute inset-x-0 top-20 z-0 aspect-video w-full overflow-hidden transition-opacity duration-[1500ms] sm:inset-0 sm:aspect-auto sm:size-full {i === current
        ? 'opacity-100'
        : 'opacity-0'}"
    >
      {#if wanted[i]}
        <img src={slide.preview} alt="" class="absolute inset-0 size-full scale-110 object-cover blur-xl" />
        <img
          src={slide.src}
          srcset={slide.srcset}
          sizes="100vw"
          alt=""
          onload={() => (loaded[i] = true)}
          class="absolute inset-0 size-full object-cover transition-opacity duration-700 {loaded[i] ? 'opacity-100' : 'opacity-0'}"
        />
      {/if}
    </div>
  {/each}
  <div class="absolute inset-x-0 top-20 z-0 aspect-video bg-linear-to-b from-navy-deep/10 via-navy-deep/30 to-navy-deep sm:hidden"></div>
  <div class="absolute inset-0 z-0 hidden bg-linear-to-r from-navy-deep/95 via-navy/75 to-navy/20 sm:block"></div>
  <div class="absolute inset-x-0 bottom-0 z-0 hidden h-40 bg-linear-to-t from-navy-deep/60 to-transparent sm:block"></div>

  <div class="pointer-events-none relative z-30 container-x pt-[calc(5rem+56.25vw)] pb-20 sm:pt-36 lg:pt-40">
    <div class="pointer-events-auto max-w-2xl">
      <p class="label !text-sky">{t.label}</p>
      <h1 class="mt-4 font-display text-4xl leading-[1.1] font-extrabold text-white sm:text-6xl">{t.title}</h1>
      <p class="mt-6 max-w-xl text-lg leading-8 text-white/80">{t.intro}</p>
      <div class="mt-8 max-w-xl"><SearchBox id="hero-search" /></div>
      <div class="mt-6 flex flex-wrap gap-3">
        <a href={resolve('/products')} class="btn btn-primary">{t.buttons.browse} <Icon name="arrowRight" class="size-4" /></a>
        <a href={resolve('/toll-blending')} class="btn btn-ghost">{t.buttons.toll}</a>
      </div>
    </div>
  </div>

  <div class="absolute right-6 bottom-16 z-10 hidden gap-1.5 sm:flex" aria-hidden="true">
    {#each slides as slide, i (slide.src)}
      <span class="h-1 rounded-full transition-all duration-500 {i === current ? 'w-8 bg-accent' : 'w-3 bg-white/40'}"></span>
    {/each}
  </div>
</section>

<!-- Stats -->
<section class="relative z-20 -mt-12">
  <div class="container-x">
    <dl class="grid grid-cols-2 divide-slate-100 card lg:grid-cols-4 lg:divide-x">
      {#each t.facts as s (s.label)}
        <div class="p-6 sm:p-8">
          <dt class="text-sm text-slate-500">{s.label}</dt>
          <dd class="mt-1 font-display text-2xl font-extrabold whitespace-nowrap text-navy xl:text-3xl">{s.value}</dd>
        </div>
      {/each}
    </dl>
  </div>
</section>

<!-- Categories -->
<section class="container-x py-20 sm:py-24">
  <div class="flex flex-wrap items-end justify-between gap-4">
    <div>
      <p class="label">{t.range.label}</p>
      <h2 class="mt-2 font-display text-3xl font-bold sm:text-4xl">{t.range.title}</h2>
    </div>
    <a href={resolve('/products')} class="flex items-center gap-2 font-display text-sm font-semibold text-navy hover:gap-3">
      {t.range.link}
      <Icon name="arrowRight" class="size-4" />
    </a>
  </div>
  <div class="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
    {#each categories as c (c.slug)}<CategoryCard category={c} />{/each}
  </div>
</section>

<!-- Why Tru-Blu -->
<section class="bg-white py-20 sm:py-24">
  <div class="container-x">
    <div>
      <p class="label">{t.why.label}</p>
      <h2 class="mt-2 font-display text-3xl font-bold sm:text-4xl">{t.why.title}</h2>
    </div>
    <div class="mt-12 grid gap-6 md:grid-cols-3">
      {#each t.why.cards as f (f.title)}
        <a href={link(f.page)} class="group flex flex-col rounded-2xl bg-slate-50 p-8 ring-1 ring-slate-200/70 transition hover:bg-white hover:shadow-lg">
          <span class="grid size-12 place-items-center rounded-xl bg-navy text-sky"><CmsIcon name={f.icon} class="size-6" /></span>
          <h3 class="mt-6 font-display text-xl font-bold">{f.title}</h3>
          <p class="mt-3 flex-1 leading-7 text-slate-600">{f.text}</p>
          {#if f.showCertified && certified}<img src={certified} alt="ISO 9001, 14001 and 45001 certification marks" class="mt-6 h-14 w-auto self-start" />{/if}
          <span class="mt-6 flex items-center gap-2 font-display text-sm font-semibold text-navy group-hover:gap-3">{f.link} <Icon name="arrowRight" class="size-4" /></span>
        </a>
      {/each}
    </div>
  </div>
</section>

<!-- Testimonial -->
<section class="container-x py-20 sm:py-24">
  <figure class="mx-auto max-w-3xl text-center">
    <Icon name="quote" class="mx-auto size-10 text-accent" />
    <blockquote class="mt-6 font-display text-xl leading-relaxed font-semibold text-ink sm:text-2xl">{t.quote.text}</blockquote>
    <figcaption class="mt-6 text-sm text-slate-500">{t.quote.by}</figcaption>
  </figure>
  <div class="text-center">
    <a href={link(t.quote.page)} class="mt-4 inline-flex items-center gap-2 font-display text-sm font-semibold text-navy hover:gap-3">
      {t.quote.link}
      <Icon name="arrowRight" class="size-4" />
    </a>
  </div>
</section>

<!-- Call to action -->
<section class="container-x pb-20 sm:pb-24">
  <div class="relative isolate overflow-hidden rounded-3xl bg-navy px-8 py-14 sm:px-14">
    <div class="absolute -top-24 -right-24 -z-10 size-72 rounded-full bg-accent/20 blur-3xl"></div>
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
