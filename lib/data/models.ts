// Data models — the shape of every piece of data the app stores.
// All storage and UI code should import from here so the types stay in sync.

// ─── Task ────────────────────────────────────────────────────────────────────

export type TaskStatus = 'pending' | 'completed' | 'skipped';

export type CalendarCategory =
  | 'meals'
  | 'work'
  | 'private'
  | 'workout'
  | 'remember'
  | 'plans'
  | 'deadlines'
  | 'inbox'; // brain dump items before sorting

export interface Task {
  id: string;               // UUID, generated at creation
  title: string;
  notes: string | null;     // optional longer description
  status: TaskStatus;
  category: CalendarCategory;
  dueDate: string | null;   // ISO date string 'YYYY-MM-DD', null = undated
  dueTime: string | null;   // 'HH:MM' or null if no specific time
  completedAt: string | null; // ISO datetime when marked complete
  createdAt: string;          // ISO datetime
  updatedAt: string;          // ISO datetime
}

// ─── Diary Entry ─────────────────────────────────────────────────────────────

export interface DiaryEntry {
  id: string;
  date: string;           // 'YYYY-MM-DD'
  text: string;
  photoUris: string[];    // local file paths to attached photos
  createdAt: string;
  updatedAt: string;
}

// ─── Weekly Review ────────────────────────────────────────────────────────────

export interface WeeklyGoal {
  id: string;
  weekStart: string;      // 'YYYY-MM-DD' of the Monday
  text: string;
  isWish: boolean;        // true = loose wish, false = real goal
  achieved: boolean;
}

export interface WeeklyReview {
  id: string;
  weekStart: string;      // 'YYYY-MM-DD' of the Monday reviewed
  reflection: string;     // free-form text about the week
  completedAt: string;    // when the review was written
}

// ─── Export/Import bundle ─────────────────────────────────────────────────────

// The shape of a full data export. When importing, validate this shape first.
export interface DataExport {
  exportedAt: string;       // ISO datetime
  appVersion: string;       // for future migration compatibility
  tasks: Task[];
  diaryEntries: DiaryEntry[];
  weeklyGoals: WeeklyGoal[];
  weeklyReviews: WeeklyReview[];
}
