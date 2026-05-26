// Central design tokens — all colors, spacing, and animation timings live here.
// Tune "feel" by adjusting these values in one place.

export const Colors = {
  background: '#0F0F14',      // near-black background
  surface: '#1A1A24',         // cards and surfaces
  surfaceElevated: '#22222F', // slightly raised surfaces
  border: '#2A2A3A',          // subtle borders

  accent: '#6C63FF',          // primary action color (purple)
  accentLight: '#8B84FF',     // lighter accent for hover/focus states
  success: '#4ECDC4',         // task-complete green/teal
  danger: '#FF6B6B',          // destructive actions

  textPrimary: '#F0F0F8',     // main text
  textSecondary: '#8888AA',   // secondary / metadata text
  textMuted: '#444460',       // disabled / placeholder

  // Calendar category colors
  categoryMeals: '#FF9F43',
  categoryWork: '#54A0FF',
  categoryWorkout: '#5F27CD',
  categoryRemember: '#FECA57',
  categoryPlans: '#1DD1A1',
  categoryDeadlines: '#FF6B6B',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const Typography = {
  // Font sizes
  xs: 11,
  sm: 13,
  md: 15,
  lg: 18,
  xl: 22,
  xxl: 28,
  title: 34,

  // Font weights (as string literals for React Native)
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

// Animation durations in milliseconds
export const Duration = {
  instant: 100,
  fast: 200,
  normal: 300,
  slow: 500,
  celebration: 800,
};

// Spring animation configs for react-native-reanimated
export const Spring = {
  snappy: { damping: 15, stiffness: 300 },
  gentle: { damping: 20, stiffness: 150 },
  bouncy: { damping: 10, stiffness: 200 },
};
