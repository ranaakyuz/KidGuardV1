// src/games/wasteSortingData.js

export const BG_WASTE_MENU = require("../../assets/games/waste_sorting/backgrounds/bg_main.jpeg");

export const WASTE_CATEGORIES = [
  {
    id: "learn_waste",
    name: "Kutuları Tanıyalım",
    speakText: "Kutuları Tanıyalım! Geri dönüşüm kutularını ve hangi atıkların nereye gideceğini keşfet!",
    icon: require("../../assets/games/waste_sorting/ui/badge_learn.png"),
    bg: require("../../assets/games/waste_sorting/backgrounds/bg_learn.jpeg"),
    color: "#10b981",
    isHero: true,
  },
  {
    id: "basic_sorting",
    name: "Temel Ayrıştırma",
    speakText: "Temel Ayrıştırma! Kağıt, plastik ve cam atıkları doğru kutularına sürükle!",
    icon: require("../../assets/games/waste_sorting/ui/badge_mod1.png"),
    bg: require("../../assets/games/waste_sorting/backgrounds/bg_sorting.jpeg"),
    color: "#0284c7",
  },
  {
    id: "special_waste",
    name: "Özel Atıklar",
    speakText: "Özel Atıklar! Organik meyve çöplerini ve tehlikeli pilleri doğru kutuya gönder!",
    icon: require("../../assets/games/waste_sorting/ui/badge_mod2.png"),
    bg: require("../../assets/games/waste_sorting/backgrounds/bg_sorting.jpeg"),
    color: "#ef4444",
  },
  {
    id: "inspect_waste",
    name: "Kirli - Temiz Dedektifi",
    speakText: "Kirli ve Temiz Dedektifi! Yağlı ve kirli çöpleri incele, geri dönüşebilir mi karar ver!",
    icon: require("../../assets/games/waste_sorting/ui/badge_mod3.png"),
    bg: require("../../assets/games/waste_sorting/backgrounds/bg_inspect.jpeg"),
    color: "#8b5cf6",
  },
  {
    id: "conveyor_rush",
    name: "Konveyör Hız Testi",
    speakText: "Konveyör Hız Testi! Akan banttaki atıkları kaçırmadan kutularına hızla yerleştir!",
    icon: require("../../assets/games/waste_sorting/ui/badge_mod4.png"),
    bg: require("../../assets/games/waste_sorting/backgrounds/bg_conveyor.jpeg"),
    color: "#f59e0b",
  },
];

export const WASTE_BINS = {
  paper: {
    id: "paper",
    name: "Kağıt Kutusu",
    color: "#0284c7",
    image: require("../../assets/games/waste_sorting/bins/bin_paper.png"),
    desc: "Ağaçları korumak için kuru kağıt, gazete ve kartonları bana at!",
  },
  plastic: {
    id: "plastic",
    name: "Plastik Kutusu",
    color: "#eab308",
    image: require("../../assets/games/waste_sorting/bins/bin_plastic.png"),
    desc: "Denizleri ve doğayı korumak için pet şişe ve plastikleri bana at!",
  },
  glass: {
    id: "glass",
    name: "Cam Kutusu",
    color: "#10b981",
    image: require("../../assets/games/waste_sorting/bins/bin_glass.png"),
    desc: "Sonsuz kez eriyip yenilenen cam kavanoz ve şişeleri bana at!",
  },
  organic: {
    id: "organic",
    name: "Organik Kutu",
    color: "#854d0e",
    image: require("../../assets/games/waste_sorting/bins/bin_organic.png"),
    desc: "Meyve kabukları ve yemek artıkları toprağa gübre olmak için bana gelir!",
  },
  e_waste: {
    id: "e_waste",
    name: "Pil & Elektronik",
    color: "#ef4444",
    image: require("../../assets/games/waste_sorting/bins/bin_e_waste.png"),
    desc: "Toprağı ve suyu zehirlememek için pilleri ve eski cihazları bana teslim et!",
  },
  trash: {
    id: "trash",
    name: "Genel Çöp",
    color: "#64748b",
    image: require("../../assets/games/waste_sorting/bins/bin_trash.png"),
    desc: "Yağlı, kirli veya geri dönüştürülemeyen atıklar bana atılır!",
  },
};

export const WASTE_ITEMS = {
  paper_newspaper: { id: "paper_newspaper", binId: "paper", name: "Gazete", image: require("../../assets/games/waste_sorting/items/paper_newspaper.png") },
  paper_box: { id: "paper_box", binId: "paper", name: "Karton Koli", image: require("../../assets/games/waste_sorting/items/paper_box.png") },
  paper_book: { id: "paper_book", binId: "paper", name: "Eski Defter", image: require("../../assets/games/waste_sorting/items/paper_book.png") },
  paper_cup: { id: "paper_cup", binId: "paper", name: "Temiz Kağıt Bardak", image: require("../../assets/games/waste_sorting/items/paper_cup.png") },

  plastic_bottle: { id: "plastic_bottle", binId: "plastic", name: "Su Şişesi", image: require("../../assets/games/waste_sorting/items/plastic_bottle.png") },
  plastic_detergent: { id: "plastic_detergent", binId: "plastic", name: "Deterjan Kutusu", image: require("../../assets/games/waste_sorting/items/plastic_detergent.png") },
  plastic_yogurt: { id: "plastic_yogurt", binId: "plastic", name: "Yoğurt Kabı", image: require("../../assets/games/waste_sorting/items/plastic_yogurt.png") },
  plastic_bag: { id: "plastic_bag", binId: "plastic", name: "Plastik Poşet", image: require("../../assets/games/waste_sorting/items/plastic_bag.png") },

  glass_jar: { id: "glass_jar", binId: "glass", name: "Cam Kavanoz", image: require("../../assets/games/waste_sorting/items/glass_jar.png") },
  glass_bottle: { id: "glass_bottle", binId: "glass", name: "Cam Şişe", image: require("../../assets/games/waste_sorting/items/glass_bottle.png") },
  glass_cup: { id: "glass_cup", binId: "glass", name: "Cam Bardak", image: require("../../assets/games/waste_sorting/items/glass_cup.png") },

  organic_apple: { id: "organic_apple", binId: "organic", name: "Elma Koçanı", image: require("../../assets/games/waste_sorting/items/organic_apple.png") },
  organic_banana: { id: "organic_banana", binId: "organic", name: "Muz Kabuğu", image: require("../../assets/games/waste_sorting/items/organic_banana.png") },
  organic_egg: { id: "organic_egg", binId: "organic", name: "Yumurta Kabuğu", image: require("../../assets/games/waste_sorting/items/organic_egg.png") },
  organic_fish: { id: "organic_fish", binId: "organic", name: "Balık Kılçığı", image: require("../../assets/games/waste_sorting/items/organic_fish.png") },

  ewaste_battery: { id: "ewaste_battery", binId: "e_waste", name: "Kalem Pil", image: require("../../assets/games/waste_sorting/items/ewaste_battery.png") },
  ewaste_phone: { id: "ewaste_phone", binId: "e_waste", name: "Eski Telefon", image: require("../../assets/games/waste_sorting/items/ewaste_phone.png") },
  ewaste_bulb: { id: "ewaste_bulb", binId: "e_waste", name: "Yanmış Ampul", image: require("../../assets/games/waste_sorting/items/ewaste_bulb.png") },

  dirty_pizza_box: { id: "dirty_pizza_box", binId: "trash", name: "Yağlı Pizza Kutusu", image: require("../../assets/games/waste_sorting/items/dirty_pizza_box.png"), reason: "Yağlı olduğu için kağıda değil, genel çöpe gitmeli!" },
  dirty_mirror: { id: "dirty_mirror", binId: "trash", name: "Kırık Ayna", image: require("../../assets/games/waste_sorting/items/dirty_mirror.png"), reason: "Aynalar özel kimyasal kaplıdır, normal camla geri dönüştürülemez!" },
  dirty_tissue: { id: "dirty_tissue", binId: "trash", name: "Kullanılmış Peçete", image: require("../../assets/games/waste_sorting/items/dirty_tissue.png"), reason: "Kirli peçeteler geri dönüştürülemez, genel çöpe atılır!" },
};

export const LEARN_CARDS = [
  {
    bin: WASTE_BINS.paper,
    items: [WASTE_ITEMS.paper_newspaper, WASTE_ITEMS.paper_box, WASTE_ITEMS.paper_book, WASTE_ITEMS.paper_cup],
  },
  {
    bin: WASTE_BINS.plastic,
    items: [WASTE_ITEMS.plastic_bottle, WASTE_ITEMS.plastic_detergent, WASTE_ITEMS.plastic_yogurt, WASTE_ITEMS.plastic_bag],
  },
  {
    bin: WASTE_BINS.glass,
    items: [WASTE_ITEMS.glass_jar, WASTE_ITEMS.glass_bottle, WASTE_ITEMS.glass_cup],
  },
  {
    bin: WASTE_BINS.organic,
    items: [WASTE_ITEMS.organic_apple, WASTE_ITEMS.organic_banana, WASTE_ITEMS.organic_egg, WASTE_ITEMS.organic_fish],
  },
  {
    bin: WASTE_BINS.e_waste,
    items: [WASTE_ITEMS.ewaste_battery, WASTE_ITEMS.ewaste_phone, WASTE_ITEMS.ewaste_bulb],
  },
  {
    bin: WASTE_BINS.trash,
    items: [WASTE_ITEMS.dirty_pizza_box, WASTE_ITEMS.dirty_mirror, WASTE_ITEMS.dirty_tissue],
  },
];

export const generateLevelsForCategory = (catId) => {
  const I = WASTE_ITEMS;
  const B = WASTE_BINS;

  if (catId === "basic_sorting") {
    const activeBins = [B.paper, B.plastic, B.glass];
    return [
      { id: 1, items: [I.paper_newspaper], bins: activeBins, prompt: "Gazeteyi doğru kutuya sürükle!" },
      { id: 2, items: [I.plastic_bottle], bins: activeBins, prompt: "Su şişesini doğru kutuya sürükle!" },
      { id: 3, items: [I.glass_jar], bins: activeBins, prompt: "Cam kavanozu doğru kutuya sürükle!" },
      { id: 4, items: [I.paper_box, I.plastic_bag], bins: activeBins, prompt: "Koli ve plastik poşeti kutularına yerleştir!" },
      { id: 5, items: [I.glass_bottle, I.plastic_yogurt], bins: activeBins, prompt: "Cam şişe ve yoğurt kabını doğru kutulara taşı!" },
      { id: 6, items: [I.paper_book, I.glass_cup], bins: activeBins, prompt: "Defter ve cam bardağı kutularına bırak!" },
      { id: 7, items: [I.plastic_detergent, I.paper_cup], bins: activeBins, prompt: "Deterjan kabı ve kağıt bardağı kutularına yerleştir!" },
      { id: 8, items: [I.paper_newspaper, I.plastic_bottle, I.glass_jar], bins: activeBins, prompt: "3 farklı atığı da doğru kutularına ayır!" },
      { id: 9, items: [I.paper_box, I.glass_bottle, I.plastic_yogurt], bins: activeBins, prompt: "Hepsini doğru kutusuna sürükle!" },
      { id: 10, items: [I.paper_book, I.plastic_detergent, I.glass_cup], bins: activeBins, prompt: "Usta Seviye: Bütün temel atıkları ayrıştır!" },
    ];
  }

  if (catId === "special_waste") {
    const activeBins = [B.paper, B.plastic, B.glass, B.organic, B.e_waste];
    return [
      { id: 1, items: [I.organic_apple], bins: activeBins, prompt: "Elma koçanını hangi kutuya atmalıyız?" },
      { id: 2, items: [I.ewaste_battery], bins: activeBins, prompt: "Kalem pili nereye göndermeliyiz?" },
      { id: 3, items: [I.organic_banana], bins: activeBins, prompt: "Muz kabuğunu organik kutuya yerleştir!" },
      { id: 4, items: [I.ewaste_phone], bins: activeBins, prompt: "Eski telefonu e-atık kutusuna sürükle!" },
      { id: 5, items: [I.organic_egg, I.plastic_bottle], bins: activeBins, prompt: "Yumurta kabuğu ve plastik şişeyi ayır!" },
      { id: 6, items: [I.ewaste_bulb, I.glass_jar], bins: activeBins, prompt: "Ampul ile cam kavanozu doğru kutularına bırak!" },
      { id: 7, items: [I.organic_fish, I.paper_newspaper], bins: activeBins, prompt: "Balık kılçığı ve gazeteyi ayrıştır!" },
      { id: 8, items: [I.ewaste_battery, I.organic_banana, I.plastic_detergent], bins: activeBins, prompt: "3 atığı da dikkatlice doğru kutularına taşı!" },
      { id: 9, items: [I.organic_apple, I.ewaste_phone, I.glass_bottle], bins: activeBins, prompt: "Doğayı korumak için hepsini ayrıştır!" },
      { id: 10, items: [I.ewaste_bulb, I.organic_fish, I.paper_box, I.plastic_yogurt], bins: activeBins, prompt: "Muazzam Görev: 4 özel atığı başarıyla kutularına at!" },
    ];
  }

  if (catId === "inspect_waste") {
    const activeBins = [B.paper, B.plastic, B.glass, B.trash];
    return [
      { id: 1, items: [I.dirty_pizza_box], bins: activeBins, prompt: "Yağlı pizza kutusu kağıda atılabilir mi? İncele ve karar ver!" },
      { id: 2, items: [I.paper_box], bins: activeBins, prompt: "Temiz karton koli nereye gider?" },
      { id: 3, items: [I.dirty_tissue], bins: activeBins, prompt: "Kullanılmış kirli peçete geri dönüşür mü?" },
      { id: 4, items: [I.dirty_mirror], bins: activeBins, prompt: "Kırık ayna normal cam kutusuna gider mi?" },
      { id: 5, items: [I.paper_book, I.dirty_pizza_box], bins: activeBins, prompt: "Temiz defteri ve yağlı kutuyu doğru yerlere gönder!" },
      { id: 6, items: [I.glass_cup, I.dirty_mirror], bins: activeBins, prompt: "Cam bardak ve kırık aynayı dikkatlice ayır!" },
      { id: 7, items: [I.plastic_bottle, I.dirty_tissue], bins: activeBins, prompt: "Plastik şişe ile kirli peçeteyi kutularına at!" },
      { id: 8, items: [I.dirty_pizza_box, I.glass_jar, I.paper_newspaper], bins: activeBins, prompt: "İncele: Hangisi genel çöp, hangileri geri dönüşüm?" },
      { id: 9, items: [I.dirty_mirror, I.dirty_tissue, I.plastic_bag], bins: activeBins, prompt: "Kirli ve temiz ayrımını dikkatle yap!" },
      { id: 10, items: [I.dirty_pizza_box, I.paper_box, I.dirty_mirror, I.glass_bottle], bins: activeBins, prompt: "Büyük Dedektif Sınavı: Hepsini hatasız ayır!" },
    ];
  }

  // 🏭 MODÜL 4: KONVEYÖR HIZ TESTİ (Her Seviyede 4-5 Farklı ve Tekrarsız Nesne)
  if (catId === "conveyor_rush") {
    const activeBins = [B.paper, B.plastic, B.glass, B.organic];
    return [
      {
        id: 1,
        items: [I.paper_newspaper, I.plastic_bottle, I.glass_jar, I.organic_apple],
        bins: activeBins,
        prompt: "Banttaki farklı atıkları dikkatlice ait olduğu kutuya fırlat!",
      },
      {
        id: 2,
        items: [I.paper_box, I.plastic_yogurt, I.glass_bottle, I.organic_banana],
        bins: activeBins,
        prompt: "Yeni atıklar akıyor! Hepsini doğru kutularına yerleştir!",
      },
      {
        id: 3,
        items: [I.paper_book, I.plastic_bag, I.glass_cup, I.organic_egg],
        bins: activeBins,
        prompt: "Harika gidiyorsun! Defter, poşet, bardak ve yumurta kabuğunu ayır!",
      },
      {
        id: 4,
        items: [I.paper_cup, I.plastic_detergent, I.glass_jar, I.organic_fish],
        bins: activeBins,
        prompt: "Bant hızlanıyor, atıkları kaçırmadan kutula!",
      },
      {
        id: 5,
        items: [I.paper_newspaper, I.plastic_bottle, I.glass_bottle, I.organic_banana, I.paper_box],
        bins: activeBins,
        prompt: "5 farklı atık akıyor, dikkatle kutularına fırlat!",
      },
      {
        id: 6,
        items: [I.plastic_yogurt, I.glass_cup, I.organic_apple, I.paper_book, I.plastic_bag],
        bins: activeBins,
        prompt: "Hızını koru, çevre şampiyonu olmaya çok az kaldı!",
      },
      {
        id: 7,
        items: [I.paper_cup, I.plastic_detergent, I.glass_jar, I.organic_fish, I.organic_egg],
        bins: activeBins,
        prompt: "Doğayı korumak için banttaki tüm atıkları temizle!",
      },
      {
        id: 8,
        items: [I.paper_box, I.plastic_bottle, I.glass_bottle, I.organic_banana, I.paper_newspaper],
        bins: activeBins,
        prompt: "Usta seviye: Dikkatini topla ve hepsini ayrıştır!",
      },
      {
        id: 9,
        items: [I.plastic_bag, I.paper_book, I.glass_cup, I.organic_apple, I.plastic_detergent],
        bins: activeBins,
        prompt: "Son aşamalara geldik, harika bir refleks göster!",
      },
      {
        id: 10,
        items: [I.paper_newspaper, I.plastic_bottle, I.glass_jar, I.organic_fish, I.paper_box],
        bins: activeBins,
        prompt: "Büyük Fabrika Finali: 5 atığı da eksiksiz kutularına fırlat!",
      },
    ];
  }

  return [];
};