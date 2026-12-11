import type { VoiceKey } from '../types/onboarding';

const BG_NORMAL_VOLUME = 0.15;
const BG_DUCKED_VOLUME = 0.08;

type MuteListener = (muted: boolean) => void;
type VoicePlayListener = (playing: boolean) => void;

// Optional unified cross-platform TTS API config (via .env.local during dev)
const ENV_ELEVENLABS_KEY = (import.meta.env.VITE_ELEVENLABS_API_KEY as string | undefined)?.trim();
const ENV_ELEVENLABS_VOICE_ID =
  (import.meta.env.VITE_ELEVENLABS_VOICE_ID as string | undefined)?.trim() ||
  'EXAVITQu4vr4xnSDxMaL'; // Warm friendly default ElevenLabs voice ID
const ENV_TTS_ENDPOINT = (import.meta.env.VITE_TTS_ENDPOINT as string | undefined)?.trim();

class AudioManager {
  private unlocked = false;
  private muted = false;
  private voicePlaying = false;
  private bgAudio: HTMLAudioElement | null = null;
  private bgUnavailable = false;
  private voiceAudio: HTMLAudioElement | null = null;
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private activeAbortController: AbortController | null = null;
  private ttsSafetyTimer: number | null = null;
  private preferredVoice: SpeechSynthesisVoice | null = null;
  private missingVoiceKeys = new Set<string>();
  private apiAudioBlobCache = new Map<string, string>();
  private muteListeners = new Set<MuteListener>();
  private voiceListeners = new Set<VoicePlayListener>();

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.refreshPreferredVoice();
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        this.refreshPreferredVoice();
      });
    }
  }

  private refreshPreferredVoice(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return;

    const englishVoices = voices.filter((v) => /^en(-|_|$)/i.test(v.lang));
    const pool = englishVoices.length > 0 ? englishVoices : voices;

    const scoreVoice = (v: SpeechSynthesisVoice): number => {
      let score = 0;
      if (/en[-_]IN/i.test(v.lang)) score += 30;
      else if (/en[-_](GB|US|AU)/i.test(v.lang)) score += 20;
      if (/natural|neural|online|google|aria|neerja|prabhat|samantha/i.test(v.name)) {
        score += 25;
      }
      if (!v.localService) score += 5;
      return score;
    };

    this.preferredVoice = [...pool].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] ?? null;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isUnlocked(): boolean {
    return this.unlocked;
  }

  public isVoicePlaying(): boolean {
    return this.voicePlaying && !this.muted;
  }

  public subscribe(listener: MuteListener): () => void {
    this.muteListeners.add(listener);
    return () => {
      this.muteListeners.delete(listener);
    };
  }

  public subscribeVoice(listener: VoicePlayListener): () => void {
    this.voiceListeners.add(listener);
    return () => {
      this.voiceListeners.delete(listener);
    };
  }

  private notifyMute(): void {
    for (const listener of this.muteListeners) {
      listener(this.muted);
    }
    this.notifyVoice();
  }

  private setVoicePlaying(playing: boolean): void {
    if (this.voicePlaying === playing) return;
    this.voicePlaying = playing;
    this.notifyVoice();
  }

  private notifyVoice(): void {
    const effective = this.voicePlaying && !this.muted;
    for (const listener of this.voiceListeners) {
      listener(effective);
    }
  }

  public unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    this.refreshPreferredVoice();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.resume();
      } catch {
        // Ignore resume quirks
      }
    }
    this.startBackgroundLoop();
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;

    if (this.bgAudio) {
      this.bgAudio.muted = this.muted;
      if (!this.muted && this.unlocked && this.bgAudio.paused && !this.bgUnavailable) {
        this.bgAudio.play().catch(() => {});
      }
    }

    if (this.voiceAudio) {
      this.voiceAudio.muted = this.muted;
    }

    if (this.muted) {
      this.cancelPendingSpeech();
    }

    this.notifyMute();
    return this.muted;
  }

  private startBackgroundLoop(): void {
    if (this.bgUnavailable) return;

    try {
      if (!this.bgAudio) {
        const audio = new Audio('/audio/bg.mp3');
        audio.loop = true;
        audio.volume = BG_NORMAL_VOLUME;
        audio.muted = this.muted;
        audio.preload = 'none';
        audio.addEventListener('error', () => {
          this.bgUnavailable = true;
          this.bgAudio = null;
        });
        this.bgAudio = audio;
      }

      if (!this.muted) {
        this.bgAudio.play().catch(() => {});
      }
    } catch {
      this.bgUnavailable = true;
    }
  }

  private setBgVolume(targetVolume: number): void {
    if (!this.bgAudio || this.bgUnavailable) return;
    try {
      this.bgAudio.volume = targetVolume;
    } catch {
      // Ignore volume assignment errors
    }
  }

  private clearTTSSafetyTimer(): void {
    if (this.ttsSafetyTimer !== null) {
      window.clearTimeout(this.ttsSafetyTimer);
      this.ttsSafetyTimer = null;
    }
  }

  private cancelPendingSpeech(): void {
    if (this.activeAbortController) {
      this.activeAbortController.abort();
      this.activeAbortController = null;
    }
    this.clearTTSSafetyTimer();
    this.activeUtterance = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // Ignore cancel errors
      }
    }
  }

  public stopVoice(): void {
    if (this.voiceAudio) {
      try {
        this.voiceAudio.pause();
        this.voiceAudio.currentTime = 0;
      } catch {
        // Ignore cleanup errors
      }
      this.voiceAudio = null;
    }
    this.cancelPendingSpeech();
    this.setVoicePlaying(false);
    this.setBgVolume(BG_NORMAL_VOLUME);
  }

  private playAudioUrl(url: string, onFail?: () => void): void {
    const audio = new Audio(url);
    audio.muted = this.muted;
    audio.volume = 1;
    let failed = false;

    const restoreBg = () => {
      if (this.voiceAudio === audio) {
        this.voiceAudio = null;
        this.setVoicePlaying(false);
      }
      this.setBgVolume(BG_NORMAL_VOLUME);
    };

    const failOnce = () => {
      if (failed) return;
      failed = true;
      restoreBg();
      if (onFail && !this.muted) {
        onFail();
      }
    };

    audio.addEventListener('playing', () => {
      if (this.voiceAudio === audio) {
        this.setBgVolume(BG_DUCKED_VOLUME);
        this.setVoicePlaying(true);
      }
    });

    audio.addEventListener('pause', () => {
      if (this.voiceAudio === audio) {
        this.setVoicePlaying(false);
      }
    });

    audio.addEventListener('ended', restoreBg);
    audio.addEventListener('error', failOnce);

    this.voiceAudio = audio;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (this.voiceAudio === audio) {
          failOnce();
        }
      });
    }
  }

  /**
   * Optional linked cloud TTS API pathway (ElevenLabs or custom VITE_TTS_ENDPOINT)
   * so Rega speaks in one identical voice across every OS/browser when configured.
   */
  private async tryLinkedApiTTS(text: string): Promise<boolean> {
    if (!ENV_ELEVENLABS_KEY && !ENV_TTS_ENDPOINT) {
      return false;
    }

    const cachedUrl = this.apiAudioBlobCache.get(text);
    if (cachedUrl) {
      this.playAudioUrl(cachedUrl);
      return true;
    }

    const controller = new AbortController();
    this.activeAbortController = controller;

    try {
      const response = ENV_TTS_ENDPOINT
        ? await fetch(ENV_TTS_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text }),
            signal: controller.signal,
          })
        : await fetch(
            `https://api.elevenlabs.io/v1/text-to-speech/${ENV_ELEVENLABS_VOICE_ID}`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'xi-api-key': ENV_ELEVENLABS_KEY!,
              },
              body: JSON.stringify({
                text,
                model_id: 'eleven_turbo_v2_5',
                voice_settings: { stability: 0.55, similarity_boost: 0.78 },
              }),
              signal: controller.signal,
            }
          );

      if (!response.ok || this.activeAbortController !== controller || this.muted) {
        return false;
      }

      const blob = await response.blob();
      if (this.activeAbortController !== controller || this.muted) {
        return true;
      }

      const blobUrl = URL.createObjectURL(blob);
      this.apiAudioBlobCache.set(text, blobUrl);
      this.activeAbortController = null;
      this.playAudioUrl(blobUrl);
      return true;
    } catch {
      if (this.activeAbortController === controller) {
        this.activeAbortController = null;
      }
      return false;
    }
  }

  private speakBrowserWebSpeech(cleaned: string): void {
    if (
      !this.unlocked ||
      this.muted ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      return;
    }

    try {
      if (!this.preferredVoice) {
        this.refreshPreferredVoice();
      }

      const utterance = new SpeechSynthesisUtterance(cleaned);
      if (this.preferredVoice) {
        utterance.voice = this.preferredVoice;
        utterance.lang = this.preferredVoice.lang;
      } else {
        utterance.lang = 'en-IN';
      }
      utterance.rate = 1.03;
      utterance.pitch = 1.06;
      utterance.volume = 1;

      const finishUtterance = () => {
        if (this.activeUtterance === utterance) {
          this.activeUtterance = null;
          this.clearTTSSafetyTimer();
          this.setVoicePlaying(false);
          this.setBgVolume(BG_NORMAL_VOLUME);
        }
      };

      utterance.onstart = () => {
        if (this.activeUtterance === utterance && !this.muted) {
          this.setBgVolume(BG_DUCKED_VOLUME);
          this.setVoicePlaying(true);
        }
      };

      utterance.onend = finishUtterance;
      utterance.onerror = finishUtterance;

      this.activeUtterance = utterance;
      window.speechSynthesis.speak(utterance);

      const maxDurationMs = Math.max(2600, cleaned.length * 95);
      this.ttsSafetyTimer = window.setTimeout(finishUtterance, maxDurationMs);
    } catch {
      this.setVoicePlaying(false);
      this.setBgVolume(BG_NORMAL_VOLUME);
    }
  }

  /**
   * Speaks dynamic text (questions & Rega reaction bubbles):
   * 1. Uses linked TTS API (ElevenLabs / custom endpoint) if configured in .env.local
   * 2. Otherwise falls back automatically to zero-network browser Web Speech TTS
   */
  public speakTTS(text: string): void {
    const cleaned = text.trim();
    if (!cleaned) return;

    this.stopVoice();

    if (!this.unlocked || this.muted) {
      return;
    }

    if (ENV_ELEVENLABS_KEY || ENV_TTS_ENDPOINT) {
      void this.tryLinkedApiTTS(cleaned).then((handled) => {
        if (!handled && !this.muted) {
          this.speakBrowserWebSpeech(cleaned);
        }
      });
      return;
    }

    this.speakBrowserWebSpeech(cleaned);
  }

  /**
   * 3-tier cross-platform voice pipeline:
   * 1. Pre-baked static MP3 in /audio/voice/<key>.mp3 (100% identical voice across all platforms, offline)
   * 2. Linked cloud TTS API if configured in .env.local
   * 3. Built-in browser Web Speech TTS fallback
   */
  public playVoice(key: VoiceKey, fallbackText?: string): void {
    this.stopVoice();

    if (!this.unlocked || this.muted) {
      return;
    }

    if (this.missingVoiceKeys.has(key)) {
      if (fallbackText) {
        this.speakTTS(fallbackText);
      }
      return;
    }

    this.playAudioUrl(`/audio/voice/${key}.mp3`, () => {
      this.missingVoiceKeys.add(key);
      if (fallbackText) {
        this.speakTTS(fallbackText);
      }
    });
  }
}

export const audioManager = new AudioManager();
