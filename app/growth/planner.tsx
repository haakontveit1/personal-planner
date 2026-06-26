// Planner screen — set weekly dev hours target, assign backlog tasks to a day.
// Design ref: Screen I from Calendar Sketches v3.

import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/theme';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const DEV_COLOR = Colors.accent;

export default function PlannerScreen() {
  const router = useRouter();
  const todayDowIndex = (new Date().getDay() + 6) % 7; // Mon=0

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.back}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Planner</Text>
        </View>

        {/* Weekly dev hours goal */}
        <View style={styles.goalCard}>
          <Text style={styles.goalLabel}>PERSONAL DEV THIS WEEK</Text>
          <View style={styles.stepperRow}>
            <TouchableOpacity style={styles.stepperBtn}>
              <Text style={styles.stepperBtnText}>−</Text>
            </TouchableOpacity>
            <View style={styles.stepperValue}>
              <Text style={styles.stepperNum}>5h</Text>
              <Text style={styles.stepperSub}>≈ 1h × 5 days</Text>
            </View>
            <TouchableOpacity style={styles.stepperBtn}>
              <Text style={styles.stepperBtnText}>＋</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: '0%' }]} />
          </View>
          <Text style={styles.goalSub}>0h logged so far this week</Text>
        </View>

        {/* Fill a day */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionLabel}>FILL A DAY</Text>
          <Text style={styles.dayName}>
            {new Date().toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })} ▾
          </Text>
        </View>

        {/* Day picker */}
        <View style={styles.dayRow}>
          {DAYS.map((d, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.dayChip, i === todayDowIndex && styles.dayChipActive]}
            >
              <Text style={[styles.dayChipText, i === todayDowIndex && styles.dayChipTextActive]}>
                {d}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.emptyDay}>
          No tasks planned for this day yet.{'\n'}Pull from "Things to be done" below to assign.
        </Text>

        {/* Backlog pull */}
        <Text style={styles.sectionLabel}>PULL FROM "THINGS TO BE DONE"</Text>
        <Text style={styles.emptyBacklog}>
          Your afterwork backlog is empty — add tasks from the Afterwork screen.
        </Text>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.lockBtn} activeOpacity={0.85}>
          <Text style={styles.lockBtnText}>Lock in day ✦</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  back: { fontSize: Typography.xl, color: Colors.textMuted, marginRight: Spacing.xs },
  title: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary },
  goalCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: DEV_COLOR,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
  },
  goalLabel: {
    fontSize: Typography.xs,
    color: DEV_COLOR,
    fontWeight: Typography.semibold,
    letterSpacing: 0.5,
    marginBottom: Spacing.md,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xl,
    marginBottom: Spacing.md,
  },
  stepperBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnText: { fontSize: Typography.xl, color: Colors.textPrimary },
  stepperValue: { alignItems: 'center' },
  stepperNum: { fontSize: 30, fontWeight: Typography.bold, color: Colors.textPrimary },
  stepperSub: { fontSize: Typography.xs, color: Colors.textSecondary },
  progressTrack: {
    height: 9,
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
  goalSub: { fontSize: Typography.xs, color: Colors.textSecondary },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionLabel: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    fontWeight: Typography.semibold,
    letterSpacing: 0.5,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  dayName: { fontSize: Typography.sm, color: Colors.textPrimary, fontWeight: Typography.medium },
  dayRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  dayChip: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  dayChipActive: { backgroundColor: Colors.textPrimary, borderColor: Colors.textPrimary },
  dayChipText: { fontSize: Typography.xs, color: Colors.textSecondary },
  dayChipTextActive: { color: Colors.background, fontWeight: Typography.semibold },
  emptyDay: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 20,
  },
  emptyBacklog: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  footer: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  lockBtn: {
    backgroundColor: Colors.textPrimary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    alignItems: 'center',
  },
  lockBtnText: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.background,
  },
});
