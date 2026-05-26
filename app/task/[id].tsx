// Task detail screen — view and edit a single task.

import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter, useNavigation } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getTaskById, updateTask, deleteTask, completeTask, uncompleteTask } from '@/lib/data/tasks';
import type { Task, CalendarCategory } from '@/lib/data/models';
import { hapticLight, hapticDestructive, hapticTaskComplete, hapticTaskUndo } from '@/lib/haptics';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/theme';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const navigation = useNavigation();

  const [task, setTask] = useState<Task | null>(null);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    getTaskById(id).then((t) => {
      if (!t) return;
      setTask(t);
      setTitle(t.title);
      setNotes(t.notes ?? '');
    });
  }, [id]);

  // Show a delete button in the header
  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={handleDelete} style={{ marginRight: 8 }}>
          <Text style={{ color: Colors.danger, fontSize: Typography.md }}>Delete</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, task]);

  async function handleSave() {
    if (!task || !title.trim()) return;
    setSaving(true);
    try {
      await hapticLight();
      await updateTask(task.id, {
        title: title.trim(),
        notes: notes.trim() || null,
      });
      router.back();
    } catch (err) {
      console.error('[TaskDetail] Failed to save:', err);
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleComplete() {
    if (!task) return;
    if (task.status === 'completed') {
      await hapticTaskUndo();
      const updated = await uncompleteTask(task.id);
      if (updated) setTask(updated);
    } else {
      await hapticTaskComplete();
      const updated = await completeTask(task.id);
      if (updated) setTask(updated);
    }
  }

  function handleDelete() {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (!task) return;
          await hapticDestructive();
          await deleteTask(task.id);
          router.back();
        },
      },
    ]);
  }

  if (!task) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Loading…</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {/* Status badge */}
          <TouchableOpacity
            style={[
              styles.statusBadge,
              task.status === 'completed' && styles.statusBadgeDone,
            ]}
            onPress={handleToggleComplete}
          >
            <Text style={styles.statusText}>
              {task.status === 'completed' ? '✓ Completed — tap to undo' : 'Mark complete'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.label}>Title</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Task title"
            placeholderTextColor={Colors.textMuted}
            maxLength={200}
          />

          <Text style={styles.label}>Notes</Text>
          <TextInput
            style={[styles.input, styles.inputMultiline]}
            value={notes}
            onChangeText={setNotes}
            placeholder="No notes"
            placeholderTextColor={Colors.textMuted}
            multiline
            numberOfLines={4}
          />

          <Text style={styles.label}>Category</Text>
          <Text style={styles.readonlyField}>{task.category}</Text>

          {task.dueDate ? (
            <>
              <Text style={styles.label}>Due Date</Text>
              <Text style={styles.readonlyField}>{task.dueDate}</Text>
            </>
          ) : null}
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.85}
          >
            <Text style={styles.saveButtonText}>
              {saving ? 'Saving…' : 'Save Changes'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  loading: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: { color: Colors.textSecondary, fontSize: Typography.md },
  content: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  statusBadge: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  statusBadgeDone: {
    backgroundColor: Colors.success + '22',
    borderColor: Colors.success,
  },
  statusText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.medium,
  },
  label: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: Typography.md,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inputMultiline: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  readonlyField: {
    fontSize: Typography.md,
    color: Colors.textSecondary,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
  },
  footer: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  saveButton: {
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  saveButtonDisabled: { opacity: 0.5 },
  saveButtonText: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
});
