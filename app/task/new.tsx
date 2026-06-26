// New task screen — lane picker, when picker, lane-specific fields.
// Design ref: Screens D & E from Calendar Sketches v3.

import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { createTask } from '@/lib/data/tasks';
import type { TaskLane } from '@/lib/data/models';
import { hapticLight, hapticError } from '@/lib/haptics';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/theme';

const WORK_COLOR = Colors.categoryWork;
const AW_COLOR = Colors.success;

const DURATION_PRESETS = [10, 15, 30, 60];

export default function NewTaskScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ lane?: string }>();

  // Pre-select lane if navigated from Work or Afterwork screen.
  const initLane: TaskLane =
    params.lane === 'work' ? 'work'
    : params.lane === 'afterwork' ? 'afterwork'
    : null;

  const [title, setTitle] = useState('');
  const [lane, setLane] = useState<TaskLane>(initLane);
  const [isBacklog, setIsBacklog] = useState(false); // false = "Today's to-do"
  const [customer, setCustomer] = useState('');
  const [notes, setNotes] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [saving, setSaving] = useState(false);

  const todayISO = new Date().toISOString().split('T')[0];

  function laneColor() {
    if (lane === 'work') return WORK_COLOR;
    if (lane === 'afterwork') return AW_COLOR;
    return Colors.textMuted;
  }

  function ctaLabel() {
    if (!lane) return 'Select a lane above';
    const when = isBacklog ? 'Backlog' : 'Today';
    return `Add to ${lane === 'work' ? 'Work' : 'Afterwork'} · ${when}`;
  }

  async function handleSave() {
    if (!title.trim()) {
      await hapticError();
      Alert.alert('Title required', 'Please type what needs to be done.');
      return;
    }
    if (!lane) {
      await hapticError();
      Alert.alert('Choose a lane', 'Is this Work or Afterwork?');
      return;
    }

    setSaving(true);
    try {
      await hapticLight();
      await createTask({
        title: title.trim(),
        notes: notes.trim() || undefined,
        lane,
        category: lane === 'work' ? 'work' : 'private',
        customer: lane === 'work' ? customer.trim() || undefined : undefined,
        durationMinutes: lane === 'afterwork' ? durationMinutes : undefined,
        isBacklog,
        dueDate: isBacklog ? undefined : todayISO,
      });
      router.back();
    } catch (err) {
      console.error('[NewTask] save error', err);
      Alert.alert('Error', 'Could not save the task.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Drag handle */}
          <View style={styles.handle} />

          <Text style={styles.heading}>New task</Text>

          {/* Title input */}
          <TextInput
            style={styles.titleInput}
            placeholder="what needs to be done?"
            placeholderTextColor={Colors.textMuted}
            value={title}
            onChangeText={setTitle}
            autoFocus
            returnKeyType="next"
            maxLength={200}
          />

          {/* Lane picker */}
          <Text style={styles.fieldLabel}>LANE</Text>
          <View style={styles.laneRow}>
            <TouchableOpacity
              style={[styles.laneBtn, lane === 'work' && styles.laneBtnWork]}
              onPress={() => setLane('work')}
            >
              <Text style={[styles.laneBtnText, lane === 'work' && { color: '#fff' }]}>
                {lane === 'work' ? '● ' : ''}Work
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.laneBtn, lane === 'afterwork' && styles.laneBtnAW]}
              onPress={() => setLane('afterwork')}
            >
              <Text style={[styles.laneBtnText, lane === 'afterwork' && { color: '#fff' }]}>
                {lane === 'afterwork' ? '● ' : ''}Afterwork
              </Text>
            </TouchableOpacity>
          </View>

          {/* When picker */}
          {lane != null && (
            <>
              <Text style={styles.fieldLabel}>
                WHEN <Text style={styles.fieldLabelSub}>· tap to choose</Text>
              </Text>
              <View style={styles.whenRow}>
                <TouchableOpacity
                  style={[styles.whenBtn, !isBacklog && styles.whenBtnActive]}
                  onPress={() => setIsBacklog(false)}
                >
                  <View style={[styles.whenRadio, !isBacklog && styles.whenRadioFilled]} />
                  <Text style={styles.whenBtnText}>Today's to-do</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.whenBtn, isBacklog && styles.whenBtnActive]}
                  onPress={() => setIsBacklog(true)}
                >
                  <View style={[styles.whenRadio, isBacklog && styles.whenRadioFilled]} />
                  <Text style={styles.whenBtnText}>Things to be done</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* Work-specific fields */}
          {lane === 'work' && (
            <View style={[styles.laneFields, { borderColor: WORK_COLOR }]}>
              <Text style={[styles.laneFieldsLabel, { color: WORK_COLOR }]}>WORK FIELDS</Text>
              <Text style={styles.fieldLabel}>CUSTOMER</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="Acme Co."
                placeholderTextColor={Colors.textMuted}
                value={customer}
                onChangeText={setCustomer}
                returnKeyType="next"
              />
              <Text style={styles.fieldLabel}>
                DESCRIPTION <Text style={styles.fieldLabelSub}>· optional</Text>
              </Text>
              <TextInput
                style={[styles.fieldInput, styles.fieldInputMulti]}
                placeholder="context or notes…"
                placeholderTextColor={Colors.textMuted}
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={2}
              />
            </View>
          )}

          {/* Afterwork-specific fields */}
          {lane === 'afterwork' && (
            <View style={[styles.laneFields, { borderColor: AW_COLOR }]}>
              <Text style={[styles.laneFieldsLabel, { color: AW_COLOR }]}>AFTERWORK FIELDS</Text>
              <Text style={styles.fieldLabel}>
                DURATION <Text style={[styles.fieldLabelSub, { color: Colors.danger }]}>· feeds the day %</Text>
              </Text>
              <View style={styles.stepperRow}>
                <TouchableOpacity
                  style={styles.stepperBtn}
                  onPress={() => setDurationMinutes((d) => Math.max(5, d - 5))}
                >
                  <Text style={styles.stepperBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.stepperValue}>{durationMinutes}m</Text>
                <TouchableOpacity
                  style={styles.stepperBtn}
                  onPress={() => setDurationMinutes((d) => d + 5)}
                >
                  <Text style={styles.stepperBtnText}>＋</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.presets}>
                {DURATION_PRESETS.map((p) => (
                  <TouchableOpacity
                    key={p}
                    style={[styles.preset, durationMinutes === p && styles.presetActive]}
                    onPress={() => setDurationMinutes(p)}
                  >
                    <Text
                      style={[
                        styles.presetText,
                        durationMinutes === p && styles.presetTextActive,
                      ]}
                    >
                      {p < 60 ? `${p}m` : `${p / 60}h`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </ScrollView>

        {/* CTA */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.saveBtn,
              { backgroundColor: lane ? laneColor() : Colors.surface },
              saving && { opacity: 0.5 },
            ]}
            onPress={handleSave}
            disabled={saving || !lane}
            activeOpacity={0.85}
          >
            <Text style={[styles.saveBtnText, !lane && { color: Colors.textMuted }]}>
              {saving ? 'Saving…' : ctaLabel()}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, paddingBottom: Spacing.md, gap: Spacing.xs },
  handle: {
    width: 46,
    height: 5,
    backgroundColor: Colors.border,
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: Spacing.md,
  },
  heading: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  titleInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    fontSize: Typography.md,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  fieldLabel: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    fontWeight: Typography.semibold,
    letterSpacing: 0.5,
    marginBottom: Spacing.xs,
    marginTop: Spacing.sm,
  },
  fieldLabelSub: { fontWeight: Typography.regular, color: Colors.textMuted },
  laneRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  laneBtn: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: Spacing.sm,
    alignItems: 'center',
  },
  laneBtnWork: { backgroundColor: WORK_COLOR, borderColor: WORK_COLOR },
  laneBtnAW: { backgroundColor: AW_COLOR, borderColor: AW_COLOR },
  laneBtnText: { fontSize: Typography.md, color: Colors.textSecondary, fontWeight: Typography.medium },
  whenRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  whenBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm,
  },
  whenBtnActive: { borderColor: Colors.textPrimary, backgroundColor: Colors.surface },
  whenRadio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  whenRadioFilled: { backgroundColor: Colors.textPrimary, borderColor: Colors.textPrimary },
  whenBtnText: { fontSize: Typography.sm, color: Colors.textPrimary, flex: 1 },
  laneFields: {
    borderWidth: 1.5,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  laneFieldsLabel: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
  },
  fieldInput: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.sm,
    fontSize: Typography.md,
    color: Colors.textPrimary,
  },
  fieldInputMulti: { minHeight: 60, textAlignVertical: 'top' },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xl,
    paddingVertical: Spacing.sm,
  },
  stepperBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnText: { fontSize: Typography.xxl, color: Colors.textPrimary },
  stepperValue: { fontSize: 28, fontWeight: Typography.bold, color: Colors.textPrimary },
  presets: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  preset: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    backgroundColor: Colors.background,
  },
  presetActive: { borderColor: Colors.textPrimary, backgroundColor: Colors.surface },
  presetText: { fontSize: Typography.xs, color: Colors.textSecondary },
  presetTextActive: { color: Colors.textPrimary, fontWeight: Typography.semibold },
  footer: {
    padding: Spacing.lg,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  saveBtn: {
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    alignItems: 'center',
  },
  saveBtnText: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: '#fff',
  },
});
