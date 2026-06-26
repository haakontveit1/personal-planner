// Workout tab — today's plan, weigh-in, macros.
// Design ref: Screens K & L from Calendar Sketches v3.
// Full macro & Hevy integration comes in a later step; this screen shows the structure.

import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/theme';

export default function WorkoutScreen() {
  const weekday = new Date().toLocaleDateString('en-US', { weekday: 'short' });

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.content}>
        <Text style={styles.title}>Workout · {weekday}</Text>

        {/* Today's plan */}
        <View style={[styles.card, styles.cardRed]}>
          <Text style={styles.cardLabel}>TODAY'S PLAN</Text>
          <Text style={styles.cardValue}>—</Text>
          <Text style={styles.cardSub}>No workout planned yet</Text>
          <View style={styles.row}>
            <TouchableOpacity style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>Mark done</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Daily weigh-in */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>DAILY WEIGH-IN</Text>
          <Text style={styles.cardValue}>— kg</Text>
          <TouchableOpacity style={styles.logBtn}>
            <Text style={styles.logBtnText}>+ Log weight</Text>
          </TouchableOpacity>
        </View>

        {/* Macros today */}
        <View style={styles.card}>
          <View style={styles.macroHeader}>
            <Text style={styles.cardLabel}>MACROS TODAY</Text>
            <Text style={styles.cardLabelRight}>— / — kcal</Text>
          </View>
          <Text style={styles.macroNote}>
            Protein is the one that matters · tap to log a meal
          </Text>
          <TouchableOpacity style={styles.logBtn}>
            <Text style={styles.logBtnText}>＋ Log a meal</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.hint}>
          Full macro tracking and Hevy integration coming in a later step.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, gap: Spacing.md },
  title: {
    fontSize: Typography.title,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  cardRed: { borderLeftWidth: 6, borderLeftColor: Colors.danger },
  cardLabel: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    fontWeight: Typography.semibold,
    letterSpacing: 0.5,
    marginBottom: Spacing.xs,
  },
  cardLabelRight: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
  },
  cardValue: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  cardSub: { fontSize: Typography.sm, color: Colors.textSecondary, marginBottom: Spacing.sm },
  row: { flexDirection: 'row', gap: Spacing.sm },
  primaryBtn: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  primaryBtnText: { fontSize: Typography.sm, color: Colors.textPrimary },
  logBtn: {
    marginTop: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    alignItems: 'center',
  },
  logBtnText: { fontSize: Typography.sm, color: Colors.textSecondary },
  macroHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  macroNote: { fontSize: Typography.xs, color: Colors.textMuted, marginVertical: Spacing.xs },
  hint: { fontSize: Typography.xs, color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.sm },
});
