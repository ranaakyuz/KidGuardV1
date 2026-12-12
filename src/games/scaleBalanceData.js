// src/games/scaleBalanceData.js

export const BG_BALANCE_MENU = require("../../assets/games/scale_balance/backgrounds/bg_main.jpeg");

// 🏷️ MODÜL KATEGORİLERİ
export const SCALE_CATEGORIES = [
  {
    id: "learn_balance",
    name: "Teraziyi Keşfet",
    speakText:
      "Teraziyi Keşfet! Ağır olan kefe aşağı iner, iki taraf eşit olunca dümdüz durur!",
    icon: require("../../assets/games/scale_balance/ui/badge_learn.png"),
    bg: require("../../assets/games/scale_balance/backgrounds/bg_mod1.jpeg"),
    color: "#10b981",
    isHero: true,
  },
  {
    id: "visual_weight",
    name: "Kütle Dengesi",
    speakText:
      "Kütle Dengesi! Sol kefedeki meyvelerin aynısını sağ kefeye koyup dengeyi sağla!",
    icon: require("../../assets/games/scale_balance/ui/badge_mod1.png"),
    bg: require("../../assets/games/scale_balance/backgrounds/bg_mod1.jpeg"),
    color: "#0284c7",
  },
  {
    id: "unit_conversion",
    name: "Meyve Dönüşümü",
    speakText:
      "Meyve Dönüşümü! Farklı meyveleri kullanarak teraziyi yatay dengeye getir!",
    icon: require("../../assets/games/scale_balance/ui/badge_mod3.png"),
    bg: require("../../assets/games/scale_balance/backgrounds/bg_mod3.jpeg"),
    color: "#f97316",
  },
  {
    id: "number_weights",
    name: "Ağırlık Taşları",
    speakText:
      "Ağırlık Taşları! Demir ağırlıkları birleştirerek hedef ağırlığı yakala!",
    icon: require("../../assets/games/scale_balance/ui/badge_mod2.png"),
    bg: require("../../assets/games/scale_balance/backgrounds/bg_mod2.jpeg"),
    color: "#8b5cf6",
  },
  {
    id: "solve_for_x",
    name: "Gizemli Kutu",
    speakText:
      "Gizemli Kutu! Dengedeki terazide sandığın içinde kaç kilo gizli olduğunu bul!",
    icon: require("../../assets/games/scale_balance/ui/badge_mod4.png"),
    bg: require("../../assets/games/scale_balance/backgrounds/bg_mod4.jpeg"),
    color: "#d97706",
  },
];

// ⚖️ TERAZİ MEKANİZMA GÖRSELLERİ
export const SCALE_PARTS = {
  base: require("../../assets/games/scale_balance/scale/scale_base.png"),
  beam: require("../../assets/games/scale_balance/scale/scale_beam.png"),
  pan: require("../../assets/games/scale_balance/scale/scale_pan.png"),
};

// 🍎 TÜM AĞIRLIK VE MEYVE NESNELERİ
// Gerçekçi meyve oranları: 1 Çilek/Mantar = 1 birim, 1 Elma/Portakal/Armut/Havuç = 3 birim
export const SCALE_ITEMS = {
  // Mini Ürünler (1 Birim)
  strawberry: {
    id: "strawberry",
    name: "Çilek",
    weight: 1,
    showWeight: false,
    image: require("../../assets/games/scale_balance/items/item_strawberry.png"),
  },
  mushroom: {
    id: "mushroom",
    name: "Mantar",
    weight: 1,
    showWeight: false,
    image: require("../../assets/games/scale_balance/items/item_mushroom.png"),
  },

  // Küçük-Orta Meyve/Sebzeler (3 Birim -> 1 tanesi = 3 Çilek/Mantar)
  apple: {
    id: "apple",
    name: "Elma",
    weight: 3,
    showWeight: false,
    image: require("../../assets/games/scale_balance/items/item_apple.png"),
  },
  orange: {
    id: "orange",
    name: "Portakal",
    weight: 3,
    showWeight: false,
    image: require("../../assets/games/scale_balance/items/item_orange.png"),
  },
  pear: {
    id: "pear",
    name: "Armut",
    weight: 3,
    showWeight: false,
    image: require("../../assets/games/scale_balance/items/item_pear.png"),
  },
  carrot: {
    id: "carrot",
    name: "Havuç",
    weight: 3,
    showWeight: false,
    image: require("../../assets/games/scale_balance/items/item_carrot.png"),
  },

  // Orta Demet (4 Birim -> 4 Çilek)
  banana: {
    id: "banana",
    name: "Muz Demeti",
    weight: 4,
    showWeight: false,
    image: require("../../assets/games/scale_balance/items/item_banana.png"),
  },

  // Büyük Meyve/Sebzeler (6 Birim -> 2 Elma veya 2 Portakal)
  pineapple: {
    id: "pineapple",
    name: "Ananas",
    weight: 6,
    showWeight: false,
    image: require("../../assets/games/scale_balance/items/item_pineapple.png"),
  },
  grape: {
    id: "grape",
    name: "Üzüm",
    weight: 6,
    showWeight: false,
    image: require("../../assets/games/scale_balance/items/item_grape.png"),
  },
  coconut: {
    id: "coconut",
    name: "Hindistan Cevizi",
    weight: 6,
    showWeight: false,
    image: require("../../assets/games/scale_balance/items/item_coconut.png"),
  },
  cabbage: {
    id: "cabbage",
    name: "Lahana",
    weight: 6,
    showWeight: false,
    image: require("../../assets/games/scale_balance/items/item_cabbage.png"),
  },

  // Ağır Ürünler (9 - 15 Birim)
  melon: {
    id: "melon",
    name: "Kavun",
    weight: 9,
    showWeight: false,
    image: require("../../assets/games/scale_balance/items/item_melon.png"),
  },
  pumpkin: {
    id: "pumpkin",
    name: "Balkabağı",
    weight: 12,
    showWeight: false,
    image: require("../../assets/games/scale_balance/items/item_pumpkin.png"),
  },
  watermelon: {
    id: "watermelon",
    name: "Karpuz",
    weight: 12,
    showWeight: false,
    image: require("../../assets/games/scale_balance/items/item_watermelon.png"),
  },
  sack_potato: {
    id: "sack_potato",
    name: "Patates Çuvalı",
    weight: 15,
    showWeight: false,
    image: require("../../assets/games/scale_balance/items/item_sack_potato.png"),
  },

  // Demir Ağırlık Taşları (1 - 10 kg)
  weight_1: {
    id: "weight_1",
    name: "1 kg Taş",
    weight: 1,
    showWeight: true,
    image: require("../../assets/games/scale_balance/items/weight_1kg.png"),
  },
  weight_2: {
    id: "weight_2",
    name: "2 kg Taş",
    weight: 2,
    showWeight: true,
    image: require("../../assets/games/scale_balance/items/weight_2kg.png"),
  },
  weight_3: {
    id: "weight_3",
    name: "3 kg Taş",
    weight: 3,
    showWeight: true,
    image: require("../../assets/games/scale_balance/items/weight_3kg.png"),
  },
  weight_4: {
    id: "weight_4",
    name: "4 kg Taş",
    weight: 4,
    showWeight: true,
    image: require("../../assets/games/scale_balance/items/weight_4kg.png"),
  },
  weight_5: {
    id: "weight_5",
    name: "5 kg Taş",
    weight: 5,
    showWeight: true,
    image: require("../../assets/games/scale_balance/items/weight_5kg.png"),
  },
  weight_6: {
    id: "weight_6",
    name: "6 kg Taş",
    weight: 6,
    showWeight: true,
    image: require("../../assets/games/scale_balance/items/weight_6kg.png"),
  },
  weight_7: {
    id: "weight_7",
    name: "7 kg Taş",
    weight: 7,
    showWeight: true,
    image: require("../../assets/games/scale_balance/items/weight_7kg.png"),
  },
  weight_8: {
    id: "weight_8",
    name: "8 kg Taş",
    weight: 8,
    showWeight: true,
    image: require("../../assets/games/scale_balance/items/weight_8kg.png"),
  },
  weight_9: {
    id: "weight_9",
    name: "9 kg Taş",
    weight: 9,
    showWeight: true,
    image: require("../../assets/games/scale_balance/items/weight_9kg.png"),
  },
  weight_10: {
    id: "weight_10",
    name: "10 kg Taş",
    weight: 10,
    showWeight: true,
    image: require("../../assets/games/scale_balance/items/weight_10kg.png"),
  },

  // Gizemli Kutu (Bilinmeyen X)
  mystery_box: {
    id: "mystery_box",
    name: "Gizemli Sandık",
    weight: 0,
    showWeight: false,
    image: require("../../assets/games/scale_balance/items/item_mystery_box.png"),
  },
};

// 📖 ÖĞRENME MODÜLÜ KARTLARI (Gerçekçi Nesne Dengesi)
export const SCALE_LEARN_CARDS = [
  {
    title: "Terazi Nasıl Çalışır?",
    desc: "İki kefe boşken terazi dümdüz durur. Ağır olan kefe ise her zaman aşağı iner!",
    leftItems: [SCALE_ITEMS.apple],
    rightItems: [],
    hint: "Sol kefeye bir elma koyduk, bak sola doğru eğildi!",
  },
  {
    title: "Eşitlik ve Denge",
    desc: "Sağ kefeye de aynı büyüklükte bir elma koyduğumuzda terazi tam dengede durur!",
    leftItems: [SCALE_ITEMS.apple],
    rightItems: [SCALE_ITEMS.apple],
    hint: "İki tarafta da 1 Elma var. Terazi şimdi kusursuz yatay!",
  },
  {
    title: "Farklı Meyveler, Aynı Ağırlık",
    desc: "1 büyük Elma, tam 3 tane küçük Çilek ile aynı ağırlıktadır!",
    leftItems: [SCALE_ITEMS.apple],
    rightItems: [
      SCALE_ITEMS.strawberry,
      SCALE_ITEMS.strawberry,
      SCALE_ITEMS.strawberry,
    ],
    hint: "Büyük bir meyveyi birden fazla küçük meyveyle dengeleyebilirsin!",
  },
];

// 🎮 HER MODÜL İÇİN 10 SEVİYE ÜRETECİ
export const generateLevelsForScale = (catId) => {
  const I = SCALE_ITEMS;

  // 1️⃣ MODÜL 1: KÜTLE DENGESİ (Birebir Eşleme - A = B)
  if (catId === "visual_weight") {
    return [
      {
        id: 1,
        leftItems: [I.apple, I.apple],
        paletteItems: [I.apple],
        targetWeight: 6,
        prompt: "Sol kefede 2 elma var. Sağ kefeye de 2 elma koy!",
      },
      {
        id: 2,
        leftItems: [I.orange, I.orange, I.orange],
        paletteItems: [I.orange],
        targetWeight: 9,
        prompt: "Sol kefede 3 portakal var. Denge için 3 portakal yerleştir!",
      },
      {
        id: 3,
        leftItems: [I.strawberry, I.strawberry, I.strawberry, I.strawberry],
        paletteItems: [I.strawberry],
        targetWeight: 4,
        prompt: "4 çileği sağ kefeye ekleyerek dengeyi kur!",
      },
      {
        id: 4,
        leftItems: [I.pear, I.pear],
        paletteItems: [I.pear, I.apple],
        targetWeight: 6,
        prompt: "Armutları eşleştir ve teraziyi düz konuma getir!",
      },
      {
        id: 5,
        leftItems: [I.banana, I.banana],
        paletteItems: [I.banana],
        targetWeight: 8,
        prompt: "Sol kefedeki 2 muz demetini sağda dengele!",
      },
      {
        id: 6,
        leftItems: [I.carrot, I.carrot, I.carrot],
        paletteItems: [I.carrot, I.strawberry],
        targetWeight: 9,
        prompt: "3 havuç koyarak teraziyi yatay yap!",
      },
      {
        id: 7,
        leftItems: [I.pineapple, I.pineapple],
        paletteItems: [I.pineapple],
        targetWeight: 12,
        prompt: "Ananasları sağ kefeye sürükle ve dengeyi yakala!",
      },
      {
        id: 8,
        leftItems: [I.apple, I.apple, I.orange, I.orange],
        paletteItems: [I.apple, I.orange],
        targetWeight: 12,
        prompt: "2 elma ve 2 portakalı sağ kefeye ekle!",
      },
      {
        id: 9,
        leftItems: [
          I.mushroom,
          I.mushroom,
          I.mushroom,
          I.mushroom,
          I.mushroom,
          I.mushroom,
        ],
        paletteItems: [I.mushroom],
        targetWeight: 6,
        prompt: "6 mantarı sağ kefeye taşıyarak eşitliği sağla!",
      },
      {
        id: 10,
        leftItems: [I.grape, I.grape, I.banana],
        paletteItems: [I.grape, I.banana],
        targetWeight: 16,
        prompt: "Harika! Bütün meyveleri birebir eşleştir ve bölümü bitir!",
      },
    ];
  }

  // 2️⃣ MODÜL 2: MEYVE DÖNÜŞÜMÜ (Gerçekçi Orantısal Akıl Yürütme - kg yazısız)
  if (catId === "unit_conversion") {
    return [
      {
        id: 1,
        leftItems: [I.apple],
        paletteItems: [I.strawberry],
        targetWeight: 3,
        prompt: "1 Elma tam 3 Çileğe eşittir! Sağ kefeye çilek koy!",
      },
      {
        id: 2,
        leftItems: [I.orange],
        paletteItems: [I.mushroom],
        targetWeight: 3,
        prompt: "1 Portakal kaç Mantar ile dengelenir? (3 Mantar!)",
      },
      {
        id: 3,
        leftItems: [I.pineapple],
        paletteItems: [I.apple],
        targetWeight: 6,
        prompt: "1 büyük Ananas tam 2 Elmaya eşittir! Sağ kefeye elma koy!",
      },
      {
        id: 4,
        leftItems: [I.coconut],
        paletteItems: [I.orange],
        targetWeight: 6,
        prompt: "1 Hindistan Cevizi kaç Portakal eder? (2 Portakal!)",
      },
      {
        id: 5,
        leftItems: [I.melon],
        paletteItems: [I.apple],
        targetWeight: 9,
        prompt: "1 büyük Kavun tam 3 Elmaya eşittir! Haydi dengele!",
      },
      {
        id: 6,
        leftItems: [I.pumpkin],
        paletteItems: [I.pineapple],
        targetWeight: 12,
        prompt: "1 kocaman Balkabağı için kaç Ananas gerekir? (2 Ananas!)",
      },
      {
        id: 7,
        leftItems: [I.watermelon],
        paletteItems: [I.coconut],
        targetWeight: 12,
        prompt: "1 Karpuz tam 2 Hindistan Cevizine eşittir! Dengele!",
      },
      {
        id: 8,
        leftItems: [I.melon],
        paletteItems: [I.pineapple, I.apple],
        targetWeight: 9,
        prompt: "1 Kavunu, 1 Ananas ve 1 Elma koyarak dengede tut!",
      },
      {
        id: 9,
        leftItems: [I.watermelon],
        paletteItems: [I.melon, I.pear],
        targetWeight: 12,
        prompt: "1 Karpuzu, 1 Kavun ve 1 Armut ile eşitle!",
      },
      {
        id: 10,
        leftItems: [I.sack_potato],
        paletteItems: [I.melon, I.coconut],
        targetWeight: 15,
        prompt:
          "Büyük Manav Sınavı: Patates Çuvalını 1 Kavun ve 1 Hindistan Ceviziyle dengele!",
      },
    ];
  }

  // 3️⃣ MODÜL 3: AĞIRLIK TAŞLARI (Sayı Kompozisyonu)
  if (catId === "number_weights") {
    return [
      {
        id: 1,
        leftItems: [I.weight_3],
        paletteItems: [I.weight_1, I.weight_2],
        targetWeight: 3,
        prompt:
          "Sol kefede 3 kg taş var. 1 ve 2 kg taşları kullanarak dengele!",
      },
      {
        id: 2,
        leftItems: [I.weight_4],
        paletteItems: [I.weight_2],
        targetWeight: 4,
        prompt: "4 kg taşı dengelemek için iki adet 2 kg taş koy!",
      },
      {
        id: 3,
        leftItems: [I.weight_5],
        paletteItems: [I.weight_3, I.weight_2, I.weight_1],
        targetWeight: 5,
        prompt: "5 kg taşı 3 kg ve 2 kg parçalarla dengele!",
      },
      {
        id: 4,
        leftItems: [I.weight_6],
        paletteItems: [I.weight_4, I.weight_2, I.weight_3],
        targetWeight: 6,
        prompt: "6 kg için doğru ağırlık taşlarını seç!",
      },
      {
        id: 5,
        leftItems: [I.weight_7],
        paletteItems: [I.weight_5, I.weight_2, I.weight_1],
        targetWeight: 7,
        prompt: "7 kg taşı 5 kg ve 2 kg ile dengeye getir!",
      },
      {
        id: 6,
        leftItems: [I.weight_8],
        paletteItems: [I.weight_5, I.weight_3, I.weight_2],
        targetWeight: 8,
        prompt: "8 = 5 + 3! Taşları sağ kefeye yerleştir!",
      },
      {
        id: 7,
        leftItems: [I.weight_8],
        paletteItems: [I.weight_4, I.weight_2],
        targetWeight: 8,
        prompt: "8 kg taşı 4 kg ve iki adet 2 kg taşla dengele!",
      },
      {
        id: 8,
        leftItems: [I.weight_9],
        paletteItems: [I.weight_5, I.weight_4, I.weight_2],
        targetWeight: 9,
        prompt: "9 kg için 5 kg ve 4 kg taşları kefeye at!",
      },
      {
        id: 9,
        leftItems: [I.weight_10],
        paletteItems: [I.weight_5, I.weight_3, I.weight_2],
        targetWeight: 10,
        prompt: "10 kg taşı üç parçayla (5 + 3 + 2) dengele!",
      },
      {
        id: 10,
        leftItems: [I.weight_10],
        paletteItems: [I.weight_6, I.weight_4, I.weight_2],
        targetWeight: 10,
        prompt: "Usta Seviye: 10 kg ağırlığı 6 kg ve 4 kg ile eşitle!",
      },
    ];
  }

  // 4️⃣ MODÜL 4: GİZEMLİ KUTU (Bilinmeyen X Çözümü)
  if (catId === "solve_for_x") {
    return [
      {
        id: 1,
        mysteryWeight: 2,
        leftItems: [I.mystery_box, I.weight_1],
        rightItems: [I.weight_3],
        targetMystery: 2,
        options: [I.weight_1, I.weight_2, I.weight_3],
        prompt: "Kutu + 1 kg = 3 kg. Kutunun ağırlığı hangi taştır?",
      },
      {
        id: 2,
        mysteryWeight: 3,
        leftItems: [I.mystery_box, I.weight_2],
        rightItems: [I.weight_5],
        targetMystery: 3,
        options: [I.weight_2, I.weight_3, I.weight_4],
        prompt: "Kutu + 2 kg = 5 kg. Kutuda kaç kilo gizli?",
      },
      {
        id: 3,
        mysteryWeight: 4,
        leftItems: [I.mystery_box, I.weight_1],
        rightItems: [I.weight_5],
        targetMystery: 4,
        options: [I.weight_3, I.weight_4, I.weight_5],
        prompt: "Kutu + 1 kg = 5 kg. Sandığın ağırlığını seç!",
      },
      {
        id: 4,
        mysteryWeight: 3,
        leftItems: [I.mystery_box, I.weight_3],
        rightItems: [I.weight_6],
        targetMystery: 3,
        options: [I.weight_2, I.weight_3, I.weight_5],
        prompt: "Kutu + 3 kg = 6 kg. Sandığın ağırlığını bul!",
      },
      {
        id: 5,
        mysteryWeight: 5,
        leftItems: [I.mystery_box, I.weight_2],
        rightItems: [I.weight_7],
        targetMystery: 5,
        options: [I.weight_4, I.weight_5, I.weight_6],
        prompt: "Kutu + 2 kg = 7 kg. Doğru ağırlık taşını seç!",
      },
      {
        id: 6,
        mysteryWeight: 4,
        leftItems: [I.mystery_box, I.weight_4],
        rightItems: [I.weight_8],
        targetMystery: 4,
        options: [I.weight_3, I.weight_4, I.weight_5],
        prompt: "Kutu + 4 kg = 8 kg. Bilinmeyeni ortaya çıkar!",
      },
      {
        id: 7,
        mysteryWeight: 6,
        leftItems: [I.mystery_box, I.weight_3],
        rightItems: [I.weight_9],
        targetMystery: 6,
        options: [I.weight_5, I.weight_6, I.weight_7],
        prompt: "Kutu + 3 kg = 9 kg. Gizemli sandık kaç kilodur?",
      },
      {
        id: 8,
        mysteryWeight: 5,
        leftItems: [I.mystery_box, I.weight_5],
        rightItems: [I.weight_10],
        targetMystery: 5,
        options: [I.weight_4, I.weight_5, I.weight_6],
        prompt: "Kutu + 5 kg = 10 kg. Kutunun gerçek değerini seç!",
      },
      {
        id: 9,
        mysteryWeight: 7,
        leftItems: [I.mystery_box, I.weight_2],
        rightItems: [I.weight_9],
        targetMystery: 7,
        options: [I.weight_6, I.weight_7, I.weight_8],
        prompt: "Kutu + 2 kg = 9 kg. Dedektif gibi düşün ve taşı seç!",
      },
      {
        id: 10,
        mysteryWeight: 8,
        leftItems: [I.mystery_box, I.weight_2],
        rightItems: [I.weight_10],
        targetMystery: 8,
        options: [I.weight_7, I.weight_8, I.weight_9],
        prompt:
          "Büyük Final: Kutu + 2 kg = 10 kg. Gizemli sandığın ağırlığını bul!",
      },
    ];
  }

  return [];
};