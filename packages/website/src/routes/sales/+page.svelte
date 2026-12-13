<script lang="ts">
  import { resolve } from '$app/paths';
</script>

<!-- Sales enquiries now live on the Contact page; keep the old address working. -->
<svelte:head>
  <meta http-equiv="refresh" content="0; url={resolve('/contact')}" />
  <link rel="canonical" href={resolve('/contact')} />
</svelte:head>
<p class="container-x pt-32 pb-20">Sales enquiries have moved to <a href={resolve('/contact')} class="font-semibold text-navy">Contact</a>.</p>
