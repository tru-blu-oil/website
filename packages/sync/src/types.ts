export type Row = Record<string, unknown>;
export type Table = { collection: string; file: string; pk: string; sort: string; fields: string[] };
export type Slot = { field: 'image' | 'msds'; label: string; exts: RegExp };
export type DirectusFile = { id: string; filename_download: string; filesize: string | number };
export type ProductFiles = { id: string; image?: DirectusFile | null; msds?: DirectusFile | null };
