import type { VoiceKey } from '../types/onboarding';

const BG_NORMAL_VOLUME = 0.15;
const BG_DUCKED_VOLUME = 0.08;

type MuteListener = (muted: boolean) => void;
type VoicePlayListener = (playing: boolean) => void;

class AudioManager {
  private unlocked = false;
  private muted = false;
  private voicePlaying = false;
  private bgAudio: HTMLAudioElement | null = null;
  private bgUnavailable = false;
  private voiceAudio: HTMLAudioElement | null = null;
  private missingVoiceKeys = new Set<string>();
  private muteListeners = new Set<MuteListener>();
  private voiceListeners = new Set<VoicePlayListener>();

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
   * TTS is disabled in the web prototype (voiceover & haptics are noted as not added).
   */
  public speakTTS(_text: string): void {
    // Intentionally silent — no browser TTS speech synthesis
  }

  /**
   * Plays pre-baked static MP3 in /audio/voice/<key>.mp3 if present; fails silently when absent.
   */
  public playVoice(key: VoiceKey, _fallbackText?: string): void {
    this.stopVoice();

    if (!this.unlocked || this.muted) {
      return;
    }

    if (this.missingVoiceKeys.has(key)) {
      return;
    }

    this.playAudioUrl(`/audio/voice/${key}.mp3`, () => {
      this.missingVoiceKeys.add(key);
    });
  }
}

export const audioManager = new AudioManager();
