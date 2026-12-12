// src/games/memoryGameData.js

export const BG_MEMORY_MENU = require("../../assets/games/memory_game/backgrounds/bg_main.jpeg");

export const MEMORY_CATEGORIES = [
  {
    id: "classic_match",
    name: "Birebir Eşleme",
    speakText:
      "Birebir Eşleme! Birbirinin aynısı olan kartları bul ve hafızanı göster!",
    icon: require("../../assets/games/memory_game/ui/badge_mod1.png"),
    bg: require("../../assets/games/memory_game/backgrounds/bg_mod1.jpeg"),
    color: "#0284c7",
  },
  {
    id: "concept_match",
    name: "İlişkisel Eşleme",
    speakText:
      "İlişkisel Eşleme! Birbiriyle bağlantılı sevimli dostları ve eşyaları eşleştir!",
    icon: require("../../assets/games/memory_game/ui/badge_mod2.png"),
    bg: require("../../assets/games/memory_game/backgrounds/bg_mod2.jpeg"),
    color: "#f97316",
  },
  {
    id: "focus_shield",
    name: "Odak Kalkanı",
    speakText:
      "Odak Kalkanı! Acele etmeden, dikkatini toplayarak kalkanlarını koru!",
    icon: require("../../assets/games/memory_game/ui/badge_mod3.png"),
    bg: require("../../assets/games/memory_game/backgrounds/bg_mod3.jpeg"),
    color: "#8b5cf6",
  },
];

export const MEMORY_ASSETS = {
  ui: {
    card_back: require("../../assets/games/memory_game/ui/card_back.png"),
    shield: require("../../assets/games/memory_game/ui/shield_icon.png"),
  },
  objects: [
    {
      id: "apple",
      name: "Elma",
      image: require("../../assets/games/memory_game/objects/apple.png"),
    },
    {
      id: "banana",
      name: "Muz",
      image: require("../../assets/games/memory_game/objects/banana.png"),
    },
    {
      id: "strawberry",
      name: "Çilek",
      image: require("../../assets/games/memory_game/objects/strawberry.png"),
    },
    {
      id: "watermelon",
      name: "Karpuz",
      image: require("../../assets/games/memory_game/objects/watermelon.png"),
    },
    {
      id: "carrot",
      name: "Havuç",
      image: require("../../assets/games/memory_game/objects/carrot.png"),
    },
    {
      id: "cat",
      name: "Kedi",
      image: require("../../assets/games/memory_game/objects/cat.png"),
    },
    {
      id: "dog",
      name: "Köpek",
      image: require("../../assets/games/memory_game/objects/dog.png"),
    },
    {
      id: "bunny",
      name: "Tavşan",
      image: require("../../assets/games/memory_game/objects/bunny.png"),
    },
    {
      id: "bear",
      name: "Ayı",
      image: require("../../assets/games/memory_game/objects/bear.png"),
    },
    {
      id: "star_yellow",
      name: "Yıldız",
      image: require("../../assets/games/memory_game/objects/star_yellow.png"),
    },
    {
      id: "car_red",
      name: "Araba",
      image: require("../../assets/games/memory_game/objects/car_red.png"),
    },
    {
      id: "plane_blue",
      name: "Uçak",
      image: require("../../assets/games/memory_game/objects/plane_blue.png"),
    },
  ],
  concepts: [
    {
      pairId: "pair_bunny_carrot",
      itemA: {
        id: "bunny",
        name: "Tavşan",
        image: require("../../assets/games/memory_game/concepts/bunny.png"),
      },
      itemB: {
        id: "carrot",
        name: "Havuç",
        image: require("../../assets/games/memory_game/concepts/carrot.png"),
      },
      speakMatch: "Tavşan havucu çok sever!",
    },
    {
      pairId: "pair_bee_honey",
      itemA: {
        id: "bee",
        name: "Arı",
        image: require("../../assets/games/memory_game/concepts/bee.png"),
      },
      itemB: {
        id: "honey",
        name: "Bal",
        image: require("../../assets/games/memory_game/concepts/honey.png"),
      },
      speakMatch: "Çalışkan arılar tatlı bal yapar!",
    },
    {
      pairId: "pair_cat_yarn",
      itemA: {
        id: "cat",
        name: "Kedi",
        image: require("../../assets/games/memory_game/concepts/cat.png"),
      },
      itemB: {
        id: "yarn",
        name: "Yumak",
        image: require("../../assets/games/memory_game/concepts/yarn.png"),
      },
      speakMatch: "Sevimli kedi yumağıyla oynuyor!",
    },
    {
      pairId: "pair_dog_bone",
      itemA: {
        id: "dog",
        name: "Köpek",
        image: require("../../assets/games/memory_game/concepts/dog.png"),
      },
      itemB: {
        id: "bone",
        name: "Kemik",
        image: require("../../assets/games/memory_game/concepts/bone.png"),
      },
      speakMatch: "Köpek lezzetli kemiğini buldu!",
    },
    {
      pairId: "pair_chicken_egg",
      itemA: {
        id: "chicken",
        name: "Tavuk",
        image: require("../../assets/games/memory_game/concepts/chicken.png"),
      },
      itemB: {
        id: "egg",
        name: "Yumurta",
        image: require("../../assets/games/memory_game/concepts/egg.png"),
      },
      speakMatch: "Tavuk taze yumurtasını koruyor!",
    },
    {
      pairId: "pair_cow_milk",
      itemA: {
        id: "cow",
        name: "İnek",
        image: require("../../assets/games/memory_game/concepts/cow.png"),
      },
      itemB: {
        id: "milk",
        name: "Süt",
        image: require("../../assets/games/memory_game/concepts/milk.png"),
      },
      speakMatch: "İnek bize mis gibi taze süt verir!",
    },
    {
      pairId: "pair_rain_umbrella",
      itemA: {
        id: "rain_cloud",
        name: "Bulut",
        image: require("../../assets/games/memory_game/concepts/rain_cloud.png"),
      },
      itemB: {
        id: "umbrella",
        name: "Şemsiye",
        image: require("../../assets/games/memory_game/concepts/umbrella.png"),
      },
      speakMatch: "Yağmur yağınca şemsiyemizi açarız!",
    },
    {
      pairId: "pair_sun_sunglasses",
      itemA: {
        id: "sun",
        name: "Güneş",
        image: require("../../assets/games/memory_game/concepts/sun.png"),
      },
      itemB: {
        id: "sunglasses",
        name: "Güneş Gözlüğü",
        image: require("../../assets/games/memory_game/concepts/sunglasses.png"),
      },
      speakMatch: "Güneş parıldayınca gözlüğümüzü takarız!",
    },
    {
      pairId: "pair_toothbrush_tooth",
      itemA: {
        id: "toothbrush",
        name: "Diş Fırçası",
        image: require("../../assets/games/memory_game/concepts/toothbrush.png"),
      },
      itemB: {
        id: "tooth",
        name: "Diş",
        image: require("../../assets/games/memory_game/concepts/tooth.png"),
      },
      speakMatch: "Dişlerimizi fırçalayıp pırıl pırıl yaparız!",
    },
    {
      pairId: "pair_tree_apple",
      itemA: {
        id: "tree",
        name: "Ağaç",
        image: require("../../assets/games/memory_game/concepts/tree.png"),
      },
      itemB: {
        id: "apple",
        name: "Elma",
        image: require("../../assets/games/memory_game/concepts/apple.png"),
      },
      speakMatch: "Kırmızı elmalar ağaçta yetişir!",
    },
  ],
};

// Kademeli seviye yapılandırması
export const MODULE_LEVELS = [
  { levelIdx: 0, pairCount: 2, cols: 2, title: "1. Aşama: 4 Kart" },
  { levelIdx: 1, pairCount: 3, cols: 3, title: "2. Aşama: 6 Kart" },
  { levelIdx: 2, pairCount: 4, cols: 4, title: "3. Aşama: 8 Kart" },
  { levelIdx: 3, pairCount: 6, cols: 3, title: "4. Aşama: 12 Kart" },
  { levelIdx: 4, pairCount: 8, cols: 4, title: "5. Aşama: 16 Kart" },
  { levelIdx: 5, pairCount: 10, cols: 4, title: "6. Aşama: 20 Kart" },
];

// Yan yana ve alt alta komşuluk kontrolü yapan karıştırma algoritması
const smartShuffleWithoutAdjacentPairs = (rawDeck, cols) => {
  const total = rawDeck.length;
  if (total <= 4) {
    // 4 kartlık (2x2) ızgarada sadece çaprazlara yerleştirilir
    const [a1, a2, b1, b2] = rawDeck;
    return [a1, b1, b2, a2];
  }

  let bestDeck = [...rawDeck].sort(() => 0.5 - Math.random());
  let minAdjScore = Infinity;

  // En az komşuluğu (sıfır komşuluğu) bulana kadar güvenli simülasyon
  for (let attempt = 0; attempt < 80; attempt++) {
    const candidate = [...rawDeck].sort(() => 0.5 - Math.random());
    let adjScore = 0;

    for (let i = 0; i < total; i++) {
      const current = candidate[i];
      const row = Math.floor(i / cols);
      const col = i % cols;

      // 1. Yatayda sağ komşusu aynı çift mi?
      if (col < cols - 1) {
        const rightNeighbor = candidate[i + 1];
        if (rightNeighbor && rightNeighbor.pairId === current.pairId) {
          adjScore += 10;
        }
      }

      // 2. Dikeyde alt komşusu aynı çift mi?
      if (i + cols < total) {
        const bottomNeighbor = candidate[i + cols];
        if (bottomNeighbor && bottomNeighbor.pairId === current.pairId) {
          adjScore += 10;
        }
      }
    }

    if (adjScore === 0) {
      return candidate; // Sıfır temas, tam köşelere ve çaprazlara dağılmış mükemmel tahta
    }

    if (adjScore < minAdjScore) {
      minAdjScore = adjScore;
      bestDeck = candidate;
    }
  }

  return bestDeck;
};

// Desteyi üretme fonksiyonu
export const generateDeck = (categoryId, levelConfig) => {
  const { pairCount, cols } = levelConfig;
  let rawDeck = [];

  if (categoryId === "concept_match") {
    const shuffledPairs = [...MEMORY_ASSETS.concepts]
      .sort(() => 0.5 - Math.random())
      .slice(0, pairCount);

    shuffledPairs.forEach((pair, pIdx) => {
      rawDeck.push({
        uniqueId: `c_${pIdx}_A`,
        pairId: pair.pairId,
        name: pair.itemA.name,
        image: pair.itemA.image,
        speakMatch: pair.speakMatch,
      });
      rawDeck.push({
        uniqueId: `c_${pIdx}_B`,
        pairId: pair.pairId,
        name: pair.itemB.name,
        image: pair.itemB.image,
        speakMatch: pair.speakMatch,
      });
    });
  } else {
    // Birebir Eşleme & Odak Kalkanı
    const shuffledObjects = [...MEMORY_ASSETS.objects]
      .sort(() => 0.5 - Math.random())
      .slice(0, pairCount);

    shuffledObjects.forEach((obj, pIdx) => {
      rawDeck.push({
        uniqueId: `obj_${pIdx}_1`,
        pairId: obj.id,
        name: obj.name,
        image: obj.image,
        speakMatch: `Harika, iki ${obj.name.toLowerCase()} buldun!`,
      });
      rawDeck.push({
        uniqueId: `obj_${pIdx}_2`,
        pairId: obj.id,
        name: obj.name,
        image: obj.image,
        speakMatch: `Harika, iki ${obj.name.toLowerCase()} buldun!`,
      });
    });
  }

  // Akıllı dağıtımla aynı kartları zıt köşelere ve çaprazlara yerleştir
  return smartShuffleWithoutAdjacentPairs(rawDeck, cols);
};
