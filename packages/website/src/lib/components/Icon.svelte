<script lang="ts" module>
  // The site's icons, from Lucide (lucide.dev, ISC licence), by the names the site and cms/ use.
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import Check from '@lucide/svelte/icons/check';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Download from '@lucide/svelte/icons/download';
  import Factory from '@lucide/svelte/icons/factory';
  import FileText from '@lucide/svelte/icons/file-text';
  import FlaskConical from '@lucide/svelte/icons/flask-conical';
  import Mail from '@lucide/svelte/icons/mail';
  import MapPin from '@lucide/svelte/icons/map-pin';
  import Menu from '@lucide/svelte/icons/menu';
  import Phone from '@lucide/svelte/icons/phone';
  import Quote from '@lucide/svelte/icons/quote';
  import Search from '@lucide/svelte/icons/search';
  import ShieldCheck from '@lucide/svelte/icons/shield-check';
  import X from '@lucide/svelte/icons/x';

  const icons = {
    phone: Phone,
    mail: Mail,
    pin: MapPin,
    search: Search,
    chevronDown: ChevronDown,
    chevronRight: ChevronRight,
    arrowRight: ArrowRight,
    menu: Menu,
    close: X,
    file: FileText,
    download: Download,
    check: Check,
    shield: ShieldCheck,
    flask: FlaskConical,
    factory: Factory,
    quote: Quote,
  };
  export type IconName = keyof typeof icons;
</script>

<script lang="ts">
  let { name, class: cls = 'size-5' }: { name: IconName; class?: string } = $props();
  const Component = $derived(icons[name]);
</script>

<Component class={cls} aria-hidden="true" />
