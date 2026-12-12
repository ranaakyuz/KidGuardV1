// src/constants/badges.js

export const BADGE_IMAGES = {
  badge_bronze_star: require('../../assets/badges/badge_bronze_star.png'),
  badge_silver_shield: require('../../assets/badges/badge_silver_shield.png'),
  badge_gold_trophy: require('../../assets/badges/badge_gold_trophy.png'),
  badge_diamond_crown: require('../../assets/badges/badge_diamond_crown.png'),
  badge_legendary_dragon: require('../../assets/badges/badge_legendary_dragon.png'),
  badge_logic_master: require('../../assets/badges/badge_logic_master.png'),
  badge_eco_hero: require('../../assets/badges/badge_eco_hero.png'),
  badge_memory_eagle: require('../../assets/badges/badge_memory_eagle.png'),
  badge_art_wizard: require('../../assets/badges/badge_art_wizard.png'),
};

export const BADGES_CATALOG = {
  // Puan Baremi
  badge_bronze_star: {
    id: 'badge_bronze_star',
    title: 'İlk Yıldız',
    description: '100 puana ulaşarak ilk büyük adımı attı.',
    category: 'puan',
    condition: (kid) => (Number(kid.totalLifetimeScore) || 0) >= 100,
  },
  badge_silver_shield: {
    id: 'badge_silver_shield',
    title: 'Gümüş Muhafız',
    description: '500 puan sınırını aşarak istikrarını kanıtladı.',
    category: 'puan',
    condition: (kid) => (Number(kid.totalLifetimeScore) || 0) >= 500,
  },
  badge_gold_trophy: {
    id: 'badge_gold_trophy',
    title: 'Altın Şampiyon',
    description: '1.000 puana ulaşarak gerçek bir şampiyon oldu.',
    category: 'puan',
    condition: (kid) => (Number(kid.totalLifetimeScore) || 0) >= 1000,
  },
  badge_diamond_crown: {
    id: 'badge_diamond_crown',
    title: 'Elmas Taç',
    description: '2.500 puana ulaşarak tahtını kurdu.',
    category: 'puan',
    condition: (kid) => (Number(kid.totalLifetimeScore) || 0) >= 2500,
  },
  badge_legendary_dragon: {
    id: 'badge_legendary_dragon',
    title: 'Efsanevi Kaşif',
    description: '5.000 puan sınırını geçerek efsaneleşti.',
    category: 'puan',
    condition: (kid) => (Number(kid.totalLifetimeScore) || 0) >= 5000,
  },

  // Beceri Baremi
  badge_logic_master: {
    id: 'badge_logic_master',
    title: 'Mantık Dehası',
    description: 'Mantık ve matematik alanında 80 beceri puanına ulaştı.',
    category: 'beceri',
    condition: (kid) => (Number(kid.skills?.logic) || 20) >= 80,
  },
  badge_eco_hero: {
    id: 'badge_eco_hero',
    title: 'Doğa ve Çevre Elçisi',
    description: 'Sosyal farkındalık ve çevre alanında 75 beceri puanına ulaştı.',
    category: 'beceri',
    condition: (kid) => (Number(kid.skills?.social) || 20) >= 75,
  },
  badge_memory_eagle: {
    id: 'badge_memory_eagle',
    title: 'Şahin Gözlü',
    description: 'Refleks, dikkat ve hafıza alanında 80 puana ulaştı.',
    category: 'beceri',
    condition: (kid) => (Number(kid.skills?.reflexes) || 20) >= 80,
  },
  badge_art_wizard: {
    id: 'badge_art_wizard',
    title: 'Renk Sihirbazı',
    description: 'Yaratıcılık ve görsel algı alanında 75 puana ulaştı.',
    category: 'beceri',
    condition: (kid) => (Number(kid.skills?.creativity) || 20) >= 75,
  },
};