// Work detail screen — tasks grouped by customer, filter chips (All / Today / Backlog).
// Design ref: Screen B from Calendar Sketches v3.

import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SectionList,
  Alert,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getTasksByLane, completeTask, uncompleteTask } from '@/lib/data/tasks';
import type { Task } from '@/lib/data/models';
import { hapticLight } from '@/lib/haptics';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/theme';

type Filter = 'all' | 'today' | 'backlog';

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

// Group tasks by customer name, falling back to "No customer".
function groupByCustomer(tasks: Task[]): Array<{ title: string; data: Task[] }> {
  const map = new Map<string, Task[]>();
  for (const t of tasks) {
    const key = t.customer?.trim() || 'No customer';
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(t);
  }
  return Array.from(map.entries()).map(([title, data]) => ({ title, data }));
}

const WORK_COLOR = Colors.categoryWork;

export default function WorkScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<Filter>('all');

  const load = useCallback(async () => {
    try {
      setTasks(await getTasksByLane('work'));
    } catch (err) {
      console.error('[Work] load error', err);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const today = todayISO();
  const filtered = tasks.filter((t) => {
    if (filter === 'today') return t.dueDate === today;
    if (filter === 'backlog') return t.isBacklog;
    return true;
  });
  const sections = groupByCustomer(filtered);

  async function handleToggle(task: Task) {
    await hapticLight();
    if (task.status === 'completed') {
      await uncompleteTask(task.id);
    } else {
      await completeTask(task.id);
    }
    await load();
  }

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
              <Text style={styles.title}>Work</Text>
              <Text style={styles.count}>{tasks.length} to remember</Text>
            </View>
            <Text style={styles.desc}>No daily target — ordered by customer.</Text>

            {/* Filter chips */}
            <View style={styles.chips}>
              {(['all', 'today', 'backlog'] as Filter[]).map((f) => (
                <TouchableOpacity
                  key={f}
                  style={[styles.chip, filter === f && styles.chipActive]}
                  onPress={() => setFilter(f)}
                >
                  <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title.toUpperCase()}</Text>
            <Text style={styles.sectionCount}>{section.data.length}</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <View style={styles.taskRow}>
            <TouchableOpacity
              style={[styles.checkbox, item.status === 'completed' && styles.checkboxDone]}
              onPress={() => handleToggle(item)}
            />
            <View style={styles.taskBody}>
              <Text
                style={[styles.taskTitle, item.status === 'completed' && styles.taskTitleDone]}
                numberOfLines={2}
              >
                {item.title}
              </Text>
              {item.notes && (
                <Text style={styles.taskNotes} numberOfLines={1}>{item.notes}</Text>
              )}
            </View>
            {item.dueDate === today && (
              <View style={styles.todayDot} />
            )}
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {tasks.length === 0 ? 'No Work tasks yet.' : 'No tasks match this filter.'}
          </Text>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/task/new?lane=work')}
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
    marginBottom: Spacing.xs,
  },
  back: { fontSize: Typography.xl, color: Colors.textMuted, marginRight: Spacing.xs },
  title: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary },
  count: { marginLeft: 'auto', fontSize: Typography.xs, color: WORK_COLOR, fontWeight: Typography.medium },
  desc: { fontSize: Typography.sm, color: Colors.textSecondary, marginBottom: Spacing.md },
  chips: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.lg },
  chip: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  chipActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  chipText: { fontSize: Typography.xs, color: Colors.textSecondary },
  chipTextActive: { color: '#fff', fontWeight: Typography.semibold },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: WORK_COLOR,
    paddingBottom: Spacing.xs,
    marginBottom: Spacing.xs,
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.xs,
    color: WORK_COLOR,
    fontWeight: Typography.semibold,
    letterSpacing: 0.5,
  },
  sectionCount: { fontSize: Typography.xs, color: Colors.textMuted },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
    marginTop: 3,
  },
  checkboxDone: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  taskBody: { flex: 1 },
  taskTitle: { fontSize: Typography.md, color: Colors.textPrimary },
  taskTitleDone: { color: Colors.textMuted, textDecorationLine: 'line-through' },
  taskNotes: { fontSize: Typography.xs, color: Colors.textSecondary, marginTop: 2 },
  todayDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: WORK_COLOR,
    marginTop: 6,
  },
  empty: { fontSize: Typography.sm, color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.xxl },
  fab: {
    position: 'absolute',
    bottom: Spacing.xl,
    right: Spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: WORK_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: WORK_COLOR,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  fabIcon: { fontSize: 28, color: '#fff', lineHeight: 32 },
});
