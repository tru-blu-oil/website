import type { Table } from '../types.ts';

// Parents before children: push in this order, delete in reverse.
export const TABLES: Table[] = [
  {
    collection: 'categories',
    file: 'categories',
    pk: 'id',
    sort: 'sort_order,name',
    fields: ['id', 'name', 'alternate_name', 'slug', 'sort_order'],
  },
  {
    collection: 'sub_categories',
    file: 'sub-categories',
    pk: 'id',
    sort: 'sort_order,name',
    fields: ['id', 'name', 'alternate_name', 'slug', 'sort_order'],
  },
  {
    collection: 'products',
    file: 'products',
    pk: 'id',
    sort: 'name',
    fields: ['id', 'name', 'slug', 'is_flagship', 'description', 'applications', 'benefits', 'spec_details', 'packaging', 'more'],
  },
  {
    collection: 'product_matrix',
    file: 'product-matrix',
    pk: 'id',
    // Row ids are regenerated on every push, so sort by content to keep the file stable.
    sort: 'category,sub_category,product',
    fields: ['product', 'category', 'sub_category'],
  },
];
