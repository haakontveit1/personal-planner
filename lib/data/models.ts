// Data models — the shape of every piece of data the app stores.

// ─── Task ────────────────────────────────────────────────────────────────────

export type TaskStatus = 'pending' | 'completed' | 'skipped';

// Lane determines where the task lives in the Tasks tab.
// 'work' = tracked by customer, no daily target.
// 'afterwork' = personal to-dos with duration that feeds the day % ring.
// null = unassigned (inbox / brain dump items that haven't been sorted yet).
export type TaskLane = 'work' | 'afterwork' | null;

export type CalendarCategory =
  | 'meals'
  | 'work'
  | 'private'
  | 'workout'
  | 'remember'
  | 'plans'
  | 'deadlines'
  | 'inbox';

export interface Task {
  id: string;
  title: string;
  notes: string | null;
  status: TaskStatus;
  category: CalendarCategory;
  lane: TaskLane;
  customer: string | null;       // for Work lane tasks
  durationMinutes: number | null; // for Afterwork lane tasks, feeds day %
  isBacklog: boolean;             // false = "Today's to-do", true = "Things to be done"
  dueDate: string | null;
  dueTime: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Brain Dump ───────────────────────────────────────────────────────────────

export interface BrainDumpItem {
  id: string;
  text: string;
  createdAt: string;
}

// ─── Journal Entry ───────────────────────────────────────────────────────────

export interface JournalEntry {
  id: string;
  date: string;           // 'YYYY-MM-DD'
  rating: number;         // 1–100, required
  ratingNote: string | null; // quick note explaining the rating
  bedTime: string | null;    // 'HH:MM'
  wakeTime: string | null;   // 'HH:MM'
  learning: string | null;
  tomorrow: string | null;   // "tomorrow I will…" → feeds planner
  photoUris: string[];
  createdAt: string;
  updatedAt: string;
}

// ─── Diary Entry (legacy, kept for backward compat) ──────────────────────────

export interface DiaryEntry {
  id: string;
  date: string;
  text: string;
  photoUris: string[];
  createdAt: string;
  updatedAt: string;
}

// ─── Wishlist ─────────────────────────────────────────────────────────────────

export interface WishlistItem {
  id: string;
  name: string;
  currentPrice: number | null;  // in user's currency
  targetPrice: number | null;   // notify when drops to or below this
  isWatching: boolean;
  onSale: boolean;
  salePrice: number | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Dev Goal ────────────────────────────────────────────────────────────────

export interface DevGoal {
  id: string;
  weekStart: string;       // 'YYYY-MM-DD' Monday
  targetHours: number;     // e.g. 5
  loggedMinutes: number;   // accumulated from dev tasks this week
}

// ─── Weekly Review ────────────────────────────────────────────────────────────

export interface WeeklyGoal {
  id: string;
  weekStart: string;
  text: string;
  isWish: boolean;
  achieved: boolean;
}

export interface WeeklyReview {
  id: string;
  weekStart: string;
  reflection: string;
  completedAt: string;
}

// ─── Export/Import bundle ─────────────────────────────────────────────────────

export interface DataExport {
  exportedAt: string;
  appVersion: string;
  tasks: Task[];
  diaryEntries: DiaryEntry[];
  weeklyGoals: WeeklyGoal[];
  weeklyReviews: WeeklyReview[];
}
