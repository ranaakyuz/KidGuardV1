// src/api/badgeService.js
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebaseConfig';
import { BADGES_CATALOG } from '../constants/badges';

/**
 * 🎯 Çocuğun mevcut puan ve yeteneklerine göre hak ettiği tüm rozetleri geriye dönük hesaplar
 */
export const checkAndAwardBadges = async (kidId) => {
  const currentUser = auth.currentUser;
  if (!currentUser || !kidId) return [];

  try {
    const kidRef = doc(db, 'users', currentUser.uid, 'kids', kidId);
    const snap = await getDoc(kidRef);
    if (!snap.exists()) return [];

    const kidData = snap.data();
    const existingBadges = Array.isArray(kidData.unlockedBadges) ? kidData.unlockedBadges : [];
    const newUnlocked = [...existingBadges];

    // String veya eksik alanları sayıya çevirerek karşılaştırma garantisi sağlıyoruz
    const normalizedKid = {
      ...kidData,
      totalLifetimeScore: Number(kidData.totalLifetimeScore) || 0,
      skills: {
        logic: Number(kidData.skills?.logic) || 20,
        creativity: Number(kidData.skills?.creativity) || 20,
        reflexes: Number(kidData.skills?.reflexes) || 20,
        language: Number(kidData.skills?.language) || 20,
        social: Number(kidData.skills?.social) || 20,
        problemSolving: Number(kidData.skills?.problemSolving) || 20,
      },
    };

    Object.values(BADGES_CATALOG).forEach((badge) => {
      if (!newUnlocked.includes(badge.id)) {
        if (badge.condition(normalizedKid)) {
          newUnlocked.push(badge.id);
        }
      }
    });

    if (newUnlocked.length !== existingBadges.length) {
      await updateDoc(kidRef, {
        unlockedBadges: newUnlocked,
      });
    }

    return newUnlocked;
  } catch (error) {
    console.log('Rozet eşitleme hatası:', error);
    return [];
  }
};

/**
 * 🏆 Çocukları toplam puana göre sıralar
 */
export const getLeaderboard = (kidsList = []) => {
  return [...kidsList].sort((a, b) => {
    const scoreA = Number(a.totalLifetimeScore) || 0;
    const scoreB = Number(b.totalLifetimeScore) || 0;
    return scoreB - scoreA;
  });
};