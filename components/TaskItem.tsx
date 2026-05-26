// TaskItem — a single task row in any list.
// Tapping the checkbox toggles completion with haptic + (later) sound feedback.
// Tapping the row opens the task detail screen.

import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { completeTask, uncompleteTask } from '@/lib/data/tasks';
import { hapticTaskComplete, hapticTaskUndo } from '@/lib/haptics';
import type { Task } from '@/lib/data/models';
import { Colors, Spacing, BorderRadius, Typography, Spring } from '@/constants/theme';

interface TaskItemProps {
  task: Task;
  onToggleComplete: () => void; // called after status changes so the parent can reload
  onPress: () => void;
}

export default function TaskItem({ task, onToggleComplete, onPress }: TaskItemProps) {
  const isDone = task.status === 'completed';

  // Scale animation on the checkbox when tapped
  const checkScale = useSharedValue(1);
  const animatedCheck = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  // Fade the title text when completed
  const titleOpacity = useSharedValue(isDone ? 0.4 : 1);
  const animatedTitle = useAnimatedStyle(() => ({
    opacity: withTiming(titleOpacity.value, { duration: 200 }),
  }));

  async function handleToggle() {
    // Animate the checkbox
    checkScale.value = withSpring(0.8, Spring.snappy, () => {
      checkScale.value = withSpring(1, Spring.bouncy);
    });

    if (isDone) {
      titleOpacity.value = 1;
      await hapticTaskUndo();
      await uncompleteTask(task.id);
    } else {
      titleOpacity.value = 0.4;
      await hapticTaskComplete();
      await completeTask(task.id);
    }

    onToggleComplete();
  }

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Checkbox */}
      <TouchableOpacity onPress={handleToggle} hitSlop={12} style={styles.checkHit}>
        <Animated.View style={[styles.checkbox, isDone && styles.checkboxDone, animatedCheck]}>
          {isDone && <Text style={styles.checkmark}>✓</Text>}
        </Animated.View>
      </TouchableOpacity>

      {/* Text */}
      <View style={styles.textBlock}>
        <Animated.Text
          style={[styles.title, isDone && styles.titleDone, animatedTitle]}
          numberOfLines={2}
        >
          {task.title}
        </Animated.Text>
        {task.notes ? (
          <Text style={styles.notes} numberOfLines={1}>
            {task.notes}
          </Text>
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

// Map category names to their colors from the theme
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
  checkHit: {
    // Larger touch area around the checkbox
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
