// src/games/shadowMatchData.js

// 📂 KATEGORİ İKONLARI
export const CATEGORIES = [
  {
    id: "fruits",
    name: "Meyveler",
    icon: require("../../assets/games/shadow_match/categories/cat_fruits.png"),
    color: "#f87171",
  },
  {
    id: "vehicles",
    name: "Taşıtlar",
    icon: require("../../assets/games/shadow_match/categories/cat_vehicles.png"),
    color: "#60a5fa",
  },
  {
    id: "animals",
    name: "Hayvanlar",
    icon: require("../../assets/games/shadow_match/categories/cat_animals.png"),
    color: "#4ade80",
  },
  {
    id: "objects",
    name: "Eşyalar",
    icon: require("../../assets/games/shadow_match/categories/cat_objects.png"),
    color: "#c084fc",
  },
  {
    id: "clothes",
    name: "Kıyafetler",
    icon: require("../../assets/games/shadow_match/categories/cat_clothes.png"),
    color: "#f472b6",
  },
  {
    id: "mixed",
    name: "Karma Mod",
    icon: require("../../assets/games/shadow_match/categories/cat_mixed.png"),
    color: "#fbbf24",
  },
];

// 🍎 1. MEYVELER & SEBZELER (10 Adet)
export const FRUITS_ITEMS = [
  { id: "apple", name: "Elma", image: require("../../assets/games/shadow_match/fruits/apple.png") },
  { id: "banana", name: "Muz", image: require("../../assets/games/shadow_match/fruits/banana.png") },
  { id: "strawberry", name: "Çilek", image: require("../../assets/games/shadow_match/fruits/strawberry.png") },
  { id: "orange", name: "Portakal", image: require("../../assets/games/shadow_match/fruits/orange.png") },
  { id: "grapes", name: "Üzüm", image: require("../../assets/games/shadow_match/fruits/grapes.png") },
  { id: "carrot", name: "Havuç", image: require("../../assets/games/shadow_match/fruits/carrot.png") },
  { id: "watermelon", name: "Karpuz", image: require("../../assets/games/shadow_match/fruits/watermelon.png") },
  { id: "pear", name: "Armut", image: require("../../assets/games/shadow_match/fruits/pear.png") },
  { id: "tomato", name: "Domates", image: require("../../assets/games/shadow_match/fruits/tomato.png") },
  { id: "cherry", name: "Kiraz", image: require("../../assets/games/shadow_match/fruits/cherry.png") },
];

// 🚗 2. TAŞITLAR (10 Adet)
export const VEHICLES_ITEMS = [
  { id: "car", name: "Araba", image: require("../../assets/games/shadow_match/vehicles/car.png") },
  { id: "plane", name: "Uçak", image: require("../../assets/games/shadow_match/vehicles/plane.png") },
  { id: "train", name: "Tren", image: require("../../assets/games/shadow_match/vehicles/train.png") },
  { id: "boat", name: "Gemi", image: require("../../assets/games/shadow_match/vehicles/boat.png") },
  { id: "helicopter", name: "Helikopter", image: require("../../assets/games/shadow_match/vehicles/helicopter.png") },
  { id: "bicycle", name: "Bisiklet", image: require("../../assets/games/shadow_match/vehicles/bicycle.png") },
  { id: "bus", name: "Otobüs", image: require("../../assets/games/shadow_match/vehicles/bus.png") },
  { id: "rocket", name: "Roket", image: require("../../assets/games/shadow_match/vehicles/rocket.png") },
  { id: "balloon", name: "Balon", image: require("../../assets/games/shadow_match/vehicles/balloon.png") },
  { id: "tractor", name: "Traktör", image: require("../../assets/games/shadow_match/vehicles/tractor.png") },
];

// 🐶 3. HAYVANLAR (10 Adet)
export const ANIMALS_ITEMS = [
  { id: "puppy", name: "Köpek", image: require("../../assets/games/shadow_match/animals/puppy.png") },
  { id: "kitten", name: "Kedi", image: require("../../assets/games/shadow_match/animals/kitten.png") },
  { id: "bunny", name: "Tavşan", image: require("../../assets/games/shadow_match/animals/bunny.png") },
  { id: "bear", name: "Ayı", image: require("../../assets/games/shadow_match/animals/bear.png") },
  { id: "elephant", name: "Fil", image: require("../../assets/games/shadow_match/animals/elephant.png") },
  { id: "lion", name: "Aslan", image: require("../../assets/games/shadow_match/animals/lion.png") },
  { id: "giraffe", name: "Zürafa", image: require("../../assets/games/shadow_match/animals/giraffe.png") },
  { id: "frog", name: "Kurbağa", image: require("../../assets/games/shadow_match/animals/frog.png") },
  { id: "chick", name: "Civciv", image: require("../../assets/games/shadow_match/animals/chick.png") },
  { id: "panda", name: "Panda", image: require("../../assets/games/shadow_match/animals/panda.png") },
];

// ⏰ 4. GÜNLÜK EŞYALAR (10 Adet)
export const OBJECTS_ITEMS = [
  { id: "clock", name: "Saat", image: require("../../assets/games/shadow_match/objects/clock.png") },
  { id: "lamp", name: "Lamba", image: require("../../assets/games/shadow_match/objects/lamp.png") },
  { id: "scissors", name: "Makas", image: require("../../assets/games/shadow_match/objects/scissors.png") },
  { id: "pencil", name: "Kalem", image: require("../../assets/games/shadow_match/objects/pencil.png") },
  { id: "mug", name: "Kupa", image: require("../../assets/games/shadow_match/objects/mug.png") },
  { id: "umbrella", name: "Şemsiye", image: require("../../assets/games/shadow_match/objects/umbrella.png") },
  { id: "key", name: "Anahtar", image: require("../../assets/games/shadow_match/objects/key.png") },
  { id: "book", name: "Kitap", image: require("../../assets/games/shadow_match/objects/book.png") },
  { id: "toothbrush", name: "Diş Fırçası", image: require("../../assets/games/shadow_match/objects/toothbrush.png") },
  { id: "chair", name: "Sandalye", image: require("../../assets/games/shadow_match/objects/chair.png") },
];

// 👕 5. KIYAFETLER (10 Adet)
export const CLOTHES_ITEMS = [
  { id: "tshirt", name: "Tişört", image: require("../../assets/games/shadow_match/clothes/tshirt.png") },
  { id: "pants", name: "Pantolon", image: require("../../assets/games/shadow_match/clothes/pants.png") },
  { id: "sneaker", name: "Ayakkabı", image: require("../../assets/games/shadow_match/clothes/sneaker.png") },
  { id: "cap", name: "Şapka", image: require("../../assets/games/shadow_match/clothes/cap.png") },
  { id: "socks", name: "Çorap", image: require("../../assets/games/shadow_match/clothes/socks.png") },
  { id: "dress", name: "Elbise", image: require("../../assets/games/shadow_match/clothes/dress.png") },
  { id: "mittens", name: "Eldiven", image: require("../../assets/games/shadow_match/clothes/mittens.png") },
  { id: "beanie", name: "Bere", image: require("../../assets/games/shadow_match/clothes/beanie.png") },
  { id: "jacket", name: "Ceket", image: require("../../assets/games/shadow_match/clothes/jacket.png") },
  { id: "boots", name: "Çizme", image: require("../../assets/games/shadow_match/clothes/boots.png") },
];

// 🎲 OTOMATİK SEVİYE VE 3'LÜ SEÇENEK OLUŞTURUCU
export const generateQuestionsForCategory = (categoryId) => {
  let pool = [];
  let otherPool = [];

  const allItems = [
    ...FRUITS_ITEMS,
    ...VEHICLES_ITEMS,
    ...ANIMALS_ITEMS,
    ...OBJECTS_ITEMS,
    ...CLOTHES_ITEMS,
  ];

  if (categoryId === "fruits") pool = [...FRUITS_ITEMS];
  else if (categoryId === "vehicles") pool = [...VEHICLES_ITEMS];
  else if (categoryId === "animals") pool = [...ANIMALS_ITEMS];
  else if (categoryId === "objects") pool = [...OBJECTS_ITEMS];
  else if (categoryId === "clothes") pool = [...CLOTHES_ITEMS];
  else {
    // Karma mod: tüm havuzdan rastgele 10 tanesini seç
    pool = [...allItems].sort(() => 0.5 - Math.random()).slice(0, 10);
  }

  // Soruları karıştır
  const shuffledPool = [...pool].sort(() => 0.5 - Math.random());

  return shuffledPool.map((targetItem) => {
    // Yanıltıcı seçenek havuzu (aynı kategori içinden veya karma)
    const distractorsPool = (categoryId === "mixed" ? allItems : pool).filter(
      (item) => item.id !== targetItem.id
    );

    // 2 adet yanıltıcı rastgele seç
    const chosenDistractors = [...distractorsPool]
      .sort(() => 0.5 - Math.random())
      .slice(0, 2);

    // 3 seçeneği karıştır
    const options = [targetItem, ...chosenDistractors].sort(
      () => 0.5 - Math.random()
    );

    return {
      id: targetItem.id,
      name: targetItem.name,
      image: targetItem.image,
      correctId: targetItem.id,
      options: options.map((opt) => ({
        id: opt.id,
        image: opt.image,
      })),
    };
  });
};