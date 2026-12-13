import type { Table } from '../types.ts';

// Parents before children: push in this order, delete in reverse.
export const TABLES: Table[] = [
  {
    collection: 'categories',
    file: 'categories',
    pk: 'slug',
    fields: ['slug', 'name', 'sort_order', 'intro'],
  },
  {
    collection: 'sub_categories',
    file: 'sub-categories',
    pk: 'slug',
    fields: ['slug', 'name', 'sort_order', 'intro'],
  },
  {
    collection: 'products',
    file: 'products',
    pk: 'code',
    fields: ['code', 'name', 'slug', 'description', 'applications', 'benefits', 'spec_details', 'packaging', 'more'],
  },
  {
    collection: 'product_matrix',
    file: 'product-matrix',
    pk: 'id',
    fields: ['category', 'sub_category', 'product', 'sort_order'],
  },
];
