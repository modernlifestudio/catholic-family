import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import hashes from '../generated/voice/hashes.json';
import { requireClip } from '../generated/voice/clips';
import { fnv1a32 } from './hash';

/** The bundled clip for a prayer, only when it was made from exactly this text. */
export function clipSource(id: string, text: string): number | null {
  const expected = (hashes as Record<string, string>)[id];
  if (!expected || expected !== fnv1a32(text)) return null;
  return requireClip(id);
}

let player: AudioPlayer | null = null;

/** Plays a prayer only when the person taps Listen. Uses the device voice when no clip matches. */
export function listen(id: string, text: string, onDone?: () => void): void {
  stopListening();
  const source = clipSource(id, text);
  if (source !== null) {
    player = createAudioPlayer(source);
    player.addListener('playbackStatusUpdate', (status) => {
      if (status.didJustFinish) {
        stopListening();
        onDone?.();
      }
    });
    player.play();
    return;
  }
  Speech.speak(text, { language: 'en-GB', rate: 0.95, onDone, onStopped: onDone });
}

export function stopListening(): void {
  if (player) {
    player.remove();
    player = null;
  }
  void Speech.stop();
}
