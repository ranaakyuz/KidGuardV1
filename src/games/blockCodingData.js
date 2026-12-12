// src/games/blockCodingData.js

// 🌄 Arka Planlar
export const BG_MENU = require("../../assets/games/block_coding/backgrounds/bg_menu.jpeg");
export const BG_STEP = require("../../assets/games/block_coding/backgrounds/bg_mod1_step.jpeg");
export const BG_OBSTACLE = require("../../assets/games/block_coding/backgrounds/bg_mod2_obstacle.jpeg");
export const BG_HUNT = require("../../assets/games/block_coding/backgrounds/bg_mod3_hunt.jpeg");
export const BG_FIXER = require("../../assets/games/block_coding/backgrounds/bg_mod4_fixer.jpeg");

// 🏆 İkon ve Rozetler
export const ICON_MAIN = require("../../assets/games/block_coding/icons/main_icon.jpeg");
export const BADGE_MAIN = require("../../assets/games/block_coding/icons/main_badge.png");

export const CAT_STEP = require("../../assets/games/block_coding/icons/mod1_badge.png");
export const CAT_OBSTACLE = require("../../assets/games/block_coding/icons/mod2_badge.png");
export const CAT_HUNT = require("../../assets/games/block_coding/icons/mod3_badge.png");
export const CAT_FIXER = require("../../assets/games/block_coding/icons/mod4_badge.png");

// 🧱 Zemin Karoları
export const TILES = {
  normal: require("../../assets/games/block_coding/tiles/tile_normal.png"),
  start: require("../../assets/games/block_coding/tiles/tile_start.png"),
  target: require("../../assets/games/block_coding/tiles/tile_target.png"),
};

// 🤖 Nesneler & Karakterler
export const ENTITIES = {
  robot: require("../../assets/games/block_coding/entities/robot.png"),
  flag: require("../../assets/games/block_coding/entities/flag_target.png"),
  rock: require("../../assets/games/block_coding/entities/obstacle_rock.png"),
  puddle: require("../../assets/games/block_coding/entities/obstacle_puddle.png"),
  battery: require("../../assets/games/block_coding/entities/item_battery.png"),
  star: require("../../assets/games/block_coding/entities/item_star.png"),
};

// 🎮 Yön Okları ve Butonlar
export const UI = {
  arrowUp: require("../../assets/games/block_coding/ui/arrow_up.png"),
  arrowDown: require("../../assets/games/block_coding/ui/arrow_down.png"),
  arrowLeft: require("../../assets/games/block_coding/ui/arrow_left.png"),
  arrowRight: require("../../assets/games/block_coding/ui/arrow_right.png"),
  btnRun: require("../../assets/games/block_coding/ui/btn_run.png"),
  btnStop: require("../../assets/games/block_coding/ui/btn_stop.png"),
  btnReset: require("../../assets/games/block_coding/ui/btn_reset.png"),
};

// 🗂️ 4 Eşit Kare Formatlı Modül Kartı
export const CATEGORIES = [
  {
    id: "step",
    name: "Düz Rota",
    speakText: "Düz rotada robotu yönlendir! Adımları planlayıp hedefe ulaş!",
    instruction: "Yön oklarını sırayla diz ve robotu bayrağa ulaştır!",
    icon: CAT_STEP,
    bg: BG_STEP,
    color: "#10b981",
  },
  {
    id: "obstacle",
    name: "Engelli Labirent",
    speakText: "Engellere dikkat et! Kayaların ve suyun etrafından dolanarak güvenli yolu bul!",
    instruction: "Kaya ve sulara çarpmadan labirentten geç ve hedefe ulaş!",
    icon: CAT_OBSTACLE,
    bg: BG_OBSTACLE,
    color: "#3b82f6",
  },
  {
    id: "hunt",
    name: "Enerji Avı",
    speakText: "Pilleri ve yıldızları topla! Bayrağa gitmeden önce hepsini al!",
    instruction: "Hedefe varmadan önce haritadaki tüm enerji pillerini ve yıldızları topla!",
    icon: CAT_HUNT,
    bg: BG_HUNT,
    color: "#f59e0b",
  },
  {
    id: "fixer",
    name: "Hatalı Kodu Düzelt",
    speakText: "Robotun kodunda bir sorun var! Kodları incele, hatayı bul ve düzelt!",
    instruction: "Robot hedefe ulaşamıyor. Dizilimi çalıştırıp incele ve hatayı düzelt!",
    icon: CAT_FIXER,
    bg: BG_FIXER,
    color: "#ef4444",
  },
];

// 📋 10 Seviyeli Gelişmiş Seviye Kataloğu
export const LEVELS_BY_CATEGORY = {
  step: [
    { level: 1, gridSize: 4, start: { x: 0, y: 3 }, target: { x: 0, y: 1 }, obstacles: [], items: [], maxCommands: 4, initialCommands: [], promptText: "Robotu yukarı doğru adımlat ve bayrağa ulaştır!" },
    { level: 2, gridSize: 4, start: { x: 0, y: 3 }, target: { x: 0, y: 0 }, obstacles: [], items: [], maxCommands: 5, initialCommands: [], promptText: "Daha uzun bir yol! 3 adım yukarı ilerle." },
    { level: 3, gridSize: 4, start: { x: 0, y: 3 }, target: { x: 2, y: 3 }, obstacles: [], items: [], maxCommands: 4, initialCommands: [], promptText: "Şimdi sağa doğru 2 adım ilerlet!" },
    { level: 4, gridSize: 4, start: { x: 0, y: 3 }, target: { x: 2, y: 1 }, obstacles: [], items: [], maxCommands: 6, initialCommands: [], promptText: "Önce yukarı, sonra sağa dönerek hedefe var!" },
    { level: 5, gridSize: 4, start: { x: 0, y: 3 }, target: { x: 3, y: 0 }, obstacles: [], items: [], maxCommands: 7, initialCommands: [], promptText: "Çapraz köşedeki bayrağa doğru rotanı çiz!" },
    { level: 6, gridSize: 5, start: { x: 0, y: 4 }, target: { x: 2, y: 2 }, obstacles: [], items: [], maxCommands: 6, initialCommands: [], promptText: "Izgara büyüdü! Robotu tam merkeze yönlendir." },
    { level: 7, gridSize: 5, start: { x: 0, y: 4 }, target: { x: 4, y: 2 }, obstacles: [], items: [], maxCommands: 8, initialCommands: [], promptText: "Adımları doğru sırayla diz ve bayrağa git." },
    { level: 8, gridSize: 5, start: { x: 1, y: 4 }, target: { x: 3, y: 0 }, obstacles: [], items: [], maxCommands: 8, initialCommands: [], promptText: "Yolu dikkatle planla, adımlarını say!" },
    { level: 9, gridSize: 5, start: { x: 0, y: 4 }, target: { x: 4, y: 1 }, obstacles: [], items: [], maxCommands: 9, initialCommands: [], promptText: "Uzak hedefe giden en kısa rotayı oluştur." },
    { level: 10, gridSize: 5, start: { x: 0, y: 4 }, target: { x: 4, y: 0 }, obstacles: [], items: [], maxCommands: 10, initialCommands: [], promptText: "Son seviye! Köşeden en uç köşeye tam 8 adımlık yolu kodla!" },
  ],

  obstacle: [
    // Seviye 1: Yol üstünde tek bir taş var, çocuk sağından/solundan dolanmayı öğrenir
    {
      level: 1,
      gridSize: 4,
      start: { x: 1, y: 3 },
      target: { x: 1, y: 0 },
      obstacles: [{ x: 1, y: 2, type: "rock" }],
      items: [],
      maxCommands: 6,
      initialCommands: [],
      promptText: "Önündeki taşa çarpmadan etrafından dolaş!",
    },
    // Seviye 2: Tek su birikintisi, yan şeride kaçıp geri girmeyi öğretir
    {
      level: 2,
      gridSize: 4,
      start: { x: 0, y: 3 },
      target: { x: 2, y: 1 },
      obstacles: [{ x: 1, y: 2, type: "puddle" }],
      items: [],
      maxCommands: 6,
      initialCommands: [],
      promptText: "Suya basmadan güvenli yoldan bayrağa ulaş!",
    },
    // Seviye 3: Yan yana iki engel (duvar), çocuğu mecburen sağ koridora sürükler
    {
      level: 3,
      gridSize: 4,
      start: { x: 0, y: 3 },
      target: { x: 0, y: 0 },
      obstacles: [
        { x: 0, y: 2, type: "rock" },
        { x: 0, y: 1, type: "rock" },
      ],
      items: [],
      maxCommands: 7,
      initialCommands: [],
      promptText: "Sol yol kapalı! Sağdan dolanarak hedefe çık.",
    },
    // Seviye 4: Çapraz engel koridoru, S şeklinde dönüş gerektirir
    {
      level: 4,
      gridSize: 4,
      start: { x: 0, y: 3 },
      target: { x: 3, y: 0 },
      obstacles: [
        { x: 1, y: 3, type: "rock" },
        { x: 1, y: 1, type: "puddle" },
        { x: 2, y: 1, type: "rock" },
      ],
      items: [],
      maxCommands: 8,
      initialCommands: [],
      promptText: "Engellerin arasından kıvrılarak hedefe ilerle!",
    },
    // Seviye 5: Bitişin önü kısmen kapalı (U dönüşü)
    {
      level: 5,
      gridSize: 4,
      start: { x: 0, y: 3 },
      target: { x: 1, y: 1 },
      obstacles: [
        { x: 1, y: 2, type: "rock" },
        { x: 0, y: 1, type: "puddle" },
        { x: 2, y: 2, type: "rock" },
      ],
      items: [],
      maxCommands: 8,
      initialCommands: [],
      promptText: "Bayrağın girişi nerede? Açık olan kapıyı bul!",
    },
    // Seviye 6: 5x5 Izgara, merkezi blokaj
    {
      level: 6,
      gridSize: 5,
      start: { x: 0, y: 4 },
      target: { x: 4, y: 2 },
      obstacles: [
        { x: 1, y: 3, type: "rock" },
        { x: 2, y: 3, type: "rock" },
        { x: 3, y: 3, type: "puddle" },
      ],
      items: [],
      maxCommands: 9,
      initialCommands: [],
      promptText: "Geniş labirent! Yatay engeli aşmak için açık yolu bul.",
    },
    // Seviye 7: Zikzak rota
    {
      level: 7,
      gridSize: 5,
      start: { x: 0, y: 4 },
      target: { x: 4, y: 0 },
      obstacles: [
        { x: 1, y: 4, type: "rock" },
        { x: 1, y: 2, type: "rock" },
        { x: 2, y: 2, type: "puddle" },
        { x: 3, y: 2, type: "rock" },
        { x: 3, y: 1, type: "rock" },
      ],
      items: [],
      maxCommands: 10,
      initialCommands: [],
      promptText: "Dar koridorlardan dikkatle süzül!",
    },
    // Seviye 8: Bitiş karesini 2 yönden kapatan L-engel
    {
      level: 8,
      gridSize: 5,
      start: { x: 2, y: 4 },
      target: { x: 4, y: 0 },
      obstacles: [
        { x: 4, y: 1, type: "rock" },
        { x: 3, y: 0, type: "rock" },
        { x: 2, y: 2, type: "puddle" },
        { x: 3, y: 2, type: "puddle" },
      ],
      items: [],
      maxCommands: 10,
      initialCommands: [],
      promptText: "Bayrağın etrafı çevrili! Tek geçiş noktasını keşfet.",
    },
    // Seviye 9: Labirent kanyonu
    {
      level: 9,
      gridSize: 5,
      start: { x: 0, y: 4 },
      target: { x: 4, y: 4 },
      obstacles: [
        { x: 1, y: 4, type: "rock" },
        { x: 1, y: 3, type: "rock" },
        { x: 1, y: 2, type: "rock" },
        { x: 3, y: 4, type: "rock" },
        { x: 3, y: 3, type: "puddle" },
        { x: 3, y: 2, type: "rock" },
      ],
      items: [],
      maxCommands: 12,
      initialCommands: [],
      promptText: "U şeklindeki labirent vadisinden yukarı tırmanıp geri in!",
    },
    // Seviye 10: Büyük Labirent Finali
    {
      level: 10,
      gridSize: 5,
      start: { x: 0, y: 4 },
      target: { x: 4, y: 0 },
      obstacles: [
        { x: 0, y: 2, type: "rock" },
        { x: 1, y: 2, type: "rock" },
        { x: 2, y: 2, type: "rock" },
        { x: 2, y: 4, type: "puddle" },
        { x: 3, y: 1, type: "rock" },
        { x: 4, y: 1, type: "rock" },
      ],
      items: [],
      maxCommands: 12,
      initialCommands: [],
      promptText: "Büyük labirent meydan okuması! Kayalara çarpmadan yolu tamamla!",
    },
  ],

  hunt: [
    // Seviye 1: Tek Pil
    {
      level: 1,
      gridSize: 4,
      start: { x: 0, y: 3 },
      target: { x: 3, y: 0 },
      obstacles: [],
      items: [{ x: 1, y: 2, type: "battery", id: "b1" }],
      maxCommands: 7,
      initialCommands: [],
      promptText: "Yol üzerindeki enerjiyi alıp bayrağa ilerle!",
    },
    // Seviye 2: Tek Yıldız
    {
      level: 2,
      gridSize: 4,
      start: { x: 0, y: 3 },
      target: { x: 2, y: 0 },
      obstacles: [],
      items: [{ x: 0, y: 1, type: "star", id: "s1" }],
      maxCommands: 6,
      initialCommands: [],
      promptText: "Önce parlayan yıldızı topla, sonra hedefe git!",
    },
    // Seviye 3: 1 Pil + 1 Yıldız
    {
      level: 3,
      gridSize: 4,
      start: { x: 0, y: 3 },
      target: { x: 3, y: 1 },
      obstacles: [{ x: 1, y: 2, type: "rock" }],
      items: [
        { x: 0, y: 1, type: "battery", id: "b1" },
        { x: 2, y: 2, type: "star", id: "s1" },
      ],
      maxCommands: 8,
      initialCommands: [],
      promptText: "Pil ve yıldızı sırayla topla!",
    },
    // Seviye 4: 2 Pil
    {
      level: 4,
      gridSize: 4,
      start: { x: 0, y: 3 },
      target: { x: 3, y: 3 },
      obstacles: [{ x: 1, y: 1, type: "rock" }],
      items: [
        { x: 1, y: 3, type: "battery", id: "b1" },
        { x: 2, y: 0, type: "battery", id: "b2" },
      ],
      maxCommands: 9,
      initialCommands: [],
      promptText: "İki enerji pilini de almayı unutma!",
    },
    // Seviye 5: 2 Yıldız
    {
      level: 5,
      gridSize: 4,
      start: { x: 0, y: 3 },
      target: { x: 3, y: 0 },
      obstacles: [{ x: 2, y: 2, type: "puddle" }],
      items: [
        { x: 0, y: 0, type: "star", id: "s1" },
        { x: 3, y: 2, type: "star", id: "s2" },
      ],
      maxCommands: 9,
      initialCommands: [],
      promptText: "İki parlayan yıldızı da toplayıp bayrağa git!",
    },
    // Seviye 6: 5x5 Izgara, 1 Pil + 2 Yıldız
    {
      level: 6,
      gridSize: 5,
      start: { x: 0, y: 4 },
      target: { x: 4, y: 1 },
      obstacles: [{ x: 2, y: 3, type: "rock" }],
      items: [
        { x: 0, y: 2, type: "battery", id: "b1" },
        { x: 2, y: 1, type: "star", id: "s1" },
        { x: 4, y: 3, type: "star", id: "s2" },
      ],
      maxCommands: 11,
      initialCommands: [],
      promptText: "Tüm enerji kaynaklarını toplayarak rotanı çiz!",
    },
    // Seviye 7: 2 Pil + 1 Yıldız
    {
      level: 7,
      gridSize: 5,
      start: { x: 0, y: 4 },
      target: { x: 4, y: 4 },
      obstacles: [
        { x: 2, y: 4, type: "rock" },
        { x: 2, y: 2, type: "rock" },
      ],
      items: [
        { x: 1, y: 2, type: "battery", id: "b1" },
        { x: 2, y: 0, type: "star", id: "s1" },
        { x: 3, y: 2, type: "battery", id: "b2" },
      ],
      maxCommands: 12,
      initialCommands: [],
      promptText: "Yıldız ve pilleri toplayıp sağ köşeye in!",
    },
    // Seviye 8: 2 Pil + 2 Yıldız
    {
      level: 8,
      gridSize: 5,
      start: { x: 0, y: 4 },
      target: { x: 4, y: 0 },
      obstacles: [{ x: 2, y: 2, type: "puddle" }],
      items: [
        { x: 0, y: 1, type: "star", id: "s1" },
        { x: 2, y: 1, type: "battery", id: "b1" },
        { x: 2, y: 3, type: "battery", id: "b2" },
        { x: 4, y: 3, type: "star", id: "s2" },
      ],
      maxCommands: 13,
      initialCommands: [],
      promptText: "Haritadaki 4 enerji parçasını da eksiksiz topla!",
    },
    // Seviye 9: Engelli rota üstünde 3 Pil
    {
      level: 9,
      gridSize: 5,
      start: { x: 1, y: 4 },
      target: { x: 3, y: 0 },
      obstacles: [
        { x: 1, y: 2, type: "rock" },
        { x: 3, y: 2, type: "rock" },
      ],
      items: [
        { x: 0, y: 3, type: "battery", id: "b1" },
        { x: 2, y: 1, type: "battery", id: "b2" },
        { x: 4, y: 3, type: "battery", id: "b3" },
      ],
      maxCommands: 14,
      initialCommands: [],
      promptText: "Kayalara çarpmadan tüm pilleri topla!",
    },
    // Seviye 10: Enerji Şampiyonu
    {
      level: 10,
      gridSize: 5,
      start: { x: 0, y: 4 },
      target: { x: 2, y: 2 },
      obstacles: [
        { x: 1, y: 3, type: "puddle" },
        { x: 3, y: 3, type: "puddle" },
        { x: 1, y: 1, type: "rock" },
        { x: 3, y: 1, type: "rock" },
      ],
      items: [
        { x: 0, y: 0, type: "star", id: "s1" },
        { x: 4, y: 0, type: "star", id: "s2" },
        { x: 4, y: 4, type: "battery", id: "b1" },
      ],
      maxCommands: 15,
      initialCommands: [],
      promptText: "Büyük final! Dış köşelerdeki enerjileri alıp merkeze dön!",
    },
  ],

  fixer: [
    // Seviye 1: 1 Fazla veya yanlış yön
    {
      level: 1,
      gridSize: 4,
      start: { x: 0, y: 3 },
      target: { x: 0, y: 1 },
      obstacles: [],
      items: [],
      maxCommands: 4,
      initialCommands: ["UP", "RIGHT", "UP"],
      promptText: "Robot hedefe ulaşamıyor. Kodu çalıştır, incele ve hatayı düzelt!",
    },
    // Seviye 2: Sağa dönmesi gerekirken sola dönmüş
    {
      level: 2,
      gridSize: 4,
      start: { x: 0, y: 3 },
      target: { x: 2, y: 2 },
      obstacles: [],
      items: [],
      maxCommands: 5,
      initialCommands: ["UP", "LEFT", "RIGHT"],
      promptText: "Dizilimde yanlış bir ok var. Robotu izle ve hatayı bul!",
    },
    // Seviye 3: Taşa toslayan bir kod
    {
      level: 3,
      gridSize: 4,
      start: { x: 0, y: 3 },
      target: { x: 0, y: 0 },
      obstacles: [{ x: 0, y: 2, type: "rock" }],
      items: [],
      maxCommands: 6,
      initialCommands: ["UP", "UP", "UP"],
      promptText: "Robot engele çarpıyor! Güvenli rotayı sen oluştur.",
    },
    // Seviye 4: Eksik adım
    {
      level: 4,
      gridSize: 4,
      start: { x: 0, y: 3 },
      target: { x: 3, y: 1 },
      obstacles: [],
      items: [],
      maxCommands: 6,
      initialCommands: ["UP", "UP", "RIGHT"],
      promptText: "Robot hedefe yaklaşamadı! Kodları kontrol et.",
    },
    // Seviye 5: Yanlış viraj
    {
      level: 5,
      gridSize: 4,
      start: { x: 1, y: 3 },
      target: { x: 3, y: 1 },
      obstacles: [{ x: 1, y: 1, type: "puddle" }],
      items: [],
      maxCommands: 6,
      initialCommands: ["UP", "UP", "RIGHT", "RIGHT"],
      promptText: "Robot suya düşüyor! Hangi ok yanlış yerleştirilmiş?",
    },
    // Seviye 6: 5x5 Izgara
    {
      level: 6,
      gridSize: 5,
      start: { x: 0, y: 4 },
      target: { x: 3, y: 2 },
      obstacles: [{ x: 1, y: 3, type: "rock" }],
      items: [],
      maxCommands: 8,
      initialCommands: ["UP", "RIGHT", "UP", "RIGHT", "DOWN"],
      promptText: "Robotun yolu karıştı. Kodları dikkatle inceleyip düzelt!",
    },
    // Seviye 7: Ters yön oku
    {
      level: 7,
      gridSize: 5,
      start: { x: 2, y: 4 },
      target: { x: 4, y: 2 },
      obstacles: [{ x: 3, y: 3, type: "rock" }],
      items: [],
      maxCommands: 8,
      initialCommands: ["UP", "LEFT", "UP", "RIGHT", "RIGHT"],
      promptText: "Robot ters yöne gidiyor! Hatalı oku ayıkla.",
    },
    // Seviye 8: Labirentte kayaya çarpış
    {
      level: 8,
      gridSize: 5,
      start: { x: 0, y: 4 },
      target: { x: 4, y: 0 },
      obstacles: [
        { x: 2, y: 4, type: "rock" },
        { x: 2, y: 2, type: "rock" },
      ],
      items: [],
      maxCommands: 9,
      initialCommands: ["UP", "UP", "RIGHT", "RIGHT", "UP"],
      promptText: "Kodu çalıştırıp robotun nerede tıkandığını gör ve düzelt!",
    },
    // Seviye 9: Fazla döngü/adımlar
    {
      level: 9,
      gridSize: 5,
      start: { x: 1, y: 4 },
      target: { x: 3, y: 1 },
      obstacles: [{ x: 2, y: 2, type: "puddle" }],
      items: [],
      maxCommands: 9,
      initialCommands: ["UP", "UP", "UP", "RIGHT", "DOWN", "RIGHT"],
      promptText: "Gereksiz ve yanlış yön oklarını temizle!",
    },
    // Seviye 10: Baş Kodlayıcı Debugging
    {
      level: 10,
      gridSize: 5,
      start: { x: 0, y: 4 },
      target: { x: 4, y: 0 },
      obstacles: [
        { x: 1, y: 3, type: "rock" },
        { x: 3, y: 1, type: "rock" },
      ],
      items: [],
      maxCommands: 10,
      initialCommands: ["UP", "RIGHT", "UP", "RIGHT", "UP", "RIGHT", "UP"],
      promptText: "Büyük hata ayıklama görevi! Kodları test et ve doğru rotayı kur!",
    },
  ],
};