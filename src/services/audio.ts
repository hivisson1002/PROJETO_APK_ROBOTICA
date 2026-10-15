export interface SoundPlayer {
  play(): void;
}

type WindowWithWebkitAudio = Window &
  typeof globalThis & {
    webkitAudioContext?: typeof AudioContext;
  };

export const browserPositiveSoundPlayer: SoundPlayer = {
  play() {
    try {
      const audioWindow = window as WindowWithWebkitAudio;
      const AudioContextConstructor = window.AudioContext ?? audioWindow.webkitAudioContext;

      if (!AudioContextConstructor) return;

      const context = new AudioContextConstructor();
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.11, context.currentTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.25);
      gain.connect(context.destination);

      [523.25, 659.25].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        oscillator.connect(gain);
        oscillator.start(context.currentTime + index * 0.08);
        oscillator.stop(context.currentTime + 0.25);
      });

      window.setTimeout(() => void context.close(), 400);
    } catch {
      // A interface continua funcional quando o dispositivo bloqueia áudio.
    }
  },
};
