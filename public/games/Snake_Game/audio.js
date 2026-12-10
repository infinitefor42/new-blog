(function (root) {
    'use strict';

    class SoundManager {
        constructor() {
            this.context = null;
            this.master = null;
            this.muted = false;
        }

        unlock() {
            if (this.muted) return;
            try {
                if (!this.context) {
                    const AudioContext = root.AudioContext || root.webkitAudioContext;
                    if (!AudioContext) return;
                    this.context = new AudioContext();
                    this.master = this.context.createGain();
                    this.master.gain.value = 0.3;
                    this.master.connect(this.context.destination);
                }
                if (this.context.state === 'suspended') this.context.resume().catch(() => {});
            } catch {
                this.context = null;
                this.master = null;
            }
        }

        tone(frequency, duration, type = 'sine', volume = 0.5, delay = 0) {
            if (this.muted) return;
            this.unlock();
            if (!this.context || !this.master) return;

            const start = this.context.currentTime + delay;
            const oscillator = this.context.createOscillator();
            const gain = this.context.createGain();
            oscillator.type = type;
            oscillator.frequency.setValueAtTime(frequency, start);
            gain.gain.setValueAtTime(0.001, start);
            gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
            oscillator.connect(gain);
            gain.connect(this.master);
            oscillator.start(start);
            oscillator.stop(start + duration + 0.02);
            oscillator.addEventListener('ended', () => {
                oscillator.disconnect();
                gain.disconnect();
            }, { once: true });
        }

        play(name) {
            if (this.muted) return;
            switch (name) {
                case 'eat':
                    this.tone(760, 0.09, 'sine', 0.45);
                    this.tone(980, 0.08, 'sine', 0.3, 0.045);
                    break;
                case 'special':
                    this.tone(880, 0.12, 'triangle', 0.5);
                    this.tone(1320, 0.16, 'triangle', 0.45, 0.07);
                    break;
                case 'countdown':
                    this.tone(520, 0.08, 'sine', 0.35);
                    break;
                case 'start':
                    this.tone(660, 0.1, 'triangle', 0.4);
                    this.tone(990, 0.16, 'triangle', 0.4, 0.08);
                    break;
                case 'pause':
                    this.tone(420, 0.1, 'sine', 0.3);
                    break;
                case 'over':
                    this.tone(330, 0.22, 'sawtooth', 0.25);
                    this.tone(220, 0.35, 'sawtooth', 0.22, 0.16);
                    break;
                case 'record':
                    [523, 659, 784].forEach((frequency, index) => {
                        this.tone(frequency, index === 2 ? 0.25 : 0.12, 'triangle', 0.4, index * 0.11);
                    });
                    break;
            }
        }
    }

    root.SnakeSound = new SoundManager();
})(typeof globalThis !== 'undefined' ? globalThis : this);
