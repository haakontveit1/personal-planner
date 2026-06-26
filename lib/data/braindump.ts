// braindump.ts — CRUD for brain dump items (quick capture, sort later).

import * as Crypto from 'expo-crypto';
import { openDatabase } from './database';
import type { BrainDumpItem } from './models';

function rowToItem(row: Record<string, unknown>): BrainDumpItem {
  return {
    id: row.id as string,
    text: row.text as string,
    createdAt: row.created_at as string,
  };
}

export async function getBrainDumpItems(): Promise<BrainDumpItem[]> {
  const db = await openDatabase();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM brain_dump_items ORDER BY created_at DESC'
  );
  return rows.map(rowToItem);
}

export async function addBrainDumpItem(text: string): Promise<BrainDumpItem> {
  const db = await openDatabase();
  const id = Crypto.randomUUID();
  const now = new Date().toISOString();
  await db.runAsync(
    'INSERT INTO brain_dump_items (id, text, created_at) VALUES (?, ?, ?)',
    [id, text, now]
  );
  return { id, text, createdAt: now };
}

export async function deleteBrainDumpItem(id: string): Promise<void> {
  const db = await openDatabase();
  await db.runAsync('DELETE FROM brain_dump_items WHERE id = ?', [id]);
}
