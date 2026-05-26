// Haptics wrapper — one place to control all haptic feedback in the app.
// Import these functions instead of calling expo-haptics directly, so we can
// easily adjust patterns or disable haptics globally in one place.

import * as Haptics from 'expo-haptics';

// Called when a task is marked complete — the most important haptic in the app.
export async function hapticTaskComplete(): Promise<void> {
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

// Called when a task is uncompleted / undone.
export async function hapticTaskUndo(): Promise<void> {
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

// Light tap — for pressing buttons, selecting items.
export async function hapticLight(): Promise<void> {
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

// Medium tap — for more significant actions (opening a modal, drag-drop).
export async function hapticMedium(): Promise<void> {
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

// Error or warning feedback.
export async function hapticError(): Promise<void> {
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
}

// Used for deletion confirmation or destructive actions.
export async function hapticDestructive(): Promise<void> {
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
}
