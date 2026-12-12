import { useEffect, useState } from 'react';
import { listen, stopListening } from '../audio/voice';
import { Button } from './ui';

/**
 * Read-aloud for prayers, stories, saints and young quiz questions.
 * Plays a bundled clip when one matches the text, otherwise the device voice. Only plays on a tap.
 */
export function ListenButton({ text, id, label = 'Listen' }: { text: string; id?: string; label?: string }) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => stopListening(), []);
  useEffect(() => {
    setPlaying(false);
    stopListening();
  }, [text]);
  const clean = text.replace(/[#*_>`]/g, '').replace(/\n{2,}/g, '. ').trim();
  if (!clean) return null;
  return (
    <Button
      label={playing ? 'Stop' : label}
      icon={playing ? 'stop-circle-outline' : 'volume-high-outline'}
      tone="secondary"
      onPress={() => {
        if (playing) {
          stopListening();
          setPlaying(false);
          return;
        }
        setPlaying(true);
        listen(id ?? 'read-aloud', clean, () => setPlaying(false));
      }}
    />
  );
}
