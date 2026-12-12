// src/constants/avatars.js

// 🎯 1. 3D ÇOCUK AVATAR HARİTASI
export const AVATAR_MAP = {
  lion: {
    id: "lion",
    label: "Aslan",
    image: require("../../assets/avatars/lion.png"),
    bg: "#FFF7ED",
    borderColor: "#F97316",
  },
  panda: {
    id: "panda",
    label: "Panda",
    image: require("../../assets/avatars/panda.png"),
    bg: "#F0FDF4",
    borderColor: "#10B981",
  },
  rabbit: {
    id: "rabbit",
    label: "Tavşan",
    image: require("../../assets/avatars/rabbit.png"),
    bg: "#FAF5FF",
    borderColor: "#A855F7",
  },
  fox: {
    id: "fox",
    label: "Tilki",
    image: require("../../assets/avatars/fox.png"),
    bg: "#F0FDFA",
    borderColor: "#14B8A6",
  },
  dino: {
    id: "dino",
    label: "Dinozor",
    image: require("../../assets/avatars/dino.png"),
    bg: "#FEFCE8",
    borderColor: "#EAB308",
  },
  bear: {
    id: "bear",
    label: "Ayıcık",
    image: require("../../assets/avatars/bear.png"),
    bg: "#F0F9FF",
    borderColor: "#0284C7",
  },
  robot: {
    id: "robot",
    label: "Robot",
    image: require("../../assets/avatars/robot.png"),
    bg: "#ECFEFF",
    borderColor: "#06B6D4",
  },
  unicorn: {
    id: "unicorn",
    label: "Uçak",
    image: require("../../assets/avatars/plane.png"),
    bg: "#faf192",
    borderColor: "#faf5bf",
  },
  car: {
    id: "car",
    label: "Araba",
    image: require("../../assets/avatars/car.png"),
    bg: "#EFF6FF",
    borderColor: "#3B82F6",
  },
  rocket: {
    id: "rocket",
    label: "Roket",
    image: require("../../assets/avatars/rocket.png"),
    bg: "#F5F3FF",
    borderColor: "#8B5CF6",
  },
};

export const AVAILABLE_AVATARS = Object.values(AVATAR_MAP);

// 🎯 Çocuk avatarı güvenli getirme köprüsü:
export const getAvatarSource = (avatarId) => {
  return (
    AVATAR_MAP[avatarId]?.image || require("../../assets/avatars/lion.png")
  );
};

// 🎯 2. 3D EBEVEYN AVATAR HARİTASI
export const PARENT_AVATAR_MAP = {
  shield: {
    id: "shield",
    label: "Muhafız",
    image: require("../../assets/avatars/parents/shield.png"),
    bg: "#EEF2FF",
    borderColor: "#4F46E5",
  },
  house: {
    id: "house",
    label: "Aile Yuvası",
    image: require("../../assets/avatars/parents/house.png"),
    bg: "#FFF1F2",
    borderColor: "#E11D48",
  },
  mom: {
    id: "mom",
    label: "Anne",
    image: require("../../assets/avatars/parents/mom.png"),
    bg: "#FCE7F3",
    borderColor: "#DB2777",
  },
  dad: {
    id: "dad",
    label: "Baba",
    image: require("../../assets/avatars/parents/dad.png"),
    bg: "#DBEAFE",
    borderColor: "#2563EB",
  },
  star: {
    id: "star",
    label: "Süper Ebeveyn",
    image: require("../../assets/avatars/parents/star.png"),
    bg: "#F3E8FF",
    borderColor: "#9333EA",
  },
  crown: {
    id: "crown",
    label: "Lider",
    image: require("../../assets/avatars/parents/crown.png"),
    bg: "#FEF3C7",
    borderColor: "#D97706",
  },
  heart: {
    id: "heart",
    label: "Rehber Kalp",
    image: require("../../assets/avatars/parents/heart.png"),
    bg: "#ECFDF5",
    borderColor: "#10B981",
  },
  lighthouse: {
    id: "lighthouse",
    label: "Deniz Feneri",
    image: require("../../assets/avatars/parents/lighthouse.png"),
    bg: "#E0F2FE",
    borderColor: "#0284C7",
  },
};

export const AVAILABLE_PARENT_AVATARS = Object.values(PARENT_AVATAR_MAP);

// 🎯 Ebeveyn avatarı güvenli getirme köprüsü (Eski 'guardian-shield' verilerini 'shield'e yönlendirir):
export const getParentAvatarSource = (avatarId) => {
  if (avatarId === "guardian-shield") return PARENT_AVATAR_MAP.shield.image;
  if (avatarId === "mother-1" || avatarId === "mother-glasses")
    return PARENT_AVATAR_MAP.mom.image;
  if (avatarId === "father-1" || avatarId === "father-glasses")
    return PARENT_AVATAR_MAP.dad.image;
  if (avatarId === "super-mom") return PARENT_AVATAR_MAP.star.image;
  if (avatarId === "security-crown") return PARENT_AVATAR_MAP.crown.image;
  if (avatarId === "family-guard") return PARENT_AVATAR_MAP.house.image;

  return (
    PARENT_AVATAR_MAP[avatarId]?.image ||
    require("../../assets/avatars/parents/shield.png")
  );
};

// 🎯 3. İLGİ ALANLARI LİSTESİ
export const AVAILABLE_INTERESTS = [
  { id: "Gaming", icon: "controller-classic", label: "Oyun & Eğlence" },
  { id: "Math", icon: "calculator-variant", label: "Matematik & Mantık" },
  { id: "Space", icon: "telescope", label: "Uzay & Evren" },
  { id: "Coding", icon: "code-tags", label: "Kodlama & Robotik" },
  { id: "Art", icon: "palette", label: "Resim & Sanat" },
  { id: "Music", icon: "music", label: "Müzik & Ritim" },
  { id: "Nature", icon: "leaf", label: "Doğa & Hayvanlar" },
  { id: "Science", icon: "flask", label: "Bilim & Deney" },
  { id: "Sports", icon: "soccer", label: "Spor & Hareket" },
  { id: "Story", icon: "book-open-page-variant", label: "Masal & Dil" },
];
