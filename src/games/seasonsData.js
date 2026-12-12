// src/games/seasonsData.js

export const BG_MENU = require("../../assets/games/seasons/backgrounds/bg_menu.jpeg");

// 🌟 OYUNUN 5 ANA MODÜLÜ (Çark Modülü Dahil)
export const SEASONS_CATEGORIES = [
  {
    id: "learn",
    name: "Mevsimleri Tanıyalım",
    speakText: "Mevsimleri Tanıyalım! Kartlara dokun ve keşfet!",
    icon: require("../../assets/games/seasons/ui/icon_learn.png"),
    bg: require("../../assets/games/seasons/backgrounds/bg_tree_meadow.jpeg"),
    color: "#f59e0b",
    isBanner: true,
  },
  {
    id: "wheel", // 🎡 YENİ MODÜL
    name: "Neşeli Mevsim Çarkı",
    speakText: "Neşeli Mevsim Çarkı! Çarkı çevir, gelen mevsimin nesnelerini topla!",
    icon: require("../../assets/games/seasons/ui/icon_turn.png"),
    bg: require("../../assets/games/seasons/backgrounds/bg_çark.jpeg"),
    color: "#5c8af6",
  },
  {
    id: "tree",
    name: "Sihirli Ağaç",
    speakText: "Sihirli Ağaç! Doğayı seç ve ağacın değişimini gör!",
    icon: require("../../assets/games/seasons/ui/icon_tree.png"),
    bg: require("../../assets/games/seasons/backgrounds/bg_tree_meadow.jpeg"),
    color: "#10b981",
  },
  {
    id: "dress",
    name: "Mevsim Gardırobu",
    speakText: "Mevsim Gardırobu! Havaya göre en doğru kıyafetleri seç!",
    icon: require("../../assets/games/seasons/ui/icon_dress.png"),
    bg: require("../../assets/games/seasons/backgrounds/bg_dress_room.jpeg"),
    color: "#f66d3b",
  },
  {
    id: "detective",
    name: "Mevsim Dedektifi",
    speakText: "Mevsim Dedektifi! Nesneye bak, hangi mevsime ait olduğunu bul!",
    icon: require("../../assets/games/seasons/ui/icon_detective.png"),
    bg: require("../../assets/games/seasons/backgrounds/bg_detective_board.jpeg"),
    color: "#3234d5",
  },
];

// 🌸 MODÜL 1: MEVSİMLERİ TANIYALIM
export const LEARN_SEASONS = [
  {
    id: "spring",
    name: "İlkbahar",
    image: require("../../assets/games/seasons/module_1_learn/scene_spring.png"),
    infoText:
      "Uyan doğa, ilkbahar geldi! Kuşlar cıvıldaşır, kelebekler uçar ve her yer mis kokulu çiçeklerle dolar!",
    examples: [
      {
        name: "Lale",
        image: require("../../assets/games/seasons/module_4_detective/det_tulip.png"),
      },
      {
        name: "Kelebek",
        image: require("../../assets/games/seasons/module_4_detective/det_butterfly.png"),
      },
      {
        name: "Papatya",
        image: require("../../assets/games/seasons/module_4_detective/det_daisy.png"),
      },
    ],
  },
  {
    id: "summer",
    name: "Yaz",
    image: require("../../assets/games/seasons/module_1_learn/scene_summer.png"),
    infoText:
      "Sımsıcak pırıl pırıl bir yaz günü! Güneş ışıl ışıl parlar, kumsalda oynar ve nefis dondurmalar yeriz!",
    examples: [
      {
        name: "Dondurma",
        image: require("../../assets/games/seasons/module_4_detective/det_icecream.png"),
      },
      {
        name: "Deniz Topu",
        image: require("../../assets/games/seasons/module_4_detective/det_beachball.png"),
      },
      {
        name: "Karpuz",
        image: require("../../assets/games/seasons/module_4_detective/det_watermelon.png"),
      },
    ],
  },
  {
    id: "autumn",
    name: "Sonbahar",
    image: require("../../assets/games/seasons/module_1_learn/scene_autumn.png"),
    infoText:
      "Rüzgar esiyor, vuuu! Ağaçların yaprakları sararıp dökülür, yağmur çizmelerimizi giyip su birikintilerinde zıplarız!",
    examples: [
      {
        name: "Sarı Yaprak",
        image: require("../../assets/games/seasons/module_4_detective/det_autumn_leaf.png"),
      },
      {
        name: "Palamut",
        image: require("../../assets/games/seasons/module_4_detective/det_acorn.png"),
      },
      {
        name: "Su Birikintisi",
        image: require("../../assets/games/seasons/module_4_detective/det_puddle.png"),
      },
    ],
  },
  {
    id: "winter",
    name: "Kış",
    image: require("../../assets/games/seasons/module_1_learn/scene_winter.png"),
    infoText:
      "Lapa lapa kar yağıyor! Kalın berelerimizi takar, atkımızı sarar ve kocaman neşeli bir kardan adam yaparız!",
    examples: [
      {
        name: "Kardan Adam",
        image: require("../../assets/games/seasons/module_4_detective/det_snowman.png"),
      },
      {
        name: "Kar Tanesi",
        image: require("../../assets/games/seasons/module_4_detective/det_snowflake.png"),
      },
      {
        name: "Kızak",
        image: require("../../assets/games/seasons/module_4_detective/det_sled.png"),
      },
    ],
  },
];

// 🌳 MODÜL 2: SİHİRLİ AĞAÇ
export const TREE_LEVELS = [
  {
    id: "t_lvl_1",
    instruction: "Kar bulutuna dokun, ağaca kar yağsın!",
    initialTree: require("../../assets/games/seasons/module_2_tree/trees/tree_base.png"),
    resultTree: require("../../assets/games/seasons/module_2_tree/trees/tree_winter_snow.png"),
    correctOptionId: "opt_snow",
    successSpeech: "Harika! Ağacımız bembeyaz oldu!",
    options: [
      { id: "opt_snow", name: "Kar Bulutu", image: require("../../assets/games/seasons/module_2_tree/options/opt_snow_cloud.png") },
      { id: "opt_sun", name: "Güneş", image: require("../../assets/games/seasons/module_2_tree/options/opt_summer_sun.png") },
      { id: "opt_rain", name: "Ilık Yağmur", image: require("../../assets/games/seasons/module_2_tree/options/opt_spring_rain.png") },
    ],
  },
  {
    id: "t_lvl_2",
    instruction: "Çiçeklerin açması için yağmura dokun!",
    initialTree: require("../../assets/games/seasons/module_2_tree/trees/tree_base.png"),
    resultTree: require("../../assets/games/seasons/module_2_tree/trees/tree_spring_flowers.png"),
    correctOptionId: "opt_rain",
    successSpeech: "Aferin! Çiçekler açtı!",
    options: [
      { id: "opt_wind", name: "Rüzgar", image: require("../../assets/games/seasons/module_2_tree/options/opt_wind_cloud.png") },
      { id: "opt_rain", name: "Bahar Yağmuru", image: require("../../assets/games/seasons/module_2_tree/options/opt_spring_rain.png") },
      { id: "opt_snow", name: "Kar Bulutu", image: require("../../assets/games/seasons/module_2_tree/options/opt_snow_cloud.png") },
    ],
  },
  {
    id: "t_lvl_3",
    instruction: "Yaprakların parlaması için güneşe dokun!",
    initialTree: require("../../assets/games/seasons/module_2_tree/trees/tree_spring_flowers.png"),
    resultTree: require("../../assets/games/seasons/module_2_tree/trees/tree_summer_green.png"),
    correctOptionId: "opt_sun",
    successSpeech: "Pırıl pırıl yemyeşil bir yaz!",
    options: [
      { id: "opt_sun", name: "Sıcak Güneş", image: require("../../assets/games/seasons/module_2_tree/options/opt_summer_sun.png") },
      { id: "opt_snow", name: "Kar Bulutu", image: require("../../assets/games/seasons/module_2_tree/options/opt_snow_cloud.png") },
      { id: "opt_wind", name: "Rüzgar", image: require("../../assets/games/seasons/module_2_tree/options/opt_wind_cloud.png") },
    ],
  },
  {
    id: "t_lvl_4",
    instruction: "Rüzgar bulutuna dokun, yaprakları uçur!",
    initialTree: require("../../assets/games/seasons/module_2_tree/trees/tree_autumn_leaves.png"),
    resultTree: require("../../assets/games/seasons/module_2_tree/trees/tree_autumn_falling.png"),
    correctOptionId: "opt_wind",
    successSpeech: "Rüzgar esti, yapraklar döküldü!",
    options: [
      { id: "opt_rain", name: "Yağmur", image: require("../../assets/games/seasons/module_2_tree/options/opt_spring_rain.png") },
      { id: "opt_wind", name: "Rüzgar Bulutu", image: require("../../assets/games/seasons/module_2_tree/options/opt_wind_cloud.png") },
      { id: "opt_sun", name: "Güneş", image: require("../../assets/games/seasons/module_2_tree/options/opt_summer_sun.png") },
    ],
  },
  {
    id: "t_lvl_5",
    instruction: "Elmaları seç ve ağaca yerleştir!",
    initialTree: require("../../assets/games/seasons/module_2_tree/trees/tree_summer_green.png"),
    resultTree: require("../../assets/games/seasons/module_2_tree/trees/tree_summer_apples.png"),
    correctOptionId: "opt_apples",
    successSpeech: "Nefis kırmızı elmalar!",
    options: [
      { id: "opt_apples", name: "Elmalar", image: require("../../assets/games/seasons/module_2_tree/options/opt_red_apples.png") },
      { id: "opt_snow_patch", name: "Kar", image: require("../../assets/games/seasons/module_2_tree/options/opt_snow_patch.png") },
      { id: "opt_leaves", name: "Sarı Yapraklar", image: require("../../assets/games/seasons/module_2_tree/options/opt_orange_leaves.png") },
    ],
  },
  {
    id: "t_lvl_6",
    instruction: "Sonbahar için sarı yaprakları seç!",
    initialTree: require("../../assets/games/seasons/module_2_tree/trees/tree_summer_green.png"),
    resultTree: require("../../assets/games/seasons/module_2_tree/trees/tree_autumn_leaves.png"),
    correctOptionId: "opt_leaves",
    successSpeech: "Harika sarı yapraklar!",
    options: [
      { id: "opt_butterflies", name: "Kelebekler", image: require("../../assets/games/seasons/module_2_tree/options/opt_butterflies.png") },
      { id: "opt_leaves", name: "Sarı Yapraklar", image: require("../../assets/games/seasons/module_2_tree/options/opt_orange_leaves.png") },
      { id: "opt_apples", name: "Elmalar", image: require("../../assets/games/seasons/module_2_tree/options/opt_red_apples.png") },
    ],
  },
  {
    id: "t_lvl_7",
    instruction: "Kış için kar ve buzları seç!",
    initialTree: require("../../assets/games/seasons/module_2_tree/trees/tree_base.png"),
    resultTree: require("../../assets/games/seasons/module_2_tree/trees/tree_winter_snow.png"),
    correctOptionId: "opt_snow_patch",
    successSpeech: "Dallara buzlar yerleşti!",
    options: [
      { id: "opt_snow_patch", name: "Buz Sarkıtları", image: require("../../assets/games/seasons/module_2_tree/options/opt_snow_patch.png") },
      { id: "opt_apples", name: "Elmalar", image: require("../../assets/games/seasons/module_2_tree/options/opt_red_apples.png") },
      { id: "opt_butterflies", name: "Kelebekler", image: require("../../assets/games/seasons/module_2_tree/options/opt_butterflies.png") },
    ],
  },
  {
    id: "t_lvl_8",
    instruction: "Dalına kim yuva yapsın?",
    initialTree: require("../../assets/games/seasons/module_2_tree/trees/tree_spring_flowers.png"),
    resultTree: require("../../assets/games/seasons/module_2_tree/trees/tree_spring_nest.png"),
    correctOptionId: "opt_nest",
    successSpeech: "Kuşumuz sıcacık bir yuva kurdu!",
    options: [
      { id: "opt_nest", name: "Kuş Yuvası", image: require("../../assets/games/seasons/module_2_tree/options/opt_bird_nest.png") },
      { id: "opt_squirrel", name: "Sincap", image: require("../../assets/games/seasons/module_2_tree/options/opt_squirrel.png") },
      { id: "opt_snow_patch", name: "Buzlar", image: require("../../assets/games/seasons/module_2_tree/options/opt_snow_patch.png") },
    ],
  },
  {
    id: "t_lvl_9",
    instruction: "Sincap kışın nerede uyusun?",
    initialTree: require("../../assets/games/seasons/module_2_tree/trees/tree_winter_snow.png"),
    resultTree: require("../../assets/games/seasons/module_2_tree/trees/tree_winter_squirrel.png"),
    correctOptionId: "opt_squirrel",
    successSpeech: "İyi uykular tatlı sincap!",
    options: [
      { id: "opt_butterflies", name: "Kelebekler", image: require("../../assets/games/seasons/module_2_tree/options/opt_butterflies.png") },
      { id: "opt_nest", name: "Kuş Yuvası", image: require("../../assets/games/seasons/module_2_tree/options/opt_bird_nest.png") },
      { id: "opt_squirrel", name: "Uykucu Sincap", image: require("../../assets/games/seasons/module_2_tree/options/opt_squirrel.png") },
    ],
  },
  {
    id: "t_lvl_10",
    instruction: "Çiçeklere hangi dostumuz geldi?",
    initialTree: require("../../assets/games/seasons/module_2_tree/trees/tree_spring_flowers.png"),
    resultTree: require("../../assets/games/seasons/module_2_tree/trees/tree_spring_flowers.png"),
    correctOptionId: "opt_butterflies",
    successSpeech: "Kelebekler neşeyle uçuşuyor!",
    options: [
      { id: "opt_butterflies", name: "Kelebekler", image: require("../../assets/games/seasons/module_2_tree/options/opt_butterflies.png") },
      { id: "opt_snow_patch", name: "Kar Tabakası", image: require("../../assets/games/seasons/module_2_tree/options/opt_snow_patch.png") },
      { id: "opt_wind", name: "Rüzgar", image: require("../../assets/games/seasons/module_2_tree/options/opt_wind_cloud.png") },
    ],
  },
];

// 👗 MODÜL 3: MEVSİM GARDIROBU
export const DRESS_UP_LEVELS = [
  {
    id: "dress_winter",
    seasonName: "Kış",
    instruction: "Dışarısı çok soğuk! Çocuğu kışa uygun giydir!",
    charBase: require("../../assets/games/seasons/module_3_dress/characters/char_base.png"),
    charFull: require("../../assets/games/seasons/module_3_dress/characters/char_winter_full.png"),
    steps: [
      {
        partName: "Kafa",
        prompt: "Başına ne takmalıyız?",
        correctId: "c_w_beanie",
        options: [
          { id: "c_w_beanie", name: "Yün Bere", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_winter_beanie.png"), isCorrect: true },
          { id: "c_s_sunhat", name: "Güneş Şapkası", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_summer_sunhat.png"), isCorrect: false },
          { id: "c_sp_cap", name: "Bahar Kasketi", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_spring_cap.png"), isCorrect: false },
        ],
      },
      {
        partName: "Gövde",
        prompt: "Üstüne ne giydirelim?",
        correctId: "c_w_coat",
        options: [
          { id: "c_s_tshirt", name: "Yazlık Tişört", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_summer_tshirt.png"), isCorrect: false },
          { id: "c_w_coat", name: "Kalın Kış Montu", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_winter_coat.png"), isCorrect: true },
          { id: "c_sp_cardigan", name: "Bahar Hırkası", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_spring_cardigan.png"), isCorrect: false },
        ],
      },
      {
        partName: "Ayak & Aksesuar",
        prompt: "Ayaklarına ne giysin?",
        correctId: "c_w_boots",
        options: [
          { id: "c_s_flipflops", name: "Plaj Terliği", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_flipflops.png"), isCorrect: false },
          { id: "c_w_boots", name: "Kar Botu", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_winter_boots.png"), isCorrect: true },
          { id: "c_sp_sneakers", name: "Spor Ayakkabı", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_spring_sneakers.png"), isCorrect: false },
        ],
      },
    ],
  },
  {
    id: "dress_summer",
    seasonName: "Yaz",
    instruction: "Dışarısı sımsıcak! Çocuğu yaz gününe hazırla!",
    charBase: require("../../assets/games/seasons/module_3_dress/characters/char_base.png"),
    charFull: require("../../assets/games/seasons/module_3_dress/characters/char_summer_full.png"),
    steps: [
      {
        partName: "Kafa",
        prompt: "Güneşten korunmak için ne taksın?",
        correctId: "c_s_sunhat",
        options: [
          { id: "c_w_beanie", name: "Yün Bere", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_winter_beanie.png"), isCorrect: false },
          { id: "c_s_sunhat", name: "Hasır Şapka", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_summer_sunhat.png"), isCorrect: true },
          { id: "c_r_hood", name: "Yağmur Başlığı", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_rain_hood.png"), isCorrect: false },
        ],
      },
      {
        partName: "Gövde",
        prompt: "Üstüne ne giydirelim?",
        correctId: "c_s_tshirt",
        options: [
          { id: "c_w_coat", name: "Kalın Mont", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_winter_coat.png"), isCorrect: false },
          { id: "c_r_coat", name: "Yağmurluk", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_raincoat.png"), isCorrect: false },
          { id: "c_s_tshirt", name: "Tişört ve Şort", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_summer_tshirt.png"), isCorrect: true },
        ],
      },
      {
        partName: "Ayak & Aksesuar",
        prompt: "Ayaklarına ne giysin?",
        correctId: "c_s_flipflops",
        options: [
          { id: "c_s_flipflops", name: "Plaj Terliği", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_flipflops.png"), isCorrect: true },
          { id: "c_w_boots", name: "Kar Botu", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_winter_boots.png"), isCorrect: false },
          { id: "c_r_boots", name: "Yağmur Çizmesi", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_rainboots.png"), isCorrect: false },
        ],
      },
    ],
  },
  {
    id: "dress_autumn",
    seasonName: "Sonbahar",
    instruction: "Dışarıda yağmur yağıyor! Çocuğu yağmura hazırla!",
    charBase: require("../../assets/games/seasons/module_3_dress/characters/char_base.png"),
    charFull: require("../../assets/games/seasons/module_3_dress/characters/char_autumn_full.png"),
    steps: [
      {
        partName: "Kafa",
        prompt: "Yağmurda kafasına ne taksın?",
        correctId: "c_r_hood",
        options: [
          { id: "c_r_hood", name: "Yağmur Şapkası", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_rain_hood.png"), isCorrect: true },
          { id: "c_s_sunhat", name: "Güneş Şapkası", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_summer_sunhat.png"), isCorrect: false },
          { id: "c_w_beanie", name: "Yün Bere", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_winter_beanie.png"), isCorrect: false },
        ],
      },
      {
        partName: "Gövde",
        prompt: "Yağmurdan korunmak için ne giysin?",
        correctId: "c_r_coat",
        options: [
          { id: "c_s_tshirt", name: "Yazlık Tişört", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_summer_tshirt.png"), isCorrect: false },
          { id: "c_r_coat", name: "Sarı Yağmurluk", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_raincoat.png"), isCorrect: true },
          { id: "c_sp_cardigan", name: "Bahar Hırkası", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_spring_cardigan.png"), isCorrect: false },
        ],
      },
      {
        partName: "Ayak & Aksesuar",
        prompt: "Su birikintileri için ne giysin?",
        correctId: "c_r_boots",
        options: [
          { id: "c_r_boots", name: "Yağmur Çizmesi", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_rainboots.png"), isCorrect: true },
          { id: "c_s_flipflops", name: "Terlik", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_flipflops.png"), isCorrect: false },
          { id: "c_sp_sneakers", name: "Bez Ayakkabı", image: require("../../assets/games/seasons/module_3_dress/clothes/cloth_spring_sneakers.png"), isCorrect: false },
        ],
      },
    ],
  },
];

// 🔍 MODÜL 4: MEVSİM DEDEKTİFİ
export const SEASON_CHOICES = [
  {
    id: "spring",
    name: "İlkbahar",
    color: "#10b981",
    image: require("../../assets/games/seasons/module_1_learn/scene_spring.png"),
  },
  {
    id: "summer",
    name: "Yaz",
    color: "#f59e0b",
    image: require("../../assets/games/seasons/module_1_learn/scene_summer.png"),
  },
  {
    id: "autumn",
    name: "Sonbahar",
    color: "#f97316",
    image: require("../../assets/games/seasons/module_1_learn/scene_autumn.png"),
  },
  {
    id: "winter",
    name: "Kış",
    color: "#3b82f6",
    image: require("../../assets/games/seasons/module_1_learn/scene_winter.png"),
  },
];

export const DETECTIVE_OBJECT_LEVELS = [
  {
    id: "det_lvl_1",
    itemName: "Kardan Adam",
    itemImage: require("../../assets/games/seasons/module_4_detective/det_snowman.png"),
    correctSeasonId: "winter",
    correctSeasonName: "Kış",
    instruction: "Kardan adam hangi mevsimde yapılır?",
  },
  {
    id: "det_lvl_2",
    itemName: "Külah Dondurma",
    itemImage: require("../../assets/games/seasons/module_4_detective/det_icecream.png"),
    correctSeasonId: "summer",
    correctSeasonName: "Yaz",
    instruction: "Serinletici dondurmayı en çok hangi mevsimde yeriz?",
  },
  {
    id: "det_lvl_3",
    itemName: "Sarı Meşe Yaprağı",
    itemImage: require("../../assets/games/seasons/module_4_detective/det_autumn_leaf.png"),
    correctSeasonId: "autumn",
    correctSeasonName: "Sonbahar",
    instruction: "Ağaçların yaprakları hangi mevsimde sararıp dökülür?",
  },
  {
    id: "det_lvl_4",
    itemName: "Renkli Kelebek",
    itemImage: require("../../assets/games/seasons/module_4_detective/det_butterfly.png"),
    correctSeasonId: "spring",
    correctSeasonName: "İlkbahar",
    instruction: "Çiçekler açınca kelebekler hangi mevsimde uçar?",
  },
  {
    id: "det_lvl_5",
    itemName: "Kar Tanesi",
    itemImage: require("../../assets/games/seasons/module_4_detective/det_snowflake.png"),
    correctSeasonId: "winter",
    correctSeasonName: "Kış",
    instruction: "Gökyüzünden lapa lapa kar hangi mevsimde yağar?",
  },
  {
    id: "det_lvl_6",
    itemName: "Deniz Topu",
    itemImage: require("../../assets/games/seasons/module_4_detective/det_beachball.png"),
    correctSeasonId: "summer",
    correctSeasonName: "Yaz",
    instruction: "Kumsalda deniz topuyla hangi mevsimde oynarız?",
  },
  {
    id: "det_lvl_7",
    itemName: "Meşe Palamudu",
    itemImage: require("../../assets/games/seasons/module_4_detective/det_acorn.png"),
    correctSeasonId: "autumn",
    correctSeasonName: "Sonbahar",
    instruction: "Sincaplar palamutları hangi mevsimde toplar?",
  },
  {
    id: "det_lvl_8",
    itemName: "Pembe Lale",
    itemImage: require("../../assets/games/seasons/module_4_detective/det_tulip.png"),
    correctSeasonId: "spring",
    correctSeasonName: "İlkbahar",
    instruction: "Rengarenk laleler ve papatyalar hangi mevsimde açar?",
  },
  {
    id: "det_lvl_9",
    itemName: "Kızak",
    itemImage: require("../../assets/games/seasons/module_4_detective/det_sled.png"),
    correctSeasonId: "winter",
    correctSeasonName: "Kış",
    instruction: "Karların üzerinde kızakla hangi mevsimde kayarız?",
  },
  {
    id: "det_lvl_10",
    itemName: "Karpuz Dilimi",
    itemImage: require("../../assets/games/seasons/module_4_detective/det_watermelon.png"),
    correctSeasonId: "summer",
    correctSeasonName: "Yaz",
    instruction: "Buz gibi tatlı karpuzu en çok hangi mevsimde yeriz?",
  },
];

// 🎡 YENİ MODÜL 5: NEŞELİ MEVSİM ÇARKI VERİ YAPISI
export const WHEEL_SECTORS = [
  { id: "spring", name: "İlkbahar", color: "#10b981", angle: 0 },
  { id: "summer", name: "Yaz", color: "#f59e0b", angle: 90 },
  { id: "autumn", name: "Sonbahar", color: "#f97316", angle: 180 },
  { id: "winter", name: "Kış", color: "#3b82f6", angle: 270 },
];

export const WHEEL_ITEMS_POOL = {
  spring: [
    { id: "w_tulip", name: "Lale", image: require("../../assets/games/seasons/module_4_detective/det_tulip.png"), seasonId: "spring" },
    { id: "w_butterfly", name: "Kelebek", image: require("../../assets/games/seasons/module_4_detective/det_butterfly.png"), seasonId: "spring" },
    { id: "w_daisy", name: "Papatya", image: require("../../assets/games/seasons/module_4_detective/det_daisy.png"), seasonId: "spring" },
  ],
  summer: [
    { id: "w_icecream", name: "Dondurma", image: require("../../assets/games/seasons/module_4_detective/det_icecream.png"), seasonId: "summer" },
    { id: "w_beachball", name: "Deniz Topu", image: require("../../assets/games/seasons/module_4_detective/det_beachball.png"), seasonId: "summer" },
    { id: "w_watermelon", name: "Karpuz", image: require("../../assets/games/seasons/module_4_detective/det_watermelon.png"), seasonId: "summer" },
  ],
  autumn: [
    { id: "w_leaf", name: "Sarı Yaprak", image: require("../../assets/games/seasons/module_4_detective/det_autumn_leaf.png"), seasonId: "autumn" },
    { id: "w_acorn", name: "Meşe Palamudu", image: require("../../assets/games/seasons/module_4_detective/det_acorn.png"), seasonId: "autumn" },
    { id: "w_puddle", name: "Su Birikintisi", image: require("../../assets/games/seasons/module_4_detective/det_puddle.png"), seasonId: "autumn" },
  ],
  winter: [
    { id: "w_snowman", name: "Kardan Adam", image: require("../../assets/games/seasons/module_4_detective/det_snowman.png"), seasonId: "winter" },
    { id: "w_snowflake", name: "Kar Tanesi", image: require("../../assets/games/seasons/module_4_detective/det_snowflake.png"), seasonId: "winter" },
    { id: "w_sled", name: "Kızak", image: require("../../assets/games/seasons/module_4_detective/det_sled.png"), seasonId: "winter" },
  ],
};

export const generateSeasonWheelLevels = () => {
  const roundSeasons = ["spring", "summer", "autumn", "winter", "summer", "winter"];

  return roundSeasons.map((targetSeasonKey, idx) => {
    const targetSector = WHEEL_SECTORS.find((s) => s.id === targetSeasonKey);

    // Hedef mevsime ait 2 doğru nesne seç
    const correctPool = [...WHEEL_ITEMS_POOL[targetSeasonKey]].sort(() => 0.5 - Math.random());
    const targets = correctPool.slice(0, 2);

    // Diğer mevsimlerden 2 çeldirici nesne seç
    const otherSeasons = Object.keys(WHEEL_ITEMS_POOL).filter((k) => k !== targetSeasonKey);
    const distractors = [];
    otherSeasons.forEach((k) => {
      const randomItem = WHEEL_ITEMS_POOL[k][Math.floor(Math.random() * WHEEL_ITEMS_POOL[k].length)];
      if (distractors.length < 2 && !distractors.some((d) => d.id === randomItem.id)) {
        distractors.push(randomItem);
      }
    });

    const pool = [...targets, ...distractors].sort(() => 0.5 - Math.random());

    return {
      id: `wheel_round_${idx + 1}`,
      roundNumber: idx + 1,
      targetSector,
      targetSeasonId: targetSeasonKey,
      targetSeasonName: targetSector.name,
      targetItemIds: targets.map((t) => t.id),
      pool,
    };
  });
};

export const getQuestionsForSeasonCategory = (catId) => {
  if (catId === "learn") return LEARN_SEASONS;
  if (catId === "wheel") return generateSeasonWheelLevels(); // 👈 Çark
  if (catId === "tree") return TREE_LEVELS;
  if (catId === "dress") return DRESS_UP_LEVELS;
  if (catId === "detective") return DETECTIVE_OBJECT_LEVELS;
  return [];
};