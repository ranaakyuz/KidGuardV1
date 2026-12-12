import { db, auth } from "../api/firebaseConfig";
import {
  collection,
  addDoc,
  doc,
  updateDoc,
  increment,
  serverTimestamp,
} from "firebase/firestore";

// 🎯 Oyunların beslediği 6 eksenli pedagojik beceriler (Stats.js ile birebir uyumlu)
// Eksenler: logic, creativity, reflexes, language, social, problemSolving
const GAME_SKILLS_MAP = {
  // --- GÖRSEL DİKKAT ---
  // 1. Gölge Eşleştirme (Görsel dikkat, şekil algısı ve eşleştirme)
  shadow_match: { reflexes: 12, problemSolving: 8 },

  // 2. Hafıza Kartları (Kısa süreli bellek, dikkat ve görsel refleks)
  memory_game: { reflexes: 14, problemSolving: 10 },
  memoryCards: { reflexes: 14, problemSolving: 10 },
  memory_cards: { reflexes: 14, problemSolving: 10 },

  // 3. Şekilleri Öğreniyorum (Geometrik algı ve görsel-uzamsal yaratıcılık)
  shape_learn: { logic: 12, creativity: 10 },

  // --- MANTIK & KODLAMA ---
  // 4. Blok Kodlama (Algoritmik düşünme ve adım adım planlama)
  block_coding: { logic: 14, problemSolving: 14 },
  blockCoding: { logic: 14, problemSolving: 14 },

  // 5. Dengeleme (Ağırlık-denge mantığı ve analitik problem çözme)
  scale_balance: { logic: 12, problemSolving: 14 },
  scaleBalance: { logic: 12, problemSolving: 14 },

  // 6. Sıradaki Nesne Ne? (Kural bulma ve sistematik akıl yürütme)
  pattern_game: { logic: 14, problemSolving: 10 },
  patternGame: { logic: 14, problemSolving: 10 },

  // 7. Matematik Köyü (Dört işlem temeli ve problem çözme)
  math_village: { logic: 14, problemSolving: 12 },
  mathVillage: { logic: 14, problemSolving: 12 },

  // --- ERKEN ÖĞRENME ---
  // 8. Sayıları Öğreniyorum (Sayı kavramı, sayma ve dil-mantık ilişkisi)
  number_learn: { logic: 12, language: 8 },

  // 9. Renklerin Dünyası (Görsel ayırt etme, yaratıcılık ve refleks)
  color_world: { creativity: 14, reflexes: 10 },
  color_grouping: { creativity: 14, reflexes: 10 },

  // 10. Zıt Kavramlar (Kavramsal düşünme ve dil gelişimi)
  opposites: { language: 12, logic: 8 },
  opposite_concepts: { language: 12, logic: 8 },

  // --- DOĞA & YAŞAM ---
  // 11. Hayvanlar Alemi (Canlıları tanıma, dil ve doğa farkındalığı)
  animal_feed: { language: 10, social: 8 },

  // 12. Atık Sınıflandırma (Çevre bilinci, sınıflandırma ve hızlı karar verme)
  waste_sorting: { social: 12, reflexes: 10 },
  wasteSorting: { social: 12, reflexes: 10 },

  // 13. Mevsimler (Doğa döngüleri, yaratıcılık ve sosyal farkındalık)
  seasons: { social: 10, creativity: 10 },

  // --- SOSYAL & DUYGU ---
  // 14. Duygularımız (Duygusal zeka, empati ve yüz ifadesi okuma)
  emotion_face: { social: 14, language: 8 },
  emotionFace: { social: 14, language: 8 },

  // 15. Topluluk Yardımcıları (Sosyal farkındalık ve meslek-araç ilişkisi)
  community_helpers: { social: 14, language: 8 },
  jobs_and_tools: { social: 12, logic: 8 },
};

export const recordGameSession = async ({
  kidId,
  gameId,
  score,
  durationSeconds = 60,
}) => {
  try {
    const parentUid = auth.currentUser?.uid;
    if (!parentUid || !kidId) return;

    const numericScore = Number(score) || 0;

    // 1. Günlük Seans Geçmişi Kaydı (Kullanılan süre & skor)
    await addDoc(
      collection(db, "users", parentUid, "kids", kidId, "gameSessions"),
      {
        gameId,
        score: numericScore,
        durationSeconds: Number(durationSeconds) || 0,
        createdAt: serverTimestamp(),
        dateKey: new Date().toISOString().split("T")[0],
      }
    );

    // 2. Çocuğun Altıgen Profilindeki Becerileri ve Toplam Puanını Atomik Artır
    const skillsEarned = GAME_SKILLS_MAP[gameId] || { problemSolving: 5 };
    const kidRef = doc(db, "users", parentUid, "kids", kidId);

    const updatePayload = {
      totalScore: increment(numericScore),
      totalLifetimeScore: increment(numericScore),
      lastPlayedAt: serverTimestamp(),
    };

    Object.keys(skillsEarned).forEach((skillKey) => {
      updatePayload[`skills.${skillKey}`] = increment(skillsEarned[skillKey]);
    });

    await updateDoc(kidRef, updatePayload);
    console.log(
      `[StatsService] Altıgen becerileri güncellendi (${gameId}):`,
      skillsEarned
    );
  } catch (error) {
    console.error("[StatsService] Skor kaydetme hatası:", error);
  }
};