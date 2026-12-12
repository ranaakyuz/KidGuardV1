// src/games/emotionData.js
export const BG_MENU = require("../../assets/games/emotion_face/backgrounds/bg_main.jpeg");

export const EMOTION_ASSETS = {
  ui: {
    icon_main: require("../../assets/games/emotion_face/ui/icon_main.jpeg"),
    badge_main: require("../../assets/games/emotion_face/ui/badge_main.png"),
    detective_glass: require("../../assets/games/emotion_face/ui/detective_glass.png"),
  },
  emotions: {
    happy: require("../../assets/games/emotion_face/emotions/happy.png"),
    sad: require("../../assets/games/emotion_face/emotions/sad.png"),
    angry: require("../../assets/games/emotion_face/emotions/angry.png"),
    surprised: require("../../assets/games/emotion_face/emotions/surprised.png"),
    scared: require("../../assets/games/emotion_face/emotions/scared.png"),
  },
  puzzle: {
    blank_face: require("../../assets/games/emotion_face/puzzle/blank_face.png"),
    eyes: {
      happy: require("../../assets/games/emotion_face/puzzle/eyes/eyes_happy.png"),
      sad: require("../../assets/games/emotion_face/puzzle/eyes/eyes_sad.png"),
      angry: require("../../assets/games/emotion_face/puzzle/eyes/eyes_angry.png"),
      surprised: require("../../assets/games/emotion_face/puzzle/eyes/eyes_surprised.png"),
      scared: require("../../assets/games/emotion_face/puzzle/eyes/eyes_scared.png"),
    },
    mouths: {
      happy: require("../../assets/games/emotion_face/puzzle/mouths/mouth_happy.png"),
      sad: require("../../assets/games/emotion_face/puzzle/mouths/mouth_sad.png"),
      angry: require("../../assets/games/emotion_face/puzzle/mouths/mouth_angry.png"),
      surprised: require("../../assets/games/emotion_face/puzzle/mouths/mouth_surprised.png"),
      scared: require("../../assets/games/emotion_face/puzzle/mouths/mouth_scared.png"),
    },
  },
  characters: {
    rabbit: {
      name: "Tavşan Pamuk",
      happy: require("../../assets/games/emotion_face/characters/rabbit/rabbit_happy.png"),
      sad: require("../../assets/games/emotion_face/characters/rabbit/rabbit_sad.png"),
      angry: require("../../assets/games/emotion_face/characters/rabbit/rabbit_angry.png"),
      surprised: require("../../assets/games/emotion_face/characters/rabbit/rabbit_surprised.png"),
      scared: require("../../assets/games/emotion_face/characters/rabbit/rabbit_scared.png"),
    },
    bear: {
      name: "Ayıcık Bobi",
      happy: require("../../assets/games/emotion_face/characters/bear/bear_happy.png"),
      sad: require("../../assets/games/emotion_face/characters/bear/bear_sad.png"),
      angry: require("../../assets/games/emotion_face/characters/bear/bear_angry.png"),
      surprised: require("../../assets/games/emotion_face/characters/bear/bear_surprised.png"),
      scared: require("../../assets/games/emotion_face/characters/bear/bear_scared.png"),
    },
    cat: {
      name: "Kedicik Mia",
      happy: require("../../assets/games/emotion_face/characters/cat/cat_happy.png"),
      sad: require("../../assets/games/emotion_face/characters/cat/cat_sad.png"),
      angry: require("../../assets/games/emotion_face/characters/cat/cat_angry.png"),
      surprised: require("../../assets/games/emotion_face/characters/cat/cat_surprised.png"),
      scared: require("../../assets/games/emotion_face/characters/cat/cat_scared.png"),
    },
  },
  scenarios: {
    ice_cream: require("../../assets/games/emotion_face/scenarios/scn_ice_cream.png"),
    gift_box: require("../../assets/games/emotion_face/scenarios/scn_gift_box.png"),
    block_tower: require("../../assets/games/emotion_face/scenarios/scn_block_tower.png"),
    shadow_monster: require("../../assets/games/emotion_face/scenarios/scn_shadow_monster.png"),
    birthday_cake: require("../../assets/games/emotion_face/scenarios/scn_birthday_cake.png"),
    thunderstorm: require("../../assets/games/emotion_face/scenarios/scn_thunderstorm.png"),
    jack_in_box: require("../../assets/games/emotion_face/scenarios/scn_jack_in_box.png"),
    flying_balloon: require("../../assets/games/emotion_face/scenarios/scn_flying_balloon.png"),
    playground_swing: require("../../assets/games/emotion_face/scenarios/scn_playground_swing.png"),
    happy_puppy: require("../../assets/games/emotion_face/scenarios/scn_happy_puppy.png"),
  },
  senses: {
    organs: {
      eye: require("../../assets/games/emotion_face/senses/organs/sense_eye.png"),
      ear: require("../../assets/games/emotion_face/senses/organs/sense_ear.png"),
      nose: require("../../assets/games/emotion_face/senses/organs/sense_nose.png"),
      tongue: require("../../assets/games/emotion_face/senses/organs/sense_tongue.png"),
      hand: require("../../assets/games/emotion_face/senses/organs/sense_hand.png"),
    },
    scenarios: {
      hot_soup: require("../../assets/games/emotion_face/senses/scenarios/scn_hot_soup.png"),
      flower_field: require("../../assets/games/emotion_face/senses/scenarios/scn_flower_field.png"),
      fresh_bread: require("../../assets/games/emotion_face/senses/scenarios/scn_fresh_bread.png"),
      ambulance: require("../../assets/games/emotion_face/senses/scenarios/scn_ambulance.png"),
      drum: require("../../assets/games/emotion_face/senses/scenarios/scn_drum.png"),
      singing_bird: require("../../assets/games/emotion_face/senses/scenarios/scn_singing_bird.png"),
      rainbow: require("../../assets/games/emotion_face/senses/scenarios/scn_rainbow.png"),
      night_stars: require("../../assets/games/emotion_face/senses/scenarios/scn_night_stars.png"),
      picture_book: require("../../assets/games/emotion_face/senses/scenarios/scn_picture_book.png"),
      sour_lemon: require("../../assets/games/emotion_face/senses/scenarios/scn_sour_lemon.png"),
      sweet_strawberry: require("../../assets/games/emotion_face/senses/scenarios/scn_sweet_strawberry.png"),
      ice_cream_cone: require("../../assets/games/emotion_face/senses/scenarios/scn_ice_cream_cone.png"),
      soft_pillow: require("../../assets/games/emotion_face/senses/scenarios/scn_soft_pillow.png"),
      hard_wood: require("../../assets/games/emotion_face/senses/scenarios/scn_hard_wood.png"),
      prickly_cactus: require("../../assets/games/emotion_face/senses/scenarios/scn_prickly_cactus.png"),
    },
  },
};

export const CATEGORIES = [
  {
    id: "mirror",
    name: "Duygular Aynası",
    isHero: true,
    color: "#ec4899",
    icon: require("../../assets/games/emotion_face/ui/mod1_mirror_badge.png"),
    bg: require("../../assets/games/emotion_face/backgrounds/bg_mod1.jpeg"),
    speakText: "Duygular Aynası! Yüz ifadelerimizi keşfetmeye hazır mısın?",
  },
  {
    id: "senses_explore",
    name: "Duyu Organlarını Keşfet",
    isHero: true,
    color: "#0d9488",
    icon: require("../../assets/games/emotion_face/ui/mod5_senses_explore_badge.png"),
    bg: require("../../assets/games/emotion_face/backgrounds/bg_mod5.jpeg"),
    speakText:
      "Duyu Organlarını Keşfet! Beş duyu organımızı yakından tanıyalım!",
  },
  {
    id: "story",
    name: "O Nasıl Hisseder?",
    isHero: false,
    color: "#3b82f6",
    icon: require("../../assets/games/emotion_face/ui/mod2_story_badge.png"),
    bg: require("../../assets/games/emotion_face/backgrounds/bg_mod2.jpeg"),
    speakText: "Hikayelerdeki arkadaşlarımızın duygularını tahmin edelim!",
  },
  {
    id: "puzzle",
    name: "Yüzünü Tamamla",
    isHero: false,
    color: "#f59e0b",
    icon: require("../../assets/games/emotion_face/ui/mod3_puzzle_badge.png"),
    bg: require("../../assets/games/emotion_face/backgrounds/bg_mod3.jpeg"),
    speakText: "Gözleri ve ağzı doğru yerleştirip ifadeleri tamamlayalım!",
  },
  {
    id: "detective",
    name: "Duygu Dedektifi",
    isHero: false,
    color: "#8b5cf6",
    icon: require("../../assets/games/emotion_face/ui/mod4_detective_badge.png"),
    bg: require("../../assets/games/emotion_face/backgrounds/bg_mod4.jpeg"),
    speakText: "Dedektif büyütecini al ve gizlenen duyguyu hemen bul!",
  },
  {
    id: "senses_quiz",
    name: "Hangi Duyu Organı?",
    isHero: false,
    color: "#f97316",
    icon: require("../../assets/games/emotion_face/ui/mod6_senses_quiz_badge.png"),
    bg: require("../../assets/games/emotion_face/backgrounds/bg_mod6.jpeg"),
    speakText:
      "Kokuları, sesleri ve tatları hangi duyu organımızla anlarız? Haydi bulalım!",
  },
];

export const BASE_EMOTIONS = [
  {
    id: "happy",
    name: "Mutlu",
    color: "#f59e0b",
    intro:
      "Mutlu! Neşeyle güldüğümüzde yanaklarımız kalkar ve gözlerimiz parlar!",
    feature1Name: "Gözler Güler",
    feature2Name: "Geniş Gülümseme",
    feature3Name: "Neşeli Enerji",
  },
  {
    id: "sad",
    name: "Üzgün",
    color: "#3b82f6",
    intro:
      "Üzgün... Bazen dudaklarımız bükülür ve gözlerimiz yaşarır. Bu çok doğaldır.",
    feature1Name: "Düşük Dudak",
    feature2Name: "Hüzünlü Göz",
    feature3Name: "Sakin Beden",
  },
  {
    id: "angry",
    name: "Kızgın",
    color: "#ef4444",
    intro: "Kızgın! Kaşlarımız çatılır. Derin bir nefes alıp sakinleşebiliriz.",
    feature1Name: "Çatık Kaşlar",
    feature2Name: "Sıkılmış Ağız",
    feature3Name: "Kızarık Yanak",
  },
  {
    id: "surprised",
    name: "Şaşkın",
    color: "#10b981",
    intro:
      "Şaşkın! Beklemediğimiz bir şey olunca gözlerimiz açılır ve ağzımız O olur!",
    feature1Name: "Kocaman Gözler",
    feature2Name: "Yuvarlak Ağız",
    feature3Name: "Kalkık Kaşlar",
  },
  {
    id: "scared",
    name: "Korkmuş",
    color: "#8b5cf6",
    intro:
      "Korkmuş... Bilmediğimiz sesler bizi korkutabilir, sevdiklerimize sarılabiliriz.",
    feature1Name: "Endişeli Bakış",
    feature2Name: "Titreyen Ağız",
    feature3Name: "Hızlı Kalp",
  },
];

export const BASE_SENSES = [
  {
    id: "eye",
    name: "Göz (Görme)",
    shortName: "Göz",
    color: "#3b82f6",
    intro:
      "Gözlerimizle çevremizdeki renkleri, şekilleri, gökkuşağını ve sevdiklerimizi görürüz!",
    feature1Name: "Renkleri Görür",
    feature2Name: "Işığı Fark Eder",
    feature3Name: "Kitap Okuruz",
    exampleImg1: "rainbow",
    exampleImg2: "night_stars",
    exampleImg3: "picture_book",
  },
  {
    id: "ear",
    name: "Kulak (İşitme)",
    shortName: "Kulak",
    color: "#8b5cf6",
    intro:
      "Kulaklarımızla kuşların cıvıltısını, müzik seslerini ve konuşmaları işitiriz!",
    feature1Name: "Sesleri Duyar",
    feature2Name: "Müzik Dinler",
    feature3Name: "Uyarıları Fark Eder",
    exampleImg1: "singing_bird",
    exampleImg2: "drum",
    exampleImg3: "ambulance",
  },
  {
    id: "nose",
    name: "Burun (Koklama)",
    shortName: "Burun",
    color: "#10b981",
    intro:
      "Burnumuzla mis gibi çiçek kokularını, sıcak çorbayı ve taze kurabiyeleri koklarız!",
    feature1Name: "Kokuları Alır",
    feature2Name: "Çiçekleri Koklar",
    feature3Name: "Nefes Alırız",
    exampleImg1: "flower_field",
    exampleImg2: "hot_soup",
    exampleImg3: "fresh_bread",
  },
  {
    id: "tongue",
    name: "Dil (Tatma)",
    shortName: "Dil",
    color: "#ec4899",
    intro:
      "Dilimizle yiyeceklerin tatlı, ekşi, tuzlu veya acı lezzetlerini tadarız!",
    feature1Name: "Tatları Anlar",
    feature2Name: "Tatlı ve Ekşi",
    feature3Name: "Lezzetleri Seçer",
    exampleImg1: "sweet_strawberry",
    exampleImg2: "sour_lemon",
    exampleImg3: "ice_cream_cone",
  },
  {
    id: "hand",
    name: "El ve Deri (Dokunma)",
    shortName: "El",
    color: "#f97316",
    intro:
      "Ellerimiz ve derimizle dokunarak nesnelerin yumuşak, sert, sıcak veya soğuk olduğunu hissederiz!",
    feature1Name: "Yumuşak ve Sert",
    feature2Name: "Sıcak ve Soğuk",
    feature3Name: "Dokunarak Hisseder",
    exampleImg1: "soft_pillow",
    exampleImg2: "hard_wood",
    exampleImg3: "prickly_cactus",
  },
];

const RAW_SCENARIOS = [
  {
    id: "scn_1",
    image: EMOTION_ASSETS.scenarios.ice_cream,
    promptText: "Dondurmam yere düştü! Sence şimdi nasıl hissediyorum?",
    targetEmotion: "sad",
    feedback: "Tebrikler! Dondurması düşünce herkes biraz üzgün hisseder.",
    options: ["sad", "happy", "angry"],
  },
  {
    id: "scn_2",
    image: EMOTION_ASSETS.scenarios.gift_box,
    promptText: "Kutudan aniden sürpriz hediyeler fırladı! Nasıl hissettim?",
    targetEmotion: "surprised",
    feedback: "Harikasın! Beklenmedik sürprizler bizi çok şaşırtır!",
    options: ["surprised", "scared", "sad"],
  },
  {
    id: "scn_3",
    image: EMOTION_ASSETS.scenarios.block_tower,
    promptText:
      "Emekle yaptığım kulem bir anda yıkıldı! Sence nasıl hissettim?",
    targetEmotion: "angry",
    feedback: "Doğru bildin! Kule yıkılınca insan biraz kızgın hissedebilir.",
    options: ["angry", "happy", "surprised"],
  },
  {
    id: "scn_4",
    image: EMOTION_ASSETS.scenarios.shadow_monster,
    promptText:
      "Perdenin arkasında tuhaf bir gölge gördüm! Sence nasıl hissediyorum?",
    targetEmotion: "scared",
    feedback: "Bravo! Karanlıkta garip gölgeler bizi korkutabilir.",
    options: ["scared", "happy", "angry"],
  },
  {
    id: "scn_5",
    image: EMOTION_ASSETS.scenarios.birthday_cake,
    promptText:
      "Doğum günü pastamın mumlarını üflüyorum! Sence nasıl hissediyorum?",
    targetEmotion: "happy",
    feedback: "Harika! Doğum günleri bizi çok mutlu eder!",
    options: ["happy", "sad", "scared"],
  },
  {
    id: "scn_6",
    image: EMOTION_ASSETS.scenarios.thunderstorm,
    promptText: "Dışarıda gürültülü bir şimşek çaktı! Sence nasıl hissettim?",
    targetEmotion: "scared",
    feedback: "Tebrikler! Şimşek sesi duyunca biraz korkabiliriz.",
    options: ["scared", "happy", "surprised"],
  },
  {
    id: "scn_7",
    image: EMOTION_ASSETS.scenarios.jack_in_box,
    promptText:
      "Kutudan bir anda yaylı oyuncak fırladı! Sence nasıl hissettim?",
    targetEmotion: "surprised",
    feedback: "Doğru tahmin! Aniden çıkan oyuncaklar bizi şaşırtır!",
    options: ["surprised", "sad", "angry"],
  },
  {
    id: "scn_8",
    image: EMOTION_ASSETS.scenarios.flying_balloon,
    promptText:
      "Kırmızı balonum gökyüzüne uçup gitti... Sence nasıl hissediyorum?",
    targetEmotion: "sad",
    feedback: "Harikasın! Sevdiğimiz bir şey uçup gidince üzülebiliriz.",
    options: ["sad", "happy", "scared"],
  },
  {
    id: "scn_9",
    image: EMOTION_ASSETS.scenarios.playground_swing,
    promptText: "Tam sıram gelmişken biri önüme geçti! Sence nasıl hissettim?",
    targetEmotion: "angry",
    feedback: "Çok doğru! Haksızlık olunca insan biraz kızgın hissedebilir.",
    options: ["angry", "surprised", "scared"],
  },
  {
    id: "scn_10",
    image: EMOTION_ASSETS.scenarios.happy_puppy,
    promptText:
      "Sevimli yavru köpek sevinçle bana koştu! Sence nasıl hissediyorum?",
    targetEmotion: "happy",
    feedback: "Bravo! Tatlı bir köpekle oynamak insanı çok mutlu yapar!",
    options: ["happy", "sad", "angry"],
  },
];

const RAW_SENSE_SCENARIOS = [
  // 👃 Koklama (Burun)
  {
    id: "sns_1",
    image: EMOTION_ASSETS.senses.scenarios.hot_soup,
    promptText:
      "Hımmm, mutfaktan mis gibi sıcak çorba kokusu geliyor! Bunu hangi duyu organımızla algılarız?",
    targetSense: "nose",
    feedback: "Harikasın! Mis gibi kokuları burnumuzla alırız.",
    options: ["nose", "ear", "eye"],
  },
  {
    id: "sns_2",
    image: EMOTION_ASSETS.senses.scenarios.flower_field,
    promptText:
      "Bahçedeki rengarenk çiçeklerin harika kokusunu hangi duyu organımızla hissederiz?",
    targetSense: "nose",
    feedback: "Tebrikler! Çiçeklerin güzel kokusunu burnumuzla duyarız.",
    options: ["nose", "tongue", "hand"],
  },
  {
    id: "sns_3",
    image: EMOTION_ASSETS.senses.scenarios.fresh_bread,
    promptText:
      "Fırından yeni çıkmış sıcacık kurabiyelerin kokusunu hangi duyu organımızla alırız?",
    targetSense: "nose",
    feedback: "Bravo! Lezzetli kurabiye kokularını burnumuzla fark ederiz.",
    options: ["nose", "eye", "ear"],
  },
  // 👂 İşitme (Kulak)
  {
    id: "sns_4",
    image: EMOTION_ASSETS.senses.scenarios.ambulance,
    promptText:
      "Dii-duu! Yoldan geçen ambulansın yüksek siren sesini hangi duyu organımızla duyarız?",
    targetSense: "ear",
    feedback: "Çok doğru! Çevremizdeki sesleri kulağımızla işitiriz.",
    options: ["ear", "nose", "tongue"],
  },
  {
    id: "sns_5",
    image: EMOTION_ASSETS.senses.scenarios.drum,
    promptText:
      "Güm güm güm! Çalınan davulun ritmini ve sesini hangi duyu organımızla algılarız?",
    targetSense: "ear",
    feedback: "Süpersin! Davulun sesini kulağımızla duyarız.",
    options: ["ear", "hand", "eye"],
  },
  {
    id: "sns_6",
    image: EMOTION_ASSETS.senses.scenarios.singing_bird,
    promptText:
      "Cik cik cik! Ağaçtaki minik kuşun neşeli şarkısını hangi duyu organımızla dinleriz?",
    targetSense: "ear",
    feedback: "Harika bildin! Kuşların cıvıltısını kulağımızla işitiriz.",
    options: ["ear", "nose", "hand"],
  },
  // 👀 Görme (Göz)
  {
    id: "sns_7",
    image: EMOTION_ASSETS.senses.scenarios.rainbow,
    promptText:
      "Yağmurdan sonra gökyüzünde çıkan rengarenk gökkuşağını hangi duyu organımızla fark ederiz?",
    targetSense: "eye",
    feedback: "Bravo! Renkleri ve gökkuşağını gözlerimizle görürüz.",
    options: ["eye", "ear", "nose"],
  },
  {
    id: "sns_8",
    image: EMOTION_ASSETS.senses.scenarios.night_stars,
    promptText:
      "Gece gökyüzünde parlayan ayı ve yıldızları hangi duyu organımızla izleriz?",
    targetSense: "eye",
    feedback: "Tebrikler! Parlayan yıldızları gözlerimizle görürüz.",
    options: ["eye", "tongue", "hand"],
  },
  {
    id: "sns_9",
    image: EMOTION_ASSETS.senses.scenarios.picture_book,
    promptText:
      "Masal kitabının sayfalarındaki renkli resimleri hangi duyu organımızla inceleriz?",
    targetSense: "eye",
    feedback: "Çok doğru! Kitaptaki resimleri gözlerimizle görürüz.",
    options: ["eye", "ear", "tongue"],
  },
  // 👅 Tatma (Dil)
  {
    id: "sns_10",
    image: EMOTION_ASSETS.senses.scenarios.sour_lemon,
    promptText:
      "Limonun ne kadar ekşi olduğunu hangi duyu organımızla anlarız?",
    targetSense: "tongue",
    feedback: "Harikasın! Yiyeceklerin ekşi tadını dilimizle alırız.",
    options: ["tongue", "nose", "eye"],
  },
  {
    id: "sns_11",
    image: EMOTION_ASSETS.senses.scenarios.sweet_strawberry,
    promptText:
      "Kıpkırmızı çileğin tatlı lezzetini hangi duyu organımızla hissederiz?",
    targetSense: "tongue",
    feedback: "Bravo! Tatlı yiyeceklerin tadını dilimizle anlarız.",
    options: ["tongue", "ear", "hand"],
  },
  {
    id: "sns_12",
    image: EMOTION_ASSETS.senses.scenarios.ice_cream_cone,
    promptText:
      "Külahdaki çilekli ve vanilyalı dondurmanın lezzetini hangi duyu organımızla tadarız?",
    targetSense: "tongue",
    feedback: "Süpersin! Dondurmanın nefis tadını dilimizle alırız.",
    options: ["tongue", "nose", "ear"],
  },
  // ✋ Dokunma (El)
  {
    id: "sns_13",
    image: EMOTION_ASSETS.senses.scenarios.soft_pillow,
    promptText:
      "Bulut gibi yumuşacık bir yastığa dokunduğumuzda yumuşaklığını hangi duyu organımızla hissederiz?",
    targetSense: "hand",
    feedback:
      "Çok doğru! Eşyaların yumuşak olduğunu elimizle dokunarak anlarız.",
    options: ["hand", "eye", "ear"],
  },
  {
    id: "sns_14",
    image: EMOTION_ASSETS.senses.scenarios.hard_wood,
    promptText:
      "Bu odun parçasının ne kadar sert ve pürüzlü olduğunu hangi duyu organımızla fark ederiz?",
    targetSense: "hand",
    feedback:
      "Tebrikler! Sert ve pürüzlü yüzeyleri elimizle dokunarak hissederiz.",
    options: ["hand", "nose", "tongue"],
  },
  {
    id: "sns_15",
    image: EMOTION_ASSETS.senses.scenarios.prickly_cactus,
    promptText:
      "Kaktüsün sivri dikenleri olduğunu dokunduğumuzda hangi duyu organımızla anlarız?",
    targetSense: "hand",
    feedback:
      "Harika bildin! Nesnelerin sivri veya yumuşak olduğunu elimizle dokunarak anlarız.",
    options: ["hand", "ear", "eye"],
  },
];

export const generateQuestionsForCategory = (catId) => {
  if (catId === "mirror") {
    return BASE_EMOTIONS.map((emo) => ({
      id: emo.id,
      name: emo.name,
      intro: emo.intro,
      characterImg: EMOTION_ASSETS.emotions[emo.id],
      feature1Name: emo.feature1Name,
      feature2Name: emo.feature2Name,
      feature3Name: emo.feature3Name,
      feature1Img: EMOTION_ASSETS.puzzle.eyes[emo.id],
      feature2Img: EMOTION_ASSETS.puzzle.mouths[emo.id],
      feature3Img: EMOTION_ASSETS.ui.badge_main,
    }));
  }

  if (catId === "senses_explore") {
    return BASE_SENSES.map((sns) => ({
      id: sns.id,
      name: sns.name,
      intro: sns.intro,
      characterImg: EMOTION_ASSETS.senses.organs[sns.id],
      feature1Name: sns.feature1Name,
      feature2Name: sns.feature2Name,
      feature3Name: sns.feature3Name,
      feature1Img: EMOTION_ASSETS.senses.scenarios[sns.exampleImg1],
      feature2Img: EMOTION_ASSETS.senses.scenarios[sns.exampleImg2],
      feature3Img: EMOTION_ASSETS.senses.scenarios[sns.exampleImg3],
    }));
  }

  if (catId === "story") {
    return RAW_SCENARIOS.map((item) => ({
      id: item.id,
      promptText: item.promptText,
      feedback: item.feedback,
      targetImg: item.image,
      targetName: "Olay Anı",
      options: item.options.map((optId) => {
        const emo = BASE_EMOTIONS.find((e) => e.id === optId);
        return {
          id: optId,
          name: emo.name,
          image: EMOTION_ASSETS.emotions[optId],
          isCorrect: optId === item.targetEmotion,
        };
      }),
    }));
  }

  if (catId === "senses_quiz") {
    // 15 soruyu peş peşe aynı duyu organı (targetSense) gelmeyecek şekilde rastgele diz
    let ordered = [];
    for (let attempt = 0; attempt < 50; attempt++) {
      const pool = [...RAW_SENSE_SCENARIOS].sort(() => 0.5 - Math.random());
      const result = [];
      let prevSense = null;

      while (pool.length > 0) {
        const idx = pool.findIndex((item) => item.targetSense !== prevSense);
        if (idx === -1) break;
        const [picked] = pool.splice(idx, 1);
        result.push(picked);
        prevSense = picked.targetSense;
      }

      if (result.length === RAW_SENSE_SCENARIOS.length) {
        ordered = result;
        break;
      }
    }

    // Teorik olarak 50 denemede tam yerleşim sağlanamazsa güvenli yedek
    if (ordered.length === 0) {
      ordered = [...RAW_SENSE_SCENARIOS].sort(() => 0.5 - Math.random());
    }

    return ordered.map((item) => ({
      id: item.id,
      promptText: item.promptText,
      feedback: item.feedback,
      targetImg: item.image,
      targetName: "Duyu Durumu",
      options: [...item.options]
        .sort(() => 0.5 - Math.random())
        .map((optId) => {
          const sns = BASE_SENSES.find((s) => s.id === optId);
          return {
            id: optId,
            name: sns.shortName,
            image: EMOTION_ASSETS.senses.organs[optId],
            isCorrect: optId === item.targetSense,
          };
        }),
    }));
  }

  if (catId === "puzzle") {
    return BASE_EMOTIONS.map((emo) => {
      const distractors = BASE_EMOTIONS.filter((e) => e.id !== emo.id).sort(
        () => 0.5 - Math.random(),
      );

      const eyeOptions = [
        {
          id: emo.id,
          image: EMOTION_ASSETS.puzzle.eyes[emo.id],
          isCorrect: true,
        },
        {
          id: distractors[0].id,
          image: EMOTION_ASSETS.puzzle.eyes[distractors[0].id],
          isCorrect: false,
        },
        {
          id: distractors[1].id,
          image: EMOTION_ASSETS.puzzle.eyes[distractors[1].id],
          isCorrect: false,
        },
      ].sort(() => 0.5 - Math.random());

      const mouthOptions = [
        {
          id: emo.id,
          image: EMOTION_ASSETS.puzzle.mouths[emo.id],
          isCorrect: true,
        },
        {
          id: distractors[0].id,
          image: EMOTION_ASSETS.puzzle.mouths[distractors[0].id],
          isCorrect: false,
        },
        {
          id: distractors[1].id,
          image: EMOTION_ASSETS.puzzle.mouths[distractors[1].id],
          isCorrect: false,
        },
      ].sort(() => 0.5 - Math.random());

      return {
        id: emo.id,
        name: emo.name,
        color: emo.color,
        promptEyes: `Hadi ${emo.name.toUpperCase()} bir yüz yapalım! Önce ${emo.name} gözleri yerleştir.`,
        promptMouth: `Harika! Şimdi de ${emo.name} ağzı yerleştir.`,
        feedback: `Yaşasın! İşte kocaman ${emo.name} bir yüz tamamlandı!`,
        eyeOptions,
        mouthOptions,
      };
    });
  }

  if (catId === "detective") {
    const chars = ["rabbit", "bear", "cat"];
    return BASE_EMOTIONS.map((emo, index) => {
      const targetChar = chars[index % chars.length];
      const otherChar1 = chars[(index + 1) % chars.length];
      const otherChar2 = chars[(index + 2) % chars.length];
      const otherEmos = BASE_EMOTIONS.filter((e) => e.id !== emo.id).sort(
        () => 0.5 - Math.random(),
      );

      return {
        id: emo.id,
        promptText: `Dedektif aranıyor! Kim ${emo.name.toUpperCase()} görünüyor?`,
        feedback: `Bravo dedektif! ${emo.name} arkadaşımızı buldun!`,
        targetImg: EMOTION_ASSETS.ui.detective_glass,
        targetName: "Hedef İfade",
        options: [
          {
            id: emo.id,
            name: EMOTION_ASSETS.characters[targetChar].name,
            image: EMOTION_ASSETS.characters[targetChar][emo.id],
            isCorrect: true,
          },
          {
            id: otherEmos[0].id,
            name: EMOTION_ASSETS.characters[otherChar1].name,
            image: EMOTION_ASSETS.characters[otherChar1][otherEmos[0].id],
            isCorrect: false,
          },
          {
            id: otherEmos[1].id,
            name: EMOTION_ASSETS.characters[otherChar2].name,
            image: EMOTION_ASSETS.characters[otherChar2][otherEmos[1].id],
            isCorrect: false,
          },
        ].sort(() => 0.5 - Math.random()),
      };
    });
  }

  return [];
};
