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
      if (context.state === "suspended") void context.resume().catch(() => {});
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.13, context.currentTime + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.42);
      gain.connect(context.destination);

      [523.25, 659.25].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        oscillator.connect(gain);
        oscillator.start(context.currentTime + index * 0.11);
        oscillator.stop(context.currentTime + 0.42);
      });

      window.setTimeout(() => void context.close().catch(() => {}), 600);
    } catch {
      // A interface continua funcional quando o dispositivo bloqueia áudio.
    }
  },
};
