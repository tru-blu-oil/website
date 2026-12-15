<script lang="ts">
  // A Delete button that asks first, in a dialog. With action it posts its own form (list rows); without, it must sit
  // inside a form, and deleting submits that form to ?/delete (edit screens).
  import { enhance } from '$app/forms';
  let { name, label = 'Delete', action, class: look }: { name: string; label?: string; action?: string; class: string } = $props();
  let dialog = $state<HTMLDialogElement>();
</script>

{#snippet body()}
  <button type="button" class={look} aria-label={label === 'Delete' ? `Delete ${name}` : undefined} onclick={() => dialog?.showModal()}>{label}</button>
  <dialog bind:this={dialog} class="m-auto w-[min(28rem,92vw)] rounded-xl p-0 shadow-2xl backdrop:bg-navy/50" onclick={(e) => e.target === dialog && dialog?.close()}>
    <div class="grid gap-4 p-6">
      <h2 class="text-lg font-bold text-slate-900">Delete {name}?</h2>
      <p class="text-sm text-slate-600">This can't be undone.</p>
      <div class="flex justify-end gap-2">
        <!-- Cancel has focus, so Enter never deletes by accident. -->
        <!-- svelte-ignore a11y_autofocus -->
        <button type="button" class="btn-quiet btn" autofocus onclick={() => dialog?.close()}>Cancel</button>
        <button class="btn bg-accent text-white hover:bg-accent/85" formaction={action ? undefined : '?/delete'} formnovalidate onclick={() => dialog?.close()}> Delete </button>
      </div>
    </div>
  </dialog>
{/snippet}

{#if action}
  <form method="POST" {action} use:enhance>{@render body()}</form>
{:else}
  {@render body()}
{/if}
