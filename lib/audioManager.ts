"use client";

type EffectType = "success" | "error" | "interference" | "click" | "alarm";

class AudioManager {
  private ctx: AudioContext | null = null;
  private activeAudio = new Set<HTMLAudioElement>();
  private availability = new Map<string, boolean>();
  private mediaNodes = new Set<MediaElementAudioSourceNode>();

  private getContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext!)();
    }
    return this.ctx;
  }

  private async fileExists(url: string): Promise<boolean> {
    if (this.availability.has(url)) return this.availability.get(url)!;
    try {
      const res = await fetch(url, { method: "HEAD" });
      this.availability.set(url, res.ok);
      return res.ok;
    } catch {
      this.availability.set(url, false);
      return false;
    }
  }

  private playBeep(freq = 440, duration = 0.18) {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.value = 0.06;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  private playNoise(duration = 0.22) {
    const ctx = this.getContext();
    if (!ctx) return;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = buffer;
    filter.type = "highpass";
    filter.frequency.value = 1200;
    gain.gain.value = 0.07;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  }

  private async playFromUrl(url: string, fallbackFreq = 440) {
    const exists = await this.fileExists(url);
    if (!exists) {
      this.playBeep(fallbackFreq);
      return;
    }
    const audio = new Audio(url);
    audio.preload = "auto";
    audio.loop = url.includes("radio");
    audio.volume = 0.45;
    this.activeAudio.add(audio);
    audio.onended = () => this.activeAudio.delete(audio);
    try {
      await audio.play();
    } catch {
      this.activeAudio.delete(audio);
      this.playBeep(fallbackFreq);
    }
  }

  async playEffect(type: EffectType) {
    const map: Record<EffectType, string> = {
      success: "/audio/acierto.mp3",
      error: "/audio/error.mp3",
      interference: "/audio/radio.mp3",
      click: "/audio/moneda.mp3",
      alarm: "/audio/error.mp3",
    };
    if (type === "interference") this.playNoise();
    await this.playFromUrl(map[type], type === "error" ? 260 : 440);
  }

  async playVoiceClip(url: string) {
    const exists = await this.fileExists(url);
    if (!exists) {
      this.playBeep();
      return;
    }
    const ctx = this.getContext();
    if (!ctx) return;
    const audio = new Audio(url);
    audio.loop = false;
    this.activeAudio.add(audio);
    audio.onended = () => this.activeAudio.delete(audio);
    const src = ctx.createMediaElementSource(audio);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1150;
    const drive = ctx.createWaveShaper();
    drive.curve = new Float32Array([-1, -0.7, -0.2, 0, 0.2, 0.7, 1]);
    drive.oversample = "2x";
    src.connect(hp);
    hp.connect(drive);
    drive.connect(ctx.destination);
    this.mediaNodes.add(src);
    try {
      await audio.play();
    } catch {
      this.playBeep();
    }
  }

  killSwitch() {
    this.activeAudio.forEach((a) => {
      a.pause();
      a.currentTime = 0;
    });
    this.activeAudio.clear();
    this.mediaNodes.forEach((node) => node.disconnect());
    this.mediaNodes.clear();
    if (typeof window !== "undefined") {
      document.querySelectorAll<HTMLMediaElement>("video, audio").forEach((media) => {
        media.pause();
        media.currentTime = 0;
      });
      window.speechSynthesis.cancel();
    }
  }
}

export const audioManager = new AudioManager();
