<script lang="ts">
  import PageHero from '#lib/components/PageHero.svelte';
</script>

<svelte:head><title>Contact Us – Tru Blu Oil</title></svelte:head>

<PageHero title="Contact Us" />
<div class="prose-tb mx-auto max-w-4xl px-4 py-10 sm:px-8">
  <address class="not-italic">
    <strong>Tru Blu Oil</strong><br />
    6 Dunlop Court<br />
    Bayswater, Victoria<br />
    AUSTRALIA 3153
  </address>
  <p>
    Phone: <a href="tel:+61397204400">+61 3 9720 4400</a><br />
    Email: <a href="mailto:orders@trubluoil.com.au">orders@trubluoil.com.au</a>
  </p>
  <iframe
    title="Map to Tru Blu Oil"
    class="mt-6 h-80 w-full border-0"
    loading="lazy"
    src="https://maps.google.com/maps?q=6%20Dunlop%20Court%2C%20Bayswater%20VIC%203153&output=embed"
  ></iframe>
</div>
