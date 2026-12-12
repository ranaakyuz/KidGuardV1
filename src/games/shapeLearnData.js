// src/games/shapeLearnData.js

export const BG_MENU = require("../../assets/games/shape_learn/backgrounds/bg_module_1.jpeg");

export const CATEGORIES = [
  {
    id: "identify",
    name: "Şekil Tanıma",
    speakText: "Şekil Tanıma. Karakterlere dokun ve şekilleri öğren!",
    icon: require("../../assets/games/shape_learn/ui/icon_main.png"),
    bg: require("../../assets/games/shape_learn/backgrounds/bg_module_1.jpeg"),
    color: "#f59e0b",
    isBanner: true,
  },
  {
    id: "match",
    name: "Şekil Eşleştirme",
    speakText: "Şekil Eşleştirme. Şekilleri gölgelerine yerleştir!",
    icon: require("../../assets/games/shape_learn/ui/icon_match.png"),
    bg: require("../../assets/games/shape_learn/backgrounds/bg_module_2.jpeg"),
    color: "#34a236",
  },
  {
    id: "explore",
    name: "Dünyamız Şekilleri",
    speakText: "Dünyamızdaki Şekiller. Eşit şekilli nesneleri bul!",
    icon: require("../../assets/games/shape_learn/ui/icon_explore.png"),
    bg: require("../../assets/games/shape_learn/backgrounds/bg_module_4.jpeg"),
    color: "#f6715c",
  },
  {
    id: "build",
    name: "Şekil Dedektifi",
    speakText: "Şekil Dedektifi. Resimlerdeki gizli şekilleri bul!",
    icon: require("../../assets/games/shape_learn/ui/icon_build.png"),
    bg: require("../../assets/games/shape_learn/backgrounds/bg_module_5.jpeg"),
    color: "#48bbec",
  },
  {
    id: "dice_table",
    name: "Sihirli Şekil Tablosu",
    speakText: "Sihirli Şekil Tablosu. Zarı at, gelen şekilleri bul ve boya!",
    icon: require("../../assets/games/shape_learn/ui/icon_identfy.png"),
    bg: require("../../assets/games/shape_learn/backgrounds/bg_module_1.jpeg"),
    color: "#f2d12d",
  },
  {
    id: "trace",
    name: "Çizim ve İz Takibi",
    speakText: "Çizim ve İz Takibi. Parmağınla çizgilerin üzerinden geç!",
    icon: require("../../assets/games/shape_learn/ui/icon_trace.png"),
    bg: require("../../assets/games/shape_learn/backgrounds/bg_module_3.jpeg"),
    color: "#ab10b9",
  },
];

export const SHAPE_CHARACTERS = [
  {
    id: "circle",
    name: "Daire",
    image: require("../../assets/games/shape_learn/module_1_identify/char_circle.png"),
    infoText:
      "Vay canına, yuvarlacık bir daire! Hiç köşesi ve sivri kenarı yoktur, tıpkı zıp zıp bir top gibi döner durur!",
    examples: [
      {
        name: "Top",
        image: require("../../assets/games/shape_learn/module_4_explore/circle_ball.png"),
      },
      {
        name: "Portakal",
        image: require("../../assets/games/shape_learn/module_4_explore/circle_orange.png"),
      },
      {
        name: "Saat",
        image: require("../../assets/games/shape_learn/module_4_explore/circle_clock.png"),
      },
    ],
  },
  {
    id: "square",
    name: "Kare",
    image: require("../../assets/games/shape_learn/module_1_identify/char_square.png"),
    infoText:
      "İşte dengeli ve güçlü kare! Tam dört tane birbirine eşit kenarı ve dört köşesi vardır!",
    examples: [
      {
        name: "Hediye",
        image: require("../../assets/games/shape_learn/module_4_explore/square_gift.png"),
      },
      {
        name: "Pencere",
        image: require("../../assets/games/shape_learn/module_4_explore/square_window.png"),
      },
      {
        name: "Bisküvi",
        image: require("../../assets/games/shape_learn/module_4_explore/square_biscuit.png"),
      },
    ],
  },
  {
    id: "triangle",
    name: "Üçgen",
    image: require("../../assets/games/shape_learn/module_1_identify/char_triangle.png"),
    infoText:
      "Zıp zıp neşeli üçgen! Sayalım mı? Bir, iki, üç! Tam üç kenarı ve sivri üç köşesi var!",
    examples: [
      {
        name: "Pizza",
        image: require("../../assets/games/shape_learn/module_4_explore/triangle_pizza.png"),
      },
      {
        name: "Karpuz",
        image: require("../../assets/games/shape_learn/module_4_explore/triangle_watermelon.png"),
      },
      {
        name: "Parti Şapkası",
        image: require("../../assets/games/shape_learn/module_4_explore/triangle_party_hat.png"),
      },
    ],
  },
  {
    id: "rectangle",
    name: "Dikdörtgen",
    image: require("../../assets/games/shape_learn/module_1_identify/char_rectangle.png"),
    infoText:
      "Kocaman bir dikdörtgen! İki kenarı upuzun, iki kenarı ise kısacıktır, tıpkı bir kapı gibi!",
    examples: [
      {
        name: "Kapı",
        image: require("../../assets/games/shape_learn/module_4_explore/rectangle_door.png"),
      },
      {
        name: "Çikolata",
        image: require("../../assets/games/shape_learn/module_4_explore/rectangle_chocolate.png"),
      },
      {
        name: "Otobüs",
        image: require("../../assets/games/shape_learn/module_4_explore/rectangle_bus.png"),
      },
    ],
  },
  {
    id: "pentagon",
    name: "Beşgen",
    image: require("../../assets/games/shape_learn/module_1_identify/char_pentagon.png"),
    infoText:
      "Harika bir ev çatısı gibi, sevimli beşgen! Haydi sayalım: Bir, iki, üç, dört, beş kenarı var!",
    examples: [
      {
        name: "Kuş Yuvası",
        image: require("../../assets/games/shape_learn/module_2_match/block_pentagon.png"),
      },
      {
        name: "Renkli Beşgen",
        image: require("../../assets/games/shape_learn/module_1_identify/char_pentagon.png"),
      },
    ],
  },
  {
    id: "star",
    name: "Yıldız",
    image: require("../../assets/games/shape_learn/module_1_identify/char_star.png"),
    infoText:
      "Işıl ışıl parlayan sihirli yıldız! Gökyüzünde ve denizlerin dibinde neşeyle parıldar!",
    examples: [
      {
        name: "Deniz Yıldızı",
        image: require("../../assets/games/shape_learn/module_4_explore/star_starfish.png"),
      },
      {
        name: "Sihirli Değnek",
        image: require("../../assets/games/shape_learn/module_4_explore/star_wand.png"),
      },
      {
        name: "Kurabiye",
        image: require("../../assets/games/shape_learn/module_4_explore/star_cookie.png"),
      },
    ],
  },
];

export const MATCH_ITEMS = {
  circle: {
    id: "circle",
    name: "Daire",
    block: require("../../assets/games/shape_learn/module_2_match/block_circle.png"),
    slot: require("../../assets/games/shape_learn/module_2_match/slot_circle.png"),
  },
  square: {
    id: "square",
    name: "Kare",
    block: require("../../assets/games/shape_learn/module_2_match/block_square.png"),
    slot: require("../../assets/games/shape_learn/module_2_match/slot_square.png"),
  },
  triangle: {
    id: "triangle",
    name: "Üçgen",
    block: require("../../assets/games/shape_learn/module_2_match/block_triangle.png"),
    slot: require("../../assets/games/shape_learn/module_2_match/slot_triangle.png"),
  },
  rectangle: {
    id: "rectangle",
    name: "Dikdörtgen",
    block: require("../../assets/games/shape_learn/module_2_match/block_rectangle.png"),
    slot: require("../../assets/games/shape_learn/module_2_match/slot_rectangle.png"),
  },
  pentagon: {
    id: "pentagon",
    name: "Beşgen",
    block: require("../../assets/games/shape_learn/module_2_match/block_pentagon.png"),
    slot: require("../../assets/games/shape_learn/module_2_match/slot_pentagon.png"),
  },
  star: {
    id: "star",
    name: "Yıldız",
    block: require("../../assets/games/shape_learn/module_2_match/block_star.png"),
    slot: require("../../assets/games/shape_learn/module_2_match/slot_star.png"),
  },
};

export const MATCH_10_LEVELS = [
  { id: "m1", shapes: ["circle", "square"] },
  { id: "m2", shapes: ["triangle", "rectangle"] },
  { id: "m3", shapes: ["star", "pentagon"] },
  { id: "m4", shapes: ["circle", "triangle", "square"] },
  { id: "m5", shapes: ["rectangle", "star", "pentagon"] },
  { id: "m6", shapes: ["triangle", "square", "pentagon"] },
  { id: "m7", shapes: ["circle", "rectangle", "star"] },
  { id: "m8", shapes: ["square", "triangle", "rectangle", "circle"] },
  { id: "m9", shapes: ["pentagon", "star", "triangle", "square"] },
  { id: "m10", shapes: ["circle", "rectangle", "pentagon", "star"] },
];

export const TRACE_ITEMS = [
  {
    id: "circle",
    name: "Daire",
    guide: require("../../assets/games/shape_learn/module_3_trace/guide_circle.png"),
    reward: require("../../assets/games/shape_learn/module_3_trace/reward_circle.png"),
    prompt: "Dairenin üzerinden parmağınla geç ve tamamla!",
  },
  {
    id: "triangle",
    name: "Üçgen",
    guide: require("../../assets/games/shape_learn/module_3_trace/guide_triangle.png"),
    reward: require("../../assets/games/shape_learn/module_3_trace/reward_triangle.png"),
    prompt: "Üçgenin kenarlarını parmağınla birleştir!",
  },
  {
    id: "square",
    name: "Kare",
    guide: require("../../assets/games/shape_learn/module_3_trace/guide_square.png"),
    reward: require("../../assets/games/shape_learn/module_3_trace/reward_square.png"),
    prompt: "Karenin 4 köşesini parmağınla çiz!",
  },
  {
    id: "rectangle",
    name: "Dikdörtgen",
    guide: require("../../assets/games/shape_learn/module_3_trace/guide_rectangle.png"),
    reward: require("../../assets/games/shape_learn/module_3_trace/reward_rectangle.png"),
    prompt: "Dikdörtgeni çizerek tamamla!",
  },
  {
    id: "pentagon",
    name: "Beşgen",
    guide: require("../../assets/games/shape_learn/module_3_trace/guide_pentagon.png"),
    reward: require("../../assets/games/shape_learn/module_3_trace/reward_pentagon.png"),
    prompt: "Beşgenin 5 kenarını birleştir!",
  },
  {
    id: "star",
    name: "Yıldız",
    guide: require("../../assets/games/shape_learn/module_3_trace/guide_star.png"),
    reward: require("../../assets/games/shape_learn/module_3_trace/reward_star.png"),
    prompt: "Parlayan yıldızı çiz ve parlat!",
  },
];

export const EXPLORE_DATA = [
  {
    targetShape: "circle",
    shapeName: "Daire",
    promptText: "Hangisi daire şeklindedir?",
    shapeImage: require("../../assets/games/shape_learn/module_2_match/block_circle.png"),
    correctItems: [
      {
        id: "c_ball",
        name: "Top",
        image: require("../../assets/games/shape_learn/module_4_explore/circle_ball.png"),
      },
      {
        id: "c_orange",
        name: "Portakal",
        image: require("../../assets/games/shape_learn/module_4_explore/circle_orange.png"),
      },
      {
        id: "c_clock",
        name: "Duvar Saati",
        image: require("../../assets/games/shape_learn/module_4_explore/circle_clock.png"),
      },
      {
        id: "c_wheel",
        name: "Tekerlek",
        image: require("../../assets/games/shape_learn/module_4_explore/circle_wheel.png"),
      },
    ],
    distractors: [
      {
        id: "sq_box",
        name: "Hediye Kutusu",
        image: require("../../assets/games/shape_learn/module_4_explore/square_gift.png"),
      },
      {
        id: "tr_hat",
        name: "Parti Şapkası",
        image: require("../../assets/games/shape_learn/module_4_explore/triangle_party_hat.png"),
      },
      {
        id: "rec_door",
        name: "Kapı",
        image: require("../../assets/games/shape_learn/module_4_explore/rectangle_door.png"),
      },
    ],
  },
  {
    targetShape: "square",
    shapeName: "Kare",
    promptText: "Hangisi kare şeklindedir?",
    shapeImage: require("../../assets/games/shape_learn/module_2_match/block_square.png"),
    correctItems: [
      {
        id: "sq_gift",
        name: "Hediye Kutusu",
        image: require("../../assets/games/shape_learn/module_4_explore/square_gift.png"),
      },
      {
        id: "sq_window",
        name: "Pencere",
        image: require("../../assets/games/shape_learn/module_4_explore/square_window.png"),
      },
      {
        id: "sq_biscuit",
        name: "Bisküvi",
        image: require("../../assets/games/shape_learn/module_4_explore/square_biscuit.png"),
      },
      {
        id: "sq_frame",
        name: "Çerçeve",
        image: require("../../assets/games/shape_learn/module_4_explore/square_frame.png"),
      },
    ],
    distractors: [
      {
        id: "ci_ball",
        name: "Top",
        image: require("../../assets/games/shape_learn/module_4_explore/circle_ball.png"),
      },
      {
        id: "tr_pizza",
        name: "Pizza Dilimi",
        image: require("../../assets/games/shape_learn/module_4_explore/triangle_pizza.png"),
      },
      {
        id: "rec_choco",
        name: "Çikolata",
        image: require("../../assets/games/shape_learn/module_4_explore/rectangle_chocolate.png"),
      },
    ],
  },
  {
    targetShape: "triangle",
    shapeName: "Üçgen",
    promptText: "Hangisi üçgen şeklindedir?",
    shapeImage: require("../../assets/games/shape_learn/module_2_match/block_triangle.png"),
    correctItems: [
      {
        id: "tr_pizza",
        name: "Pizza Dilimi",
        image: require("../../assets/games/shape_learn/module_4_explore/triangle_pizza.png"),
      },
      {
        id: "tr_watermelon",
        name: "Karpuz",
        image: require("../../assets/games/shape_learn/module_4_explore/triangle_watermelon.png"),
      },
      {
        id: "tr_hat",
        name: "Parti Şapkası",
        image: require("../../assets/games/shape_learn/module_4_explore/triangle_party_hat.png"),
      },
      {
        id: "tr_sign",
        name: "Trafik Levhası",
        image: require("../../assets/games/shape_learn/module_4_explore/triangle_sign.png"),
      },
    ],
    distractors: [
      {
        id: "rec_door",
        name: "Kapı",
        image: require("../../assets/games/shape_learn/module_4_explore/rectangle_door.png"),
      },
      {
        id: "ci_clock",
        name: "Duvar Saati",
        image: require("../../assets/games/shape_learn/module_4_explore/circle_clock.png"),
      },
      {
        id: "sq_frame",
        name: "Çerçeve",
        image: require("../../assets/games/shape_learn/module_4_explore/square_frame.png"),
      },
    ],
  },
  {
    targetShape: "rectangle",
    shapeName: "Dikdörtgen",
    promptText: "Hangisi dikdörtgen şeklindedir?",
    shapeImage: require("../../assets/games/shape_learn/module_2_match/block_rectangle.png"),
    correctItems: [
      {
        id: "rec_door",
        name: "Kapı",
        image: require("../../assets/games/shape_learn/module_4_explore/rectangle_door.png"),
      },
      {
        id: "rec_choco",
        name: "Çikolata",
        image: require("../../assets/games/shape_learn/module_4_explore/rectangle_chocolate.png"),
      },
      {
        id: "rec_bus",
        name: "Otobüs",
        image: require("../../assets/games/shape_learn/module_4_explore/rectangle_bus.png"),
      },
      {
        id: "rec_juice",
        name: "Meyve Suyu",
        image: require("../../assets/games/shape_learn/module_4_explore/rectangle_juice.png"),
      },
    ],
    distractors: [
      {
        id: "sq_frame",
        name: "Çerçeve",
        image: require("../../assets/games/shape_learn/module_4_explore/square_frame.png"),
      },
      {
        id: "ci_wheel",
        name: "Tekerlek",
        image: require("../../assets/games/shape_learn/module_4_explore/circle_wheel.png"),
      },
      {
        id: "tr_hat",
        name: "Parti Şapkası",
        image: require("../../assets/games/shape_learn/module_4_explore/triangle_party_hat.png"),
      },
    ],
  },
  {
    targetShape: "star",
    shapeName: "Yıldız",
    promptText: "Hangisi yıldız şeklindedir?",
    shapeImage: require("../../assets/games/shape_learn/module_2_match/block_star.png"),
    correctItems: [
      {
        id: "st_starfish",
        name: "Deniz Yıldızı",
        image: require("../../assets/games/shape_learn/module_4_explore/star_starfish.png"),
      },
      {
        id: "st_wand",
        name: "Sihirli Değnek",
        image: require("../../assets/games/shape_learn/module_4_explore/star_wand.png"),
      },
      {
        id: "st_cookie",
        name: "Yıldız Kurabiye",
        image: require("../../assets/games/shape_learn/module_4_explore/star_cookie.png"),
      },
      {
        id: "st_tree",
        name: "Ağaç Süsü",
        image: require("../../assets/games/shape_learn/module_4_explore/star_tree_topper.png"),
      },
    ],
    distractors: [
      {
        id: "sq_biscuit",
        name: "Bisküvi",
        image: require("../../assets/games/shape_learn/module_4_explore/square_biscuit.png"),
      },
      {
        id: "ci_orange",
        name: "Portakal",
        image: require("../../assets/games/shape_learn/module_4_explore/circle_orange.png"),
      },
      {
        id: "tr_pizza",
        name: "Pizza Dilimi",
        image: require("../../assets/games/shape_learn/module_4_explore/triangle_pizza.png"),
      },
    ],
  },
];

export const ALL_PARTS_POOL = [
  {
    id: "square",
    name: "Kare",
    image: require("../../assets/games/shape_learn/model_5_build/parts/part_square.png"),
  },
  {
    id: "triangle",
    name: "Üçgen",
    image: require("../../assets/games/shape_learn/model_5_build/parts/part_triangle.png"),
  },
  {
    id: "circle",
    name: "Daire",
    image: require("../../assets/games/shape_learn/model_5_build/parts/part_circle.png"),
  },
  {
    id: "rect_vertical",
    name: "Dikey Dikdörtgen",
    image: require("../../assets/games/shape_learn/model_5_build/parts/part_rect_vertical.png"),
  },
  {
    id: "rect_horizontal",
    name: "Yatay Dikdörtgen",
    image: require("../../assets/games/shape_learn/model_5_build/parts/part_rect_horizontal.png"),
  },
  {
    id: "pentagon",
    name: "Beşgen",
    image: require("../../assets/games/shape_learn/model_5_build/parts/part_pentagon.png"),
  },
  {
    id: "star",
    name: "Yıldız",
    image: require("../../assets/games/shape_learn/model_5_build/parts/part_star.png"),
  },
];

export const BUILD_TANGRAM_MODELS = [
  {
    id: "house_and_tree",
    title: "Ev ve Ağaç",
    instruction: "Bu resimde hangi şekiller var? Dokun ve bul!",
    blueprintImage: require("../../assets/games/shape_learn/model_5_build/models/model_house_complete.png"),
    completeImage: require("../../assets/games/shape_learn/model_5_build/models/model_house_complete.png"),
    requiredShapes: [
      "square",
      "triangle",
      "circle",
      "rect_vertical",
      "pentagon",
    ],
    pool: ALL_PARTS_POOL,
  },
  {
    id: "rocket",
    title: "Uzay Roketi",
    instruction: "Bu rokette hangi şekiller var? Dokun ve bul!",
    blueprintImage: require("../../assets/games/shape_learn/model_5_build/models/model_rocket_complete.png"),
    completeImage: require("../../assets/games/shape_learn/model_5_build/models/model_rocket_complete.png"),
    requiredShapes: ["triangle", "rect_vertical", "circle"],
    pool: ALL_PARTS_POOL,
  },
  {
    id: "train",
    title: "Neşeli Tren",
    instruction: "Bu trende hangi şekiller var? Dokun ve bul!",
    blueprintImage: require("../../assets/games/shape_learn/model_5_build/models/model_train_complete.png"),
    completeImage: require("../../assets/games/shape_learn/model_5_build/models/model_train_complete.png"),
    requiredShapes: ["square", "rect_horizontal", "rect_vertical", "circle"],
    pool: ALL_PARTS_POOL,
  },
];

export const DICE_SHAPES = [
  { id: "circle", name: "Daire", icon: "circle-outline", filledIcon: "circle" },
  { id: "square", name: "Kare", icon: "square-outline", filledIcon: "square" },
  {
    id: "triangle",
    name: "Üçgen",
    icon: "triangle-outline",
    filledIcon: "triangle",
  },
  {
    id: "rectangle",
    name: "Dikdörtgen",
    icon: "rectangle-outline",
    filledIcon: "rectangle",
  },
  { id: "star", name: "Yıldız", icon: "star-outline", filledIcon: "star" },
];

export const DICE_COLORS = [
  { id: "red", name: "Kırmızı", hex: "#ef4444" },
  { id: "blue", name: "Mavi", hex: "#3b82f6" },
  { id: "yellow", name: "Sarı", hex: "#eab308" },
  { id: "green", name: "Yeşil", hex: "#10b981" },
  { id: "purple", name: "Mor", hex: "#a855f7" },
  { id: "orange", name: "Turuncu", hex: "#f97316" },
];

export const generateDiceTableLevel = () => {
  // 🎯 3 AŞAMALI SEVİYE SİSTEMİ
  const levels = [
    {
      id: "dice_lvl_1",
      levelNumber: 1,
      title: "1. Aşama: Kolay Tablo",
      shapes: ["circle", "square", "triangle"],
      repeatPerShape: 3, // 3x3 = 9 hücre
      columns: 3,
    },
    {
      id: "dice_lvl_2",
      levelNumber: 2,
      title: "2. Aşama: Orta Tablo",
      shapes: ["circle", "square", "triangle", "star"],
      repeatPerShape: 4, // 4x4 = 16 hücre
      columns: 4,
    },
    {
      id: "dice_lvl_3",
      levelNumber: 3,
      title: "3. Aşama: Büyük Tablo",
      shapes: ["circle", "square", "triangle", "rectangle", "star"],
      repeatPerShape: 4, // 4x5 = 20 hücre
      columns: 4,
    },
  ];

  return levels.map((lvl) => {
    const grid = [];
    lvl.shapes.forEach((s) => {
      for (let i = 0; i < lvl.repeatPerShape; i++) {
        grid.push({
          shapeId: s,
          uid: `${lvl.id}_${s}_${i}_${Math.random()}`,
          isPainted: false,
          colorHex: null,
        });
      }
    });

    return {
      id: lvl.id,
      levelNumber: lvl.levelNumber,
      title: lvl.title,
      columns: lvl.columns,
      grid: grid.sort(() => 0.5 - Math.random()),
    };
  });
};

export const generateQuestionsForCategory = (categoryId) => {
  if (categoryId === "identify") return SHAPE_CHARACTERS;
  if (categoryId === "dice_table") return generateDiceTableLevel();

  if (categoryId === "match") {
    return MATCH_10_LEVELS.map((lvl, idx) => {
      const items = lvl.shapes.map((sId) => MATCH_ITEMS[sId]).filter(Boolean);
      return {
        id: `level_${idx + 1}`,
        slots: items,
        blocks: [...items].sort(() => 0.5 - Math.random()),
        promptText:
          idx === 9
            ? "Harikasın! Son seviyeyi tamamla!"
            : "Şekilleri doğru gölgelerine yerleştir!",
      };
    });
  }

  if (categoryId === "trace") return TRACE_ITEMS;

  if (categoryId === "explore") {
    const sequence = [
      "circle",
      "square",
      "triangle",
      "rectangle",
      "star",
      "circle",
      "triangle",
      "square",
      "star",
      "rectangle",
    ];

    const itemPool = {};
    EXPLORE_DATA.forEach((d) => {
      itemPool[d.targetShape] = [...d.correctItems].sort(
        () => 0.5 - Math.random(),
      );
    });

    return sequence.map((shapeKey, idx) => {
      const data = EXPLORE_DATA.find((d) => d.targetShape === shapeKey);
      const correctPick = itemPool[shapeKey].pop() || data.correctItems[0];
      const distractors = [...data.distractors]
        .sort(() => 0.5 - Math.random())
        .slice(0, 2);

      const options = [
        { ...correctPick, isCorrect: true },
        { ...distractors[0], isCorrect: false },
        { ...distractors[1], isCorrect: false },
      ].sort(() => 0.5 - Math.random());

      return {
        id: `explore_${idx + 1}_${shapeKey}`,
        targetShape: shapeKey,
        shapeName: data.shapeName,
        shapeImage: data.shapeImage,
        promptText: data.promptText,
        options,
      };
    });
  }

  if (categoryId === "build") return BUILD_TANGRAM_MODELS;

  return [];
};