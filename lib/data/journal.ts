// journal.ts — CRUD for daily journal entries (rating + optional fields).

import * as Crypto from 'expo-crypto';
import { openDatabase } from './database';
import type { JournalEntry } from './models';

function rowToEntry(row: Record<string, unknown>): JournalEntry {
  return {
    id: row.id as string,
    date: row.date as string,
    rating: row.rating as number,
    ratingNote: (row.rating_note as string | null) ?? null,
    bedTime: (row.bed_time as string | null) ?? null,
    wakeTime: (row.wake_time as string | null) ?? null,
    learning: (row.learning as string | null) ?? null,
    tomorrow: (row.tomorrow as string | null) ?? null,
    photoUris: JSON.parse((row.photo_uris as string) || '[]'),
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export async function getJournalEntryByDate(date: string): Promise<JournalEntry | null> {
  const db = await openDatabase();
  const row = await db.getFirstAsync<Record<string, unknown>>(
    'SELECT * FROM journal_entries WHERE date = ?',
    [date]
  );
  return row ? rowToEntry(row) : null;
}

export async function getAllJournalEntries(): Promise<JournalEntry[]> {
  const db = await openDatabase();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM journal_entries ORDER BY date DESC'
  );
  return rows.map(rowToEntry);
}

export type SaveJournalInput = {
  date: string;
  rating: number;
  ratingNote?: string;
  bedTime?: string;
  wakeTime?: string;
  learning?: string;
  tomorrow?: string;
  photoUris?: string[];
};

// Upsert — one entry per day.
export async function saveJournalEntry(input: SaveJournalInput): Promise<JournalEntry> {
  const db = await openDatabase();
  const now = new Date().toISOString();
  const existing = await getJournalEntryByDate(input.date);

  if (existing) {
    await db.runAsync(
      `UPDATE journal_entries
       SET rating=?, rating_note=?, bed_time=?, wake_time=?, learning=?,
           tomorrow=?, photo_uris=?, updated_at=?
       WHERE date=?`,
      [
        input.rating,
        input.ratingNote ?? null,
        input.bedTime ?? null,
        input.wakeTime ?? null,
        input.learning ?? null,
        input.tomorrow ?? null,
        JSON.stringify(input.photoUris ?? existing.photoUris),
        now,
        input.date,
      ]
    );
    return (await getJournalEntryByDate(input.date))!;
  }

  const id = Crypto.randomUUID();
  await db.runAsync(
    `INSERT INTO journal_entries
       (id, date, rating, rating_note, bed_time, wake_time, learning, tomorrow, photo_uris, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id, input.date, input.rating,
      input.ratingNote ?? null,
      input.bedTime ?? null,
      input.wakeTime ?? null,
      input.learning ?? null,
      input.tomorrow ?? null,
      JSON.stringify(input.photoUris ?? []),
      now, now,
    ]
  );
  return (await getJournalEntryByDate(input.date))!;
}
