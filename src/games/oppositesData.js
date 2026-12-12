// src/games/oppositesData.js

// 🌄 Arka Planlar & UI Görselleri
export const BG_MENU = require("../../assets/games/opposites/ui/bg_main.jpg");
export const BG_EXPLORE = require("../../assets/games/opposites/ui/bg_explore.jpeg");
export const BG_QUIZ = require("../../assets/games/opposites/ui/bg_quiz.jpeg");
export const BG_SORT = require("../../assets/games/opposites/ui/bg_sort.jpg");
export const BG_MATCH = require("../../assets/games/opposites/ui/bg_match.jpg");

export const BOX_LEFT_IMG = require("../../assets/games/opposites/ui/box_left.png");
export const BOX_RIGHT_IMG = require("../../assets/games/opposites/ui/box_right.png");
export const PUZZLE_LEFT_IMG = require("../../assets/games/opposites/ui/puzzle_left.png");
export const PUZZLE_RIGHT_IMG = require("../../assets/games/opposites/ui/puzzle_right.png");

// 🔘 Modül Menü Kartları
export const CATEGORIES = [
  {
    id: "explore",
    name: "Zıtlıkları Keşfet",
    speakText: "Zıtlıkları keşfedelim! Kartlara dokun ve sesleri dinle.",
    icon: require("../../assets/games/opposites/ui/cat_explore.png"),
    bg: BG_EXPLORE,
    color: "#0fa8e5",
    isHero: true,
  },
  {
    id: "quiz",
    name: "Zıttımı Seç",
    speakText: "Zıttımı seç! Üstteki nesnenin tam tersini bul.",
    icon: require("../../assets/games/opposites/ui/cat_quiz.png"),
    bg: BG_QUIZ,
    color: "#3b82f6",
  },
  {
    id: "sort",
    name: "İki Kutuya Ayır",
    speakText: "İki kutuya ayır! Nesneleri doğru kutulara sürükle.",
    icon: require("../../assets/games/opposites/ui/cat_sort.png"),
    bg: BG_SORT,
    color: "#10b981",
  },
  {
    id: "match",
    name: "Karşıtını Eşleştir",
    speakText: "Karşıtını eşleştir! Yapboz parçalarını birbirine bağla.",
    icon: require("../../assets/games/opposites/ui/cat_match.png"),
    bg: BG_MATCH,
    color: "#8b5cf6",
  },
];

// 🌟 10 Çift Zıt Kavram Havuzu
export const OPPOSITE_PAIRS = [
  {
    id: "hot_cold",
    conceptA: { id: "hot", name: "Sıcak", image: require("../../assets/games/opposites/items/hot.png"), info: "Sıcak bir çay!" },
    conceptB: { id: "cold", name: "Soğuk", image: require("../../assets/games/opposites/items/cold.png"), info: "Buz gibi soğuk dondurma!" },
    pairPrompt: "Sıcak ve Soğuk",
  },
  {
    id: "big_small",
    conceptA: { id: "big", name: "Büyük", image: require("../../assets/games/opposites/items/big.png"), info: "Kocaman büyük bir fil!" },
    conceptB: { id: "small", name: "Küçük", image: require("../../assets/games/opposites/items/small.png"), info: "Minicik küçük bir fare!" },
    pairPrompt: "Büyük ve Küçük",
  },
  {
    id: "fast_slow",
    conceptA: { id: "fast", name: "Hızlı", image: require("../../assets/games/opposites/items/fast.png"), info: "Çok hızlı bir roket!" },
    conceptB: { id: "slow", name: "Yavaş", image: require("../../assets/games/opposites/items/slow.png"), info: "Yavaş yürüyen kaplumbağa!" },
    pairPrompt: "Hızlı ve Yavaş",
  },
  {
    id: "open_closed",
    conceptA: { id: "open", name: "Açık", image: require("../../assets/games/opposites/items/open.png"), info: "Kapağı açık hediye kutusu!" },
    conceptB: { id: "closed", name: "Kapalı", image: require("../../assets/games/opposites/items/closed.png"), info: "Sıkıca kapalı kutu!" },
    pairPrompt: "Açık ve Kapalı",
  },
  {
    id: "heavy_light",
    conceptA: { id: "heavy", name: "Ağır", image: require("../../assets/games/opposites/items/heavy.png"), info: "Çok ağır bir halter!" },
    conceptB: { id: "light", name: "Hafif", image: require("../../assets/games/opposites/items/light.png"), info: "Uçuşan hafif bir tüy!" },
    pairPrompt: "Ağır ve Hafif",
  },
  {
    id: "day_night",
    conceptA: { id: "day", name: "Gündüz", image: require("../../assets/games/opposites/items/day.png"), info: "Pırıl pırıl aydınlık gündüz!" },
    conceptB: { id: "night", name: "Gece", image: require("../../assets/games/opposites/items/night.png"), info: "Yıldızlı karanlık gece!" },
    pairPrompt: "Gündüz ve Gece",
  },
  {
    id: "happy_sad",
    conceptA: { id: "happy", name: "Mutlu", image: require("../../assets/games/opposites/items/happy.png"), info: "Neşeyle gülen mutlu kedi!" },
    conceptB: { id: "sad", name: "Üzgün", image: require("../../assets/games/opposites/items/sad.png"), info: "Birazcık üzgün kedi!" },
    pairPrompt: "Mutlu ve Üzgün",
  },
  {
    id: "clean_dirty",
    conceptA: { id: "clean", name: "Temiz", image: require("../../assets/games/opposites/items/clean.png"), info: "Banyodan çıkmış tertemiz köpek!" },
    conceptB: { id: "dirty", name: "Kirli", image: require("../../assets/games/opposites/items/dirty.png"), info: "Çamurda oynamış kirli köpek!" },
    pairPrompt: "Temiz ve Kirli",
  },
  {
    id: "full_empty",
    conceptA: { id: "full", name: "Dolu", image: require("../../assets/games/opposites/items/full.png"), info: "Meyvelerle dolu bir sepet!" },
    conceptB: { id: "empty", name: "Boş", image: require("../../assets/games/opposites/items/empty.png"), info: "İçi bomboş bir sepet!" },
    pairPrompt: "Dolu ve Boş",
  },
  {
    id: "tall_short",
    conceptA: { id: "tall", name: "Uzun", image: require("../../assets/games/opposites/items/tall.png"), info: "Boynu upuzun zürafa!" },
    conceptB: { id: "short", name: "Kısa", image: require("../../assets/games/opposites/items/short.png"), info: "Yere yakın kısa kirpi!" },
    pairPrompt: "Uzun ve Kısa",
  },
];

// 🎲 Karıştırıcı Yardımcı Fonksiyon
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

// 🎯 Kategoriye Göre Soru Üretici
export const generateQuestionsForCategory = (categoryId) => {
  if (categoryId === "explore") {
    return OPPOSITE_PAIRS.map((pair) => ({
      id: pair.id,
      promptText: `${pair.conceptA.name} ve ${pair.conceptB.name}`,
      itemA: pair.conceptA,
      itemB: pair.conceptB,
    }));
  }

  if (categoryId === "quiz") {
    return OPPOSITE_PAIRS.map((pair, idx) => {
      const isAQuestion = Math.random() > 0.5;
      const questionItem = isAQuestion ? pair.conceptA : pair.conceptB;
      const correctItem = isAQuestion ? pair.conceptB : pair.conceptA;

      const otherPairs = OPPOSITE_PAIRS.filter((_, i) => i !== idx);
      const wrongPool = shuffle(otherPairs)
        .slice(0, 2)
        .map((p) => (Math.random() > 0.5 ? p.conceptA : p.conceptB));

      const options = shuffle([
        { ...correctItem, isCorrect: true },
        { ...wrongPool[0], isCorrect: false },
        { ...wrongPool[1], isCorrect: false },
      ]);

      return {
        id: `quiz_${pair.id}`,
        questionItem,
        correctItem,
        promptText: `"${questionItem.name}" kavramının zıttı hangisidir?`,
        options,
      };
    });
  }

  if (categoryId === "sort") {
    const selectedPairs = shuffle(OPPOSITE_PAIRS).slice(0, 5);

    return selectedPairs.map((pair) => {
      const pool = shuffle([
        { ...pair.conceptA, targetBox: "left", uid: `${pair.conceptA.id}_1` },
        { ...pair.conceptA, targetBox: "left", uid: `${pair.conceptA.id}_2` },
        { ...pair.conceptB, targetBox: "right", uid: `${pair.conceptB.id}_1` },
        { ...pair.conceptB, targetBox: "right", uid: `${pair.conceptB.id}_2` },
      ]);

      return {
        id: `sort_${pair.id}`,
        promptText: `Nesneleri "${pair.conceptA.name}" ve "${pair.conceptB.name}" kutularına ayır!`,
        boxLeft: { id: "left", name: pair.conceptA.name, image: BOX_LEFT_IMG },
        boxRight: { id: "right", name: pair.conceptB.name, image: BOX_RIGHT_IMG },
        items: pool,
        totalItems: pool.length,
      };
    });
  }

  if (categoryId === "match") {
    // 🌟 Kademeli Zorlaşan 5 Seviyeli Yapboz (2 Çiftten 5 Çifte Kadar)
    const levelConfigs = [
      { pairCount: 2, pairs: OPPOSITE_PAIRS.slice(0, 2) },
      { pairCount: 3, pairs: OPPOSITE_PAIRS.slice(2, 5) },
      { pairCount: 4, pairs: OPPOSITE_PAIRS.slice(5, 9) },
      { pairCount: 4, pairs: shuffle(OPPOSITE_PAIRS).slice(0, 4) },
      { pairCount: 5, pairs: shuffle(OPPOSITE_PAIRS).slice(0, 5) },
    ];

    return levelConfigs.map((cfg, sIdx) => {
      const leftPieces = shuffle(
        cfg.pairs.map((p) => ({
          id: p.conceptA.id,
          matchId: p.conceptB.id,
          name: p.conceptA.name,
          image: p.conceptA.image,
          pairName: `${p.conceptA.name} - ${p.conceptB.name}`,
        }))
      );

      const rightPieces = shuffle(
        cfg.pairs.map((p) => ({
          id: p.conceptB.id,
          matchId: p.conceptA.id,
          name: p.conceptB.name,
          image: p.conceptB.image,
          pairName: `${p.conceptA.name} - ${p.conceptB.name}`,
        }))
      );

      return {
        id: `match_lvl_${sIdx + 1}`,
        levelNumber: sIdx + 1,
        pairCount: cfg.pairCount,
        promptText: `Karşıt yapboz parçalarını birleştir! (${cfg.pairCount} Çift)`,
        leftPieces,
        rightPieces,
        totalPairs: cfg.pairCount,
      };
    });
  }

  return [];
};