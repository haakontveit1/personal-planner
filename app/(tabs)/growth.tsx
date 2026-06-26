// Growth tab — hub for brain dump, journal, and planner.
// Design ref: Screen F from Calendar Sketches v3.

import { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getTasksByLane } from '@/lib/data/tasks';
import type { Task } from '@/lib/data/models';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/theme';

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

export default function GrowthScreen() {
  const router = useRouter();
  const [devTasks, setDevTasks] = useState<Task[]>([]);

  // Dev tasks are afterwork tasks that the user has tagged for personal development.
  // For now we load all non-backlog afterwork tasks as a proxy until dev tagging is built.
  const loadDevTasks = useCallback(async () => {
    try {
      const tasks = await getTasksByLane('afterwork');
      // Filter to today's tasks only as a rough "today's dev" list.
      const today = todayISO();
      setDevTasks(tasks.filter((t) => !t.isBacklog && t.dueDate === today).slice(0, 5));
    } catch (err) {
      console.error('[Growth] failed to load dev tasks', err);
    }
  }, []);

  useFocusEffect(useCallback(() => { loadDevTasks(); }, [loadDevTasks]));

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Growth</Text>

        {/* Weekly dev goal progress — target hours set in Planner */}
        <View style={styles.goalCard}>
          <View style={styles.goalHeader}>
            <Text style={styles.goalLabel}>WEEKLY DEV GOAL</Text>
            <Text style={styles.goalProgress}>set in Planner →</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: '0%' }]} />
          </View>
          <Text style={styles.goalSub}>Tap Planner to set a target for this week</Text>
        </View>

        {/* Today's dev tasks */}
        <Text style={styles.sectionLabel}>TODAY'S DEV</Text>
        {devTasks.length === 0 ? (
          <Text style={styles.emptyNote}>No dev tasks for today. Add them via the Tasks tab.</Text>
        ) : (
          devTasks.map((t) => (
            <View key={t.id} style={styles.devTaskRow}>
              <View style={styles.checkbox} />
              <Text style={styles.devTaskTitle} numberOfLines={1}>{t.title}</Text>
              {t.durationMinutes != null && (
                <Text style={styles.devTaskDur}>{t.durationMinutes}m</Text>
              )}
            </View>
          ))
        )}

        {/* Jump buttons */}
        <Text style={styles.sectionLabel}>JUMP TO</Text>
        <View style={styles.jumpRow}>
          <TouchableOpacity
            style={styles.jumpCard}
            onPress={() => router.push('/growth/braindump')}
            activeOpacity={0.85}
          >
            <Text style={styles.jumpIcon}>⚡</Text>
            <Text style={styles.jumpLabel}>Brain dump</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.jumpCard}
            onPress={() => router.push('/growth/journal')}
            activeOpacity={0.85}
          >
            <Text style={styles.jumpIcon}>✎</Text>
            <Text style={styles.jumpLabel}>Journal</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.jumpCard}
            onPress={() => router.push('/growth/planner')}
            activeOpacity={0.85}
          >
            <Text style={styles.jumpIcon}>◷</Text>
            <Text style={styles.jumpLabel}>Planner</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const DEV_COLOR = Colors.accent; // purple

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  title: {
    fontSize: Typography.title,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  goalCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 6,
    borderLeftColor: DEV_COLOR,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: Spacing.sm,
  },
  goalLabel: {
    fontSize: Typography.xs,
    color: DEV_COLOR,
    fontWeight: Typography.semibold,
    letterSpacing: 0.5,
  },
  goalProgress: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
  },
  progressTrack: {
    height: 10,
    backgroundColor: Colors.border,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginBottom: Spacing.xs,
  },
  progressFill: {
    height: '100%',
    backgroundColor: DEV_COLOR,
    borderRadius: BorderRadius.full,
  },
  goalSub: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
  },
  sectionLabel: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    fontWeight: Typography.semibold,
    letterSpacing: 0.8,
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  emptyNote: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    marginBottom: Spacing.md,
  },
  devTaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  checkbox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  devTaskTitle: {
    flex: 1,
    fontSize: Typography.md,
    color: Colors.textPrimary,
  },
  devTaskDur: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
  },
  jumpRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  jumpCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    alignItems: 'center',
  },
  jumpIcon: {
    fontSize: 22,
    marginBottom: Spacing.xs,
  },
  jumpLabel: {
    fontSize: Typography.sm,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
});
