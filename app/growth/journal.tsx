// Journal screen — rate today 1–100, optional sleep/learning/photo fields.
// Design ref: Screen H from Calendar Sketches v3.

import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getJournalEntryByDate, saveJournalEntry } from '@/lib/data/journal';
import { hapticLight } from '@/lib/haptics';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/theme';

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

function todayLabel() {
  const now = new Date();
  return now.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }).toUpperCase();
}

export default function JournalScreen() {
  const router = useRouter();
  const today = todayISO();

  const [rating, setRating] = useState(70);
  const [ratingNote, setRatingNote] = useState('');
  const [bedTime, setBedTime] = useState('');
  const [wakeTime, setWakeTime] = useState('');
  const [learning, setLearning] = useState('');
  const [tomorrow, setTomorrow] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const entry = await getJournalEntryByDate(today);
      if (entry) {
        setRating(entry.rating);
        setRatingNote(entry.ratingNote ?? '');
        setBedTime(entry.bedTime ?? '');
        setWakeTime(entry.wakeTime ?? '');
        setLearning(entry.learning ?? '');
        setTomorrow(entry.tomorrow ?? '');
      }
      setLoaded(true);
    } catch (err) {
      console.error('[Journal] load error', err);
    }
  }, [today]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function handleSave() {
    setSaving(true);
    try {
      await hapticLight();
      await saveJournalEntry({
        date: today,
        rating,
        ratingNote: ratingNote.trim() || undefined,
        bedTime: bedTime.trim() || undefined,
        wakeTime: wakeTime.trim() || undefined,
        learning: learning.trim() || undefined,
        tomorrow: tomorrow.trim() || undefined,
      });
      Alert.alert('Saved', 'Journal entry saved. Keep the streak going!');
    } catch (err) {
      Alert.alert('Error', 'Could not save entry.');
    } finally {
      setSaving(false);
    }
  }

  // Clamp rating to 1-100 on slider interaction
  function nudgeRating(delta: number) {
    setRating((r) => Math.max(1, Math.min(100, r + delta)));
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.back}>‹</Text>
            </TouchableOpacity>
            <View>
              <Text style={styles.dateLabel}>{todayLabel()} · CHECK-IN</Text>
              <Text style={styles.title}>How was today?</Text>
            </View>
          </View>

          {/* Rating display */}
          <Text style={styles.ratingDisplay}>
            {rating}
            <Text style={styles.ratingMax}>/100</Text>
          </Text>

          {/* Rating slider (tap +/- to adjust; proper slider in feel-layer step) */}
          <View style={styles.sliderRow}>
            <TouchableOpacity style={styles.nudgeBtn} onPress={() => nudgeRating(-5)}>
              <Text style={styles.nudgeBtnText}>−5</Text>
            </TouchableOpacity>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${rating}%` }]} />
            </View>
            <TouchableOpacity style={styles.nudgeBtn} onPress={() => nudgeRating(5)}>
              <Text style={styles.nudgeBtnText}>+5</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.sliderLabels}>
            <Text style={styles.sliderLabelL}>1</Text>
            <Text style={styles.sliderLabelC}>required</Text>
            <Text style={styles.sliderLabelR}>100</Text>
          </View>

          {/* Rating note */}
          <View style={styles.noteBox}>
            <Text style={styles.noteLabel}>WHY {rating}? · quick note</Text>
            <TextInput
              style={styles.noteInput}
              placeholder="what made today that score?"
              placeholderTextColor={Colors.textMuted}
              value={ratingNote}
              onChangeText={setRatingNote}
              returnKeyType="done"
            />
          </View>

          <Text style={styles.optionalLabel}>EVERYTHING BELOW IS OPTIONAL</Text>

          {/* Sleep */}
          <View style={styles.sleepRow}>
            <View style={[styles.sleepBox, { flex: 1 }]}>
              <Text style={styles.sleepLabel}>BED</Text>
              <TextInput
                style={styles.sleepInput}
                placeholder="23:00"
                placeholderTextColor={Colors.textMuted}
                value={bedTime}
                onChangeText={setBedTime}
                keyboardType="numeric"
                maxLength={5}
              />
            </View>
            <View style={[styles.sleepBox, { flex: 1 }]}>
              <Text style={styles.sleepLabel}>WAKE</Text>
              <TextInput
                style={styles.sleepInput}
                placeholder="07:00"
                placeholderTextColor={Colors.textMuted}
                value={wakeTime}
                onChangeText={setWakeTime}
                keyboardType="numeric"
                maxLength={5}
              />
            </View>
          </View>

          <TextInput
            style={styles.optionalInput}
            placeholder="What did you learn today?"
            placeholderTextColor={Colors.textMuted}
            value={learning}
            onChangeText={setLearning}
            multiline
          />

          <TextInput
            style={styles.optionalInput}
            placeholder="Tomorrow I will…"
            placeholderTextColor={Colors.textMuted}
            value={tomorrow}
            onChangeText={setTomorrow}
            multiline
          />
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.saveBtn, saving && { opacity: 0.5 }]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.85}
          >
            <Text style={styles.saveBtnText}>
              {saving ? 'Saving…' : 'Save & keep streak ✦'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  back: { fontSize: Typography.xl, color: Colors.textMuted, marginRight: Spacing.xs, marginTop: 4 },
  dateLabel: { fontSize: Typography.xs, color: Colors.textSecondary, letterSpacing: 0.5 },
  title: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary, marginTop: 2 },
  ratingDisplay: {
    fontSize: 56,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  ratingMax: { fontSize: Typography.xl, color: Colors.textMuted },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  nudgeBtn: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  nudgeBtnText: { fontSize: Typography.sm, color: Colors.textPrimary, fontWeight: Typography.medium },
  track: {
    flex: 1,
    height: 12,
    backgroundColor: Colors.border,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    position: 'relative',
  },
  fill: {
    height: '100%',
    backgroundColor: Colors.textPrimary,
    borderRadius: BorderRadius.full,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 52,
    marginBottom: Spacing.lg,
  },
  sliderLabelL: { fontSize: Typography.xs, color: Colors.textMuted },
  sliderLabelC: { fontSize: Typography.xs, color: Colors.textMuted },
  sliderLabelR: { fontSize: Typography.xs, color: Colors.textMuted },
  noteBox: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
  },
  noteLabel: { fontSize: Typography.xs, color: Colors.textSecondary, marginBottom: Spacing.xs },
  noteInput: { fontSize: Typography.sm, color: Colors.textPrimary },
  optionalLabel: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    fontWeight: Typography.semibold,
    letterSpacing: 0.5,
    marginBottom: Spacing.md,
  },
  sleepRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  sleepBox: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  sleepLabel: { fontSize: Typography.xs, color: Colors.textSecondary, marginBottom: 4 },
  sleepInput: { fontSize: Typography.lg, color: Colors.textPrimary },
  optionalInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    fontSize: Typography.sm,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    minHeight: 52,
  },
  footer: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  saveBtn: {
    backgroundColor: Colors.textPrimary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    alignItems: 'center',
  },
  saveBtnText: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.background,
  },
});
