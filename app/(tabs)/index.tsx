// Today screen — the app's home screen.
// Shows tasks due today, grouped by category.

import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getTasksByDate } from '@/lib/data/tasks';
import type { Task } from '@/lib/data/models';
import { Colors, Spacing, Typography } from '@/constants/theme';
import TaskItem from '@/components/TaskItem';

function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export default function TodayScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const loadTasks = useCallback(async () => {
    try {
      const todayTasks = await getTasksByDate(todayISO());
      setTasks(todayTasks);
    } catch (err) {
      console.error('[TodayScreen] Failed to load tasks:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Reload tasks every time the screen comes into focus (e.g. after adding a task).
  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [loadTasks])
  );

  const pending = tasks.filter((t) => t.status === 'pending');
  const completed = tasks.filter((t) => t.status === 'completed');

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.dateLabel}>{formattedDate}</Text>
        <Text style={styles.title}>Today</Text>
        <Text style={styles.subtitle}>
          {pending.length === 0 && completed.length === 0
            ? 'No tasks scheduled'
            : pending.length === 0
            ? 'All done!'
            : `${pending.length} remaining`}
        </Text>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={loadTasks}
            tintColor={Colors.accent}
          />
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Nothing scheduled for today.</Text>
              <Text style={styles.emptyHint}>Tap + to add a task.</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <TaskItem
            task={item}
            onToggleComplete={loadTasks}
            onPress={() => router.push(`/task/${item.id}`)}
          />
        )}
      />

      {/* Floating add button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/task/new')}
        activeOpacity={0.85}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  dateLabel: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.xs,
  },
  title: {
    fontSize: Typography.title,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.md,
    color: Colors.textSecondary,
  },
  list: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100, // room for FAB
  },
  empty: {
    marginTop: Spacing.xxl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: Typography.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  emptyHint: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },
  fab: {
    position: 'absolute',
    bottom: Spacing.xl,
    right: Spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  fabIcon: {
    fontSize: 28,
    color: Colors.textPrimary,
    lineHeight: 32,
    fontWeight: Typography.regular,
  },
});
