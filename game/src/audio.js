// All of Turkey Run's sounds, synthesised with WebAudio: no audio files, nothing to
// load, and nothing leaves the page. A jump is a quick rising blip, a pickup a bright
// two-note chime, a hit a low thud, and escaping a little rising fanfare.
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
    if (context !== null && context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(frequency, duration, type, volume, when = 0, slideTo = null) {
    if (muted) return;
    const audio = ensure();
    if (audio === null) return;
    const start = audio.currentTime + when;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (slideTo !== null) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  return {
    jump() {
      tone(280, 0.16, 'sine', 0.16, 0, 560);
    },
    pickup(kind) {
      if (kind === 'feather') {
        tone(660, 0.12, 'triangle', 0.16);
        tone(880, 0.14, 'triangle', 0.16, 0.09);
        tone(1320, 0.2, 'triangle', 0.14, 0.18);
      } else if (kind === 'pumpkin') {
        tone(520, 0.12, 'triangle', 0.16);
        tone(780, 0.16, 'triangle', 0.14, 0.1);
      } else {
        tone(740, 0.1, 'triangle', 0.14);
        tone(990, 0.12, 'triangle', 0.12, 0.07);
      }
    },
    hit() {
      tone(140, 0.28, 'sawtooth', 0.2, 0, 60);
      tone(90, 0.3, 'square', 0.1, 0, 50);
    },
    escape() {
      tone(523, 0.16, 'triangle', 0.16);
      tone(659, 0.16, 'triangle', 0.16, 0.14);
      tone(784, 0.16, 'triangle', 0.16, 0.28);
      tone(1047, 0.34, 'triangle', 0.18, 0.42);
    },
    caught() {
      tone(392, 0.22, 'sawtooth', 0.12, 0, 330);
      tone(311, 0.3, 'sawtooth', 0.12, 0.2, 233);
      tone(233, 0.5, 'sawtooth', 0.12, 0.42, 175);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
  };
}
