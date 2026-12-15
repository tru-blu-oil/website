<script lang="ts">
  // A round count badge, like the number on an app icon. Zero shows grey.
  let { count }: { count: number } = $props();
</script>

<span class="inline-grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-semibold {count ? 'bg-navy text-white' : 'bg-slate-200 text-slate-500'}">{count}</span>
