// src/api/skillService.js
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "./firebaseConfig";
import { checkAndAwardBadges } from "./badgeService";

// 🎯 15 Oyunun gelişim puanı tablosu (0 - 100 puan üzerinden katkı)
const GAME_SKILL_IMPACT = {
  // 1. Gölge Eşleştirme: Görsel dikkat ve problem çözme
  shadow_match: { reflexes: 14, problemSolving: 8, logic: 4 },

  // 2. Hayvanlar Alemi: Empati, canlı sevgisi ve temel kavramlar
  animal_feed: { social: 14, language: 8, reflexes: 4 },

  // 3. Renklerin Dünyası: Renk algısı ve görsel gruplama
  color_world: { creativity: 14, logic: 8, reflexes: 4 },

  // 4. Şekilleri Öğreniyorum: Geometrik kavrayış ve uzamsal mantık
  shape_learn: { logic: 14, problemSolving: 8, creativity: 4 },

  // 5. Mevsimler: Doğa döngüleri, çevre ve sözcük dağarcığı
  seasons: { language: 12, social: 10, creativity: 4 },

  // 6. Sayılar: Temel sayma ve analitik mantık
  number_learn: { logic: 14, problemSolving: 8, reflexes: 4 },

  // 7. Zıt Kavramlar: Sözel karşıtlıklar ve anlamsal kavrayış
  opposites: { language: 16, logic: 8, problemSolving: 4 },

  // 8. Topluluk Yardımcıları: Meslekler, toplumsal roller ve empati
  community_helpers: { social: 16, problemSolving: 8, language: 4 },

  // 9. Duygularımız: Yüz ifadeleri ve duygusal zeka
  emotion_face: { social: 16, language: 8, creativity: 4 },

  // 10. Sıradaki Nesne Ne? (Örüntü): Dizi tamamlama ve görsel ritim
  pattern_game: { logic: 12, creativity: 8, problemSolving: 8 },

  // 11. Matematik Köyü: Temel aritmetik ve işlem yetisi
  math_village: { logic: 16, problemSolving: 10, reflexes: 4 },

  // 12. Hafıza Kartları: Görsel bellek ve odaklanma
  memory_game: { reflexes: 16, logic: 8, problemSolving: 4 },

  // 13. Atık Sınıflandırma: Geri dönüşüm, çevre bilinci ve doğru ayrıştırma
  waste_sorting: { social: 14, problemSolving: 10, logic: 4 },

  // 14. Terazi Dengeleme: Ağırlık/kütle mantığı ve eşitlik kurma
  scale_balance: { logic: 14, problemSolving: 12, reflexes: 4 },

  // 15. Blok Kodlama: Algoritmik düşünce, sıralı mantık ve strateji
  block_coding: { logic: 14, problemSolving: 12, creativity: 6 },
};

/**
 * 🎯 Bir oyun tamamlandığında veya süresi bittiğinde çocuğun radar skorlarını artırır
 * ve rozet motorunu otomatik tetikler
 */
export const updateKidSkillsAfterGame = async (kidId, gameId) => {
  const currentUser = auth.currentUser;
  if (!currentUser || !kidId || !GAME_SKILL_IMPACT[gameId]) return;

  try {
    const kidDocRef = doc(db, "users", currentUser.uid, "kids", kidId);
    const snap = await getDoc(kidDocRef);

    if (!snap.exists()) return;

    const currentSkills = snap.data().skills || {
      logic: 20,
      creativity: 20,
      reflexes: 20,
      language: 20,
      social: 20,
      problemSolving: 20,
    };

    const impact = GAME_SKILL_IMPACT[gameId];
    const updatedSkills = { ...currentSkills };

    // Skorları 100 tavan sınırıyla yükselt
    Object.keys(impact).forEach((skillKey) => {
      updatedSkills[skillKey] = Math.min(
        (updatedSkills[skillKey] || 20) + impact[skillKey],
        100
      );
    });

    await updateDoc(kidDocRef, {
      skills: updatedSkills,
    });

    // 🎯 Beceri veya puan değiştiğinde rozet kriterlerini anında kontrol et
    await checkAndAwardBadges(kidId);
  } catch (error) {
    console.log("Beceri güncelleme hatası:", error);
  }
};