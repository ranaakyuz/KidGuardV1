// src/games/numberLearnData.js

// 🌟 Arka Planlar
export const BG_MENU = require("../../assets/games/number_learn/ui/bg_menu.jpeg");
export const BG_EXPLORE = require("../../assets/games/number_learn/ui/bg_explore.jpeg");
export const BG_QUIZ = require("../../assets/games/number_learn/ui/bg_quiz.jpeg");
export const BG_BASKET = require("../../assets/games/number_learn/ui/bg_basket.jpeg");
export const BG_COOKIE = require("../../assets/games/number_learn/ui/bg_cookie.jpeg");

// 🌟 Sabit UI Nesneleri
export const BASKET_IMG = require("../../assets/games/number_learn/basket/basket_target.png");
export const PLATE_IMG = require("../../assets/games/number_learn/cookies/plate_target.png");
export const BLANK_BLOCK_IMG = require("../../assets/games/number_learn/cookies/block_blank.png");

// 🌟 Rakam Karakterleri (1 - 10)
export const NUMBER_CHARACTERS = [
  { value: 1, name: "Bir", image: require("../../assets/games/number_learn/numbers/num_1.png"), info: "Bu 1 rakamı! Gökyüzünde parlayan tek bir güneş gibi." },
  { value: 2, name: "İki", image: require("../../assets/games/number_learn/numbers/num_2.png"), info: "Bu 2 rakamı! İki gözümüz, iki kulağımız var." },
  { value: 3, name: "Üç", image: require("../../assets/games/number_learn/numbers/num_3.png"), info: "Bu 3 rakamı! Üçgenin üç tane köşesi vardır." },
  { value: 4, name: "Dört", image: require("../../assets/games/number_learn/numbers/num_4.png"), info: "Bu 4 rakamı! Bir masanın dört bacağı olur." },
  { value: 5, name: "Beş", image: require("../../assets/games/number_learn/numbers/num_5.png"), info: "Bu 5 rakamı! Bir elimizde tam beş parmağımız var!" },
  { value: 6, name: "Altı", image: require("../../assets/games/number_learn/numbers/num_6.png"), info: "Bu 6 rakamı! Arıların petekleri altıgen şeklindedir." },
  { value: 7, name: "Yedi", image: require("../../assets/games/number_learn/numbers/num_7.png"), info: "Bu 7 rakamı! Gökkuşağında yedi güzel renk vardır." },
  { value: 8, name: "Sekiz", image: require("../../assets/games/number_learn/numbers/num_8.png"), info: "Bu 8 rakamı! Ahtapotun tam sekiz tane kolu vardır." },
  { value: 9, name: "Dokuz", image: require("../../assets/games/number_learn/numbers/num_9.png"), info: "Bu 9 rakamı! En büyük tek basamaklı sayımız." },
  { value: 10, name: "On", image: require("../../assets/games/number_learn/numbers/num_10.png"), info: "Bu 10 sayısı! İki elimizin toplam on parmağı var!" },
];

// 🌟 Çikolatalı Kurabiyeler (1 - 10)
export const COOKIES = [
  { value: 1, image: require("../../assets/games/number_learn/cookies/cookie_1.png") },
  { value: 2, image: require("../../assets/games/number_learn/cookies/cookie_2.png") },
  { value: 3, image: require("../../assets/games/number_learn/cookies/cookie_3.png") },
  { value: 4, image: require("../../assets/games/number_learn/cookies/cookie_4.png") },
  { value: 5, image: require("../../assets/games/number_learn/cookies/cookie_5.png") },
  { value: 6, image: require("../../assets/games/number_learn/cookies/cookie_6.png") },
  { value: 7, image: require("../../assets/games/number_learn/cookies/cookie_7.png") },
  { value: 8, image: require("../../assets/games/number_learn/cookies/cookie_8.png") },
  { value: 9, image: require("../../assets/games/number_learn/cookies/cookie_9.png") },
  { value: 10, image: require("../../assets/games/number_learn/cookies/cookie_10.png") },
];

// 🌟 Sepet Nesneleri
export const BASKET_ITEMS = [
  { id: "apple", name: "Elma", image: require("../../assets/games/number_learn/basket/item_apple.png") },
  { id: "carrot", name: "Havuç", image: require("../../assets/games/number_learn/basket/item_carrot.png") },
  { id: "star", name: "Yıldız", image: require("../../assets/games/number_learn/basket/item_star.png") },
];

// 🌟 Kategoriler
export const CATEGORIES = [
  {
    id: "explore",
    name: "Sayıları Tanı",
    speakText: "Sayıları öğrenelim!",
    icon: require("../../assets/games/number_learn/ui/icon_cat_explore.png"),
    color: "#f59e0b",
    bg: BG_EXPLORE,
  },
  {
    id: "quiz",
    name: "Sesi Duy & Bul",
    speakText: "Sesi dinle ve doğru rakamı seç!",
    icon: require("../../assets/games/number_learn/ui/icon_cat_quiz.png"),
    color: "#3b82f6",
    bg: BG_QUIZ,
  },
  {
    id: "basket",
    name: "Sepete Topla",
    speakText: "İstenen miktar kadar nesneyi sepete koy!",
    icon: require("../../assets/games/number_learn/ui/icon_cat_basket.png"),
    color: "#10b981",
    bg: BG_BASKET,
  },
  {
    id: "cookie",
    name: "Kurabiye Şöleni",
    speakText: "Çikolataları say ve doğru rakamla eşleştir!",
    icon: require("../../assets/games/number_learn/ui/icon_cat_cookie.png"),
    color: "#ec4899",
    bg: BG_COOKIE,
  },
];

// Karıştırıcı Yardımcı Fonksiyon
const shuffle = (array) => [...array].sort(() => 0.5 - Math.random());

// 🎲 Soru Üretici Fonksiyonu
export const generateQuestionsForCategory = (categoryId) => {
  if (categoryId === "explore") {
    return NUMBER_CHARACTERS.map((num) => ({
      ...num,
      id: `explore_${num.value}`,
    }));
  }

  if (categoryId === "quiz") {
    // 🌟 10 rakamın tamamını karma sırada sor
    const shuffledAll = shuffle(NUMBER_CHARACTERS);
    return shuffledAll.map((target) => {
      const others = shuffle(NUMBER_CHARACTERS.filter((n) => n.value !== target.value)).slice(0, 2);
      const options = shuffle([target, ...others]);

      return {
        id: `quiz_${target.value}`,
        targetValue: target.value,
        targetName: target.name,
        promptText: `Bana ${target.value} rakamını göster!`,
        options: options.map((opt) => ({
          value: opt.value,
          name: opt.name,
          image: opt.image,
          isCorrect: opt.value === target.value,
        })),
      };
    });
  }

  if (categoryId === "basket") {
    // 🌟 1'den 7'ye kadar karma turlar, ekranda hedef sayıdan +3 fazla nesne havuzu
    const targetCounts = shuffle([1, 2, 3, 4, 5, 6, 7]);
    return targetCounts.map((count, idx) => {
      const item = BASKET_ITEMS[idx % BASKET_ITEMS.length];
      const poolCount = count + 3; // Çocuğun sayarak alabilmesi için fazla nesne
      return {
        id: `basket_${idx}`,
        targetCount: count,
        poolCount: poolCount,
        item: item,
        promptText: `Sepete tam ${count} tane ${item.name} koy!`,
      };
    });
  }

  if (categoryId === "cookie") {
    // 🌟 10 Farklı Kurabiye Seviyesi
    const rawRounds = [
      [1, 2, 3],
      [2, 3, 4],
      [3, 4, 5],
      [1, 4, 6],
      [4, 5, 6],
      [2, 5, 7],
      [6, 7, 8],
      [3, 6, 9],
      [7, 8, 9],
      [8, 9, 10],
    ];

    return rawRounds.map((values, rIdx) => {
      // Kurabiyelerin sırasını karıştır
      const shuffledValuesForCookies = shuffle(values);
      const cookieItems = shuffledValuesForCookies.map((v) => COOKIES.find((c) => c.value === v));

      // Blokların sırasını tamamen bağımsız olarak karıştır (Asla aynı sırada gelmezler)
      let shuffledValuesForBlocks = shuffle(values);
      // Şans eseri kurabiyelerle birebir aynı sırada denk gelirse tekrar karıştır
      if (
        shuffledValuesForBlocks.length > 1 &&
        shuffledValuesForBlocks.every((val, index) => val === shuffledValuesForCookies[index])
      ) {
        shuffledValuesForBlocks.reverse();
      }

      const blockItems = shuffledValuesForBlocks.map((v) => ({
        value: v,
        id: `block_${v}_r${rIdx}`,
      }));

      return {
        id: `cookie_round_${rIdx}`,
        promptText: "Kurabiyeleri doğru rakamlarla eşleştir!",
        cookies: cookieItems,
        blocks: blockItems,
      };
    });
  }

  return [];
};