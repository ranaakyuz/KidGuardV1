// src/games/patternData.js

export const BG_MENU = require("../../assets/games/pattern_game/backgrounds/bg_main.jpeg");

export const CATEGORIES = [
  {
    id: "explore",
    name: "Örüntüyü Keşfet",
    speakText: "Örüntüyü Keşfet! Sıralı nesnelere dokun ve kuralı öğren.",
    icon: require("../../assets/games/pattern_game/ui/mod1_badge.png"),
    bg: require("../../assets/games/pattern_game/backgrounds/bg_mod1.jpeg"),
    color: "#ec4899",
    isHero: true,
  },
  {
    id: "fill_blank",
    name: "Boşluğu Doldur",
    speakText: "Boşluğu Doldur! Soru işaretli yere ne gelecek?",
    icon: require("../../assets/games/pattern_game/ui/mod2_badge.png"),
    bg: require("../../assets/games/pattern_game/backgrounds/bg_mod2.jpeg"),
    color: "#3b82f6",
  },
  {
    id: "complete_chain",
    name: "Zinciri Tamamla",
    speakText: "Zinciri Tamamla! Ortadaki eksik parçayı bul ve zinciri bağla.",
    icon: require("../../assets/games/pattern_game/ui/mod3_badge.png"),
    bg: require("../../assets/games/pattern_game/backgrounds/bg_mod3.jpeg"),
    color: "#f59e0b",
  },
  {
    id: "design_pattern",
    name: "Kuralını Tasarla",
    speakText: "Kuralını Tasarla! İstenen örüntüyü kendin oluştur.",
    icon: require("../../assets/games/pattern_game/ui/mod4_badge.png"),
    bg: require("../../assets/games/pattern_game/backgrounds/bg_mod4.jpeg"),
    color: "#10b981",
  },
  {
    id: "debug_pattern",
    name: "Hatayı Bul",
    speakText: "Hatayı Bul! Örüntüyü bozan yanlışı tespit et.",
    icon: require("../../assets/games/pattern_game/ui/mod5_badge.png"),
    bg: require("../../assets/games/pattern_game/backgrounds/bg_mod5.jpeg"),
    color: "#8b5cf6",
  },
];

export const PATTERN_ASSETS = {
  objects: {
    apple: { name: "Elma", image: require("../../assets/games/pattern_game/objects/apple.png") },
    banana: { name: "Muz", image: require("../../assets/games/pattern_game/objects/banana.png") },
    strawberry: { name: "Çilek", image: require("../../assets/games/pattern_game/objects/strawberry.png") },
    watermelon: { name: "Karpuz", image: require("../../assets/games/pattern_game/objects/watermelon.png") },
    cat: { name: "Kedi", image: require("../../assets/games/pattern_game/objects/cat.png") },
    bunny: { name: "Tavşan", image: require("../../assets/games/pattern_game/objects/bunny.png") },
    bear: { name: "Ayı", image: require("../../assets/games/pattern_game/objects/bear.png") },
    dog: { name: "Köpek", image: require("../../assets/games/pattern_game/objects/dog.png") },
    circle_red: { name: "Kırmızı Daire", image: require("../../assets/games/pattern_game/objects/circle_red.png") },
    square_blue: { name: "Mavi Kare", image: require("../../assets/games/pattern_game/objects/square_blue.png") },
    star_yellow: { name: "Sarı Yıldız", image: require("../../assets/games/pattern_game/objects/star_yellow.png") },
    triangle_green: { name: "Yeşil Üçgen", image: require("../../assets/games/pattern_game/objects/triangle_green.png") },
    car_red: { name: "Kırmızı Araba", image: require("../../assets/games/pattern_game/objects/car_red.png") },
    plane_blue: { name: "Mavi Uçak", image: require("../../assets/games/pattern_game/objects/plane_blue.png") },
    boat_yellow: { name: "Sarı Tekne", image: require("../../assets/games/pattern_game/objects/boat_yellow.png") },
  },
  ui: {
    question_box: require("../../assets/games/pattern_game/objects/question_box.png"),
    error_cross: require("../../assets/games/pattern_game/objects/error_cross.png"),
  },
};

export const generateQuestionsForCategory = (catId) => {
  const O = PATTERN_ASSETS.objects;
  const objKeys = Object.keys(O);

  if (catId === "explore") {
    return [
      {
        id: 0,
        patternType: "single",
        ruleName: "1 Elma, 1 Muz",
        sequence: [O.apple, O.banana, O.apple, O.banana],
        introSpeech: "Örüntü, nesnelerin bir kurala göre sıralanmasıdır! Sırayla dokun ve ritmi yakala: Elma, Muz, Elma, Muz!",
        feedback: "Bravo! Tekli kuralı keşfettin: Her elmanın arkasından bir muz geliyor.",
      },
      {
        id: 1,
        patternType: "single",
        ruleName: "1 Kedi, 1 Köpek",
        sequence: [O.cat, O.dog, O.cat, O.dog],
        introSpeech: "Şimdi hayvanlarla yapalım! Kedi, Köpek, Kedi, Köpek... Sırayla dokun!",
        feedback: "Harika! Bir kedi bir köpek sırasını çözdün.",
      },
      {
        id: 2,
        patternType: "single",
        ruleName: "1 Daire, 1 Kare",
        sequence: [O.circle_red, O.square_blue, O.circle_red, O.square_blue],
        introSpeech: "Şekillerin ritmine bak: Kırmızı Daire, Mavi Kare!",
        feedback: "Süper! Şekillerin örüntüsünü anladın.",
      },
      {
        id: 3,
        patternType: "double",
        ruleName: "2 Elma, 1 Muz",
        sequence: [O.apple, O.apple, O.banana, O.apple, O.apple, O.banana],
        introSpeech: "Dikkat et! Bu bir çiftli örüntü: İki elma geliyor, sonra bir muz! Elma, Elma, Muz!",
        feedback: "Tebrikler! İkili tekrar kuralını kavradın.",
      },
      {
        id: 4,
        patternType: "double",
        ruleName: "2 Tavşan, 1 Ayı",
        sequence: [O.bunny, O.bunny, O.bear, O.bunny, O.bunny, O.bear],
        introSpeech: "Bak: Tavşan, Tavşan, Ayı! İki tavşandan sonra bir ayı geliyor.",
        feedback: "Mükemmel! Tavşan ve ayı ritmini yakaladın.",
      },
      {
        id: 5,
        patternType: "double",
        ruleName: "2 Yıldız, 2 Daire",
        sequence: [O.star_yellow, O.star_yellow, O.circle_red, O.circle_red],
        introSpeech: "Bu sefer iki sarı yıldız, ardından iki kırmızı daire! İkili çiftler tekrar ediyor.",
        feedback: "Çok iyi! Çiftli eşleşmeleri çözdün.",
      },
      {
        id: 6,
        patternType: "triple",
        ruleName: "Elma - Muz - Çilek",
        sequence: [O.apple, O.banana, O.strawberry, O.apple, O.banana, O.strawberry],
        introSpeech: "Şimdi üç farklı meyve sıraya giriyor: Elma, Muz, Çilek... Tekrar: Elma, Muz, Çilek!",
        feedback: "Harikasın! Üçlü örüntü zincirini öğrendin.",
      },
      {
        id: 7,
        patternType: "triple",
        ruleName: "Araba - Uçak - Tekne",
        sequence: [O.car_red, O.plane_blue, O.boat_yellow, O.car_red, O.plane_blue, O.boat_yellow],
        introSpeech: "Taşıtlar yola çıkıyor: Araba, Uçak, Tekne! Sırayla hepsine bas.",
        feedback: "Muhteşem! Taşıtlar zincirini tamamladın.",
      },
      {
        id: 8,
        patternType: "double",
        ruleName: "1 Karpuz, 2 Çilek",
        sequence: [O.watermelon, O.strawberry, O.strawberry, O.watermelon, O.strawberry, O.strawberry],
        introSpeech: "Kurala dikkat et: Bir karpuz, iki çilek! Karpuz, Çilek, Çilek!",
        feedback: "Örüntü ustası oldun!",
      },
      {
        id: 9,
        patternType: "single",
        ruleName: "Kare - Üçgen",
        sequence: [O.square_blue, O.triangle_green, O.square_blue, O.triangle_green],
        introSpeech: "Son keşif görevi: Mavi Kare, Yeşil Üçgen! Sıralamayı tamamla.",
        feedback: "Tebrikler! Artık bütün örüntü çeşitlerini tanıyorsun!",
      },
    ];
  }

  if (catId === "fill_blank") {
    const levelTemplates = [
      { sequenceKeys: ["apple", "banana", "apple"], correctKey: "banana", wrongKeys: ["apple", "strawberry"], prompt: "Sırada hangi meyve var? Boşluğu doldur!" },
      { sequenceKeys: ["cat", "dog", "cat"], correctKey: "dog", wrongKeys: ["cat", "bunny"], prompt: "Kedi, köpek, kedi... Sırada ne var?" },
      { sequenceKeys: ["circle_red", "square_blue", "circle_red"], correctKey: "square_blue", wrongKeys: ["circle_red", "star_yellow"], prompt: "Şekillere dikkat et! Sırada hangi şekil var?" },
      { sequenceKeys: ["car_red", "plane_blue", "car_red"], correctKey: "plane_blue", wrongKeys: ["car_red", "boat_yellow"], prompt: "Araba, uçak, araba... Sıradaki taşıtı bul!" },
      { sequenceKeys: ["apple", "apple", "banana", "apple", "apple"], correctKey: "banana", wrongKeys: ["apple", "watermelon"], prompt: "İki elma, bir muz... Sırada ne gelmeli?" },
      { sequenceKeys: ["bunny", "bunny", "bear", "bunny", "bunny"], correctKey: "bear", wrongKeys: ["bunny", "dog"], prompt: "İki tavşandan sonra ne geliyordu?" },
      { sequenceKeys: ["star_yellow", "star_yellow", "circle_red", "star_yellow", "star_yellow"], correctKey: "circle_red", wrongKeys: ["star_yellow", "triangle_green"], prompt: "Yıldızlar çift çift parlıyor, peki ya soru işareti?" },
      { sequenceKeys: ["boat_yellow", "boat_yellow", "car_red", "boat_yellow", "boat_yellow"], correctKey: "car_red", wrongKeys: ["boat_yellow", "plane_blue"], prompt: "İki tekne, bir araba! Sıradaki taşıt hangisi?" },
      { sequenceKeys: ["apple", "banana", "car_red", "apple", "banana"], correctKey: "car_red", wrongKeys: ["apple", "plane_blue"], prompt: "Elma, muz, araba... Ritmi bozma, sıradakini bul!" },
      { sequenceKeys: ["cat", "star_yellow", "plane_blue", "cat", "star_yellow"], correctKey: "plane_blue", wrongKeys: ["cat", "boat_yellow"], prompt: "Kedi, yıldız, uçak... Şimdi hangisi gelmeli?" },
      { sequenceKeys: ["strawberry", "watermelon", "bunny", "strawberry", "watermelon"], correctKey: "bunny", wrongKeys: ["strawberry", "bear"], prompt: "Çilek, karpuz, tavşan... Sırada kim var?" },
      { sequenceKeys: ["square_blue", "triangle_green", "dog", "square_blue", "triangle_green"], correctKey: "dog", wrongKeys: ["square_blue", "cat"], prompt: "Kare, üçgen, köpek! Sıradaki sevimli dostu bul!" },
      { sequenceKeys: ["apple", "car_red", "car_red", "apple", "car_red"], correctKey: "car_red", wrongKeys: ["apple", "banana"], prompt: "Elma ve iki araba! Örüntüyü tamamla!" },
      { sequenceKeys: ["circle_red", "circle_red", "star_yellow", "star_yellow", "circle_red", "circle_red"], correctKey: "star_yellow", wrongKeys: ["circle_red", "triangle_green"], prompt: "İki daire, iki yıldız! Sıradaki şekil ne?" },
      { sequenceKeys: ["dog", "cat", "cat", "bear", "dog", "cat", "cat"], correctKey: "bear", wrongKeys: ["cat", "dog"], prompt: "Köpek, iki kedi, bir ayı! Sırayı tamamla!" },
      { sequenceKeys: ["plane_blue", "boat_yellow", "car_red", "plane_blue", "boat_yellow"], correctKey: "car_red", wrongKeys: ["plane_blue", "strawberry"], prompt: "Harika gidiyorsun! Son örüntü zincirini çöz!" },
    ];

    return levelTemplates.map((lvl, i) => {
      const fullSequence = [
        ...lvl.sequenceKeys.map((k) => O[k]),
        { name: "Soru İşareti", image: PATTERN_ASSETS.ui.question_box, isBlank: true },
      ];

      const correctObj = O[lvl.correctKey];
      const opt1 = { id: lvl.correctKey, ...correctObj, isCorrect: true };
      const opt2 = { id: `${lvl.wrongKeys[0]}_w1`, ...O[lvl.wrongKeys[0]], isCorrect: false };
      const opt3 = { id: `${lvl.wrongKeys[1]}_w2`, ...O[lvl.wrongKeys[1]], isCorrect: false };

      const options = [opt1, opt2, opt3].sort(() => 0.5 - Math.random());

      return {
        id: i,
        sequence: fullSequence,
        blankIndex: fullSequence.length - 1,
        targetObj: correctObj,
        promptText: lvl.prompt,
        feedback: "Tebrikler, örüntünün kuralını çözdün!",
        options,
      };
    });
  }

  if (catId === "complete_chain") {
    // 16 Kademeli Uzun ve Karma Zincir Listesi (Ortada Soru İşareti)
    const chainLevels = [
      // 1. KADEME (Seviye 1-3): Isınma (4-5 Eleman)
      {
        before: ["apple"],
        correctKey: "banana",
        after: ["apple", "banana"],
        wrongKeys: ["apple", "strawberry"],
        prompt: "Zincirin eksik halkasını bul: Elma, [?], Elma, Muz!",
      },
      {
        before: ["cat", "dog"],
        correctKey: "cat",
        after: ["dog"],
        wrongKeys: ["bear", "dog"],
        prompt: "Kedi, köpek, [?], köpek! Ortadaki kim?",
      },
      {
        before: ["circle_red", "circle_red"],
        correctKey: "square_blue",
        after: ["circle_red", "circle_red", "square_blue"],
        wrongKeys: ["circle_red", "star_yellow"],
        prompt: "İki daire, bir kare... Boş halkayı tamamla!",
      },

      // 2. KADEME (Seviye 4-8): Uzun ve İkili Zincirler (6-7 Eleman)
      {
        before: ["apple", "apple"],
        correctKey: "banana",
        after: ["apple", "apple", "banana"],
        wrongKeys: ["apple", "watermelon"],
        prompt: "Zincir uzuyor! İki elma, [?], iki elma, bir muz!",
      },
      {
        before: ["bunny", "bunny", "bear"],
        correctKey: "bunny",
        after: ["bunny", "bear"],
        wrongKeys: ["dog", "bear"],
        prompt: "Tavşanlar ve ayılar! Zinciri birbirine bağla!",
      },
      {
        before: ["car_red", "plane_blue", "boat_yellow"],
        correctKey: "car_red",
        after: ["plane_blue", "boat_yellow"],
        wrongKeys: ["plane_blue", "boat_yellow"],
        prompt: "Taşıtlar sıraya dizilmiş! Eksik taşıtı yerine koy!",
      },
      {
        before: ["star_yellow", "star_yellow", "circle_red"],
        correctKey: "star_yellow",
        after: ["circle_red"],
        wrongKeys: ["circle_red", "triangle_green"],
        prompt: "Yıldızlar çift parlıyor! Ortadaki yıldızı bul!",
      },
      {
        before: ["strawberry", "watermelon"],
        correctKey: "strawberry",
        after: ["watermelon", "strawberry", "watermelon"],
        wrongKeys: ["banana", "watermelon"],
        prompt: "Meyve zinciri tamamlanmak istiyor!",
      },

      // 3. KADEME (Seviye 9-12): Karma Kategori Zincirleri (Meyve + Hayvan + Taşıt: 7-8 Eleman)
      {
        before: ["apple", "cat", "car_red"],
        correctKey: "cat",
        after: ["car_red", "apple", "cat", "car_red"],
        wrongKeys: ["dog", "apple"],
        prompt: "Elma, kedi, araba... Zincirdeki eksik parçayı bul!",
      },
      {
        before: ["dog", "star_yellow", "plane_blue"],
        correctKey: "star_yellow",
        after: ["plane_blue"],
        wrongKeys: ["dog", "boat_yellow"],
        prompt: "Köpek, yıldız, uçak! Eksik halkayı yerine oturt!",
      },
      {
        before: ["banana", "banana", "bear"],
        correctKey: "banana",
        after: ["banana", "bear"],
        wrongKeys: ["bear", "strawberry"],
        prompt: "Muz ve ayı zinciri uzayıp gidiyor!",
      },
      {
        before: ["triangle_green", "square_blue", "circle_red", "triangle_green"],
        correctKey: "square_blue",
        after: ["circle_red"],
        wrongKeys: ["circle_red", "triangle_green"],
        prompt: "Şekiller treni yolda kaldı, eksik vagonu bul!",
      },

      // 4. KADEME (Seviye 13-16): Usta Seviye Uzun Karma Zincirler (8-9 Eleman)
      {
        before: ["apple", "car_red", "car_red", "apple"],
        correctKey: "car_red",
        after: ["car_red", "apple", "car_red"],
        wrongKeys: ["apple", "plane_blue"],
        prompt: "Uzun zincir testi! İki araba kuralını hatırla!",
      },
      {
        before: ["cat", "bunny", "dog", "bear", "cat"],
        correctKey: "bunny",
        after: ["dog", "bear"],
        wrongKeys: ["cat", "bear"],
        prompt: "Tüm hayvanlar sıraya girdi! Ortadaki dostumuzu bul!",
      },
      {
        before: ["boat_yellow", "boat_yellow", "plane_blue", "car_red"],
        correctKey: "boat_yellow",
        after: ["plane_blue", "car_red"],
        wrongKeys: ["car_red", "plane_blue"],
        prompt: "Büyük taşıt zincirinin kilidini aç!",
      },
      {
        before: ["strawberry", "star_yellow", "bunny", "strawberry"],
        correctKey: "star_yellow",
        after: ["bunny", "strawberry", "star_yellow", "bunny"],
        wrongKeys: ["strawberry", "watermelon"],
        prompt: "Son ve en uzun zincir! Dikkatlice kaydır ve tamamla!",
      },
    ];

    return chainLevels.map((lvl, i) => {
      const beforeItems = lvl.before.map((k) => O[k]);
      const afterItems = lvl.after.map((k) => O[k]);
      const blankIndex = beforeItems.length;

      const fullSequence = [
        ...beforeItems,
        { name: "Soru İşareti", image: PATTERN_ASSETS.ui.question_box, isBlank: true },
        ...afterItems,
      ];

      const correctObj = O[lvl.correctKey];
      const opt1 = { id: lvl.correctKey, ...correctObj, isCorrect: true };
      const opt2 = { id: `${lvl.wrongKeys[0]}_w1`, ...O[lvl.wrongKeys[0]], isCorrect: false };
      const opt3 = { id: `${lvl.wrongKeys[1]}_w2`, ...O[lvl.wrongKeys[1]], isCorrect: false };

      const options = [opt1, opt2, opt3].sort(() => 0.5 - Math.random());

      return {
        id: i,
        sequence: fullSequence,
        blankIndex: blankIndex,
        targetObj: correctObj,
        promptText: lvl.prompt,
        feedback: "Harika mantık! Zinciri başarıyla birbirine bağladın.",
        options,
      };
    });
  }

  if (catId === "design_pattern") {
    const O = PATTERN_ASSETS.objects;

    // 16 Kademeli Algoritmik Tasarım Seviyeleri
    const designLevels = [
      // 1. KADEME (Seviye 1-3): 3-4 Parçalı Temel Tekli Tasarım
      {
        targetKeys: ["apple", "banana", "apple", "banana"],
        optionKeys: ["apple", "banana", "strawberry"],
        prompt: "Hedef Kural: 1 Elma, 1 Muz! Sırayla kutulara yerleştir.",
      },
      {
        targetKeys: ["cat", "dog", "cat", "dog"],
        optionKeys: ["cat", "dog", "bunny"],
        prompt: "Hedef Kural: Kedi, Köpek, Kedi, Köpek dizilimini tasarla!",
      },
      {
        targetKeys: ["circle_red", "square_blue", "circle_red", "square_blue"],
        optionKeys: ["circle_red", "square_blue", "triangle_green"],
        prompt: "Şekillerin kuralını kur: Kırmızı Daire, Mavi Kare!",
      },

      // 2. KADEME (Seviye 4-7): 5 Parçalı Çiftli / İkili Ritim Tasarımı
      {
        targetKeys: ["bunny", "bunny", "bear", "bunny", "bunny"],
        optionKeys: ["bunny", "bear", "dog"],
        prompt: "Kural: İki Tavşan, Bir Ayı! Doğru sırayla diz.",
      },
      {
        targetKeys: ["star_yellow", "circle_red", "circle_red", "star_yellow", "circle_red"],
        optionKeys: ["star_yellow", "circle_red", "triangle_green"],
        prompt: "Bir Yıldız, İki Daire kuralını oluştur!",
      },
      {
        targetKeys: ["boat_yellow", "boat_yellow", "car_red", "boat_yellow", "boat_yellow"],
        optionKeys: ["boat_yellow", "car_red", "plane_blue"],
        prompt: "İki Tekne, Bir Araba! Taşıtları sıraya diz.",
      },
      {
        targetKeys: ["watermelon", "strawberry", "watermelon", "strawberry", "watermelon"],
        optionKeys: ["watermelon", "strawberry", "apple"],
        prompt: "Karpuz ve Çilek ritmini yakala!",
      },

      // 3. KADEME (Seviye 8-11): 6 Parçalı 3'lü Karma Kategori Tasarımı (Meyve + Hayvan + Taşıt)
      {
        targetKeys: ["apple", "cat", "car_red", "apple", "cat", "car_red"],
        optionKeys: ["apple", "cat", "car_red"],
        prompt: "Karma Kural: Elma, Kedi, Araba! Üçlü ritmi sen tasarla.",
      },
      {
        targetKeys: ["strawberry", "plane_blue", "star_yellow", "strawberry", "plane_blue", "star_yellow"],
        optionKeys: ["strawberry", "plane_blue", "star_yellow"],
        prompt: "Çilek, Uçak, Yıldız! Sıralamayı dikkatle oluştur.",
      },
      {
        targetKeys: ["square_blue", "triangle_green", "dog", "square_blue", "triangle_green", "dog"],
        optionKeys: ["square_blue", "triangle_green", "dog"],
        prompt: "Kare, Üçgen, Köpek! Zinciri baştan sona kendin kur.",
      },
      {
        targetKeys: ["banana", "bear", "boat_yellow", "banana", "bear", "boat_yellow"],
        optionKeys: ["banana", "bear", "boat_yellow"],
        prompt: "Muz, Ayı, Tekne kuralını eksiksiz tamamla!",
      },

      // 4. KADEME (Seviye 12-16): 7-8 Parçalı İleri Düzey Karma Tasarımlar
      {
        targetKeys: ["apple", "apple", "car_red", "car_red", "apple", "apple", "car_red"],
        optionKeys: ["apple", "car_red", "banana"],
        prompt: "İki Elma, İki Araba kuralı! Uzun dizilimi tamamla.",
      },
      {
        targetKeys: ["cat", "bunny", "bunny", "cat", "bunny", "bunny", "cat"],
        optionKeys: ["cat", "bunny", "dog"],
        prompt: "Bir Kedi, İki Tavşan! Dikkatlice yerleştir.",
      },
      {
        targetKeys: ["circle_red", "star_yellow", "triangle_green", "circle_red", "star_yellow", "triangle_green", "circle_red"],
        optionKeys: ["circle_red", "star_yellow", "triangle_green"],
        prompt: "Üçlü şekil treni yola çıkıyor, tüm vagonları yerleştir!",
      },
      {
        targetKeys: ["watermelon", "boat_yellow", "bear", "watermelon", "boat_yellow", "bear", "watermelon", "boat_yellow"],
        optionKeys: ["watermelon", "boat_yellow", "bear"],
        prompt: "Karpuz, Tekne, Ayı! 8 parçalı dev kuralı sen oluştur!",
      },
      {
        targetKeys: ["plane_blue", "plane_blue", "car_red", "star_yellow", "plane_blue", "plane_blue", "car_red", "star_yellow"],
        optionKeys: ["plane_blue", "car_red", "star_yellow"],
        prompt: "Tasarım Ustası! İki Uçak, Bir Araba, Bir Yıldız kuralını inşa et!",
      },
    ];

    return designLevels.map((lvl, i) => {
      const targetPattern = lvl.targetKeys.map((k) => O[k]);
      const availableOptions = lvl.optionKeys.map((k) => O[k]).sort(() => 0.5 - Math.random());

      return {
        id: i,
        targetPattern,
        promptText: lvl.prompt,
        feedback: "Muazzam bir algoritma tasarladın! Harika düşünüyorsun.",
        availableOptions,
      };
    });
  }

  if (catId === "debug_pattern") {
    const O = PATTERN_ASSETS.objects;

    // 16 Kademeli Hata Ayıklama (Debugging) Seviyeleri
    const debugLevels = [
      // 1. KADEME: Basit Tekli Örüntüde Hata (4 Parça)
      {
        keys: ["apple", "banana", "apple", "apple"], // 4. Elma yerine Muz olmalı
        bugIndex: 3,
        correctKey: "banana",
        wrongOptions: ["apple", "strawberry"],
        prompt: "Bu örüntüde kuralı bozan bir yaramaz var! Hatalı nesneye dokun.",
      },
      {
        keys: ["cat", "dog", "bunny", "dog"], // 3. Tavşan yerine Kedi olmalı
        bugIndex: 2,
        correctKey: "cat",
        wrongOptions: ["bear", "dog"],
        prompt: "Kedi, köpek ritmini bozan nesneyi yakala!",
      },
      {
        keys: ["circle_red", "circle_red", "square_blue", "circle_red"], // 2. Daire yerine Kare olmalı
        bugIndex: 1,
        correctKey: "square_blue",
        wrongOptions: ["circle_red", "star_yellow"],
        prompt: "Şekil kuralına uymayan yanlışı bul!",
      },
      {
        keys: ["car_red", "plane_blue", "car_red", "car_red"], // 4. Araba yerine Uçak olmalı
        bugIndex: 3,
        correctKey: "plane_blue",
        wrongOptions: ["car_red", "boat_yellow"],
        prompt: "Hangi taşıt sırayı bozuyor? Üstüne dokun!",
      },

      // 2. KADEME: Çiftli Ritimde Hata (5-6 Parça)
      {
        keys: ["apple", "apple", "banana", "apple", "banana", "banana"], // 5. Muz yerine Elma olmalı (2 Elma 1 Muz kuralı)
        bugIndex: 4,
        correctKey: "apple",
        wrongOptions: ["banana", "watermelon"],
        prompt: "İki Elma, Bir Muz kuralı bozulmuş! Yanlışı ayıkla.",
      },
      {
        keys: ["bunny", "bunny", "bear", "bunny", "cat", "bear"], // 5. Kedi yerine Tavşan olmalı
        bugIndex: 4,
        correctKey: "bunny",
        wrongOptions: ["dog", "bear"],
        prompt: "Tavşanlar ve ayılar arasına kim karışmış?",
      },
      {
        keys: ["star_yellow", "star_yellow", "circle_red", "star_yellow", "triangle_green", "circle_red"], // 5. Üçgen yerine Yıldız olmalı
        bugIndex: 4,
        correctKey: "star_yellow",
        wrongOptions: ["circle_red", "triangle_green"],
        prompt: "Çift yıldız kuralını bozan şekle dokun!",
      },
      {
        keys: ["boat_yellow", "boat_yellow", "car_red", "plane_blue", "boat_yellow", "car_red"], // 4. Uçak yerine Tekne olmalı
        bugIndex: 3,
        correctKey: "boat_yellow",
        wrongOptions: ["plane_blue", "car_red"],
        prompt: "Taşıtların sırasını karıştıranı yakala!",
      },

      // 3. KADEME: 3 Farklı Kategori Karma Örüntüde Hata (6-7 Parça)
      {
        keys: ["apple", "cat", "car_red", "apple", "dog", "car_red"], // 5. Köpek yerine Kedi olmalı
        bugIndex: 4,
        correctKey: "cat",
        wrongOptions: ["dog", "apple"],
        prompt: "Elma, Kedi, Araba ritmini bozan nesneyi tespit et!",
      },
      {
        keys: ["strawberry", "plane_blue", "star_yellow", "watermelon", "plane_blue", "star_yellow"], // 4. Karpuz yerine Çilek olmalı
        bugIndex: 3,
        correctKey: "strawberry",
        wrongOptions: ["watermelon", "star_yellow"],
        prompt: "Çilek, Uçak, Yıldız zincirindeki hatayı bul!",
      },
      {
        keys: ["square_blue", "triangle_green", "dog", "square_blue", "triangle_green", "cat"], // 6. Kedi yerine Köpek olmalı
        bugIndex: 5,
        correctKey: "dog",
        wrongOptions: ["cat", "square_blue"],
        prompt: "Kare, Üçgen, Köpek! Hangi hayvan sırayı bozdu?",
      },
      {
        keys: ["banana", "bear", "boat_yellow", "apple", "bear", "boat_yellow"], // 4. Elma yerine Muz olmalı
        bugIndex: 3,
        correctKey: "banana",
        wrongOptions: ["apple", "bear"],
        prompt: "Meyve, Hayvan, Taşıt zincirindeki yabancıyı ayıkla!",
      },

      // 4. KADEME: Usta Seviye Uzun Karma Dizide Hata (7-8 Parça)
      {
        keys: ["apple", "apple", "car_red", "car_red", "apple", "car_red", "car_red"], // 6. Araba yerine Elma olmalı
        bugIndex: 5,
        correctKey: "apple",
        wrongOptions: ["car_red", "banana"],
        prompt: "İki Elma, İki Araba kuralı nerede bozulmuş?",
      },
      {
        keys: ["cat", "bunny", "bunny", "dog", "cat", "bunny", "cat", "dog"], // 7. Kedi yerine Tavşan olmalı
        bugIndex: 6,
        correctKey: "bunny",
        wrongOptions: ["cat", "dog"],
        prompt: "Uzun hayvanlar treninde yanlış vagona dokun!",
      },
      {
        keys: ["circle_red", "star_yellow", "triangle_green", "circle_red", "square_blue", "triangle_green", "circle_red"], // 5. Kare yerine Yıldız olmalı
        bugIndex: 4,
        correctKey: "star_yellow",
        wrongOptions: ["square_blue", "circle_red"],
        prompt: "Şekillerin arasındaki sahte şekli yakala!",
      },
      {
        keys: ["plane_blue", "plane_blue", "car_red", "star_yellow", "plane_blue", "boat_yellow", "car_red", "star_yellow"], // 6. Tekne yerine Uçak olmalı
        bugIndex: 5,
        correctKey: "plane_blue",
        wrongOptions: ["boat_yellow", "car_red"],
        prompt: "Büyük dedektif görevi! 8 parçalı zincirdeki gizli hatayı bul!",
      },
    ];

    return debugLevels.map((lvl, i) => {
      const sequence = lvl.keys.map((k) => ({ ...O[k] }));

      const correctObj = O[lvl.correctKey];
      const opt1 = { id: lvl.correctKey, ...correctObj, isCorrect: true };
      const opt2 = { id: `${lvl.wrongOptions[0]}_w1`, ...O[lvl.wrongOptions[0]], isCorrect: false };
      const opt3 = { id: `${lvl.wrongOptions[1]}_w2`, ...O[lvl.wrongOptions[1]], isCorrect: false };

      const fixOptions = [opt1, opt2, opt3].sort(() => 0.5 - Math.random());

      return {
        id: i,
        sequence,
        bugIndex: lvl.bugIndex,
        correctObj,
        promptText: lvl.prompt,
        feedback: "Harika dedektiflik! Hatayı buldun ve doğrusunu yerleştirdin.",
        fixOptions,
      };
    });
  }
  return [];
};