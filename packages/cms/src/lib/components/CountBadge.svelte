<script lang="ts">
  // A round count badge, like the number on an app icon. Zero shows grey.
  let { count }: { count: number } = $props();
</script>

<span class="inline-grid h-5 min-w-5 place-items-center rounded-full px-1 text-[0.6875rem] font-semibold {count ? 'bg-navy text-white' : 'bg-slate-200 text-slate-500'}">
  {count}
</span>
