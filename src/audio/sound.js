/**
 * Synthétiseur Web Audio minimaliste + Audio-guide vocal natif (Web Speech API)
 * pour accompagner la téléportation, la préservation des souvenirs et l'accessibilité.
 */

class MuseumAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.speaking = false;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopSpeech();
    return this.muted;
  }

  /** Accord cristallin doux lors d'une téléportation */
  playTeleport() {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [392.0, 523.25, 659.25, 783.99];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.045);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + idx * 0.045 + 0.32);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.045);
      gain.gain.linearRampToValueAtTime(0.042, now + idx * 0.045 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.045 + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.48);
    });
  }

  /** Tintement clair lors de la découverte d'une innovation */
  playDiscover() {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [587.33, 880.0].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.07);
      gain.gain.linearRampToValueAtTime(0.04, now + idx * 0.07 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.07 + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.38);
    });
  }

  /** Fanfare lumineuse douce lorsque les 25/25 mémoires sont préservées */
  playCompleteFanfare() {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.09);
      gain.gain.linearRampToValueAtTime(0.055, now + idx * 0.09 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 0.75);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.8);
    });
  }

  /** Vérifie la disponibilité de la synthèse vocale du navigateur */
  isSpeechSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  /** Lit à voix haute une fiche d'œuvre en français */
  speakExhibit(exhibit, onStateChange) {
    if (!this.isSpeechSupported()) return false;

    window.speechSynthesis.cancel();

    const eraSentence =
      exhibit.era === 'future'
        ? 'Souvenir du futur imaginé.'
        : exhibit.era === 'present'
          ? 'Innovation du présent, en 2026.'
          : 'Jalon historique.';

    const fullText = [
      `${exhibit.title}.`,
      `${exhibit.releaseDate}. ${eraSentence}`,
      exhibit.summary,
      exhibit.description,
      `Innovation ajoutée : ${exhibit.innovationAdded}`,
      `Impact sur l'Humanité : ${exhibit.impact}`,
    ].join(' ');

    const utterance = new SpeechSynthesisUtterance(fullText);
    utterance.lang = 'fr-FR';
    utterance.rate = 1.02;
    utterance.pitch = 1.0;

    // Choisir de préférence une voix française naturelle
    const voices = window.speechSynthesis.getVoices();
    const frVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('fr') && /natural|google|denise|henri|thomas|amelie/i.test(v.name)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('fr'));
    if (frVoice) utterance.voice = frVoice;

    utterance.onstart = () => {
      this.speaking = true;
      onStateChange?.(true);
    };
    utterance.onend = () => {
      this.speaking = false;
      onStateChange?.(false);
    };
    utterance.onerror = () => {
      this.speaking = false;
      onStateChange?.(false);
    };

    window.speechSynthesis.speak(utterance);
    return true;
  }

  stopSpeech(onStateChange) {
    if (this.isSpeechSupported()) {
      window.speechSynthesis.cancel();
    }
    this.speaking = false;
    onStateChange?.(false);
  }
}

export const museumAudio = new MuseumAudio();
