<script lang="ts">
  import Icon from '#lib/components/Icon.svelte';
  import PageHeader from '#lib/components/PageHeader.svelte';

  const address = '6 Dunlop Court, Bayswater VIC 3153';
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Tru-Blu Oil, ' + address)}`;
</script>

<svelte:head><title>Contact – Tru Blu Oil</title></svelte:head>

<PageHeader title="Get in touch" eyebrow="Contact and sales" crumbs={[{ label: 'Contact' }]}>
  <p class="mt-6 max-w-2xl text-lg leading-8 text-white/80">Call or email our friendly team to place an order or get technical advice.</p>
</PageHeader>

<section class="container-x grid gap-6 py-14 sm:py-20 lg:grid-cols-3">
  <a href="tel:+61397204400" class="group card p-8 transition hover:shadow-lg">
    <span class="grid size-12 place-items-center rounded-xl bg-navy text-accent"><Icon name="phone" class="size-6" /></span>
    <h2 class="mt-6 font-display text-lg font-bold">Phone</h2>
    <p class="mt-1 text-2xl font-semibold text-navy">(03) 9720 4400</p>
    <p class="mt-1 text-sm text-slate-500">International +61 3 9720 4400</p>
  </a>
  <div class="card p-8">
    <span class="grid size-12 place-items-center rounded-xl bg-navy text-accent"><Icon name="mail" class="size-6" /></span>
    <h2 class="mt-6 font-display text-lg font-bold">Email</h2>
    <p class="mt-1"><a href="mailto:orders@trubluoil.com.au" class="font-semibold text-navy hover:underline">orders@trubluoil.com.au</a></p>
    <p class="mt-1 text-sm text-slate-500">Orders</p>
    <p class="mt-3"><a href="mailto:sales@trubluoil.com.au" class="font-semibold text-navy hover:underline">sales@trubluoil.com.au</a></p>
    <p class="mt-1 text-sm text-slate-500">Sales and technical enquiries</p>
  </div>
  <a href={mapUrl} target="_blank" rel="noopener" class="group card p-8 transition hover:shadow-lg">
    <span class="grid size-12 place-items-center rounded-xl bg-navy text-accent"><Icon name="pin" class="size-6" /></span>
    <h2 class="mt-6 font-display text-lg font-bold">Visit us</h2>
    <p class="mt-1 text-slate-700">6 Dunlop Court<br />Bayswater, Victoria<br />Australia 3153</p>
    <p class="mt-3 flex items-center gap-1 text-sm font-semibold text-navy group-hover:gap-2">Open in Google Maps <Icon name="arrowRight" class="size-4" /></p>
  </a>
</section>

<section class="container-x pb-14 sm:pb-20">
  <div class="flex flex-col gap-4 card p-8 sm:flex-row sm:items-center">
    <span class="grid size-12 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent-dark"><Icon name="check" class="size-6" /></span>
    <p class="leading-7 text-slate-600">
      <strong class="text-ink">Not sure which product you need?</strong> Your equipment’s owner’s manual will tell you. If you don’t have it, tell us the make, model and year of your
      equipment and we’ll find the right product.
    </p>
  </div>
</section>
