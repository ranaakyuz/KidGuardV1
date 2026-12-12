import { Platform } from "react-native";

let createAudioPlayer = null;
if (Platform.OS !== "web") {
  try {
    const ExpoAudio = require("expo-audio");
    createAudioPlayer = ExpoAudio.createAudioPlayer;
  } catch (e) {
    console.log("Audio modülü yüklenemedi:", e);
  }
}

const SOUND_ASSETS = {
  correct: require("../../assets/games/sounds/correct.mp3"),
  wrong: require("../../assets/games/sounds/wrong.mp3"),
  win: require("../../assets/games/sounds/win.mp3"),
  tap: require("../../assets/games/sounds/tap.mp3"),
  ticking: require("../../assets/games/sounds/ticking.mp3"), // 8 saniyelik ses
  sleep_intro: require("../../assets/games/sounds/sleep_intro.mp3"),
};

class SoundManagerService {
  audioCache = {};
  nativePlayers = {};

  constructor() {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      try {
        Object.keys(SOUND_ASSETS).forEach((key) => {
          const audio = new window.Audio(SOUND_ASSETS[key]);
          audio.preload = "auto";
          this.audioCache[key] = audio;
        });
      } catch (err) {}
    }
  }

  async playSound(type) {
    const source = SOUND_ASSETS[type];
    if (!source) return;

    // Web Ortamı
    if (Platform.OS === "web" && typeof window !== "undefined") {
      try {
        let audio = this.audioCache[type];
        if (!audio) {
          audio = new window.Audio(source);
          this.audioCache[type] = audio;
        }
        audio.currentTime = 0;
        audio.volume = 1.0;
        await audio.play();
      } catch (e) {}
      return;
    }

    // Mobil Ortam
    if (createAudioPlayer) {
      try {
        let player = this.nativePlayers[type];
        if (!player) {
          player = createAudioPlayer(source);
          this.nativePlayers[type] = player;
        }
        player.seekTo(0);
        player.play();
      } catch (error) {
        console.log(`[SoundManager] '${type}' çalınamadı:`, error?.message);
      }
    }
  }

  // 🛑 Sesi Anında Durdurma
  stopSound(type) {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      try {
        const audio = this.audioCache[type];
        if (audio) {
          audio.pause();
          audio.currentTime = 0;
        }
      } catch (e) {}
      return;
    }

    if (this.nativePlayers[type]) {
      try {
        this.nativePlayers[type].pause();
        this.nativePlayers[type].seekTo(0);
      } catch (e) {
        console.log(`[SoundManager] '${type}' durdurulamadı:`, e?.message);
      }
    }
  }

  stopAllSounds() {
    Object.keys(SOUND_ASSETS).forEach((key) => {
      this.stopSound(key);
    });
  }
}

export default new SoundManagerService();
