// database.ts — SQLite setup, schema, and migrations.

import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export async function openDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;

  db = await SQLite.openDatabaseAsync('planner.db');
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await runMigrations(db);
  return db;
}

// Each migration is keyed by a version number stored in PRAGMA user_version.
// Migrations run in order and are never re-run once applied.
async function runMigrations(db: SQLite.SQLiteDatabase): Promise<void> {
  const result = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version'
  );
  const currentVersion = result?.user_version ?? 0;

  if (currentVersion < 1) {
    await migration_1_initial(db);
    await db.execAsync('PRAGMA user_version = 1');
  }
  if (currentVersion < 2) {
    await migration_2_v3_lanes(db);
    await db.execAsync('PRAGMA user_version = 2');
  }
}

// ─── Migration 1 — initial schema ────────────────────────────────────────────

async function migration_1_initial(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS tasks (
      id            TEXT PRIMARY KEY,
      title         TEXT NOT NULL,
      notes         TEXT,
      status        TEXT NOT NULL DEFAULT 'pending',
      category      TEXT NOT NULL DEFAULT 'inbox',
      due_date      TEXT,
      due_time      TEXT,
      completed_at  TEXT,
      created_at    TEXT NOT NULL,
      updated_at    TEXT NOT NULL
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

// ─── Migration 2 — v3 redesign: lanes, brain dump, journal, wishlist ─────────

async function migration_2_v3_lanes(db: SQLite.SQLiteDatabase): Promise<void> {
  // Extend tasks table with v3 lane fields.
  // SQLite allows ADD COLUMN but not IF NOT EXISTS, so we check first.
  const taskCols = await db.getAllAsync<{ name: string }>(
    "PRAGMA table_info(tasks)"
  );
  const taskColNames = new Set(taskCols.map((c) => c.name));

  if (!taskColNames.has('lane')) {
    await db.execAsync("ALTER TABLE tasks ADD COLUMN lane TEXT");
  }
  if (!taskColNames.has('customer')) {
    await db.execAsync("ALTER TABLE tasks ADD COLUMN customer TEXT");
  }
  if (!taskColNames.has('duration_minutes')) {
    await db.execAsync("ALTER TABLE tasks ADD COLUMN duration_minutes INTEGER");
  }
  if (!taskColNames.has('is_backlog')) {
    await db.execAsync(
      "ALTER TABLE tasks ADD COLUMN is_backlog INTEGER NOT NULL DEFAULT 0"
    );
  }

  // New tables for v3 features.
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS brain_dump_items (
      id          TEXT PRIMARY KEY,
      text        TEXT NOT NULL,
      created_at  TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS journal_entries (
      id           TEXT PRIMARY KEY,
      date         TEXT NOT NULL UNIQUE,
      rating       INTEGER NOT NULL,
      rating_note  TEXT,
      bed_time     TEXT,
      wake_time    TEXT,
      learning     TEXT,
      tomorrow     TEXT,
      photo_uris   TEXT NOT NULL DEFAULT '[]',
      created_at   TEXT NOT NULL,
      updated_at   TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS wishlist_items (
      id            TEXT PRIMARY KEY,
      name          TEXT NOT NULL,
      current_price REAL,
      target_price  REAL,
      is_watching   INTEGER NOT NULL DEFAULT 0,
      on_sale       INTEGER NOT NULL DEFAULT 0,
      sale_price    REAL,
      created_at    TEXT NOT NULL,
      updated_at    TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS dev_goals (
      id             TEXT PRIMARY KEY,
      week_start     TEXT NOT NULL UNIQUE,
      target_hours   REAL NOT NULL DEFAULT 5,
      logged_minutes INTEGER NOT NULL DEFAULT 0
    );
  `);
}
