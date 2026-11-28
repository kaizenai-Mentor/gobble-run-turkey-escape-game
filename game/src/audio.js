// All sound is synthesized with WebAudio: no audio files, no network.
// A gobble is a fast wobble of a low square wave; a peck is a short blip;
// being caught is a falling slide; escaping is a rising little fanfare.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      try {
        const AudioContext = window.AudioContext ?? window.webkitAudioContext;
        context = new AudioContext();
      } catch {
        context = null;
      }
    }
    if (context !== null && context.state === 'suspended') context.resume();
    return context;
  }

  function tone({ frequency, endFrequency, duration, type = 'sine', gain = 0.12, when = 0 }) {
    const ctx = ensure();
    if (ctx === null || muted) return;
    const start = ctx.currentTime + when;
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (endFrequency !== undefined) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
    }
    envelope.gain.setValueAtTime(gain, start);
    envelope.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(envelope).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  return {
    /** Call from any user gesture so the browser lets audio start. */
    unlock() {
      ensure();
    },
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    /** The turkey's gobble: three quick low wobbles. */
    gobble() {
      tone({ frequency: 180, endFrequency: 90, duration: 0.09, type: 'square', gain: 0.07 });
      tone({ frequency: 220, endFrequency: 110, duration: 0.09, type: 'square', gain: 0.07, when: 0.1 });
      tone({ frequency: 160, endFrequency: 80, duration: 0.12, type: 'square', gain: 0.07, when: 0.2 });
    },
    /** A soft hop blip when the turkey jumps. */
    hop() {
      tone({ frequency: 320, endFrequency: 520, duration: 0.12, gain: 0.06 });
    },
    /** A bright peck when corn is eaten. */
    peck() {
      tone({ frequency: 880, endFrequency: 1320, duration: 0.08, gain: 0.08 });
    },
    /** A dull thud when the turkey stumbles. */
    thud() {
      tone({ frequency: 140, endFrequency: 60, duration: 0.22, type: 'triangle', gain: 0.16 });
    },
    /** A falling slide when the farmer catches the turkey. */
    caught() {
      tone({ frequency: 420, endFrequency: 70, duration: 0.7, type: 'sawtooth', gain: 0.1 });
    },
    /** A rising fanfare when the turkey escapes. */
    escaped() {
      [523, 659, 784, 1047].forEach((frequency, i) => {
        tone({ frequency, duration: 0.18, gain: 0.09, when: i * 0.13 });
      });
    },
  };
}
