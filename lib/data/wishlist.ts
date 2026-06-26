// wishlist.ts — CRUD for the "Things I want to buy" list.

import * as Crypto from 'expo-crypto';
import { openDatabase } from './database';
import type { WishlistItem } from './models';

function rowToItem(row: Record<string, unknown>): WishlistItem {
  return {
    id: row.id as string,
    name: row.name as string,
    currentPrice: (row.current_price as number | null) ?? null,
    targetPrice: (row.target_price as number | null) ?? null,
    isWatching: Boolean(row.is_watching),
    onSale: Boolean(row.on_sale),
    salePrice: (row.sale_price as number | null) ?? null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export async function getWishlistItems(): Promise<WishlistItem[]> {
  const db = await openDatabase();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    // On-sale items first, then by name
    'SELECT * FROM wishlist_items ORDER BY on_sale DESC, created_at DESC'
  );
  return rows.map(rowToItem);
}

export type CreateWishlistInput = {
  name: string;
  currentPrice?: number;
  targetPrice?: number;
};

export async function createWishlistItem(input: CreateWishlistInput): Promise<WishlistItem> {
  const db = await openDatabase();
  const id = Crypto.randomUUID();
  const now = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO wishlist_items
       (id, name, current_price, target_price, is_watching, on_sale, sale_price, created_at, updated_at)
     VALUES (?, ?, ?, ?, 0, 0, NULL, ?, ?)`,
    [id, input.name, input.currentPrice ?? null, input.targetPrice ?? null, now, now]
  );

  return {
    id,
    name: input.name,
    currentPrice: input.currentPrice ?? null,
    targetPrice: input.targetPrice ?? null,
    isWatching: false,
    onSale: false,
    salePrice: null,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateWishlistItem(
  id: string,
  changes: Partial<Pick<WishlistItem, 'name' | 'currentPrice' | 'targetPrice' | 'isWatching' | 'onSale' | 'salePrice'>>
): Promise<void> {
  const db = await openDatabase();
  const now = new Date().toISOString();
  const sets: string[] = ['updated_at = ?'];
  const vals: (string | number | null)[] = [now];

  if ('name' in changes) { sets.push('name = ?'); vals.push(changes.name ?? null); }
  if ('currentPrice' in changes) { sets.push('current_price = ?'); vals.push(changes.currentPrice ?? null); }
  if ('targetPrice' in changes) { sets.push('target_price = ?'); vals.push(changes.targetPrice ?? null); }
  if ('isWatching' in changes) { sets.push('is_watching = ?'); vals.push(changes.isWatching ? 1 : 0); }
  if ('onSale' in changes) { sets.push('on_sale = ?'); vals.push(changes.onSale ? 1 : 0); }
  if ('salePrice' in changes) { sets.push('sale_price = ?'); vals.push(changes.salePrice ?? null); }

  vals.push(id);
  await db.runAsync(`UPDATE wishlist_items SET ${sets.join(', ')} WHERE id = ?`, vals);
}

export async function deleteWishlistItem(id: string): Promise<void> {
  const db = await openDatabase();
  await db.runAsync('DELETE FROM wishlist_items WHERE id = ?', [id]);
}
