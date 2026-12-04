/**
 * Synthétiseur Web Audio minimaliste + Audio-guide vocal natif (Web Speech API)
 * avec transcription / sous-titrage en direct accessible (et gestion de l'anomalie vocale MNÉMOS-46).
 */

class MuseumAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.speaking = false;
    this._captionTimers = [];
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

  _clearCaptionTimers() {
    for (const id of this._captionTimers) clearTimeout(id);
    this._captionTimers = [];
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

  /** Accord mystérieux et clair lorsqu'une anomalie est identifiée dans le Carnet d'Enquête */
  playAnomalyFound() {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [440.0, 554.37, 659.25, 987.77];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.045, now + idx * 0.08 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.6);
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

  /**
   * Lit à voix haute une fiche d'œuvre en français et diffuse en parallèle des sous-titres
   * en direct (accessibilité + découverte de l'Anomalie #7 même sans haut-parleurs).
   */
  speakExhibit(exhibit, onStateChange, onSubtitle) {
    this._clearCaptionTimers();
    if (this.isSpeechSupported()) {
      window.speechSynthesis.cancel();
    }

    const eraSentence =
      exhibit.era === 'future'
        ? 'Souvenir du futur imaginé.'
        : exhibit.era === 'present'
          ? 'Innovation du présent, en 2026.'
          : 'Jalon historique.';

    const segments = [
      { text: `${exhibit.title} — ${exhibit.releaseDate}. ${eraSentence}`, glitch: false },
      { text: exhibit.summary, glitch: false },
      { text: exhibit.description, glitch: false },
      { text: `Innovation ajoutée : ${exhibit.innovationAdded}`, glitch: false },
      { text: `Impact sur l’Humanité : ${exhibit.impact}`, glitch: false },
    ];

    if (exhibit.audioAnomalyNote) {
      segments.push({ text: exhibit.audioAnomalyNote, glitch: true });
    }

    this.speaking = true;
    onStateChange?.(true);

    // Mode sans synthèse vocale (ou son coupé) : diffusion sous-titrée cadencée accessible
    if (!this.isSpeechSupported() || this.muted) {
      let delay = 0;
      segments.forEach((seg, idx) => {
        const timer = setTimeout(() => {
          onSubtitle?.(seg.text, seg.glitch);
          if (idx === segments.length - 1) {
            const endTimer = setTimeout(() => {
              this.speaking = false;
              onStateChange?.(false);
            }, 5200);
            this._captionTimers.push(endTimer);
          }
        }, delay);
        this._captionTimers.push(timer);
        delay += Math.min(4600, Math.max(2200, seg.text.length * 36));
      });
      return true;
    }

    const voices = window.speechSynthesis.getVoices();
    const frVoice =
      voices.find(
        (v) => v.lang.toLowerCase().startsWith('fr') && /natural|google|denise|henri|thomas|amelie/i.test(v.name)
      ) || voices.find((v) => v.lang.toLowerCase().startsWith('fr'));

    let currentIndex = 0;

    const speakNext = () => {
      if (!this.speaking || currentIndex >= segments.length) {
        this.speaking = false;
        onStateChange?.(false);
        return;
      }
      const seg = segments[currentIndex];
      currentIndex += 1;

      onSubtitle?.(seg.text, seg.glitch);

      const utterance = new SpeechSynthesisUtterance(seg.text);
      utterance.lang = 'fr-FR';
      utterance.rate = seg.glitch ? 0.94 : 1.03;
      utterance.pitch = seg.glitch ? 0.88 : 1.0;
      if (frVoice) utterance.voice = frVoice;

      utterance.onend = () => {
        if (this.speaking) speakNext();
      };
      utterance.onerror = () => {
        this.speaking = false;
        onStateChange?.(false);
      };

      window.speechSynthesis.speak(utterance);
    };

    speakNext();
    return true;
  }

  stopSpeech(onStateChange) {
    this._clearCaptionTimers();
    if (this.isSpeechSupported()) {
      window.speechSynthesis.cancel();
    }
    this.speaking = false;
    onStateChange?.(false);
  }
}

export const museumAudio = new MuseumAudio();
