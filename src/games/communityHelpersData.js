// src/games/communityHelpersData.js

// 🌄 Arka Planlar (.jpeg)
export const BG_MENU = require("../../assets/games/community_helpers/bgs/bg_main.jpeg");
export const BG_EXPLORE = require("../../assets/games/community_helpers/bgs/bg_explore.jpeg");
export const BG_TOOLS = require("../../assets/games/community_helpers/bgs/bg_tools.jpeg");
export const BG_PLACES = require("../../assets/games/community_helpers/bgs/bg_places.jpeg");
export const BG_VEHICLES = require("../../assets/games/community_helpers/bgs/bg_vehicles.jpeg");
export const BG_SOS = require("../../assets/games/community_helpers/bgs/bg_sos.jpeg");

// 🏆 İkonlar
export const ICON_SQUARE = require("../../assets/games/community_helpers/icon_square.jpeg");
export const ICON_BADGE = require("../../assets/games/community_helpers/icon_badge.png");

// 📂 Modül Rozetleri
export const CAT_EXPLORE = require("../../assets/games/community_helpers/categories/cat_explore.png");
export const CAT_TOOLS = require("../../assets/games/community_helpers/categories/cat_tools.png");
export const CAT_PLACES = require("../../assets/games/community_helpers/categories/cat_places.png");
export const CAT_VEHICLES = require("../../assets/games/community_helpers/categories/cat_vehicles.png");
export const CAT_SOS = require("../../assets/games/community_helpers/categories/cat_sos.png");

// 🧑 10 Meslek Karakteri
export const CHARACTERS = {
  doctor: require("../../assets/games/community_helpers/characters/char_doctor.png"),
  firefighter: require("../../assets/games/community_helpers/characters/char_firefighter.png"),
  police: require("../../assets/games/community_helpers/characters/char_police.png"),
  chef: require("../../assets/games/community_helpers/characters/char_chef.png"),
  teacher: require("../../assets/games/community_helpers/characters/char_teacher.png"),
  pilot: require("../../assets/games/community_helpers/characters/char_pilot.png"),
  mailman: require("../../assets/games/community_helpers/characters/char_mailman.png"),
  dentist: require("../../assets/games/community_helpers/characters/char_dentist.png"),
  farmer: require("../../assets/games/community_helpers/characters/char_farmer.png"),
  vet: require("../../assets/games/community_helpers/characters/char_vet.png"),
};

// 🛠️ 10 Meslek Aleti
export const TOOLS = {
  doctor: require("../../assets/games/community_helpers/tools/tool_stethoscope.png"),
  firefighter: require("../../assets/games/community_helpers/tools/tool_fire_hose.png"),
  police: require("../../assets/games/community_helpers/tools/tool_whistle.png"),
  chef: require("../../assets/games/community_helpers/tools/tool_pot.png"),
  teacher: require("../../assets/games/community_helpers/tools/tool_book.png"),
  pilot: require("../../assets/games/community_helpers/tools/tool_plane.png"),
  mailman: require("../../assets/games/community_helpers/tools/tool_letter.png"),
  dentist: require("../../assets/games/community_helpers/tools/tool_toothbrush.png"),
  farmer: require("../../assets/games/community_helpers/tools/tool_shovel.png"),
  vet: require("../../assets/games/community_helpers/tools/tool_syringe.png"),
};

// 🏢 10 Çalışma Mekânı
export const PLACES = {
  doctor: require("../../assets/games/community_helpers/places/place_hospital.png"),
  firefighter: require("../../assets/games/community_helpers/places/place_fire_station.png"),
  police: require("../../assets/games/community_helpers/places/place_police_station.png"),
  chef: require("../../assets/games/community_helpers/places/place_kitchen.png"),
  teacher: require("../../assets/games/community_helpers/places/place_school.png"),
  pilot: require("../../assets/games/community_helpers/places/place_airport.png"),
  mailman: require("../../assets/games/community_helpers/places/place_post_office.png"),
  dentist: require("../../assets/games/community_helpers/places/place_dental_clinic.png"),
  farmer: require("../../assets/games/community_helpers/places/place_farm.png"),
  vet: require("../../assets/games/community_helpers/places/place_vet_clinic.png"),
};

// 🚗 10 Görev Taşıtı
export const VEHICLES = {
  doctor: require("../../assets/games/community_helpers/vehicles/vehicle_ambulance.png"),
  firefighter: require("../../assets/games/community_helpers/vehicles/vehicle_fire_truck.png"),
  police: require("../../assets/games/community_helpers/vehicles/vehicle_police_car.png"),
  chef: require("../../assets/games/community_helpers/vehicles/vehicle_food_truck.png"),
  teacher: require("../../assets/games/community_helpers/vehicles/vehicle_school_bus.png"),
  pilot: require("../../assets/games/community_helpers/vehicles/vehicle_airplane.png"),
  mailman: require("../../assets/games/community_helpers/vehicles/vehicle_mail_scooter.png"),
  dentist: require("../../assets/games/community_helpers/vehicles/vehicle_dental_van.png"),
  farmer: require("../../assets/games/community_helpers/vehicles/vehicle_tractor.png"),
  vet: require("../../assets/games/community_helpers/vehicles/vehicle_pet_rescue.png"),
};

// 🚨 Modül 5 Acil Durum / SOS Olay Kartları
export const SOS_EVENTS = {
  doctor: require("../../assets/games/community_helpers/sos/sos_sick.png"),
  firefighter: require("../../assets/games/community_helpers/sos/sos_fire.png"),
  police: require("../../assets/games/community_helpers/sos/sos_traffic.png"),
  chef: require("../../assets/games/community_helpers/sos/sos_hungry.png"),
  teacher: require("../../assets/games/community_helpers/sos/sos_study.png"),
  pilot: require("../../assets/games/community_helpers/sos/sos_travel.png"),
  mailman: require("../../assets/games/community_helpers/sos/sos_package.png"),
  dentist: require("../../assets/games/community_helpers/sos/sos_tooth.png"),
  farmer: require("../../assets/games/community_helpers/sos/sos_harvest.png"),
  vet: require("../../assets/games/community_helpers/sos/sos_puppy.png"),
};

// 📋 10 Mesleğin Bütüncül Veri Tabanı
export const HELPERS_MASTER = [
  {
    id: "doctor",
    name: "Doktor",
    intro:
      "Ben bir doktorum! Hastalanan çocukları muayene eder, sağlığınıza kavuşmanıza yardım ederim.",
    toolName: "Stetoskop",
    placeName: "Hastane",
    vehicleName: "Ambulans",
    sosProblem:
      "Ayy! Sevimli ayıcığın ateşi çıktı ve hasta oldu! Onu kim muayene edip iyileştirmeli?",
    correctFeedback:
      "Harika! Doktor stetoskopuyla kalbimizi dinler ve bizi iyileştirir!",
  },
  {
    id: "firefighter",
    name: "İtfaiyeci",
    intro:
      "Ben bir itfaiyeciyim! Yangınları söndürür, zor durumda kalan sevimli hayvanları kurtarırım.",
    toolName: "Yangın Hortumu",
    placeName: "İtfaiye Merkezi",
    vehicleName: "İtfaiye Kamyonu",
    sosProblem:
      "Ağaçta minik bir kedi mahsur kaldı ve duman tütüyor! Kimi çağırmalıyız?",
    correctFeedback:
      "Süper! Cesur itfaiyeci hemen merdivenini uzatıp yardıma koşar!",
  },
  {
    id: "police",
    name: "Polis",
    intro:
      "Ben bir polisim! Şehrimizin güvenliğini sağlar, trafikte herkesin kurallara uymasına yardım ederim.",
    toolName: "Polis Düdüğü",
    placeName: "Karakol",
    vehicleName: "Polis Arabası",
    sosProblem:
      "Kavşakta trafik çok sıkıştı ve arabalar bekliyor! Trafiği kim düzenlemeli?",
    correctFeedback: "Aferin! Polis düdüğünü çalarak trafiği güvenle açar!",
  },
  {
    id: "chef",
    name: "Aşçı",
    intro:
      "Ben bir aşçıyım! Mutfakta en lezzetli, taze ve sağlıklı yemekleri pişiririm.",
    toolName: "Tencere & Kepçe",
    placeName: "Restoran Mutfağı",
    vehicleName: "Yemek Karavanı",
    sosProblem:
      "Bütün masalar hazırlandı ama herkes çok acıktı! Lezzetli yemekleri kim pişirmeli?",
    correctFeedback: "Nefis! Aşçımız tenceresinde en leziz çorbaları pişirir!",
  },
  {
    id: "teacher",
    name: "Öğretmen",
    intro:
      "Ben bir öğretmenim! Okulda öğrencilerime harfleri, sayıları ve yepyeni bilgileri öğretirim.",
    toolName: "Ders Kitabı",
    placeName: "Okul",
    vehicleName: "Okul Servisi",
    sosProblem:
      "Minik tavşan okumayı, yazmayı ve sayıları öğrenmek istiyor! Ona kim öğretmeli?",
    correctFeedback:
      "Tebrikler! Öğretmen kitaplarıyla bize harika bilgiler öğretir!",
  },
  {
    id: "pilot",
    name: "Pilot",
    intro:
      "Ben bir pilotum! Gökyüzünde kocaman uçakları uçurur, yolcuları uzak şehirlere güvenle taşırım.",
    toolName: "Uçuş Ekipmanı",
    placeName: "Havalimanı",
    vehicleName: "Yolcu Uçağı",
    sosProblem:
      "Yolcular bavullarını aldı ve gökyüzünde uçmak istiyor! Uçağı kim uçurmalı?",
    correctFeedback: "Harika! Pilot uçağı bulutların üstünde güvenle uçurur!",
  },
  {
    id: "mailman",
    name: "Postacı",
    intro:
      "Ben bir postacıyım! Sevdiklerinizden gelen mektupları ve sürpriz paketleri kapınıza ulaştırırım.",
    toolName: "Mektup Zarfı",
    placeName: "Postane",
    vehicleName: "Dağıtım Motoru",
    sosProblem:
      "Büyükannenin doğum günü mektubu ve hediye paketi kapıya ulaşmalı! Kim götürmeli?",
    correctFeedback:
      "Çok güzel! Postacı mektupları çantasından çıkarıp teslim eder!",
  },
  {
    id: "dentist",
    name: "Diş Hekimi",
    intro:
      "Ben bir diş hekimiyim! Dişlerinizin bembeyaz, güçlü ve pırıl pırıl kalmasını sağlarım.",
    toolName: "Diş Fırçası",
    placeName: "Diş Kliniği",
    vehicleName: "Gezici Diş Otobüsü",
    sosProblem:
      "Çok şeker yiyen sevimli tavşanın dişi sızlamaya başladı! Kim kontrol etmeli?",
    correctFeedback:
      "Doğru! Diş hekimi dişlerimizi fırçalatıp onları tertemiz yapar!",
  },
  {
    id: "farmer",
    name: "Çiftçi",
    intro:
      "Ben bir çiftçiyim! Tarlada taze meyveler, sebzeler yetiştirir ve sevimli çiftlik hayvanlarına bakarım.",
    toolName: "Bahçe Küreği",
    placeName: "Çiftlik",
    vehicleName: "Traktör",
    sosProblem:
      "Tarladaki elmalar ve koca havuçlar olgunlaştı! Onları kim toplamalı?",
    correctFeedback:
      "Bravo! Çiftçi traktörüyle tarlayı sürer ve nefis ürünler toplar!",
  },
  {
    id: "vet",
    name: "Veteriner",
    intro:
      "Ben bir veterinerim! Sevimli kedi, köpek ve kuş dostlarımızı iyileştirir, aşılarını yaparım.",
    toolName: "Pati Aşısı / İğne",
    placeName: "Hayvan Hastanesi",
    vehicleName: "Hayvan Kurtarma Minibüsü",
    sosProblem:
      "Yavru köpeğin patisi hafifçe incindi ve canı acıyor! Onu kim tedavi etmeli?",
    correctFeedback:
      "Mükemmel! Veteriner pati dostlarımızı sevgiyle iyileştirir!",
  },
];

// 🗂️ Modül Menü Kartları
export const CATEGORIES = [
  {
    id: "explore",
    name: "Meslekleri Tanı",
    speakText: "Meslekleri tanıyalım! Kim ne iş yapar birlikte keşfedelim!",
    icon: CAT_EXPLORE,
    bg: BG_EXPLORE,
    color: "#f59e0b",
    isHero: true,
  },
  {
    id: "tools",
    name: "Aletimi Bul",
    speakText: "Çantama ne lazım? Mesleklerin aletlerini bulalım!",
    icon: CAT_TOOLS,
    bg: BG_TOOLS,
    color: "#3b82f6",
  },
  {
    id: "places",
    name: "Nerede Çalışırım?",
    speakText: "Kahramanlarımız nerede çalışır? Mekânları eşleştirelim!",
    icon: CAT_PLACES,
    bg: BG_PLACES,
    color: "#10b981",
  },
  {
    id: "vehicles",
    name: "Taşıtımı Bul",
    speakText: "Görev araçlarını tanıyalım! Hangi kahraman neye biner?",
    icon: CAT_VEHICLES,
    bg: BG_VEHICLES,
    color: "#ec4899",
  },
  {
    id: "sos",
    name: "Acil Çağrı (SOS)",
    speakText: "Yardım çağrısı var! Sorunu çözmek için kimi aramalıyız?",
    icon: CAT_SOS,
    bg: BG_SOS,
    color: "#ef4444",
  },
];

// 🎲 Dizi Karıştırıcı Yardımcı Fonksiyon
const shuffle = (array) => [...array].sort(() => Math.random() - 0.5);

// 🧠 Modüllere Göre Dinamik Soru Üretici
export const generateQuestionsForCategory = (categoryId) => {
  const helpersShuffled = shuffle(HELPERS_MASTER);

  switch (categoryId) {
    // 1. Modül: Keşfet (Tanıtım Kartları)
    case "explore":
      return helpersShuffled.map((item) => ({
        id: item.id,
        name: item.name,
        intro: item.intro,
        characterImg: CHARACTERS[item.id],
        toolImg: TOOLS[item.id],
        placeImg: PLACES[item.id],
        vehicleImg: VEHICLES[item.id],
        toolName: item.toolName,
        placeName: item.placeName,
        vehicleName: item.vehicleName,
      }));

    // 2. Modül: Aletimi Bul (Quiz)
    case "tools":
      return helpersShuffled.map((correctItem) => {
        const others = HELPERS_MASTER.filter((h) => h.id !== correctItem.id);
        const wrongPair = shuffle(others).slice(0, 2);
        const options = shuffle([
          {
            id: correctItem.id,
            name: correctItem.toolName,
            image: TOOLS[correctItem.id],
            isCorrect: true,
          },
          {
            id: wrongPair[0].id,
            name: wrongPair[0].toolName,
            image: TOOLS[wrongPair[0].id],
            isCorrect: false,
          },
          {
            id: wrongPair[1].id,
            name: wrongPair[1].toolName,
            image: TOOLS[wrongPair[1].id],
            isCorrect: false,
          },
        ]);

        return {
          id: correctItem.id,
          promptText: `${correctItem.name} görevini yaparken hangi aleti kullanır?`,
          targetName: correctItem.name,
          targetImg: CHARACTERS[correctItem.id],
          feedback: correctItem.correctFeedback,
          options,
        };
      });

    // 3. Modül: Nerede Çalışırım? (Mekân Eşleştirme)
    case "places":
      return helpersShuffled.map((correctItem) => {
        const others = HELPERS_MASTER.filter((h) => h.id !== correctItem.id);
        const wrongPair = shuffle(others).slice(0, 2);
        const options = shuffle([
          {
            id: correctItem.id,
            name: correctItem.placeName,
            image: PLACES[correctItem.id],
            isCorrect: true,
          },
          {
            id: wrongPair[0].id,
            name: wrongPair[0].placeName,
            image: PLACES[wrongPair[0].id],
            isCorrect: false,
          },
          {
            id: wrongPair[1].id,
            name: wrongPair[1].placeName,
            image: PLACES[wrongPair[1].id],
            isCorrect: false,
          },
        ]);

        return {
          id: correctItem.id,
          promptText: `${correctItem.name} nerede çalışır?`,
          targetName: correctItem.name,
          targetImg: CHARACTERS[correctItem.id],
          feedback: `${correctItem.name} ${correctItem.placeName} yerinde çalışır! Harika!`,
          options,
        };
      });

    // 4. Modül: Taşıtımı Bul (Araç Eşleştirme)
    case "vehicles":
      return helpersShuffled.map((correctItem) => {
        const others = HELPERS_MASTER.filter((h) => h.id !== correctItem.id);
        const wrongPair = shuffle(others).slice(0, 2);
        const options = shuffle([
          {
            id: correctItem.id,
            name: correctItem.vehicleName,
            image: VEHICLES[correctItem.id],
            isCorrect: true,
          },
          {
            id: wrongPair[0].id,
            name: wrongPair[0].vehicleName,
            image: VEHICLES[wrongPair[0].id],
            isCorrect: false,
          },
          {
            id: wrongPair[1].id,
            name: wrongPair[1].vehicleName,
            image: VEHICLES[wrongPair[1].id],
            isCorrect: false,
          },
        ]);

        return {
          id: correctItem.id,
          promptText: `${correctItem.name} görevine hangi taşıtla gider?`,
          targetName: correctItem.name,
          targetImg: CHARACTERS[correctItem.id],
          feedback: `${correctItem.name} için doğru taşıt ${correctItem.vehicleName}! Süpersin!`,
          options,
        };
      });

    // 5. Modül: Acil Çağrı (SOS - Problem Çözme)
    case "sos":
      return helpersShuffled.map((correctItem) => {
        const others = HELPERS_MASTER.filter((h) => h.id !== correctItem.id);
        const wrongPair = shuffle(others).slice(0, 2);
        const options = shuffle([
          {
            id: correctItem.id,
            name: correctItem.name,
            image: CHARACTERS[correctItem.id],
            isCorrect: true,
          },
          {
            id: wrongPair[0].id,
            name: wrongPair[0].name,
            image: CHARACTERS[wrongPair[0].id],
            isCorrect: false,
          },
          {
            id: wrongPair[1].id,
            name: wrongPair[1].name,
            image: CHARACTERS[wrongPair[1].id],
            isCorrect: false,
          },
        ]);

        return {
          id: correctItem.id,
          promptText: correctItem.sosProblem,
          eventImg: SOS_EVENTS[correctItem.id],
          feedback: correctItem.correctFeedback,
          options,
        };
      });

    default:
      return [];
  }
};
