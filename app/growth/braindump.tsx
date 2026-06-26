// Brain dump screen — quick capture, sort later.
// Design ref: Screen G from Calendar Sketches v3.

import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getBrainDumpItems, addBrainDumpItem, deleteBrainDumpItem } from '@/lib/data/braindump';
import { createTask } from '@/lib/data/tasks';
import type { BrainDumpItem } from '@/lib/data/models';
import { hapticLight } from '@/lib/haptics';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/theme';

const DEV_COLOR = Colors.accent;

export default function BrainDumpScreen() {
  const router = useRouter();
  const [items, setItems] = useState<BrainDumpItem[]>([]);
  const [text, setText] = useState('');

  const load = useCallback(async () => {
    try {
      setItems(await getBrainDumpItems());
    } catch (err) {
      console.error('[BrainDump] load error', err);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function handleAdd() {
    const trimmed = text.trim();
    if (!trimmed) return;
    await hapticLight();
    await addBrainDumpItem(trimmed);
    setText('');
    await load();
  }

  function handleSort(item: BrainDumpItem) {
    Alert.alert('Sort to', 'Send this to a lane or keep it here', [
      {
        text: 'Work',
        onPress: async () => {
          await createTask({ title: item.text, lane: 'work', category: 'work' });
          await deleteBrainDumpItem(item.id);
          await load();
        },
      },
      {
        text: 'Afterwork',
        onPress: async () => {
          await createTask({ title: item.text, lane: 'afterwork', category: 'private' });
          await deleteBrainDumpItem(item.id);
          await load();
        },
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteBrainDumpItem(item.id);
          await load();
        },
      },
      { text: 'Keep here', style: 'cancel' },
    ]);
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.back}>‹</Text>
              </TouchableOpacity>
              <Text style={styles.title}>Brain dump</Text>
            </View>
            <Text style={styles.subtitle}>
              Empty your head. No lane, no date — sort it later, or never.
            </Text>

            {/* Quick-add input */}
            <View style={styles.inputRow}>
              <Text style={styles.inputIcon}>⚡</Text>
              <TextInput
                style={styles.input}
                placeholder="jot anything…"
                placeholderTextColor={Colors.textMuted}
                value={text}
                onChangeText={setText}
                returnKeyType="done"
                onSubmitEditing={handleAdd}
                multiline={false}
              />
              <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
                <Text style={styles.addBtnText}>Add</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.hint}>hit enter and it drops in below</Text>

            {items.length > 0 && (
              <Text style={styles.dumpedLabel}>DUMPED</Text>
            )}
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.itemRow}>
            <Text style={styles.grip}>≡</Text>
            <Text style={styles.itemText} numberOfLines={3}>{item.text}</Text>
            <TouchableOpacity style={styles.sortBtn} onPress={() => handleSort(item)}>
              <Text style={styles.sortBtnText}>sort →</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyNote}>
            Your brain dump is clear.{'\n'}Use it to drop anything you want to remember.
          </Text>
        }
        ListFooterComponent={
          items.length > 0 ? (
            <Text style={styles.footNote}>
              "sort →" sends it to Work / Afterwork / Buy
            </Text>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  back: { fontSize: Typography.xl, color: Colors.textMuted, marginRight: Spacing.xs },
  title: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary },
  subtitle: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    backgroundColor: Colors.surface,
    marginBottom: Spacing.xs,
  },
  inputIcon: { fontSize: Typography.lg, color: DEV_COLOR },
  input: { flex: 1, fontSize: Typography.md, color: Colors.textPrimary },
  addBtn: {
    backgroundColor: DEV_COLOR,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  addBtnText: { fontSize: Typography.xs, color: '#fff', fontWeight: Typography.semibold },
  hint: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  dumpedLabel: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    fontWeight: Typography.semibold,
    letterSpacing: 0.8,
    marginBottom: Spacing.sm,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  grip: { fontSize: Typography.lg, color: Colors.textMuted },
  itemText: { flex: 1, fontSize: Typography.md, color: Colors.textPrimary },
  sortBtn: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  sortBtnText: { fontSize: Typography.xs, color: Colors.textSecondary },
  emptyNote: {
    textAlign: 'center',
    color: Colors.textMuted,
    fontSize: Typography.sm,
    marginTop: Spacing.xxl,
    lineHeight: 22,
  },
  footNote: {
    textAlign: 'center',
    color: Colors.textMuted,
    fontSize: Typography.xs,
    marginTop: Spacing.lg,
  },
});
