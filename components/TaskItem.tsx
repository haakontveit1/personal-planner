// TaskItem — a single task row in any list.
// Animations are stubbed out with plain RN Animated for now (Expo Go SDK 54
// does not ship a compatible Reanimated native module). Real spring animations
// will be wired in once we move to a development build.

import { useRef } from 'react';
import { TouchableOpacity, View, Text, StyleSheet, Animated } from 'react-native';

import { completeTask, uncompleteTask } from '@/lib/data/tasks';
import { hapticTaskComplete, hapticTaskUndo } from '@/lib/haptics';
import type { Task } from '@/lib/data/models';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/theme';

interface TaskItemProps {
  task: Task;
  onToggleComplete: () => void;
  onPress: () => void;
}

export default function TaskItem({ task, onToggleComplete, onPress }: TaskItemProps) {
  const isDone = task.status === 'completed';

  // Simple scale bounce on the checkbox using React Native's built-in Animated
  const checkScale = useRef(new Animated.Value(1)).current;
  const titleOpacity = useRef(new Animated.Value(isDone ? 0.4 : 1)).current;

  async function handleToggle() {
    // Quick squish-and-bounce on the checkbox
    Animated.sequence([
      Animated.timing(checkScale, { toValue: 0.75, duration: 80, useNativeDriver: true }),
      Animated.spring(checkScale, { toValue: 1, useNativeDriver: true }),
    ]).start();

    if (isDone) {
      Animated.timing(titleOpacity, { toValue: 1, duration: 200, useNativeDriver: true }).start();
      await hapticTaskUndo();
      await uncompleteTask(task.id);
    } else {
      Animated.timing(titleOpacity, { toValue: 0.4, duration: 200, useNativeDriver: true }).start();
      await hapticTaskComplete();
      await completeTask(task.id);
    }

    onToggleComplete();
  }

  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      {/* Checkbox */}
      <TouchableOpacity onPress={handleToggle} hitSlop={12}>
        <Animated.View
          style={[
            styles.checkbox,
            isDone && styles.checkboxDone,
            { transform: [{ scale: checkScale }] },
          ]}
        >
          {isDone && <Text style={styles.checkmark}>✓</Text>}
        </Animated.View>
      </TouchableOpacity>

      {/* Text */}
      <View style={styles.textBlock}>
        <Animated.Text
          style={[styles.title, isDone && styles.titleDone, { opacity: titleOpacity }]}
          numberOfLines={2}
        >
          {task.title}
        </Animated.Text>
        {task.notes ? (
          <Text style={styles.notes} numberOfLines={1}>{task.notes}</Text>
        ) : null}
        {task.dueTime ? (
          <Text style={styles.meta}>{task.dueTime}</Text>
        ) : null}
      </View>

      {/* Category dot */}
      <View style={[styles.categoryDot, { backgroundColor: categoryColor(task.category) }]} />
    </TouchableOpacity>
  );
}

function categoryColor(category: Task['category']): string {
  const map: Record<Task['category'], string> = {
    meals: Colors.categoryMeals,
    work: Colors.categoryWork,
    private: Colors.categoryWork,
    workout: Colors.categoryWorkout,
    remember: Colors.categoryRemember,
    plans: Colors.categoryPlans,
    deadlines: Colors.categoryDeadlines,
    inbox: Colors.textMuted,
  };
  return map[category] ?? Colors.textMuted;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  checkmark: {
    fontSize: 13,
    color: Colors.background,
    fontWeight: Typography.bold,
    lineHeight: 16,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: Typography.md,
    color: Colors.textPrimary,
    fontWeight: Typography.medium,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: Colors.textSecondary,
  },
  notes: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
  meta: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
});
