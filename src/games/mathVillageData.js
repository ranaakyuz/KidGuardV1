// src/games/mathVillageData.js

export const BG_MATH_MENU = require("../../assets/games/math_village/backgrounds/bg_main.jpeg");

export const MATH_CATEGORIES = [
  {
    id: "explore_math",
    name: "İşlemleri Keşfet",
    speakText: "Matematik Köyü'ne hoş geldin! Meyvelere dokunarak toplama, çıkarma, çarpma ve eşittiri keşfet!",
    icon: require("../../assets/games/math_village/ui/badge_explore.png"),
    bg: require("../../assets/games/math_village/backgrounds/bg_explore.jpeg"),
    color: "#8b5cf6",
    isHero: true,
  },
  {
    id: "garden_addition",
    name: "Bahçede Toplama",
    speakText: "Bahçede Toplama! Sepetleri topla ve eşittirin karşısına doğru sayıda meyve yerleştir!",
    icon: require("../../assets/games/math_village/ui/badge_addition.png"),
    bg: require("../../assets/games/math_village/backgrounds/bg_addition.jpeg"),
    color: "#ef4444",
  },
  {
    id: "carrot_subtraction",
    name: "Eksilen Meyveler",
    speakText: "Eksilen Meyveler! Meyveleri eksilt ve geriye kalanı eşittirin karşısına diz!",
    icon: require("../../assets/games/math_village/ui/badge_subtraction.png"),
    bg: require("../../assets/games/math_village/backgrounds/bg_subtraction.jpeg"),
    color: "#f97316",
  },
  {
    id: "mystery_basket",
    name: "Gizemli Sepet",
    speakText: "Gizemli Sepet! Kasadaki gizli meyveleri bulup eşitliği tamamla!",
    icon: require("../../assets/games/math_village/ui/badge_missing.png"),
    bg: require("../../assets/games/math_village/backgrounds/bg_missing.jpeg"),
    color: "#eab308",
  },
  {
    id: "bakery_groups",
    name: "Tabakları Grupla",
    speakText: "Tabakları Grupla! Eşit tabaklardaki kurabiyeleri ritmik say.",
    icon: require("../../assets/games/math_village/ui/badge_groups.png"),
    bg: require("../../assets/games/math_village/backgrounds/bg_groups.jpeg"),
    color: "#ec4899",
  },
];

export const MATH_ASSETS = {
  objects: {
    apple: { id: "apple", name: "Elma", image: require("../../assets/games/math_village/objects/apple.png") },
    banana: { id: "banana", name: "Muz", image: require("../../assets/games/math_village/objects/banana.png") },
    strawberry: { id: "strawberry", name: "Çilek", image: require("../../assets/games/math_village/objects/strawberry.png") },
    watermelon: { id: "watermelon", name: "Karpuz", image: require("../../assets/games/math_village/objects/watermelon.png") },
    orange: { id: "orange", name: "Portakal", image: require("../../assets/games/math_village/objects/orange.png") },
    carrot: { id: "carrot", name: "Havuç", image: require("../../assets/games/math_village/objects/carrot.png") },
    cookie: { id: "cookie", name: "Kurabiye", image: require("../../assets/games/math_village/objects/cookie.png") },
  },
  symbols: {
    plus: { name: "Artı", image: require("../../assets/games/math_village/symbols/symbol_plus.png") },
    minus: { name: "Eksi", image: require("../../assets/games/math_village/symbols/symbol_minus.png") },
    multiply: { name: "Çarpı", image: require("../../assets/games/math_village/symbols/symbol_multiply.png") },
    equal: { name: "Eşittir", image: require("../../assets/games/math_village/symbols/symbol_equal.png") },
  },
  ui: {
    question_basket: require("../../assets/games/math_village/ui/question_basket.png"),
    plate: require("../../assets/games/math_village/ui/plate.png"),
  },
};

export const generateQuestionsForCategory = (catId) => {
  const O = MATH_ASSETS.objects;
  const S = MATH_ASSETS.symbols;
  const allObjects = Object.values(O);

  // 1. MODÜL: ÖĞRENME
  if (catId === "explore_math") {
    return [
      {
        id: 0,
        type: "addition",
        symbolChar: S.plus,
        item: O.apple,
        groupA: 2,
        groupB: 3,
        total: 5,
        ruleTitle: "Toplama: Meyveleri Birleştir!",
        introSpeech: "Ben Artı Kardeş! Meyveleri bir araya getirip çoğaltırım. Sol sepetteki 2 elmaya, sonra sağdaki 3 elmaya dokun!",
        promptText: "Önce sol sepetteki 2 elmaya, sonra sağdaki 3 elmaya dokun!",
        feedback: "Harikasın! 2 elma ile 3 elma bir araya gelince tam 5 elma eder!",
      },
      {
        id: 1,
        type: "subtraction",
        symbolChar: S.minus,
        item: O.carrot,
        initialCount: 5,
        removeCount: 2,
        remainingCount: 3,
        ruleTitle: "Çıkarma: Meyveleri Eksilt!",
        introSpeech: "Ben Eksi Kardeş! Sepetten meyve eksilince bana haber ver. Tavşanın yediği 2 havucu dokunarak sepetten çıkaralım!",
        promptText: "Tavşanın yediği 2 havuca dokunarak sepetten çıkar!",
        feedback: "Bravo! 5 havuçtan 2 tanesi eksilince tarlada 3 havuç kaldı!",
      },
      {
        id: 2,
        type: "groups",
        symbolChar: S.multiply,
        item: O.cookie,
        platesCount: 3,
        itemsPerPlate: 2,
        total: 6,
        ruleTitle: "Gruplama: Ritmik Sayalım!",
        introSpeech: "Ben Çarpı Kardeş! Eşit tabakları çok hızlı sayarım. Her tabakta 2 kurabiye var, tabaklara dokun ve ritmik sayalım!",
        promptText: "Her tabakta 2 kurabiye var. Tabaklara sırayla dokun ve ritmik say!",
        feedback: "Süpersin! 3 tabakta ikişer kurabiye: 2, 4, 6 kurabiye eder!",
      },
      {
        id: 3,
        type: "equal",
        symbolChar: S.equal,
        item: O.strawberry,
        countSide: 4,
        total: 8,
        ruleTitle: "Eşittir: İki Tarafın Dengesi!",
        introSpeech: "Ben Eşittir Kardeş! Ben bir terazi gibiyim, iki tarafın birbirine tam denk ve eşit olduğunu gösteririm! Sol ve sağdaki çileklere dokun!",
        promptText: "Soldaki 4 çileğe ve sağdaki 4 çileğe dokunarak eşitliği gör!",
        feedback: "Muhteşem! Solda 4 çilek, sağda 4 çilek var. İki taraf birbirine tam eşit!",
      },
    ];
  }

  // 2. MODÜL: BAHÇEDE TOPLAMA
  if (catId === "garden_addition") {
    const additionTemplates = [
      { left: ["apple", "apple"], right: ["apple"], expected: 3, targetItem: O.apple },
      { left: ["banana"], right: ["banana", "banana"], expected: 3, targetItem: O.banana },
      { left: ["strawberry", "strawberry"], right: ["strawberry", "strawberry"], expected: 4, targetItem: O.strawberry },
      { left: ["orange", "orange"], right: ["orange", "orange", "orange"], expected: 5, targetItem: O.orange },
      { left: ["apple", "apple", "apple"], right: ["apple", "apple", "apple"], expected: 6, targetItem: O.apple },
      { left: ["carrot", "carrot", "carrot", "carrot"], right: ["carrot", "carrot", "carrot"], expected: 7, targetItem: O.carrot },
      { left: ["banana", "banana", "banana", "banana"], right: ["banana", "banana", "banana", "banana"], expected: 8, targetItem: O.banana },
      { left: ["watermelon", "watermelon", "watermelon"], right: ["watermelon", "watermelon"], expected: 5, targetItem: O.watermelon },
      { left: ["apple", "apple"], right: ["banana", "banana", "banana"], expected: 5, targetItem: O.apple, mixed: true },
      { left: ["strawberry", "strawberry", "strawberry"], right: ["orange", "orange", "orange"], expected: 6, targetItem: O.strawberry, mixed: true },
      { left: ["watermelon", "watermelon"], right: ["apple", "apple", "apple", "apple", "apple"], expected: 7, targetItem: O.watermelon, mixed: true },
      { left: ["carrot", "carrot", "carrot", "carrot"], right: ["banana", "banana", "banana", "banana"], expected: 8, targetItem: O.carrot, mixed: true },
      { left: ["orange", "orange", "orange", "orange", "orange"], right: ["strawberry", "strawberry", "strawberry", "strawberry"], expected: 9, targetItem: O.orange, mixed: true },
      { left: ["apple", "apple", "apple", "apple"], right: ["banana", "banana", "banana", "banana", "banana"], expected: 9, targetItem: O.apple, mixed: true },
      { left: ["carrot", "carrot", "carrot", "carrot", "carrot"], right: ["carrot", "carrot", "carrot", "carrot", "carrot"], expected: 10, targetItem: O.carrot },
      { left: ["cookie", "cookie", "cookie", "cookie", "cookie"], right: ["cookie", "cookie", "cookie", "cookie", "cookie"], expected: 10, targetItem: O.cookie },
    ];

    return additionTemplates.map((lvl, i) => {
      const leftGroup = lvl.left.map((k) => O[k]);
      const rightGroup = lvl.right.map((k) => O[k]);
      const expected = lvl.expected;

      const poolItems = [
        ...Array.from({ length: expected + 2 }).map(() => lvl.targetItem),
        ...allObjects.filter((obj) => obj.name !== lvl.targetItem.name).slice(0, 3).map((obj) => obj),
      ].sort(() => 0.5 - Math.random());

      return {
        id: i,
        type: "addition_interactive",
        leftGroup,
        rightGroup,
        expected,
        targetItem: lvl.targetItem,
        poolItems,
        promptText: lvl.mixed
          ? "Sepetleri topla! Eşittirin karşısına kaç meyve gelmeli?"
          : `Sepetleri topla! Eşittirin karşısına kaç ${lvl.targetItem.name.toLowerCase()} gelmeli?`,
        feedback: `Harika! ${expected} tane meyveyi tam denk yerleştirdin!`,
      };
    });
  }

  // 3. MODÜL: EKSİLEN MEYVELER
  if (catId === "carrot_subtraction") {
    const subTemplates = [
      { total: 3, remove: 1, key: "carrot" },
      { total: 4, remove: 2, key: "apple" },
      { total: 5, remove: 1, key: "strawberry" },
      { total: 5, remove: 3, key: "carrot" },
      { total: 6, remove: 2, key: "banana" },
      { total: 6, remove: 4, key: "apple" },
      { total: 7, remove: 3, key: "orange" },
      { total: 7, remove: 2, key: "watermelon" },
      { total: 8, remove: 4, key: "apple" },
      { total: 8, remove: 2, key: "carrot" },
      { total: 9, remove: 3, key: "strawberry" },
      { total: 9, remove: 5, key: "banana" },
      { total: 9, remove: 6, key: "cookie" },
      { total: 10, remove: 4, key: "orange" },
      { total: 10, remove: 6, key: "carrot" },
      { total: 10, remove: 8, key: "apple" },
    ];

    return subTemplates.map((lvl, i) => {
      const item = O[lvl.key];
      const remaining = lvl.total - lvl.remove;

      const initialGroup = Array.from({ length: lvl.total }).map(() => item);
      const removeGroup = Array.from({ length: lvl.remove }).map(() => item);

      const poolItems = [
        ...Array.from({ length: remaining + 3 }).map(() => item),
        ...allObjects.filter((obj) => obj.name !== item.name).slice(0, 3).map((obj) => obj),
      ].sort(() => 0.5 - Math.random());

      return {
        id: i,
        type: "subtraction_interactive",
        total: lvl.total,
        remove: lvl.remove,
        remaining,
        initialGroup,
        removeGroup,
        item,
        poolItems,
        promptText: `Tavşan meyveleri yedi! Eşittirin karşısına kaç ${item.name.toLowerCase()} gelmeli?`,
        feedback: `Mükemmel! Geriye tam ${remaining} ${item.name.toLowerCase()} kaldı!`,
      };
    });
  }

  // 4. MODÜL: GİZEMLİ SEPET (Artık Sağ Taraf Somut Meyve Dizisi + Sandığa Meyve Koyma)
  if (catId === "mystery_basket") {
    const mysteryTemplates = [
      { visible: 2, target: 4, key: "apple" },
      { visible: 3, target: 5, key: "banana" },
      { visible: 1, target: 4, key: "orange" },
      { visible: 4, target: 6, key: "strawberry" },
      { visible: 2, target: 6, key: "cookie" },
      { visible: 3, target: 7, key: "watermelon" },
      { visible: 5, target: 8, key: "carrot" },
      { visible: 2, target: 7, key: "apple" },
      { visible: 4, target: 8, key: "cookie" },
      { visible: 4, target: 9, key: "banana" },
      { visible: 6, target: 10, key: "orange" },
      { visible: 3, target: 8, key: "strawberry" },
      { visible: 5, target: 10, key: "carrot" },
      { visible: 7, target: 10, key: "apple" },
      { visible: 4, target: 11, key: "banana" },
      { visible: 6, target: 12, key: "cookie" },
    ];

    return mysteryTemplates.map((lvl, i) => {
      const item = O[lvl.key];
      const missing = lvl.target - lvl.visible;

      const visibleGroup = Array.from({ length: lvl.visible }).map(() => item);
      const targetGroup = Array.from({ length: lvl.target }).map(() => item);

      // Aşağıdaki havuz
      const poolItems = [
        ...Array.from({ length: missing + 3 }).map(() => item),
        ...allObjects.filter((obj) => obj.name !== item.name).slice(0, 3).map((obj) => obj),
      ].sort(() => 0.5 - Math.random());

      return {
        id: i,
        type: "mystery_interactive",
        visibleCount: lvl.visible,
        targetCount: lvl.target,
        missingCount: missing,
        visibleGroup,
        targetGroup,
        item,
        poolItems,
        promptText: `İki tarafın eşit olması için kasaya kaç ${item.name.toLowerCase()} koymalısın?`,
        feedback: `Harika! Kasada tam ${missing} ${item.name.toLowerCase()} saklanıyordu!`,
      };
    });
  }

  // 5. MODÜL: TABAKLARI GRUPLA
  if (catId === "bakery_groups") {
    const groupTemplates = [
      { plates: 2, perPlate: 2, key: "cookie" },
      { plates: 3, perPlate: 2, key: "cookie" },
      { plates: 4, perPlate: 2, key: "apple" },
      { plates: 5, perPlate: 2, key: "strawberry" },
      { plates: 2, perPlate: 3, key: "cookie" },
      { plates: 3, perPlate: 3, key: "orange" },
      { plates: 4, perPlate: 3, key: "banana" },
      { plates: 5, perPlate: 3, key: "carrot" },
      { plates: 2, perPlate: 4, key: "cookie" },
      { plates: 3, perPlate: 4, key: "apple" },
      { plates: 4, perPlate: 4, key: "cookie" },
      { plates: 2, perPlate: 5, key: "strawberry" },
      { plates: 3, perPlate: 5, key: "cookie" },
      { plates: 4, perPlate: 5, key: "orange" },
      { plates: 5, perPlate: 4, key: "cookie" },
      { plates: 5, perPlate: 5, key: "cookie" },
    ];

    return groupTemplates.map((lvl, i) => {
      const item = O[lvl.key];
      const total = lvl.plates * lvl.perPlate;

      const wrong1 = total + lvl.perPlate;
      const wrong2 = Math.max(1, total - lvl.perPlate);

      const options = [
        { id: `c_${i}`, value: total, isCorrect: true },
        { id: `w1_${i}`, value: wrong1, isCorrect: false },
        { id: `w2_${i}`, value: wrong2, isCorrect: false },
      ].sort(() => 0.5 - Math.random());

      return {
        id: i,
        platesCount: lvl.plates,
        itemsPerPlate: lvl.perPlate,
        total,
        item,
        promptText: `${lvl.plates} tabak var. Her birinde ${lvl.perPlate} ${item.name.toLowerCase()} bulunuyor. Toplam kaç tane?`,
        feedback: `Harika saydın! ${lvl.plates} kere ${lvl.perPlate} tam ${total} eder!`,
        options,
      };
    });
  }

  return [];
};