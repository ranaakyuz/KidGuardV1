// src/games/animalFeedData.js

// 📂 KATEGORİ İKONLARI VE ARKA PLANLARI
export const CATEGORIES = [
  {
    id: "learn",
    name: "Hayvanları Öğreniyorum",
    icon: require("../../assets/games/animal_feed/ui/icon_learn.png"),
    bg: require("../../assets/games/animal_feed/ui/bg_learn.jpeg"),
    color: "#f59e0b",
    isBanner: true,
  },
  {
    id: "farm",
    name: "Çiftlik Hayvanları",
    icon: require("../../assets/games/animal_feed/ui/icon_farm.png"),
    bg: require("../../assets/games/animal_feed/ui/bg_farm.jpeg"),
    color: "#cd0707",
  },
  {
    id: "wild",
    name: "Vahşi Doğa",
    icon: require("../../assets/games/animal_feed/ui/icon_wild.png"),
    bg: require("../../assets/games/animal_feed/ui/bg_wild.jpeg"),
    color: "#2da30d",
  },
  {
    id: "pets",
    name: "Evcil Hayvanlar",
    icon: require("../../assets/games/animal_feed/ui/icon_pets.png"),
    bg: require("../../assets/games/animal_feed/ui/bg_pets.jpeg"),
    color: "#be530b",
  },
  {
    id: "detective",
    name: "Hayvan Dedektifi",
    icon: require("../../assets/games/animal_feed/ui/icon_detective.png"),
    bg: require("../../assets/games/animal_feed/ui/bg_detective.jpeg"),
    color: "#8b5cf6",
  },
];

// 🐄 1. ÇİFTLİK HAYVANLARI (10 Adet)
export const FARM_ITEMS = [
  {
    id: "cow",
    name: "İnek",
    animal: require("../../assets/games/animal_feed/farm/cow.png"),
    food: require("../../assets/games/animal_feed/farm/cow_food.png"),
  },
  {
    id: "chicken",
    name: "Tavuk",
    animal: require("../../assets/games/animal_feed/farm/chicken.png"),
    food: require("../../assets/games/animal_feed/farm/chicken_food.png"),
  },
  {
    id: "horse",
    name: "At",
    animal: require("../../assets/games/animal_feed/farm/horse.png"),
    food: require("../../assets/games/animal_feed/farm/horse_food.png"),
  },
  {
    id: "sheep",
    name: "Koyun",
    animal: require("../../assets/games/animal_feed/farm/sheep.png"),
    food: require("../../assets/games/animal_feed/farm/sheep_food.png"),
  },
  {
    id: "duck",
    name: "Ördek",
    animal: require("../../assets/games/animal_feed/farm/duck.png"),
    food: require("../../assets/games/animal_feed/farm/duck_food.png"),
  },
  {
    id: "donkey",
    name: "Eşek",
    animal: require("../../assets/games/animal_feed/farm/donkey.png"),
    food: require("../../assets/games/animal_feed/farm/donkey_food.png"),
  },
  {
    id: "goat",
    name: "Keçi",
    animal: require("../../assets/games/animal_feed/farm/goat.png"),
    food: require("../../assets/games/animal_feed/farm/goat_food.png"),
  },
  {
    id: "turkey",
    name: "Hindi",
    animal: require("../../assets/games/animal_feed/farm/turkey.png"),
    food: require("../../assets/games/animal_feed/farm/turkey_food.png"),
  },
  {
    id: "goose",
    name: "Kaz",
    animal: require("../../assets/games/animal_feed/farm/goose.png"),
    food: require("../../assets/games/animal_feed/farm/goose_food.png"),
  },
  {
    id: "rooster",
    name: "Horoz",
    animal: require("../../assets/games/animal_feed/farm/rooster.png"),
    food: require("../../assets/games/animal_feed/farm/rooster_food.png"),
  },
];

// 🦁 2. VAHŞİ DOĞA HAYVANLARI (10 Adet)
export const WILD_ITEMS = [
  {
    id: "monkey",
    name: "Maymun",
    animal: require("../../assets/games/animal_feed/wild/monkey.png"),
    food: require("../../assets/games/animal_feed/wild/monkey_food.png"),
  },
  {
    id: "lion",
    name: "Aslan",
    animal: require("../../assets/games/animal_feed/wild/lion.png"),
    food: require("../../assets/games/animal_feed/wild/lion_food.png"),
  },
  {
    id: "elephant",
    name: "Fil",
    animal: require("../../assets/games/animal_feed/wild/elephant.png"),
    food: require("../../assets/games/animal_feed/wild/elephant_food.png"),
  },
  {
    id: "giraffe",
    name: "Zürafa",
    animal: require("../../assets/games/animal_feed/wild/giraffe.png"),
    food: require("../../assets/games/animal_feed/wild/giraffe_food.png"),
  },
  {
    id: "panda",
    name: "Panda",
    animal: require("../../assets/games/animal_feed/wild/panda.png"),
    food: require("../../assets/games/animal_feed/wild/panda_food.png"),
  },
  {
    id: "bear",
    name: "Ayı",
    animal: require("../../assets/games/animal_feed/wild/bear.png"),
    food: require("../../assets/games/animal_feed/wild/bear_food.png"),
  },
  {
    id: "squirrel",
    name: "Sincap",
    animal: require("../../assets/games/animal_feed/wild/squirrel.png"),
    food: require("../../assets/games/animal_feed/wild/squirrel_food.png"),
  },
  {
    id: "zebra",
    name: "Zebra",
    animal: require("../../assets/games/animal_feed/wild/zebra.png"),
    food: require("../../assets/games/animal_feed/wild/zebra_food.png"),
  },
  {
    id: "crocodile",
    name: "Timsah",
    animal: require("../../assets/games/animal_feed/wild/crocodile.png"),
    food: require("../../assets/games/animal_feed/wild/crocodile_food.png"),
  },
  {
    id: "koala",
    name: "Koala",
    animal: require("../../assets/games/animal_feed/wild/koala.png"),
    food: require("../../assets/games/animal_feed/wild/koala_food.png"),
  },
];

// 🐶 3. EVCİL HAYVANLAR (10 Adet)
export const PETS_ITEMS = [
  {
    id: "dog",
    name: "Köpek",
    animal: require("../../assets/games/animal_feed/pets/dog.png"),
    food: require("../../assets/games/animal_feed/pets/dog_food.png"),
  },
  {
    id: "cat",
    name: "Kedi",
    animal: require("../../assets/games/animal_feed/pets/cat.png"),
    food: require("../../assets/games/animal_feed/pets/cat_food.png"),
  },
  {
    id: "rabbit",
    name: "Tavşan",
    animal: require("../../assets/games/animal_feed/pets/rabbit.png"),
    food: require("../../assets/games/animal_feed/pets/rabbit_food.png"),
  },
  {
    id: "hamster",
    name: "Hamster",
    animal: require("../../assets/games/animal_feed/pets/hamster.png"),
    food: require("../../assets/games/animal_feed/pets/hamster_food.png"),
  },
  {
    id: "fish",
    name: "Japon Balığı",
    animal: require("../../assets/games/animal_feed/pets/fish.png"),
    food: require("../../assets/games/animal_feed/pets/fish_food.png"),
  },
  {
    id: "bird",
    name: "Kuş",
    animal: require("../../assets/games/animal_feed/pets/bird.png"),
    food: require("../../assets/games/animal_feed/pets/bird_food.png"),
  },
  {
    id: "turtle",
    name: "Kaplumbağa",
    animal: require("../../assets/games/animal_feed/pets/turtle.png"),
    food: require("../../assets/games/animal_feed/pets/turtle_food.png"),
  },
  {
    id: "chick",
    name: "Civciv",
    animal: require("../../assets/games/animal_feed/pets/chick.png"),
    food: require("../../assets/games/animal_feed/pets/chick_food.png"),
  },
  {
    id: "chameleon",
    name: "Bukalemun",
    animal: require("../../assets/games/animal_feed/pets/chameleon.png"),
    food: require("../../assets/games/animal_feed/pets/chameleon_food.png"),
  },
  {
    id: "parrot",
    name: "Papağan",
    animal: require("../../assets/games/animal_feed/pets/parrot.png"),
    food: require("../../assets/games/animal_feed/pets/parrot_food.png"),
  },
];

// 📚 BİLGİ MODÜLÜ İÇİN TÜM HAYVANLAR LİSTESİ VE SESLİ ANLATIM METİNLERİ
export const ALL_ANIMALS_INFO = [
  // --- ÇİFTLİK ---
  {
    id: "cow",
    name: "İnek",
    animal: require("../../assets/games/animal_feed/farm/cow.png"),
    food: require("../../assets/games/animal_feed/farm/cow_food.png"),
    infoText:
      "Mööö! Bu sevimli bir inek! Çiftlikte neşeyle dolaşır, taze saman ve ot yemeyi çok sever!",
  },
  {
    id: "chicken",
    name: "Tavuk",
    animal: require("../../assets/games/animal_feed/farm/chicken.png"),
    food: require("../../assets/games/animal_feed/farm/chicken_food.png"),
    infoText:
      "Gıt gıt gıdak! Bu neşeli bir tavuk! Kanatlarını çırpar ve sarı mısırları çıtır çıtır yer!",
  },
  {
    id: "horse",
    name: "At",
    animal: require("../../assets/games/animal_feed/farm/horse.png"),
    food: require("../../assets/games/animal_feed/farm/horse_food.png"),
    infoText:
      "İ-hi-hiii! Bu güçlü bir at! Dıgıdık dıgıdık koşar ve sulu kırmızı elmaları kıtır kıtır yer!",
  },
  {
    id: "sheep",
    name: "Koyun",
    animal: require("../../assets/games/animal_feed/farm/sheep.png"),
    food: require("../../assets/games/animal_feed/farm/sheep_food.png"),
    infoText:
      "Meee! Yumuşacık pamuk gibi bir koyun! Yemyeşil çimenlerin üzerinde otlamaya bayılır!",
  },
  {
    id: "duck",
    name: "Ördek",
    animal: require("../../assets/games/animal_feed/farm/duck.png"),
    food: require("../../assets/games/animal_feed/farm/duck_food.png"),
    infoText:
      "Vak vak! Paytak paytak yürüyen bir ördek! Gölette yüzer ve lezzetli kırıntıları afiyetle yer!",
  },
  {
    id: "donkey",
    name: "Eşek",
    animal: require("../../assets/games/animal_feed/farm/donkey.png"),
    food: require("../../assets/games/animal_feed/farm/donkey_food.png"),
    infoText:
      "A-i a-i! Bu sevimli bir eşek! Uzun kulaklarını sallar ve taptaze kıtır marullara bayılır!",
  },
  {
    id: "goat",
    name: "Keçi",
    animal: require("../../assets/games/animal_feed/farm/goat.png"),
    food: require("../../assets/games/animal_feed/farm/goat_food.png"),
    infoText:
      "Mee-eee! Bu inatçı ve neşeli bir keçi! Tepelere zıplar, taze yaprakları ve dalları kemirir!",
  },
  {
    id: "turkey",
    name: "Hindi",
    animal: require("../../assets/games/animal_feed/farm/turkey.png"),
    food: require("../../assets/games/animal_feed/farm/turkey_food.png"),
    infoText:
      "Gulu gulu gulu! Bu kabarık bir hindi! Kuyruğunu yelpaze gibi açar ve buğday tanelerini toplar!",
  },
  {
    id: "goose",
    name: "Kaz",
    animal: require("../../assets/games/animal_feed/farm/goose.png"),
    food: require("../../assets/games/animal_feed/farm/goose_food.png"),
    infoText:
      "Gak gak! Bu beyaz tüylü bir kaz! Uzun boynunu uzatır ve yeşil bezelyeleri lezzetle yer!",
  },
  {
    id: "rooster",
    name: "Horoz",
    animal: require("../../assets/games/animal_feed/farm/rooster.png"),
    food: require("../../assets/games/animal_feed/farm/rooster_food.png"),
    infoText:
      "Ü-ürü-üüü! Bu rengarenk tüylü bir horoz! Sabahları neşeyle öterek çiftliği uyandırır ve buğday tanelerini toplar!",
  },

  // --- VAHŞİ DOĞA ---
  {
    id: "monkey",
    name: "Maymun",
    animal: require("../../assets/games/animal_feed/wild/monkey.png"),
    food: require("../../assets/games/animal_feed/wild/monkey_food.png"),
    infoText:
      "U-u-a-a! Bu yaramaz bir maymun! Daldan dala neşeyle sallanır ve tatlı muzlara bayılır!",
  },
  {
    id: "lion",
    name: "Aslan",
    animal: require("../../assets/games/animal_feed/wild/lion.png"),
    food: require("../../assets/games/animal_feed/wild/lion_food.png"),
    infoText:
      "Raaavv! Bu görkemli bir aslan! Ormanların cesur kralı, yelesini sallar ve dinlenmeyi çok sever!",
  },
  {
    id: "elephant",
    name: "Fil",
    animal: require("../../assets/games/animal_feed/wild/elephant.png"),
    food: require("../../assets/games/animal_feed/wild/elephant_food.png"),
    infoText:
      "Vuuuv! Bu koca kulaklı bir fil! Uzun hortumuyla su püskürtür ve lezzetli fıstıkları yer!",
  },
  {
    id: "giraffe",
    name: "Zürafa",
    animal: require("../../assets/games/animal_feed/wild/giraffe.png"),
    food: require("../../assets/games/animal_feed/wild/giraffe_food.png"),
    infoText:
      "Baksana ne kadar uzun! Bu sevimli zürafa, upuzun boynuyla en yüksek ağaçlardaki körpe yapraklara kolayca uzanır!",
  },
  {
    id: "panda",
    name: "Panda",
    animal: require("../../assets/games/animal_feed/wild/panda.png"),
    food: require("../../assets/games/animal_feed/wild/panda_food.png"),
    infoText:
      "Tonton bir panda! Siyah beyaz tulum giymiş gibi görünür ve taze yeşil bambuları kıtır kıtır yer!",
  },
  {
    id: "bear",
    name: "Ayı",
    animal: require("../../assets/games/animal_feed/wild/bear.png"),
    food: require("../../assets/games/animal_feed/wild/bear_food.png"),
    infoText:
      "Hooop! Bu kocaman bir ayı! Ormanda ağır adımlarla yürür ve tatlı mı tatlı ballara bayılır!",
  },
  {
    id: "squirrel",
    name: "Sincap",
    animal: require("../../assets/games/animal_feed/wild/squirrel.png"),
    food: require("../../assets/games/animal_feed/wild/squirrel_food.png"),
    infoText:
      "Pıt pıt! Bu çok hızlı bir sincap! Ağaç gövdelerine tırmanır, ceplerine fındık ve palamut doldurur!",
  },
  {
    id: "zebra",
    name: "Zebra",
    animal: require("../../assets/games/animal_feed/wild/zebra.png"),
    food: require("../../assets/games/animal_feed/wild/zebra_food.png"),
    infoText:
      "Şu harika çizgilere bak! Bu sevimli zebra, siyah-beyaz çizgili pijamasıyla yeşil otlaklarda neşeyle koşar!",
  },
  {
    id: "crocodile",
    name: "Timsah",
    animal: require("../../assets/games/animal_feed/wild/crocodile.png"),
    food: require("../../assets/games/animal_feed/wild/crocodile_food.png"),
    infoText:
      "Şap şup! Bu zırh gibi derisi olan bir timsah! Nehir kenarında güneşlenir ve sularda sessizce yüzer!",
  },
  {
    id: "koala",
    name: "Koala",
    animal: require("../../assets/games/animal_feed/wild/koala.png"),
    food: require("../../assets/games/animal_feed/wild/koala_food.png"),
    infoText:
      "Esneee! Bu uykucu bir koala! Ağacın dalına sımsıkı sarılır ve mis kokulu okaliptüs yapraklarını çiğner!",
  },

  // --- EVCİL DOSTLARIMIZ ---
  {
    id: "dog",
    name: "Köpek",
    animal: require("../../assets/games/animal_feed/pets/dog.png"),
    food: require("../../assets/games/animal_feed/pets/dog_food.png"),
    infoText:
      "Hav hav! Bu sadık bir köpek! Kuyruğunu neşeyle sallar, seninle top oynamaya bayılır!",
  },
  {
    id: "cat",
    name: "Kedi",
    animal: require("../../assets/games/animal_feed/pets/cat.png"),
    food: require("../../assets/games/animal_feed/pets/cat_food.png"),
    infoText:
      "Miyav! Bu yumuşacık bir kedi! Yumaklarla oynar, mırıl mırıl uyur ve lezzetli balığı çok sever!",
  },
  {
    id: "rabbit",
    name: "Tavşan",
    animal: require("../../assets/games/animal_feed/pets/rabbit.png"),
    food: require("../../assets/games/animal_feed/pets/rabbit_food.png"),
    infoText:
      "Zıp zıp! Bu uzun kulaklı bir tavşan! Bahçede hoplar zıplar ve turuncu havuçları kütür kütür yer!",
  },
  {
    id: "hamster",
    name: "Hamster",
    animal: require("../../assets/games/animal_feed/pets/hamster.png"),
    food: require("../../assets/games/animal_feed/pets/hamster_food.png"),
    infoText:
      "Tombik yanaklı bir hamster! Çarkında fırıl fırıl koşar ve minik elleriyle fındıkları çıtırdatır!",
  },
  {
    id: "fish",
    name: "Japon Balığı",
    animal: require("../../assets/games/animal_feed/pets/fish.png"),
    food: require("../../assets/games/animal_feed/pets/fish_food.png"),
    infoText:
      "Baloncuk baloncuk! Bu parlak turuncu bir süs balığı! Akvaryumda süzülerek yüzer ve yemini arar!",
  },
  {
    id: "bird",
    name: "Kuş",
    animal: require("../../assets/games/animal_feed/pets/bird.png"),
    food: require("../../assets/games/animal_feed/pets/bird_food.png"),
    infoText:
      "Cik cik! Bu minik kanatlı bir kuş! Gökyüzünde süzülür ve neşeli şarkılar söyleyerek yemini yer!",
  },
  {
    id: "turtle",
    name: "Kaplumbağa",
    animal: require("../../assets/games/animal_feed/pets/turtle.png"),
    food: require("../../assets/games/animal_feed/pets/turtle_food.png"),
    infoText:
      "Yavaş ama kararlı bir kaplumbağa! Güvenli kabuğuna saklanır ve taze yeşil lahanaları yavaş yavaş çiğner!",
  },
  {
    id: "chick",
    name: "Civciv",
    animal: require("../../assets/games/animal_feed/pets/chick.png"),
    food: require("../../assets/games/animal_feed/pets/chick_food.png"),
    infoText:
      "Cik cik cik! Bu sapsarı minik bir civciv! Pıtır pıtır yürür ve minik tohumları afiyetle gagalar!",
  },
  {
    id: "chameleon",
    name: "Bukalemun",
    animal: require("../../assets/games/animal_feed/pets/chameleon.png"),
    food: require("../../assets/games/animal_feed/pets/chameleon_food.png"),
    infoText:
      "Pıt pıt! Bu renkli bir bukalemun! Gözlerini ayrı ayrı oynatır, dalın üstünde dinlenir ve yeşil yaprakları keşfeder!",
  },
  {
    id: "parrot",
    name: "Papağan",
    animal: require("../../assets/games/animal_feed/pets/parrot.png"),
    food: require("../../assets/games/animal_feed/pets/parrot_food.png"),
    infoText:
      "Alo alo! Bu rengarenk bir papağan! Senin söylediklerini tekrar eder ve çıtır çıtır çekirdek yer!",
  },
];
export const DETECTIVE_ITEMS = [
  {
    id: "lion",
    name: "Aslan",
    fullImage: require("../../assets/games/animal_feed/detective/lion/lion.png"),
    clues: [
      require("../../assets/games/animal_feed/detective/lion/lion_clue_1.png"),
      require("../../assets/games/animal_feed/detective/lion/lion_clue_2.png"),
      require("../../assets/games/animal_feed/detective/lion/lion_clue_3.png"),
    ],
    hintVoice: "Raaav! Büyük turuncu bir yelesi ve güçlü patileri var!",
  },
  {
    id: "elephant",
    name: "Fil",
    fullImage: require("../../assets/games/animal_feed/detective/elephant/elephant.png"),
    clues: [
      require("../../assets/games/animal_feed/detective/elephant/elephant_clue_1.png"),
      require("../../assets/games/animal_feed/detective/elephant/elephant_clue_2.png"),
      require("../../assets/games/animal_feed/detective/elephant/elephant_clue_3.png"),
    ],
    hintVoice: "Vuuuv! Koca kulakları ve su püskürten uzun bir hortumu var!",
  },
  {
    id: "rabbit",
    name: "Tavşan",
    fullImage: require("../../assets/games/animal_feed/detective/rabbit/rabbit.png"),
    clues: [
      require("../../assets/games/animal_feed/detective/rabbit/rabbit_clue_1.png"),
      require("../../assets/games/animal_feed/detective/rabbit/rabbit_clue_2.png"),
      require("../../assets/games/animal_feed/detective/rabbit/rabbit_clue_3.png"),
    ],
    hintVoice: "Zıp zıp! Uzun kulakları ve ponpon gibi yuvarlak bir kuyruğu var!",
  },
  {
    id: "cow",
    name: "İnek",
    fullImage: require("../../assets/games/animal_feed/detective/cow/cow.png"),
    clues: [
      require("../../assets/games/animal_feed/detective/cow/cow_clue_1.png"),
      require("../../assets/games/animal_feed/detective/cow/cow_clue_2.png"),
      require("../../assets/games/animal_feed/detective/cow/cow_clue_3.png"),
    ],
    hintVoice: "Mööö! Siyah beyaz benekleri ve çıngıraklı boynuzları var!",
  },
  {
    id: "giraffe",
    name: "Zürafa",
    fullImage: require("../../assets/games/animal_feed/detective/giraffe/giraffe.png"),
    clues: [
      require("../../assets/games/animal_feed/detective/giraffe/giraffe_clue_1.png"),
      require("../../assets/games/animal_feed/detective/giraffe/giraffe_clue_2.png"),
      require("../../assets/games/animal_feed/detective/giraffe/giraffe_clue_3.png"),
    ],
    hintVoice: "Upuzun bir boynu ve kafasında minik boynuzcukları var!",
  },
  {
    id: "cat",
    name: "Kedi",
    fullImage: require("../../assets/games/animal_feed/detective/cat/cat.png"),
    clues: [
      require("../../assets/games/animal_feed/detective/cat/cat_clue_1.png"),
      require("../../assets/games/animal_feed/detective/cat/cat_clue_2.png"),
      require("../../assets/games/animal_feed/detective/cat/cat_clue_3.png"),
    ],
    hintVoice: "Miyav! Üçgen sivri kulakları ve kıvrık sevimli bir kuyruğu var!",
  },
];
// 🎲 OTOMATİK SEVİYE VE 3'LÜ YİYECEK SEÇENEĞİ OLUŞTURUCU
export const generateQuestionsForCategory = (categoryId) => {
  let pool = [];

  if (categoryId === "farm") pool = [...FARM_ITEMS];
  else if (categoryId === "wild") pool = [...WILD_ITEMS];
  else if (categoryId === "pets") pool = [...PETS_ITEMS];

  const shuffledPool = [...pool].sort(() => 0.5 - Math.random());

  return shuffledPool.map((targetItem) => {
    const distractorsPool = pool.filter((item) => item.id !== targetItem.id);

    const chosenDistractors = [...distractorsPool]
      .sort(() => 0.5 - Math.random())
      .slice(0, 2);

    const options = [
      { id: targetItem.id, food: targetItem.food, isCorrect: true },
      {
        id: chosenDistractors[0].id,
        food: chosenDistractors[0].food,
        isCorrect: false,
      },
      {
        id: chosenDistractors[1].id,
        food: chosenDistractors[1].food,
        isCorrect: false,
      },
    ].sort(() => 0.5 - Math.random());

    return {
      id: targetItem.id,
      animalName: targetItem.name,
      animalImage: targetItem.animal,
      correctFoodId: targetItem.id,
      options,
    };
  });
};
// 🎲 Dedektif Sorusu Üretici
export const generateDetectiveQuestions = () => {
  const shuffled = [...DETECTIVE_ITEMS].sort(() => 0.5 - Math.random());

  return shuffled.map((target) => {
    const distractors = DETECTIVE_ITEMS.filter((item) => item.id !== target.id)
      .sort(() => 0.5 - Math.random())
      .slice(0, 2);

    const options = [
      { id: target.id, name: target.name, image: target.fullImage, isCorrect: true },
      { id: distractors[0].id, name: distractors[0].name, image: distractors[0].fullImage, isCorrect: false },
      { id: distractors[1].id, name: distractors[1].name, image: distractors[1].fullImage, isCorrect: false },
    ].sort(() => 0.5 - Math.random());

    return {
      id: target.id,
      name: target.name,
      fullImage: target.fullImage,
      clues: target.clues,
      hintVoice: target.hintVoice,
      options,
    };
  });
};
