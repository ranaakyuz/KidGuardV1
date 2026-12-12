// src/games/colorWorldData.js

export const BG_MENU = require("../../assets/games/color_world/backgrounds/bg_main.jpeg");

export const CATEGORIES = [
  {
    id: "learn",
    name: "Renkleri Öğreniyorum",
    icon: require("../../assets/games/color_world/icons/icon_learn.png"),
    bg: require("../../assets/games/color_world/backgrounds/bg_learn.jpeg"),
    color: "#f59e0b",
    isBanner: true,
  },
  {
    id: "balls",
    name: "Top & Sepet",
    icon: require("../../assets/games/color_world/icons/icon_ball.png"),
    bg: require("../../assets/games/color_world/backgrounds/bg_ball.jpeg"),
    color: "#3b82f6",
  },
  {
    id: "pattern",
    name: "Renk Sıralama",
    icon: require("../../assets/games/color_world/icons/icon_pattern.png"),
    bg: require("../../assets/games/color_world/backgrounds/bg_ball.jpeg"),
    color: "#8b5cf6",
  },
  {
    id: "fruits",
    name: "Meyve Ayırma",
    icon: require("../../assets/games/color_world/icons/icon_fruit.png"),
    bg: require("../../assets/games/color_world/backgrounds/bg_fruit.jpeg"),
    color: "#10b981",
  },
  {
    id: "paint",
    name: "Sihirli Boyama",
    icon: require("../../assets/games/color_world/icons/icon_color.png"),
    bg: require("../../assets/games/color_world/backgrounds/bg_color.jpeg"),
    color: "#ec4899",
  },
];

// 🎨 1. MODÜL: RENKLERİ ÖĞRENİYORUM
export const LEARN_ITEMS = [
  {
    id: "red",
    name: "Kırmızı",
    hex: "#ef4444",
    image: require("../../assets/games/color_world/module1_learn/tube_red.png"),
    infoText:
      "Vay canına, pırıl pırıl kırmızı! Sulu kıpkırmızı çilekler ve lezzetli elmalar da kırmızıdır!",
    examples: [
      { name: "Çilek", image: require("../../assets/games/color_world/module3_fruits/fruit_strawberry.png") },
      { name: "Elma", image: require("../../assets/games/color_world/module3_fruits/fruit_apple.png") },
      { name: "Uğur Böceği", image: require("../../assets/games/color_world/module4_paint/colored_ladybug.png") },
    ],
  },
  {
    id: "blue",
    name: "Mavi",
    hex: "#3b82f6",
    image: require("../../assets/games/color_world/module1_learn/tube_blue.png"),
    infoText:
      "Şu harika renge bak, masmavi! Kocaman gökyüzü ve dalgalı denizler masmavidir!",
    examples: [
      { name: "Araba", image: require("../../assets/games/color_world/module4_paint/colored_car.png") },
      { name: "Mavi Top", image: require("../../assets/games/color_world/module2_balls/ball_blue.png") },
    ],
  },
  {
    id: "yellow",
    name: "Sarı",
    hex: "#eab308",
    image: require("../../assets/games/color_world/module1_learn/tube_yellow.png"),
    infoText:
      "Işıl ışıl sıcacık bir sarı! Bizi ısıtan sevimli güneş ve tatlı muzlar sapsarıdır!",
    examples: [
      { name: "Muz", image: require("../../assets/games/color_world/module3_fruits/fruit_banana.png") },
      { name: "Limon", image: require("../../assets/games/color_world/module3_fruits/fruit_lemon.png") },
      { name: "Güneş", image: require("../../assets/games/color_world/module4_paint/colored_sun.png") },
    ],
  },
  {
    id: "green",
    name: "Yeşil",
    hex: "#10b981",
    image: require("../../assets/games/color_world/module1_learn/tube_green.png"),
    infoText:
      "Doğanın rengi yemyeşil! Ağaçların körpe yaprakları ve zıp zıp kurbağalar yemyeşildir!",
    examples: [
      { name: "Kurbağa", image: require("../../assets/games/color_world/module4_paint/colored_frog.png") },
      { name: "Armut", image: require("../../assets/games/color_world/module3_fruits/fruit_pear.png") },
      { name: "Karpuz", image: require("../../assets/games/color_world/module3_fruits/fruit_watermelon.png") },
    ],
  },
  {
    id: "orange",
    name: "Turuncu",
    hex: "#f97316",
    image: require("../../assets/games/color_world/module1_learn/tube_orange.png"),
    infoText:
      "Neşeli ve kıpır kıpır turuncu! Sulu sulu portakallar ve tavşanların çok sevdiği havuçlar turuncudur!",
    examples: [
      { name: "Portakal", image: require("../../assets/games/color_world/module3_fruits/fruit_orange.png") },
      { name: "Havuç", image: require("../../assets/games/color_world/module3_fruits/fruit_carrot.png") },
      { name: "Balık", image: require("../../assets/games/color_world/module4_paint/colored_fish.png") },
    ],
  },
  {
    id: "purple",
    name: "Mor",
    hex: "#a855f7",
    image: require("../../assets/games/color_world/module1_learn/tube_purple.png"),
    infoText:
      "Sihirli bir renk, mor! Salkım salkım tatlı üzümler ve parlak patlıcanlar mordur!",
    examples: [
      { name: "Üzüm", image: require("../../assets/games/color_world/module3_fruits/fruit_grapes.png") },
      { name: "Patlıcan", image: require("../../assets/games/color_world/module3_fruits/fruit_eggplant.png") },
      { name: "Ahtapot", image: require("../../assets/games/color_world/module4_paint/colored_octopus.png") },
    ],
  },
  {
    id: "pink",
    name: "Pembe",
    hex: "#ec4899",
    image: require("../../assets/games/color_world/module1_learn/tube_pink.png"),
    infoText:
      "Yumuşacık sevimli pembe! Tatlı pamuk şekerler ve tek ayağı üstünde duran flamingolar pembedir!",
    examples: [
      { name: "Balon", image: require("../../assets/games/color_world/module4_paint/colored_balloon.png") },
      { name: "Pembe Top", image: require("../../assets/games/color_world/module2_balls/ball_pink.png") },
    ],
  },
  {
    id: "brown",
    name: "Kahverengi",
    hex: "#854d0e",
    image: require("../../assets/games/color_world/module1_learn/tube_brown.png"),
    infoText:
      "Sımsıcak kahverengi! Ormanda gezinen sevimli ayıcıklar ve çıtır çıtır fındıklar kahverengidir!",
    examples: [
      { name: "Ayıcık", image: require("../../assets/games/color_world/module4_paint/colored_bear.png") },
      { name: "Kahverengi Top", image: require("../../assets/games/color_world/module2_balls/ball_brown.png") },
    ],
  },
  {
    id: "white",
    name: "Beyaz",
    hex: "#ffffff",
    image: require("../../assets/games/color_world/module1_learn/tube_white.png"),
    infoText:
      "Bembeyaz pamuk gibi! Gökyüzünde süzülen yumuşacık bulutlar ve kışın yağan karlar bembeyazdır!",
    examples: [
      { name: "Bulut", image: require("../../assets/games/color_world/module4_paint/colored_cloud.png") },
      { name: "Beyaz Top", image: require("../../assets/games/color_world/module2_balls/ball_white.png") },
    ],
  },
  {
    id: "black",
    name: "Siyah",
    hex: "#1e293b",
    image: require("../../assets/games/color_world/module1_learn/tube_black.png"),
    infoText:
      "Gizemli ve havalı siyah! Tatlı mı tatlı pandaların kulakları ve sevimli benekleri siyahtır!",
    examples: [
      { name: "Penguen", image: require("../../assets/games/color_world/module4_paint/colored_penguin.png") },
      { name: "Siyah Top", image: require("../../assets/games/color_world/module2_balls/ball_black.png") },
    ],
  },
];

// 🏀 2. MODÜL: TOP VE SEPET
export const BASKETS = {
  red: require("../../assets/games/color_world/module2_balls/basket_red.png"),
  blue: require("../../assets/games/color_world/module2_balls/basket_blue.png"),
  yellow: require("../../assets/games/color_world/module2_balls/basket_yellow.png"),
  green: require("../../assets/games/color_world/module2_balls/basket_green.png"),
  orange: require("../../assets/games/color_world/module2_balls/basket_orange.png"),
  purple: require("../../assets/games/color_world/module2_balls/basket_purple.png"),
  pink: require("../../assets/games/color_world/module2_balls/basket_pink.png"),
  brown: require("../../assets/games/color_world/module2_balls/basket_brown.png"),
  white: require("../../assets/games/color_world/module2_balls/basket_white.png"),
  black: require("../../assets/games/color_world/module2_balls/basket_black.png"),
};

export const BALL_ITEMS = [
  { id: "red", colorName: "Kırmızı", ballImage: require("../../assets/games/color_world/module2_balls/ball_red.png") },
  { id: "blue", colorName: "Mavi", ballImage: require("../../assets/games/color_world/module2_balls/ball_blue.png") },
  { id: "yellow", colorName: "Sarı", ballImage: require("../../assets/games/color_world/module2_balls/ball_yellow.png") },
  { id: "green", colorName: "Yeşil", ballImage: require("../../assets/games/color_world/module2_balls/ball_green.png") },
  { id: "orange", colorName: "Turuncu", ballImage: require("../../assets/games/color_world/module2_balls/ball_orange.png") },
  { id: "purple", colorName: "Mor", ballImage: require("../../assets/games/color_world/module2_balls/ball_purple.png") },
  { id: "pink", colorName: "Pembe", ballImage: require("../../assets/games/color_world/module2_balls/ball_pink.png") },
  { id: "brown", colorName: "Kahverengi", ballImage: require("../../assets/games/color_world/module2_balls/ball_brown.png") },
  { id: "white", colorName: "Beyaz", ballImage: require("../../assets/games/color_world/module2_balls/ball_white.png") },
  { id: "black", colorName: "Siyah", ballImage: require("../../assets/games/color_world/module2_balls/ball_black.png") },
];

// 🍓 3. MODÜL: MEYVE VE SEBZELER
export const FRUIT_ITEMS = [
  { id: "strawberry", name: "Çilek", colorId: "red", colorName: "Kırmızı", image: require("../../assets/games/color_world/module3_fruits/fruit_strawberry.png") },
  { id: "apple", name: "Elma", colorId: "red", colorName: "Kırmızı", image: require("../../assets/games/color_world/module3_fruits/fruit_apple.png") },
  { id: "banana", name: "Muz", colorId: "yellow", colorName: "Sarı", image: require("../../assets/games/color_world/module3_fruits/fruit_banana.png") },
  { id: "lemon", name: "Limon", colorId: "yellow", colorName: "Sarı", image: require("../../assets/games/color_world/module3_fruits/fruit_lemon.png") },
  { id: "pear", name: "Armut", colorId: "green", colorName: "Yeşil", image: require("../../assets/games/color_world/module3_fruits/fruit_pear.png") },
  { id: "watermelon", name: "Karpuz", colorId: "green", colorName: "Yeşil", image: require("../../assets/games/color_world/module3_fruits/fruit_watermelon.png") },
  { id: "orange_fruit", name: "Portakal", colorId: "orange", colorName: "Turuncu", image: require("../../assets/games/color_world/module3_fruits/fruit_orange.png") },
  { id: "carrot", name: "Havuç", colorId: "orange", colorName: "Turuncu", image: require("../../assets/games/color_world/module3_fruits/fruit_carrot.png") },
  { id: "grapes", name: "Üzüm", colorId: "purple", colorName: "Mor", image: require("../../assets/games/color_world/module3_fruits/fruit_grapes.png") },
  { id: "eggplant", name: "Patlıcan", colorId: "purple", colorName: "Mor", image: require("../../assets/games/color_world/module3_fruits/fruit_eggplant.png") },
];

// 🖌️ 4. MODÜL: SİHİRLİ BOYAMA
export const PAINT_BUCKETS = {
  red: require("../../assets/games/color_world/module4_paint/bucket_red.png"),
  blue: require("../../assets/games/color_world/module4_paint/bucket_blue.png"),
  yellow: require("../../assets/games/color_world/module4_paint/bucket_yellow.png"),
  green: require("../../assets/games/color_world/module4_paint/bucket_green.png"),
  orange: require("../../assets/games/color_world/module4_paint/bucket_orange.png"),
  purple: require("../../assets/games/color_world/module4_paint/bucket_purple.png"),
  pink: require("../../assets/games/color_world/module4_paint/bucket_pink.png"),
  brown: require("../../assets/games/color_world/module4_paint/bucket_brown.png"),
  white: require("../../assets/games/color_world/module4_paint/bucket_white.png"),
  black: require("../../assets/games/color_world/module4_paint/bucket_black.png"),
};

export const PAINT_ITEMS = [
  { id: "car", name: "Araba", targetColor: "blue", colorName: "Mavi", prompt: "Arabayı maviye boyayalım!", outline: require("../../assets/games/color_world/module4_paint/outline_car.png"), colored: require("../../assets/games/color_world/module4_paint/colored_car.png") },
  { id: "frog", name: "Kurbağa", targetColor: "green", colorName: "Yeşil", prompt: "Kurbağayı yeşile boyayalım!", outline: require("../../assets/games/color_world/module4_paint/outline_frog.png"), colored: require("../../assets/games/color_world/module4_paint/colored_frog.png") },
  { id: "sun", name: "Güneş", targetColor: "yellow", colorName: "Sarı", prompt: "Güneşi sarıya boyayalım!", outline: require("../../assets/games/color_world/module4_paint/outline_sun.png"), colored: require("../../assets/games/color_world/module4_paint/colored_sun.png") },
  { id: "ladybug", name: "Uğur Böceği", targetColor: "red", colorName: "Kırmızı", prompt: "Uğur böceğini kırmızıya boyayalım!", outline: require("../../assets/games/color_world/module4_paint/outline_ladybug.png"), colored: require("../../assets/games/color_world/module4_paint/colored_ladybug.png") },
  { id: "fish", name: "Balık", targetColor: "orange", colorName: "Turuncu", prompt: "Balığı turuncuya boyayalım!", outline: require("../../assets/games/color_world/module4_paint/outline_fish.png"), colored: require("../../assets/games/color_world/module4_paint/colored_fish.png") },
  { id: "balloon", name: "Balon", targetColor: "pink", colorName: "Pembe", prompt: "Balonu pembeye boyayalım!", outline: require("../../assets/games/color_world/module4_paint/outline_balloon.png"), colored: require("../../assets/games/color_world/module4_paint/colored_balloon.png") },
  { id: "octopus", name: "Ahtapot", targetColor: "purple", colorName: "Mor", prompt: "Ahtapotu mora boyayalım!", outline: require("../../assets/games/color_world/module4_paint/outline_octopus.png"), colored: require("../../assets/games/color_world/module4_paint/colored_octopus.png") },
  { id: "bear", name: "Ayıcık", targetColor: "brown", colorName: "Kahverengi", prompt: "Ayıcığı kahverengiye boyayalım!", outline: require("../../assets/games/color_world/module4_paint/outline_bear.png"), colored: require("../../assets/games/color_world/module4_paint/colored_bear.png") },
  { id: "cloud", name: "Bulut", targetColor: "white", colorName: "Beyaz", prompt: "Bulutu beyaza boyayalım!", outline: require("../../assets/games/color_world/module4_paint/outline_cloud.png"), colored: require("../../assets/games/color_world/module4_paint/colored_cloud.png") },
  { id: "penguin", name: "Penguen", targetColor: "black", colorName: "Siyah", prompt: "Pengueni siyaha boyayalım!", outline: require("../../assets/games/color_world/module4_paint/outline_penguin.png"), colored: require("../../assets/games/color_world/module4_paint/colored_penguin.png") },
];

const ALL_COLOR_IDS = ["red", "blue", "yellow", "green", "orange", "purple", "pink", "brown", "white", "black"];

// 🎲 OTOMATİK SEVİYE ÜRETİCİ
export const generateQuestionsForCategory = (categoryId) => {
  // 1. TOP & SEPET (10 Tur)
  if (categoryId === "balls") {
    const levelsConfig = [
      { colors: ["red", "blue", "yellow"], count: 6 },
      { colors: ["green", "orange", "purple"], count: 6 },
      { colors: ["pink", "brown", "white"], count: 6 },
      { colors: ["blue", "green", "black"], count: 6 },
      { colors: ["red", "yellow", "orange"], count: 6 },
      { colors: ["purple", "pink", "brown"], count: 8 },
      { colors: ["white", "black", "red"], count: 8 },
      { colors: ["yellow", "green", "blue"], count: 8 },
      { colors: ["orange", "purple", "pink"], count: 8 },
      { colors: ["brown", "white", "black"], count: 8 },
    ];

    return levelsConfig.map((lvl, roundIdx) => {
      const balls = [];
      const perColor = Math.floor(lvl.count / 3);
      const remainder = lvl.count % 3;

      lvl.colors.forEach((colKey, colIdx) => {
        const ballQty = perColor + (colIdx < remainder ? 1 : 0);
        for (let i = 0; i < ballQty; i++) {
          const ballData = BALL_ITEMS.find((b) => b.id === colKey);
          balls.push({
            uid: `ball_${roundIdx}_${colKey}_${i}_${Math.random()}`,
            colorId: colKey,
            colorName: ballData?.colorName || "",
            ballImage: ballData?.ballImage,
          });
        }
      });

      return {
        id: `round_${roundIdx + 1}`,
        colors: lvl.colors,
        promptText: `Topları doğru renkteki sepetlere sürükle!`,
        balls: balls.sort(() => 0.5 - Math.random()),
      };
    });
  }

  // 2. RENK SIRALAMA / ÖRÜNTÜ (10 Tur - Çeldiricili ve Karışık Sıralı)
  if (categoryId === "pattern") {
    const patterns = [
      ["red", "blue", "yellow"],
      ["green", "yellow", "red"],
      ["orange", "purple", "blue"],
      ["pink", "white", "brown"],
      ["red", "blue", "green", "yellow"],
      ["purple", "orange", "pink", "black"],
      ["blue", "yellow", "red", "green"],
      ["brown", "white", "black", "orange"],
      ["red", "yellow", "blue", "green", "purple"],
      ["pink", "orange", "white", "brown", "black"],
    ];

    // Fisher-Yates Algoritması
    const shuffleArray = (array) => {
      const arr = [...array];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    };

    return patterns.map((targetPattern, idx) => {
      // 1. Hedef sıralama nesneleri (Yukarıda dizilecek olanlar)
      const targetBalls = targetPattern.map((cId, pos) => {
        const item = BALL_ITEMS.find((b) => b.id === cId);
        return {
          slotId: `slot_${idx}_${pos}`,
          position: pos,
          colorId: cId,
          colorName: item?.colorName || "",
          ballImage: item?.ballImage,
        };
      });

      // 2. Hedefte olmayan renklerden 2-3 çeldirici seç
      const distractorColors = ALL_COLOR_IDS.filter(
        (c) => !targetPattern.includes(c)
      );
      const shuffledDistractors = shuffleArray(distractorColors).slice(0, 3);

      // 3. Hedef renkler + Çeldirici renkler
      const poolColors = [...targetPattern, ...shuffledDistractors];

      // 4. Aşağıdaki seçenekleri tamamen karmaşık sıraya diz
      const draggableBalls = shuffleArray(poolColors).map((cId, i) => {
        const item = BALL_ITEMS.find((b) => b.id === cId);
        return {
          uid: `drag_pattern_${idx}_${i}_${cId}_${Math.random()}`,
          colorId: cId,
          colorName: item?.colorName || "",
          ballImage: item?.ballImage,
        };
      });

      return {
        id: `pattern_${idx + 1}`,
        promptText: "Yukarıdaki sıranın aynısını kutulara yerleştir!",
        targetBalls,
        draggableBalls,
      };
    });
  }

  // 3. MEYVE AYIRMA
  if (categoryId === "fruits") {
    const shuffled = [...FRUIT_ITEMS].sort(() => 0.5 - Math.random());
    return shuffled.map((item) => {
      const distractors = ALL_COLOR_IDS.filter((c) => c !== item.colorId)
        .sort(() => 0.5 - Math.random())
        .slice(0, 2);

      const options = [
        { id: item.colorId, colorId: item.colorId, isCorrect: true },
        { id: distractors[0], colorId: distractors[0], isCorrect: false },
        { id: distractors[1], colorId: distractors[1], isCorrect: false },
      ].sort(() => 0.5 - Math.random());

      return {
        id: item.id,
        fruitName: item.name,
        fruitImage: item.image,
        targetColor: item.colorId,
        colorName: item.colorName,
        promptText: `${item.name} hangi renktir?`,
        options,
      };
    });
  }

  // 4. SİHİRLİ BOYAMA
  if (categoryId === "paint") {
    const shuffled = [...PAINT_ITEMS].sort(() => 0.5 - Math.random());
    return shuffled.map((item) => {
      const distractors = ALL_COLOR_IDS.filter((c) => c !== item.targetColor)
        .sort(() => 0.5 - Math.random())
        .slice(0, 2);

      const options = [
        { id: item.targetColor, colorId: item.targetColor, isCorrect: true },
        { id: distractors[0], colorId: distractors[0], isCorrect: false },
        { id: distractors[1], colorId: distractors[1], isCorrect: false },
      ].sort(() => 0.5 - Math.random());

      return {
        id: item.id,
        itemName: item.name,
        targetColor: item.targetColor,
        colorName: item.colorName,
        promptText: item.prompt,
        outline: item.outline,
        colored: item.colored,
        options,
      };
    });
  }

  return [];
};