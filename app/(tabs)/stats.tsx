// Stats tab — overview of performance across tabs.
// Design ref: Row 4 from Calendar Sketches v3 (M, N screens + stats).
// Full implementation comes in a later step.

import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography } from '@/constants/theme';

export default function StatsScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.content}>
        <Text style={styles.title}>Stats</Text>
        <Text style={styles.sub}>
          Weekly review, task completion trends, weight history, and macro averages — coming in step 6.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: {
    flex: 1,
    padding: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: Typography.title,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  sub: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    textAlign: 'center',
    maxWidth: 300,
  },
});
