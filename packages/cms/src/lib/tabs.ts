/** "?tab=<tab>" for a Save redirect, from the open tab the form sent (see Tabs.svelte), so Save comes back to it. */
export const tabQuery = (form: FormData) => {
  const tab = String(form.get('tab') ?? '');
  return /^[a-z0-9-]+$/.test(tab) ? `?tab=${tab}` : '';
};
