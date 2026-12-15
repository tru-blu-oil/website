<script lang="ts">
  // The same editor Directus uses for rich text (TinyMCE), loaded in the browser only.
  // The textarea holds the HTML, so it's sent with the form like any other field.
  import { onMount } from 'svelte';
  import type { Editor } from 'tinymce';

  let { name, value = '' }: { name: string; value?: string | null } = $props();
  let textarea: HTMLTextAreaElement;

  onMount(() => {
    let editor: Editor | undefined;
    (async () => {
      const { default: tinymce } = await import('tinymce');
      await Promise.all([
        import('tinymce/models/dom/model'),
        import('tinymce/themes/silver'),
        import('tinymce/icons/default'),
        import('tinymce/plugins/autoresize'),
        import('tinymce/plugins/code'),
        import('tinymce/plugins/link'),
        import('tinymce/plugins/lists'),
        import('tinymce/plugins/table'),
        import('tinymce/skins/ui/oxide/skin.js'),
        import('tinymce/skins/ui/oxide/content.js'),
        import('tinymce/skins/content/default/content.js'),
      ]);
      [editor] = await tinymce.init({
        target: textarea,
        license_key: 'gpl',
        skin_url: 'default',
        content_css: 'default',
        menubar: false,
        statusbar: false,
        branding: false,
        promotion: false,
        plugins: 'autoresize code link lists table',
        toolbar: 'blocks | bold italic underline | bullist numlist | link table | removeformat | code',
        block_formats: 'Paragraph=p; Heading 2=h2; Heading 3=h3; Heading 4=h4',
        min_height: 160,
        autoresize_bottom_margin: 16,
        // Keep the editor's text in the textarea, so the form always sends the latest.
        setup: (ed) => ed.on('change input undo redo', () => ed.save()),
      });
    })();
    return () => editor?.remove();
  });
</script>

<textarea bind:this={textarea} {name} class="input min-h-40 font-mono text-xs">{value ?? ''}</textarea>
