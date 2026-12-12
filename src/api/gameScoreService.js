// src/api/gameScoreService.js
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "./firebaseConfig";

// 🎯 Oyunların beceri artış katsayıları
export const MODULE_SKILL_MAP = {
  // 1. Hayvanlar Alemi: Empati, canlıları tanıma, besin eşleme
  animal_feed: {
    skills: { social: 0.25, language: 0.15, reflexes: 0.10 },
  },

  // 2. Gölge Eşleştirme: Görsel dikkat, form algısı ve hızlı eşleme
  shadow_match: {
    skills: { reflexes: 0.25, problemSolving: 0.15, logic: 0.10 },
  },

  // 3. Renklerin Dünyası: Renk ayrımı, görsel estetik ve gruplama
  color_grouping: {
    skills: { creativity: 0.25, logic: 0.15, reflexes: 0.10 },
  },
  color_world: {
    skills: { creativity: 0.25, logic: 0.15, reflexes: 0.10 },
  },

  // 4. Şekilleri Öğreniyorum: Geometrik farkındalık, uzamsal mantık
  shape_learn: {
    skills: { logic: 0.25, problemSolving: 0.15, creativity: 0.10 },
  },

  // 5. Mevsimler: Doğa döngüleri, iklim kavramları, dil ve sosyal çevre
  seasons: {
    skills: { language: 0.20, social: 0.20, creativity: 0.10 },
  },

  // 6. Sayılar: Sayma refleksi, temel miktar algısı ve mantık
  number_learn: {
    skills: { logic: 0.25, problemSolving: 0.15, reflexes: 0.10 },
  },

  // 7. Zıt Kavramlar: Anlamsal bağ, sözcük dağarcığı ve mantıksal karşıtlık
  opposites: {
    skills: { language: 0.30, logic: 0.15, problemSolving: 0.10 },
  },

  // 8. Topluluk Yardımcıları: Toplumsal roller, meslekler ve empati
  community_helpers: {
    skills: { social: 0.30, problemSolving: 0.15, language: 0.10 },
  },

  // 9. Duygularımız: Yüz ifadeleri, duygusal farkındalık ve empati
  emotion_face: {
    skills: { social: 0.30, language: 0.15, creativity: 0.10 },
  },

  // 10. Sıradaki Nesne Ne? (Örüntü): Dizi tamamlama, tümevarım, görsel ritim
  pattern_game: {
    skills: { logic: 0.25, creativity: 0.15, problemSolving: 0.15 },
  },

  // 11. Matematik Köyü: Temel aritmetik, işlem yetisi, analitik düşünme
  math_village: {
    skills: { logic: 0.30, problemSolving: 0.20, reflexes: 0.10 },
  },

  // 12. Hafıza Kartları: Görsel bellek, odaklanma süresi ve anlık geri çağırma
  memory_game: {
    skills: { reflexes: 0.30, logic: 0.15, problemSolving: 0.10 },
  },

  // 13. Atık Sınıflandırma: Çevre bilinci, materyal sınıflandırma, ekolojik sorumluluk
  waste_sorting: {
    skills: { social: 0.25, problemSolving: 0.20, logic: 0.10 },
  },

  // 14. Terazi Dengeleme: Kütle/ağırlık mantığı, niceliksel eşitlik kurma
  scale_balance: {
    skills: { logic: 0.25, problemSolving: 0.25, reflexes: 0.10 },
  },

  // 15. Blok Kodlama: Algoritmik düşünce, sıralı komut dizilimi ve strateji
  block_coding: {
    skills: { logic: 0.25, problemSolving: 0.25, creativity: 0.15 },
  },
};

export const saveModuleScore = async (kidId, gameId, moduleId, earnedScore) => {
  console.log("⚡ [gameScoreService] Başlatıldı:", { kidId, gameId, moduleId, earnedScore });

  try {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      console.error("❌ [gameScoreService] HATA: Kullanıcı oturumu açık değil!");
      return null;
    }
    if (!kidId) {
      console.error("❌ [gameScoreService] HATA: kidId parametresi boş geldi!");
      return null;
    }

    const numericScore = Number(earnedScore) || 0;
    if (numericScore <= 0) {
      console.log("ℹ️ [gameScoreService] Kaydedilecek pozitif bir skor yok.");
      return null;
    }

    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    const todayStr = `${y}-${m}-${d}`;

    const kidDocRef = doc(db, "users", currentUser.uid, "kids", kidId);
    const snap = await getDoc(kidDocRef);

    if (!snap.exists()) {
      console.error("❌ [gameScoreService] HATA: Çocuk dokümanı bulunamadı!", kidDocRef.path);
      return null;
    }

    const kidData = snap.data();

    // 1. Oyun İstatistiklerini Güncelleme
    const gameStats = kidData.gameStats || {};
    const currentGame = gameStats[gameId] || {
      todayScore: 0,
      lifetimeScore: 0,
      modules: {},
      lastPlayedDate: todayStr,
    };

    const isSameDay = currentGame.lastPlayedDate === todayStr;
    const currentTodayScore = isSameDay ? (Number(currentGame.todayScore) || 0) : 0;
    const currentModules = isSameDay ? { ...(currentGame.modules || {}) } : {};

    // Modül skoru (en yüksek skor baz alınır)
    const oldModuleScore = Number(currentModules[moduleId]) || 0;
    const newModuleScore = Math.max(oldModuleScore, numericScore);
    const scoreDiff = newModuleScore - oldModuleScore;

    // Eğer skorda yeni bir artış yoksa Firestore yazma maliyetini önle
    if (scoreDiff <= 0 && isSameDay) {
      console.log("ℹ️ [gameScoreService] Modül skoru zaten daha yüksek veya eşit, işlem yapılmadı.");
      return {
        updatedTodayScore: currentTodayScore,
        updatedLifetimeTotal: Number(kidData.totalLifetimeScore) || 0,
      };
    }

    currentModules[moduleId] = newModuleScore;

    const updatedTodayScore = currentTodayScore + scoreDiff;
    const updatedGameLifetimeScore = (Number(currentGame.lifetimeScore) || 0) + scoreDiff;

    gameStats[gameId] = {
      todayScore: updatedTodayScore,
      lifetimeScore: updatedGameLifetimeScore,
      modules: currentModules,
      lastPlayedDate: todayStr,
    };

    // 2. Kalıcı Toplam Skoru Güncelleme (Asla sıfırlanmayan ömür boyu puan)
    const currentLifetimeTotal = Number(kidData.totalLifetimeScore) || 0;
    const updatedLifetimeTotal = currentLifetimeTotal + scoreDiff;

    // 3. Radar Becerilerini (Skills) Güncelleme (Sadece kazanılan net fark kadar ekle)
    const currentSkills = kidData.skills || {
      logic: 35,
      creativity: 35,
      reflexes: 35,
      language: 35,
      social: 35,
      problemSolving: 35,
    };

    const impact = MODULE_SKILL_MAP[gameId]?.skills || {};
    const updatedSkills = { ...currentSkills };

    Object.keys(impact).forEach((skillName) => {
      const addedPoints = Math.round(scoreDiff * impact[skillName]);
      const currentVal = Number(updatedSkills[skillName]) || 35;
      updatedSkills[skillName] = Math.min(100, currentVal + addedPoints);
    });

    // 4. Firestore Dokümanını Güncelleme
    await updateDoc(kidDocRef, {
      totalLifetimeScore: updatedLifetimeTotal,
      gameStats: gameStats,
      skills: updatedSkills,
    });

    console.log("🔥 [gameScoreService] BAŞARIYLA KAYDEDİLDİ:", {
      oyun: gameId,
      modul: moduleId,
      yeniModulSkor: newModuleScore,
      oyunBugunToplam: updatedTodayScore,
      genelKalıcıPuan: updatedLifetimeTotal,
    });

    return { updatedTodayScore, updatedLifetimeTotal };
  } catch (error) {
    console.error("❌ [gameScoreService] Firestore Yazma Hatası:", error);
    return null;
  }
};