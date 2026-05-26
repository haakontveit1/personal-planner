// database.ts — SQLite setup and schema.
// All other data modules (tasks, diary, etc.) call openDatabase() from here
// rather than opening their own connections, so there is only one DB handle.

import * as SQLite from 'expo-sqlite';

// The database file is stored in the app's sandboxed data directory.
// It survives app updates and reinstalls (but not a full delete+reinstall).
let db: SQLite.SQLiteDatabase | null = null;

export async function openDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;

  db = await SQLite.openDatabaseAsync('planner.db');

  // Enable WAL mode for better concurrent read performance.
  await db.execAsync('PRAGMA journal_mode = WAL;');

  await createTables(db);
  return db;
}

async function createTables(db: SQLite.SQLiteDatabase): Promise<void> {
  // Each CREATE TABLE uses IF NOT EXISTS so running this again on app start
  // is safe — it will not overwrite existing data.
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS tasks (
      id          TEXT PRIMARY KEY,
      title       TEXT NOT NULL,
      notes       TEXT,
      status      TEXT NOT NULL DEFAULT 'pending',
      category    TEXT NOT NULL DEFAULT 'inbox',
      due_date    TEXT,
      due_time    TEXT,
      completed_at TEXT,
      created_at  TEXT NOT NULL,
      updated_at  TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS diary_entries (
      id          TEXT PRIMARY KEY,
      date        TEXT NOT NULL,
      text        TEXT NOT NULL,
      photo_uris  TEXT NOT NULL DEFAULT '[]',
      created_at  TEXT NOT NULL,
      updated_at  TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS weekly_goals (
      id          TEXT PRIMARY KEY,
      week_start  TEXT NOT NULL,
      text        TEXT NOT NULL,
      is_wish     INTEGER NOT NULL DEFAULT 0,
      achieved    INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS weekly_reviews (
      id          TEXT PRIMARY KEY,
      week_start  TEXT NOT NULL,
      reflection  TEXT NOT NULL,
      completed_at TEXT NOT NULL
    );
  `);
}
