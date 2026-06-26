// Tasks home — day progress ring + Work and Afterwork lane cards.
// Design ref: Screen A from Calendar Sketches v3.

import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getTasksByLane, getTodayAfterworkTasks } from '@/lib/data/tasks';
import type { Task } from '@/lib/data/models';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/theme';

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

function todayLabel() {
  const now = new Date();
  const weekday = now.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const day = now.getDate();
  const hour = now.getHours();
  const period = hour < 12 ? 'MORNING' : hour < 17 ? 'AFTERNOON' : 'EVENING';
  return `${weekday} ${day} · ${period}`;
}

// ─── Simple ring progress (full ring + % text; animated arc comes in step 5) ──

function DonutRing({
  percent,
  size = 62,
  color,
  label,
}: {
  percent: number;
  size: number;
  color: string;
  label: string;
}) {
  const borderW = Math.max(4, Math.round(size * 0.08));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {/* Track */}
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: borderW,
          borderColor: Colors.border,
        }}
      />
      {/* Fill arc using two clipped halves */}
      <ProgressArc percent={percent} size={size} color={color} borderW={borderW} />
      {/* Label */}
      <Text style={{ fontSize: size * 0.22, fontWeight: '600', color: Colors.textPrimary }}>
        {label}
      </Text>
    </View>
  );
}

// Implements a conic-progress ring via two rotate-clipped half-circles.
function ProgressArc({
  percent,
  size,
  color,
  borderW,
}: {
  percent: number;
  size: number;
  color: string;
  borderW: number;
}) {
  const pct = Math.max(0, Math.min(100, percent));
  if (pct === 0) return null;

  const half = size / 2;
  // Angle for left half (right side of circle = 0°..180°)
  const rightDeg = Math.min(pct * 3.6, 180);
  // Angle for right half (left side = 180°..360°)
  const leftDeg = pct > 50 ? (pct - 50) * 3.6 : 0;

  const ringStyle = {
    width: size,
    height: size,
    borderRadius: half,
    borderWidth: borderW,
    borderColor: color,
  };

  return (
    <>
      {/* Right side of ring (0° → 180°) */}
      <View
        style={{
          position: 'absolute',
          width: half,
          height: size,
          left: half,
          overflow: 'hidden',
        }}
      >
        <View
          style={[
            ringStyle,
            { position: 'absolute', left: -half },
            { transform: [{ rotate: `${rightDeg - 180}deg` }] },
          ]}
        />
      </View>
      {/* Left side of ring (180° → 360°) — only shown if > 50% */}
      {pct > 50 && (
        <View
          style={{
            position: 'absolute',
            width: half,
            height: size,
            left: 0,
            overflow: 'hidden',
          }}
        >
          <View
            style={[
              ringStyle,
              { position: 'absolute', left: 0 },
              { transform: [{ rotate: `${leftDeg - 180}deg` }] },
            ]}
          />
        </View>
      )}
    </>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function TasksScreen() {
  const router = useRouter();
  const [workTasks, setWorkTasks] = useState<Task[]>([]);
  const [afterworkTasks, setAfterworkTasks] = useState<Task[]>([]);

  const loadTasks = useCallback(async () => {
    const [work, afterwork] = await Promise.all([
      getTasksByLane('work'),
      getTodayAfterworkTasks(todayISO()),
    ]);
    setWorkTasks(work);
    setAfterworkTasks(afterwork);
  }, []);

  useFocusEffect(useCallback(() => { loadTasks(); }, [loadTasks]));

  const afterworkDone = afterworkTasks.filter((t) => t.status === 'completed');
  const afterworkPending = afterworkTasks.filter((t) => t.status === 'pending');
  const dayPercent =
    afterworkTasks.length > 0
      ? Math.round((afterworkDone.length / afterworkTasks.length) * 100)
      : 0;

  // Total minutes left to do (pending afterwork tasks with known duration)
  const minutesLeft = afterworkPending.reduce(
    (sum, t) => sum + (t.durationMinutes ?? 0),
    0
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Date header */}
        <Text style={styles.dateLabel}>{todayLabel()}</Text>

        {/* Day progress row */}
        <View style={styles.progressRow}>
          <DonutRing
            percent={dayPercent}
            size={62}
            color={Colors.success}
            label={`${dayPercent}%`}
          />
          <View style={styles.progressText}>
            <Text style={styles.progressTitle}>Day progress</Text>
            <Text style={styles.progressSub}>Afterwork only — Work doesn't count</Text>
          </View>
        </View>

        {/* Work lane card */}
        <TouchableOpacity
          style={[styles.laneCard, styles.laneCardWork]}
          onPress={() => router.push('/work')}
          activeOpacity={0.85}
        >
          <View style={styles.laneCardHeader}>
            <Text style={styles.laneCardTitle}>Work</Text>
            <View style={styles.trackingBadge}>
              <Text style={styles.trackingBadgeText}>TRACKING</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </View>
          <Text style={styles.laneCardSub}>
            {workTasks.length === 0
              ? 'No tasks yet'
              : `${workTasks.length} to remember · grouped by customer`}
          </Text>
        </TouchableOpacity>

        {/* Afterwork lane card */}
        <TouchableOpacity
          style={[styles.laneCard, styles.laneCardAfterwork]}
          onPress={() => router.push('/afterwork')}
          activeOpacity={0.85}
        >
          <View style={styles.laneCardHeader}>
            <DonutRing
              percent={dayPercent}
              size={46}
              color={Colors.success}
              label={`${dayPercent}%`}
            />
            <View style={styles.afterworkInfo}>
              <Text style={styles.laneCardTitle}>Afterwork</Text>
              <Text style={styles.laneCardSub}>
                {afterworkTasks.length === 0
                  ? 'Nothing for today'
                  : `${afterworkDone.length} of ${afterworkTasks.length} today${minutesLeft > 0 ? ` · ${minutesLeft}m left` : ''}`}
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </View>
        </TouchableOpacity>

        <Text style={styles.growthHint}>growth moved to its own tab ↗</Text>

        {/* Add a task */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/task/new')}
          activeOpacity={0.85}
        >
          <Text style={styles.addButtonText}>＋  Add a task</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const WORK_COLOR = Colors.categoryWork;   // blue
const AFTERWORK_COLOR = Colors.success;    // teal/green

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  dateLabel: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    fontWeight: Typography.medium,
    letterSpacing: 1,
    marginBottom: Spacing.md,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  progressText: { flex: 1 },
  progressTitle: {
    fontSize: Typography.md,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  progressSub: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
  },
  laneCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    borderLeftWidth: 6,
  },
  laneCardWork: {
    borderLeftColor: WORK_COLOR,
  },
  laneCardAfterwork: {
    borderLeftColor: AFTERWORK_COLOR,
  },
  laneCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  laneCardTitle: {
    fontSize: Typography.lg,
    color: Colors.textPrimary,
    fontWeight: Typography.medium,
  },
  trackingBadge: {
    backgroundColor: WORK_COLOR,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    marginLeft: Spacing.xs,
  },
  trackingBadgeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: Typography.semibold,
    letterSpacing: 0.5,
  },
  chevron: {
    marginLeft: 'auto',
    fontSize: Typography.xl,
    color: Colors.textMuted,
  },
  laneCardSub: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginLeft: 2,
  },
  afterworkInfo: { flex: 1 },
  growthHint: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    marginTop: Spacing.xs,
  },
  addButton: {
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: Typography.md,
    color: Colors.textSecondary,
  },
});
