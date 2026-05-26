// Sound wrapper — manages playing sound effects via expo-audio.
// Sounds are loaded on demand and played as one-shots.
//
// To add a new sound:
//  1. Drop an .mp3 file into /assets/sounds/
//  2. Add a require() entry to SOUND_FILES below
//  3. Call playSound('yourKey') wherever needed
//
// NOTE: Sound files are placeholders for now. Drop real .mp3 clips into
// /assets/sounds/ before the "feel" layer sprint. Playback failures are
// swallowed so missing files never crash the app.

import { createAudioPlayer } from 'expo-audio';

// Add sound files here as you acquire them.
// Example: taskComplete: require('../../assets/sounds/task-complete.mp3')
const SOUND_FILES: Record<string, number | null> = {
  taskComplete: null, // replace null with require('../../assets/sounds/task-complete.mp3')
};

export type SoundName = keyof typeof SOUND_FILES;

export async function playSound(name: SoundName): Promise<void> {
  const source = SOUND_FILES[name];
  if (!source) {
    // Sound not wired up yet — skip silently during development.
    return;
  }
  try {
    const player = createAudioPlayer(source);
    player.play();
  } catch (error) {
    // Sound failure should never crash the app.
    console.warn('[sound] Failed to play:', name, error);
  }
}
