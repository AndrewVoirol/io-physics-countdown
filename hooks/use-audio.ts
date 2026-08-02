import { useState, useRef, useCallback } from 'react';
import * as Tone from 'tone';

export function useAudio() {
  const [isReady, setIsReady] = useState(false);
  const synthsRef = useRef<Tone.PolySynth | null>(null);

  const initAudio = useCallback(async () => {
    await Tone.start();
    synthsRef.current = new Tone.PolySynth(Tone.Synth).toDestination();
    synthsRef.current.set({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.005, decay: 0.1, sustain: 0.3, release: 1 }
    });
    setIsReady(true);
  }, []);

  const playCharSound = useCallback((char: string) => {
    if (!synthsRef.current) return;

    // Use a pentatonic scale for pleasing sounds
    const scale = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5'];
    const alphabet = ' abcdefghijklmnopqrstuvwxyz0123456789!?#';
    const index = alphabet.indexOf(char.toLowerCase());
    
    // Fallback to random if index not found
    const noteIndex = (index !== -1 ? index : Math.floor(Math.random() * alphabet.length)) % scale.length;
    const note = scale[noteIndex];
    
    synthsRef.current.triggerAttackRelease(note, '16n', Tone.now(), 0.4);
  }, []);

  return { initAudio, playCharSound, isReady };
}
