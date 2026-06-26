// tasks.ts — CRUD operations for tasks.

import * as Crypto from 'expo-crypto';
import type { SQLiteBindValue } from 'expo-sqlite';
import { openDatabase } from './database';
import type { Task, TaskStatus, TaskLane, CalendarCategory } from './models';

function rowToTask(row: Record<string, unknown>): Task {
  return {
    id: row.id as string,
    title: row.title as string,
    notes: (row.notes as string | null) ?? null,
    status: row.status as TaskStatus,
    category: row.category as CalendarCategory,
    lane: (row.lane as TaskLane) ?? null,
    customer: (row.customer as string | null) ?? null,
    durationMinutes: (row.duration_minutes as number | null) ?? null,
    isBacklog: Boolean(row.is_backlog),
    dueDate: (row.due_date as string | null) ?? null,
    dueTime: (row.due_time as string | null) ?? null,
    completedAt: (row.completed_at as string | null) ?? null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

// ─── Create ───────────────────────────────────────────────────────────────────

export type CreateTaskInput = {
  title: string;
  notes?: string;
  category?: CalendarCategory;
  lane?: TaskLane;
  customer?: string;
  durationMinutes?: number;
  isBacklog?: boolean;
  dueDate?: string;
  dueTime?: string;
};

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const db = await openDatabase();
  const now = new Date().toISOString();
  const id = Crypto.randomUUID();

  const task: Task = {
    id,
    title: input.title,
    notes: input.notes ?? null,
    status: 'pending',
    category: input.category ?? 'inbox',
    lane: input.lane ?? null,
    customer: input.customer ?? null,
    durationMinutes: input.durationMinutes ?? null,
    isBacklog: input.isBacklog ?? false,
    dueDate: input.dueDate ?? null,
    dueTime: input.dueTime ?? null,
    completedAt: null,
    createdAt: now,
    updatedAt: now,
  };

  await db.runAsync(
    `INSERT INTO tasks
      (id, title, notes, status, category, lane, customer, duration_minutes,
       is_backlog, due_date, due_time, completed_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      task.id, task.title, task.notes, task.status, task.category,
      task.lane, task.customer, task.durationMinutes,
      task.isBacklog ? 1 : 0,
      task.dueDate, task.dueTime, task.completedAt,
      task.createdAt, task.updatedAt,
    ]
  );

  return task;
}

// ─── Read ─────────────────────────────────────────────────────────────────────

export async function getAllTasks(): Promise<Task[]> {
  const db = await openDatabase();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM tasks ORDER BY created_at DESC'
  );
  return rows.map(rowToTask);
}

export async function getTasksByDate(date: string): Promise<Task[]> {
  const db = await openDatabase();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM tasks WHERE due_date = ? ORDER BY due_time ASC, created_at ASC',
    [date]
  );
  return rows.map(rowToTask);
}

export async function getTasksByLane(lane: TaskLane): Promise<Task[]> {
  const db = await openDatabase();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM tasks WHERE lane = ? AND status != ? ORDER BY created_at ASC',
    [lane, 'completed']
  );
  return rows.map(rowToTask);
}

// Returns today's afterwork tasks (not backlog) for the day progress ring.
export async function getTodayAfterworkTasks(date: string): Promise<Task[]> {
  const db = await openDatabase();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    `SELECT * FROM tasks
     WHERE lane = 'afterwork' AND is_backlog = 0 AND due_date = ?
     ORDER BY created_at ASC`,
    [date]
  );
  return rows.map(rowToTask);
}

export async function getTasksByCategory(category: CalendarCategory): Promise<Task[]> {
  const db = await openDatabase();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM tasks WHERE category = ? ORDER BY created_at DESC',
    [category]
  );
  return rows.map(rowToTask);
}

export async function getTaskById(id: string): Promise<Task | null> {
  const db = await openDatabase();
  const row = await db.getFirstAsync<Record<string, unknown>>(
    'SELECT * FROM tasks WHERE id = ?',
    [id]
  );
  return row ? rowToTask(row) : null;
}

// ─── Update ───────────────────────────────────────────────────────────────────

export type UpdateTaskInput = Partial<Omit<Task, 'id' | 'createdAt' | 'updatedAt'>>;

export async function updateTask(id: string, changes: UpdateTaskInput): Promise<Task | null> {
  const db = await openDatabase();
  const now = new Date().toISOString();

  const fieldMap: Record<string, string> = {
    title: 'title',
    notes: 'notes',
    status: 'status',
    category: 'category',
    lane: 'lane',
    customer: 'customer',
    durationMinutes: 'duration_minutes',
    dueDate: 'due_date',
    dueTime: 'due_time',
    completedAt: 'completed_at',
  };

  const setClauses: string[] = [];
  const values: SQLiteBindValue[] = [];

  for (const [jsKey, sqlCol] of Object.entries(fieldMap)) {
    if (jsKey in changes) {
      setClauses.push(`${sqlCol} = ?`);
      values.push((changes[jsKey as keyof UpdateTaskInput] ?? null) as SQLiteBindValue);
    }
  }

  // Handle isBacklog separately (boolean → integer)
  if ('isBacklog' in changes) {
    setClauses.push('is_backlog = ?');
    values.push(changes.isBacklog ? 1 : 0);
  }

  if (setClauses.length === 0) return getTaskById(id);

  setClauses.push('updated_at = ?');
  values.push(now);
  values.push(id);

  await db.runAsync(
    `UPDATE tasks SET ${setClauses.join(', ')} WHERE id = ?`,
    values
  );

  return getTaskById(id);
}

export async function completeTask(id: string): Promise<Task | null> {
  return updateTask(id, {
    status: 'completed',
    completedAt: new Date().toISOString(),
  });
}

export async function uncompleteTask(id: string): Promise<Task | null> {
  return updateTask(id, { status: 'pending', completedAt: null });
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteTask(id: string): Promise<void> {
  const db = await openDatabase();
  await db.runAsync('DELETE FROM tasks WHERE id = ?', [id]);
}

export async function getAllTasksForExport(): Promise<Task[]> {
  return getAllTasks();
}
