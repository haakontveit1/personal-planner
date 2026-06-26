// Afterwork detail screen — progress bar, today's to-dos + backlog.
// Design ref: Screen C from Calendar Sketches v3.

import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SectionList,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getTasksByLane, completeTask, uncompleteTask, updateTask } from '@/lib/data/tasks';
import type { Task } from '@/lib/data/models';
import { hapticLight } from '@/lib/haptics';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/theme';

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

const AW_COLOR = Colors.success; // teal/green

export default function AfterworkScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);

  const load = useCallback(async () => {
    try {
      setTasks(await getTasksByLane('afterwork'));
    } catch (err) {
      console.error('[Afterwork] load error', err);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const today = todayISO();
  const todayTasks = tasks.filter((t) => !t.isBacklog && t.dueDate === today);
  const backlog = tasks.filter((t) => t.isBacklog);

  const done = todayTasks.filter((t) => t.status === 'completed');
  const pct = todayTasks.length > 0
    ? Math.round((done.length / todayTasks.length) * 100)
    : 0;
  const minutesLeft = todayTasks
    .filter((t) => t.status === 'pending')
    .reduce((s, t) => s + (t.durationMinutes ?? 0), 0);

  async function handleToggle(task: Task) {
    await hapticLight();
    if (task.status === 'completed') {
      await uncompleteTask(task.id);
    } else {
      await completeTask(task.id);
    }
    await load();
  }

  async function handleMoveToToday(task: Task) {
    await updateTask(task.id, { isBacklog: false, dueDate: today });
    await load();
  }

  const sections = [
    { key: 'today', title: "TODAY'S TO-DO", data: todayTasks },
    { key: 'backlog', title: 'THINGS TO BE DONE', data: backlog },
  ].filter((s) => s.data.length > 0);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <SectionList
        sections={sections}
        keyExtractor={(t) => t.id}
        contentContainerStyle={styles.list}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.back}>‹</Text>
              </TouchableOpacity>
              <Text style={styles.title}>Afterwork</Text>
              <Text style={styles.tagline}>post-work to-dos</Text>
            </View>

            {/* Progress bar */}
            <View style={styles.progressRow}>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${pct}%` }]} />
              </View>
              <Text style={styles.pctLabel}>{pct}%</Text>
            </View>
          </>
        }
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionLabel}>
            {section.title}
            {section.key === 'backlog' && (
              <Text style={styles.sectionSub}> · not today</Text>
            )}
          </Text>
        )}
        renderItem={({ item, section }) => {
          const isBacklog = section.key === 'backlog';
          const isDone = item.status === 'completed';
          return (
            <View style={styles.taskRow}>
              <TouchableOpacity
                style={[
                  styles.checkbox,
                  isBacklog && styles.checkboxBacklog,
                  isDone && styles.checkboxDone,
                ]}
                onPress={() => handleToggle(item)}
              >
                {isDone && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
              <Text
                style={[
                  styles.taskTitle,
                  isDone && styles.taskTitleDone,
                  isBacklog && styles.taskTitleBacklog,
                ]}
                numberOfLines={2}
              >
                {item.title}
              </Text>
              {item.durationMinutes != null && (
                <Text style={styles.dur}>{item.durationMinutes}m</Text>
              )}
              {isBacklog && (
                <TouchableOpacity onPress={() => handleMoveToToday(item)}>
                  <Text style={styles.todayBtn}>→ today</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.empty}>
            No afterwork tasks yet. Tap + to add one.
          </Text>
        }
        ListFooterComponent={
          <Text style={styles.summary}>
            {todayTasks.length > 0
              ? `${done.length} of ${todayTasks.length} done${minutesLeft > 0 ? ` · ${minutesLeft}m left` : ''}`
              : ''}
          </Text>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/task/new?lane=afterwork')}
        activeOpacity={0.85}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.lg, paddingBottom: 100 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  back: { fontSize: Typography.xl, color: Colors.textMuted, marginRight: Spacing.xs },
  title: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary },
  tagline: { marginLeft: 'auto', fontSize: Typography.xs, color: AW_COLOR },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  track: {
    flex: 1,
    height: 12,
    backgroundColor: Colors.border,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: AW_COLOR,
    borderRadius: BorderRadius.full,
  },
  pctLabel: { fontSize: Typography.sm, color: Colors.textPrimary, fontWeight: Typography.medium },
  sectionLabel: {
    fontSize: Typography.xs,
    color: AW_COLOR,
    fontWeight: Typography.semibold,
    letterSpacing: 0.8,
    marginBottom: Spacing.xs,
    marginTop: Spacing.lg,
  },
  sectionSub: { color: Colors.textMuted },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxBacklog: { borderStyle: 'dashed' },
  checkboxDone: { backgroundColor: AW_COLOR, borderColor: AW_COLOR },
  checkmark: { fontSize: 11, color: '#fff' },
  taskTitle: { flex: 1, fontSize: Typography.md, color: Colors.textPrimary },
  taskTitleDone: { color: Colors.textMuted, textDecorationLine: 'line-through' },
  taskTitleBacklog: { color: Colors.textSecondary },
  dur: { fontSize: Typography.xs, color: Colors.textSecondary },
  todayBtn: { fontSize: Typography.xs, color: AW_COLOR, fontWeight: Typography.medium },
  empty: { fontSize: Typography.sm, color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.xxl },
  summary: { fontSize: Typography.xs, color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.md },
  fab: {
    position: 'absolute',
    bottom: Spacing.xl,
    right: Spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: AW_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: AW_COLOR,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  fabIcon: { fontSize: 28, color: '#fff', lineHeight: 32 },
});
