// src/games/SeasonsScreen.js
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from "react-native";
import { auth, db } from "../api/firebaseConfig";
import { saveModuleScore } from "../api/gameScoreService";
import { ConfettiExplosion } from "../components/Confetti";
import GameContainerScreen from "../screens/child/GameContainerScreen";
import HapticHelper from "../services/hapticHelper";
import SoundManager from "../services/SoundManager";
import {
  BG_MENU,
  SEASONS_CATEGORIES,
  SEASON_CHOICES,
  WHEEL_SECTORS,
  WHEEL_ITEMS_POOL,
  getQuestionsForSeasonCategory,
} from "./seasonsData";

let Speech = null;
try {
  Speech = require("expo-speech");
} catch (e) {
  console.log("expo-speech hazır değil");
}

let speechTimeoutRef = null;
let roundTransitionTimerRef = null;

const stopAllSpeech = () => {
  if (speechTimeoutRef) {
    clearTimeout(speechTimeoutRef);
    speechTimeoutRef = null;
  }
  if (roundTransitionTimerRef) {
    clearTimeout(roundTransitionTimerRef);
    roundTransitionTimerRef = null;
  }
  try {
    if (Speech?.stop) Speech.stop();
  } catch (e) {}
};

const speakTurkish = (text, delay = 0) => {
  if (
    !Speech?.speak ||
    !text ||
    typeof text !== "string" ||
    text.trim().length === 0
  )
    return;

  if (speechTimeoutRef) {
    clearTimeout(speechTimeoutRef);
    speechTimeoutRef = null;
  }

  const runSpeech = () => {
    try {
      Speech.stop();
      Speech.speak(text.trim(), {
        language: "tr-TR",
        pitch: 1.25,
        rate: 1.15,
      });
    } catch (err) {
      console.log("Speech hatası:", err);
    }
  };

  if (delay > 0) {
    speechTimeoutRef = setTimeout(runSpeech, delay);
  } else {
    runSpeech();
  }
};

const { width } = Dimensions.get("window");

// 🌟 İlerleme Çubuğu Bileşeni
const ProgressBar = ({ current, total }) => {
  const animatedWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const percentage =
      total > 0 ? Math.min(Math.max((current / total) * 100, 0), 100) : 0;
    Animated.spring(animatedWidth, {
      toValue: percentage,
      friction: 8,
      tension: 40,
      useNativeDriver: false,
    }).start();
  }, [current, total]);

  const barWidthInterpolated = animatedWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={styles.progressBarWrapper}>
      <View style={styles.progressBarTrack}>
        <Animated.View
          style={[styles.progressBarFill, { width: barWidthInterpolated }]}
        >
          {current > 0 && (
            <View
              style={[
                styles.progressBarStar,
                current >= total && { right: -6 },
              ]}
            >
              <MaterialCommunityIcons name="star" size={16} color="#f59e0b" />
            </View>
          )}
        </Animated.View>
      </View>
      <View style={styles.counterBadge}>
        <Text style={styles.progressCounterText}>
          {Math.min(current, total)} / {total}
        </Text>
      </View>
    </View>
  );
};

// -------------------------------------------------------------
// 🎡 ÇOCUK KONTROLLÜ BÜYÜK MEVSİM ÇARKI (Buton Çarkın Dışında)
// -------------------------------------------------------------
const SeasonWheelGame = ({ onRoundCompleted, onPointEarned }) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [hasSpun, setHasSpun] = useState(false);
  const [currentSeason, setCurrentSeason] = useState(null);
  const [currentPool, setCurrentPool] = useState([]);
  const [targetItemIds, setTargetItemIds] = useState([]);
  const [foundItemIds, setFoundItemIds] = useState(new Set());
  const [wrongItemId, setWrongItemId] = useState(null);

  const currentRotationRef = useRef(0);
  const wheelSpinAnim = useRef(new Animated.Value(0)).current;
  const shakeItemAnim = useRef(new Animated.Value(0)).current;
  const successBadgeAnim = useRef(new Animated.Value(1)).current;
  const pulseBtnAnim = useRef(new Animated.Value(1)).current;

  const SECTOR_ANGLES = {
    summer: 315,
    autumn: 225,
    winter: 135,
    spring: 45,
  };

  const SEASONS_LIST = [
    { id: "spring", name: "İlkbahar" },
    { id: "summer", name: "Yaz" },
    { id: "autumn", name: "Sonbahar" },
    { id: "winter", name: "Kış" },
  ];

  useEffect(() => {
    if (!hasSpun && !isSpinning) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseBtnAnim, {
            toValue: 1.08,
            duration: 550,
            useNativeDriver: true,
          }),
          Animated.timing(pulseBtnAnim, {
            toValue: 1,
            duration: 550,
            useNativeDriver: true,
          }),
        ])
      );
      loop.start();
      return () => loop.stop();
    } else {
      pulseBtnAnim.setValue(1);
    }
  }, [hasSpun, isSpinning]);

  const spinTheWheel = () => {
    if (isSpinning) return;

    stopAllSpeech();
    setIsSpinning(true);
    setHasSpun(false);
    setFoundItemIds(new Set());
    setWrongItemId(null);
    Vibration.vibrate(35);
    SoundManager?.playSound?.("tap");

    const pickedSeason =
      SEASONS_LIST[Math.floor(Math.random() * SEASONS_LIST.length)];

    const baseTargetAngle = SECTOR_ANGLES[pickedSeason.id];
    const fullSpins = 1440;
    const nextRotation =
      Math.ceil(currentRotationRef.current / 360) * 360 +
      fullSpins +
      baseTargetAngle;

    Animated.timing(wheelSpinAnim, {
      toValue: nextRotation,
      duration: 2200,
      easing: Easing.out(Easing.back(1.1)),
      useNativeDriver: true,
    }).start(() => {
      currentRotationRef.current = nextRotation;
      setIsSpinning(false);
      setHasSpun(true);
      setCurrentSeason(pickedSeason);

      const correctPool = [...(WHEEL_ITEMS_POOL[pickedSeason.id] || [])].sort(
        () => 0.5 - Math.random()
      );
      const targets = correctPool.slice(0, 2);

      const otherSeasons = Object.keys(WHEEL_ITEMS_POOL).filter(
        (k) => k !== pickedSeason.id
      );
      const distractors = [];
      otherSeasons.forEach((k) => {
        const randomItem =
          WHEEL_ITEMS_POOL[k][
            Math.floor(Math.random() * WHEEL_ITEMS_POOL[k].length)
          ];
        if (
          distractors.length < 2 &&
          !distractors.some((d) => d.id === randomItem.id)
        ) {
          distractors.push(randomItem);
        }
      });

      const roundPool = [...targets, ...distractors].sort(
        () => 0.5 - Math.random()
      );
      setCurrentPool(roundPool);
      setTargetItemIds(targets.map((t) => t.id));

      Vibration.vibrate([0, 40, 30, 40]);
      HapticHelper?.success?.();
      SoundManager?.playSound?.("correct");

      speakTurkish(
        `Çark durdu! ${pickedSeason.name} mevsimi geldi! ${pickedSeason.name} parçalarını bul!`,
        150
      );
    });
  };

  useEffect(() => {
    speakTurkish("Çarkı çevirmek için aşağıdaki butona dokun!", 450);
  }, []);

  const handleItemPress = (item) => {
    if (isSpinning || !hasSpun || !currentSeason) return;

    if (foundItemIds.has(item.id)) {
      speakTurkish(`Bu bir ${item.name}! Zaten buldun!`);
      return;
    }

    const isCorrect = targetItemIds.includes(item.id);

    if (isCorrect) {
      Vibration.vibrate(35);
      HapticHelper?.success?.();
      SoundManager?.playSound?.("correct");
      onPointEarned?.(3);

      const nextFound = new Set(foundItemIds);
      nextFound.add(item.id);
      setFoundItemIds(nextFound);

      Animated.sequence([
        Animated.timing(successBadgeAnim, {
          toValue: 1.2,
          duration: 120,
          useNativeDriver: true,
        }),
        Animated.spring(successBadgeAnim, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }),
      ]).start();

      if (nextFound.size >= targetItemIds.length) {
        speakTurkish(
          `Aferin, ${item.name}! Harika! Bütün ${currentSeason.name} nesnelerini buldun!`,
          100
        );
        roundTransitionTimerRef = setTimeout(
          () => onRoundCompleted?.(),
          3600
        );
      } else {
        speakTurkish(`Aferin, ${item.name}!`, 100);
      }
    } else {
      setWrongItemId(item.id);
      Vibration.vibrate([0, 50, 30, 50]);
      HapticHelper?.error?.();
      SoundManager?.playSound?.("wrong");

      speakTurkish(
        `Hayır, ${item.name} ${currentSeason.name} mevsimine ait değil!`,
        100
      );

      Animated.sequence([
        Animated.timing(shakeItemAnim, {
          toValue: 8,
          duration: 45,
          useNativeDriver: true,
        }),
        Animated.timing(shakeItemAnim, {
          toValue: -8,
          duration: 45,
          useNativeDriver: true,
        }),
        Animated.timing(shakeItemAnim, {
          toValue: 6,
          duration: 45,
          useNativeDriver: true,
        }),
        Animated.timing(shakeItemAnim, {
          toValue: 0,
          duration: 45,
          useNativeDriver: true,
        }),
      ]).start(() => setWrongItemId(null));
    }
  };

  const spinInterpolation = wheelSpinAnim.interpolate({
    inputRange: [0, 36000],
    outputRange: ["0deg", "36000deg"],
  });

  return (
    <View style={styles.wheelGameContainer}>
      {/* 🎡 BÜYÜTÜLMÜŞ MEVSİM ÇARKI */}
      <View style={styles.wheelOuterFrame}>
        {/* Tepe İbresi */}
        <View style={styles.wheelPointerArrow}>
          <MaterialCommunityIcons
            name="triangle-down"
            size={40}
            color="#ef4444"
          />
        </View>

        {/* 4 Renkli Çark (230x230) */}
        <Animated.View
          style={[
            styles.wheelCircle,
            { transform: [{ rotate: spinInterpolation }] },
          ]}
        >
          {WHEEL_SECTORS.map((sector) => (
            <View
              key={sector.id}
              style={[
                styles.wheelQuarter,
                { backgroundColor: sector.color },
                sector.id === "spring" && styles.quarterSpring,
                sector.id === "summer" && styles.quarterSummer,
                sector.id === "autumn" && styles.quarterAutumn,
                sector.id === "winter" && styles.quarterWinter,
              ]}
            >
              <Text style={styles.wheelQuarterText}>{sector.name}</Text>
            </View>
          ))}

          {/* Çarkın Ortasındaki Dekoratif Mil Göbeği */}
          <View style={styles.wheelCenterPin}>
            <View style={styles.wheelCenterPinDot} />
          </View>
        </Animated.View>
      </View>

      {/* Çarkın Dışında Yer Alan Döndürme Butonu */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={spinTheWheel}
        disabled={isSpinning}
      >
        <Animated.View
          style={[
            styles.wheelSpinBtn,
            !hasSpun &&
              !isSpinning && { transform: [{ scale: pulseBtnAnim }] },
            isSpinning && styles.wheelSpinBtnDisabled,
          ]}
        >
          <MaterialCommunityIcons
            name="rotate-right"
            size={22}
            color="#ffffff"
          />
          <Text style={styles.wheelSpinBtnText}>
            {isSpinning ? "DÖNÜYOR..." : "ÇARKI ÇEVİR"}
          </Text>
        </Animated.View>
      </TouchableOpacity>

      {/* Yönerge Kutusu */}
      <View style={styles.wheelInstructionCard}>
        <Text style={styles.wheelInstructionTitle}>
          {isSpinning
            ? "🌀 Çark Dönüyor..."
            : hasSpun && currentSeason
            ? `🎯 ${currentSeason.name} Mevsimi Geldi!`
            : "👆 Çarkı Çevir Butonuna Dokun!"}
        </Text>
        <Text style={styles.wheelInstructionSub}>
          {isSpinning
            ? "Bakalım ibre hangi mevsimde duracak?"
            : hasSpun && currentSeason
            ? `${currentSeason.name} mevsimine ait nesneleri seç 👇`
            : "Çarkı döndürmek için yukarıdaki butona bas"}
        </Text>
      </View>

      {/* 4 Karışık Nesne Kartı */}
      <View style={styles.wheelItemsGrid}>
        {hasSpun &&
          currentPool.map((item) => {
            const isFound = foundItemIds.has(item.id);
            const isWrong = wrongItemId === item.id;

            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.78}
                onPress={() => handleItemPress(item)}
              >
                <Animated.View
                  style={[
                    styles.wheelItemCard,
                    isFound && styles.wheelItemCardFound,
                    isWrong && {
                      transform: [{ translateX: shakeItemAnim }],
                      borderColor: "#ef4444",
                      backgroundColor: "#fee2e2",
                    },
                  ]}
                >
                  <Image
                    source={item.image}
                    style={styles.wheelItemImg}
                    resizeMode="contain"
                  />
                  <Text style={styles.wheelItemName}>{item.name}</Text>

                  {isFound && (
                    <View style={styles.wheelItemCheckBadge}>
                      <MaterialCommunityIcons
                        name="check-bold"
                        size={16}
                        color="#fff"
                      />
                    </View>
                  )}
                </Animated.View>
              </TouchableOpacity>
            );
          })}
      </View>
    </View>
  );
};

// -------------------------------------------------------------
// 🎮 ANA EKRAN BİLEŞENİ
// -------------------------------------------------------------
const SeasonsScreen = ({ navigation, route }) => {
  const kidId = route?.params?.kidId || route?.params?.params?.kidId;

  const [selectedCategory, setSelectedCategory] = useState(null);
  const selectedCategoryRef = useRef(null);
  useEffect(() => {
    selectedCategoryRef.current = selectedCategory;
  }, [selectedCategory]);

  const [questions, setQuestions] = useState([]);
  const [levelIdx, setLevelIdx] = useState(0);
  const [progressStep, setProgressStep] = useState(0);

  // 🎯 Skor Yönetimi
  const [todayGameScore, setTodayGameScore] = useState(0);
  const [moduleDailyScores, setModuleDailyScores] = useState({});
  const [sessionEarned, setSessionEarned] = useState(0);

  const [isCompleted, setIsCompleted] = useState(false);
  const [showLiveConfetti, setShowLiveConfetti] = useState(false);

  // Modül 2 (Ağaç)
  const [treeImage, setTreeImage] = useState(null);
  const [treeSuccess, setTreeSuccess] = useState(false);

  // Modül 3 (Gardırop)
  const [dressStepIdx, setDressStepIdx] = useState(0);
  const [dressFullReady, setDressFullReady] = useState(false);

  // Modül 4 (Dedektif)
  const [wrongSeasonId, setWrongSeasonId] = useState(null);
  const [correctSeasonId, setCorrectSeasonId] = useState(null);

  const bounceAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const sessionScoreRef = useRef(sessionEarned);
  useEffect(() => {
    sessionScoreRef.current = sessionEarned;
  }, [sessionEarned]);

  // Firestore Dinleme
  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser || !kidId) return;

    const kidDocRef = doc(db, "users", currentUser.uid, "kids", kidId);
    const unsubscribe = onSnapshot(
      kidDocRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          const now = new Date();
          const y = now.getFullYear();
          const m = String(now.getMonth() + 1).padStart(2, "0");
          const d = String(now.getDate()).padStart(2, "0");
          const todayStr = `${y}-${m}-${d}`;

          const seasonStats = data.gameStats?.seasons;
          if (seasonStats?.lastPlayedDate === todayStr) {
            setTodayGameScore(Number(seasonStats.todayScore) || 0);
            setModuleDailyScores(seasonStats.modules || {});
          } else {
            setTodayGameScore(0);
            setModuleDailyScores({});
          }
        }
      },
      (error) => {
        console.error("❌ [SeasonsScreen] Firestore Dinleme Hatası:", error);
      },
    );

    return () => unsubscribe();
  }, [kidId]);

  useEffect(() => {
    const unsub = navigation?.addListener?.("beforeRemove", () => {
      stopAllSpeech();
    });
    return () => {
      stopAllSpeech();
      if (unsub) unsub();
    };
  }, [navigation]);

  const currentLevel = questions[levelIdx];

  const addPointsAndSave = (pts) => {
    const updated = sessionScoreRef.current + pts;
    setSessionEarned(updated);
    if (kidId && selectedCategory?.id) {
      saveModuleScore(kidId, "seasons", selectedCategory.id, updated);
    }
  };

  useEffect(() => {
    if (!currentLevel) return;

    setWrongSeasonId(null);
    setCorrectSeasonId(null);

    if (selectedCategory?.id === "learn") {
      setProgressStep(levelIdx);
      speakTurkish(currentLevel.infoText, 450);
    } else if (selectedCategory?.id === "wheel") {
      setProgressStep(levelIdx);
    } else if (selectedCategory?.id === "tree") {
      setProgressStep(levelIdx);
      setTreeImage(currentLevel.initialTree);
      setTreeSuccess(false);
      speakTurkish(currentLevel.instruction, 550);
    } else if (selectedCategory?.id === "dress") {
      setProgressStep(levelIdx);
      setDressStepIdx(0);
      setDressFullReady(false);
      speakTurkish(
        currentLevel.instruction + " " + currentLevel.steps[0].prompt,
        550,
      );
    } else if (selectedCategory?.id === "detective") {
      setProgressStep(levelIdx);
      speakTurkish(currentLevel.instruction, 550);
    }
  }, [selectedCategory, levelIdx, questions]);

  const handleSelectCategory = (cat) => {
    stopAllSpeech();
    Vibration.vibrate(30);
    try {
      HapticHelper?.light?.();
    } catch (e) {}
    try {
      SoundManager?.playSound?.("tap");
    } catch (e) {}

    const priorScore = Number(moduleDailyScores[cat.id]) || 0;
    setSessionEarned(priorScore);

    const generated = getQuestionsForSeasonCategory(cat.id);
    setQuestions(generated);
    setSelectedCategory(cat);
    setLevelIdx(0);
    setProgressStep(0);
    setIsCompleted(false);
    setShowLiveConfetti(false);

    if (cat.id === "learn") {
      speakTurkish(generated[0]?.infoText || cat.speakText, 150);
    } else if (cat.id === "wheel") {
      speakTurkish(
        "Neşeli Mevsim Çarkı başladı! Çarkı çevir ve parçaları bul!",
        150,
      );
    }
  };

  const handleRoundComplete = () => {
    if (levelIdx + 1 >= questions.length) {
      setProgressStep(questions.length);
      addPointsAndSave(5);

      setShowLiveConfetti(true);
      try {
        SoundManager?.playSound?.("win");
      } catch (e) {}
      Vibration.vibrate([0, 80, 50, 80]);
      try {
        HapticHelper?.celebration?.();
      } catch (e) {}
      speakTurkish("Tebrikler! Mevsimler modülünü tamamladın!", 250);

      roundTransitionTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        setIsCompleted(true);
      }, 2800);
    } else {
      const next = levelIdx + 1;
      setLevelIdx(next);
      setProgressStep(next);
    }
  };

  // Modül 2: Ağaç Seçimi
  const handleTreeOptionPress = (opt) => {
    if (treeSuccess) return;

    if (opt.id === currentLevel.correctOptionId) {
      setTreeSuccess(true);
      setTreeImage(currentLevel.resultTree);
      Vibration.vibrate(40);
      try {
        HapticHelper?.success?.();
      } catch (e) {}
      try {
        SoundManager?.playSound?.("correct");
      } catch (e) {}

      addPointsAndSave(3);
      speakTurkish(currentLevel.successSpeech, 100);

      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.12,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 4,
          useNativeDriver: true,
        }),
      ]).start();

      roundTransitionTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        handleRoundComplete();
      }, 3200);
    } else {
      Vibration.vibrate([0, 50, 30, 50]);
      try {
        HapticHelper?.error?.();
      } catch (e) {}
      try {
        SoundManager?.playSound?.("wrong");
      } catch (e) {}
      speakTurkish(`Bu bir ${opt.name}, şimdi değil!`, 100);
    }
  };

  // Modül 3: Gardırop Seçimi
  const handleDressOptionPress = (opt) => {
    if (dressFullReady) return;

    const currentStep = currentLevel.steps[dressStepIdx];
    if (opt.id === currentStep.correctId) {
      Vibration.vibrate(35);
      try {
        HapticHelper?.success?.();
      } catch (e) {}
      try {
        SoundManager?.playSound?.("correct");
      } catch (e) {}

      addPointsAndSave(3);

      const nextStepIdx = dressStepIdx + 1;
      if (nextStepIdx < currentLevel.steps.length) {
        setDressStepIdx(nextStepIdx);
        speakTurkish(
          `Harika! Şimdi ${currentLevel.steps[nextStepIdx].prompt}`,
          250,
        );
      } else {
        setDressFullReady(true);
        speakTurkish("Süper! Karakterimiz harika giyindi!", 100);
        roundTransitionTimerRef = setTimeout(() => {
          if (!selectedCategoryRef.current) return;
          handleRoundComplete();
        }, 3200);
      }
    } else {
      Vibration.vibrate([0, 50, 30, 50]);
      try {
        HapticHelper?.error?.();
      } catch (e) {}
      try {
        SoundManager?.playSound?.("wrong");
      } catch (e) {}
      speakTurkish(`Hayır, ${opt.name} bu havaya uygun değil!`, 100);
    }
  };

  // 🔍 Modül 4: Dedektif Seçimi
  const handleSeasonSelectForDetective = (season) => {
    if (isCompleted || correctSeasonId) return;

    if (season.id === currentLevel.correctSeasonId) {
      setCorrectSeasonId(season.id);
      setWrongSeasonId(null);
      Vibration.vibrate(40);
      try {
        HapticHelper?.success?.();
      } catch (e) {}
      try {
        SoundManager?.playSound?.("correct");
      } catch (e) {}

      addPointsAndSave(3);
      speakTurkish(
        `Aferin! ${currentLevel.itemName} ${season.name} mevsimine aittir!`,
        100,
      );

      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.15,
          duration: 160,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }),
      ]).start();

      roundTransitionTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        handleRoundComplete();
      }, 3200);
    } else {
      setWrongSeasonId(season.id);
      Vibration.vibrate([0, 60, 40, 60]);
      try {
        HapticHelper?.error?.();
      } catch (e) {}
      try {
        SoundManager?.playSound?.("wrong");
      } catch (e) {}

      speakTurkish(
        `Hayır, ${currentLevel.itemName} ${season.name} mevsimine ait değildir!`,
        100,
      );

      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 12,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -12,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 8,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 50,
          useNativeDriver: true,
        }),
      ]).start();

      setTimeout(() => setWrongSeasonId(null), 700);
    }
  };

  const handleRestart = () => {
    stopAllSpeech();
    Vibration.vibrate(25);
    try {
      SoundManager?.playSound?.("tap");
    } catch (e) {}

    const priorScore = Number(moduleDailyScores[selectedCategory.id]) || 0;
    setSessionEarned(priorScore);

    const generated = getQuestionsForSeasonCategory(selectedCategory.id);
    setQuestions(generated);
    setLevelIdx(0);
    setProgressStep(0);
    setIsCompleted(false);
    setShowLiveConfetti(false);
  };

  const handleBackToMenu = () => {
    stopAllSpeech();
    Vibration.vibrate(25);
    try {
      SoundManager?.playSound?.("tap");
    } catch (e) {}

    setSelectedCategory(null);
    setQuestions([]);
    setLevelIdx(0);
    setProgressStep(0);
    setIsCompleted(false);
  };

  return (
    <GameContainerScreen
      navigation={navigation}
      route={route}
      score={selectedCategory ? sessionEarned : todayGameScore}
      title={selectedCategory ? selectedCategory.name : "Mevsimler"}
      backgroundImage={selectedCategory ? selectedCategory.bg : BG_MENU}
    >
      {showLiveConfetti && <ConfettiExplosion />}

      {!selectedCategory ? (
        // 🏡 KATEGORİ MENÜSÜ
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.categoryMenuContainer}
        >
          <View style={styles.categoryGrid}>
            {SEASONS_CATEGORIES.map((cat) => (
              <View
                key={cat.id}
                style={[
                  cat.isBanner
                    ? styles.categoryBannerCard
                    : styles.categoryCard,
                  { borderColor: cat.color },
                ]}
              >
                <TouchableOpacity
                  style={styles.catSpeakerBtn}
                  activeOpacity={0.7}
                  onPress={(e) => {
                    e.stopPropagation();
                    speakTurkish(cat.speakText);
                  }}
                >
                  <MaterialCommunityIcons
                    name="volume-high"
                    size={18}
                    color={cat.color}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => handleSelectCategory(cat)}
                  style={
                    cat.isBanner
                      ? styles.categoryBannerInner
                      : styles.categoryCardInner
                  }
                >
                  <View
                    style={[
                      cat.isBanner
                        ? styles.catBannerIconWrapper
                        : styles.catIconWrapper,
                      { backgroundColor: cat.color + "25" },
                    ]}
                  >
                    <Image
                      source={cat.icon}
                      style={styles.catIconImg}
                      resizeMode="cover"
                    />
                  </View>
                  <Text
                    style={
                      cat.isBanner
                        ? styles.categoryBannerName
                        : styles.categoryName
                    }
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </ScrollView>
      ) : isCompleted ? (
        // 🏆 BAŞARI EKRANI
        <View style={styles.completedContainer}>
          <ConfettiExplosion />
          <View style={styles.completedCard}>
            <MaterialCommunityIcons name="trophy" size={88} color="#eab308" />
            <Text style={styles.completedTitle}>Harikasın!</Text>
            <Text style={styles.completedSubtitle}>
              {selectedCategory.name} modülünü başarıyla bitirdin!
            </Text>
            <View style={styles.completedScoreBox}>
              <MaterialCommunityIcons name="star" size={26} color="#f59e0b" />
              <Text style={styles.completedScoreText}>
                Kazanılan Puan: {sessionEarned}
              </Text>
            </View>
            <View style={styles.completedActions}>
              <TouchableOpacity
                style={[styles.actionBtn, styles.replayBtn]}
                onPress={handleRestart}
              >
                <MaterialCommunityIcons name="reload" size={22} color="#fff" />
                <Text style={styles.actionBtnText}>Tekrar Oyna</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, styles.menuBtn]}
                onPress={handleBackToMenu}
              >
                <MaterialCommunityIcons
                  name="view-grid"
                  size={22}
                  color="#4648d4"
                />
                <Text style={[styles.actionBtnText, { color: "#4648d4" }]}>
                  Mevsim Menüsü
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ) : selectedCategory.id === "learn" ? (
        // 🌸 MODÜL 1: TANIMA (İki Bölmeli Kart)
        <View style={styles.gameContainer}>
          <ProgressBar current={progressStep} total={questions.length} />

          <View style={styles.learnDualCard}>
            <TouchableOpacity
              style={styles.learnTopSection}
              activeOpacity={0.88}
              onPress={() => {
                Vibration.vibrate(25);
                SoundManager?.playSound?.("tap");
                Animated.sequence([
                  Animated.timing(bounceAnim, {
                    toValue: 1.15,
                    duration: 130,
                    useNativeDriver: true,
                  }),
                  Animated.spring(bounceAnim, {
                    toValue: 1,
                    friction: 3,
                    useNativeDriver: true,
                  }),
                ]).start();
                speakTurkish(currentLevel.infoText);
              }}
            >
              <Animated.Image
                source={currentLevel.image}
                style={[
                  styles.learnSceneImg,
                  { transform: [{ scale: bounceAnim }] },
                ]}
                resizeMode="contain"
              />
              <Text style={styles.cardMainTitle}>{currentLevel.name}</Text>
              <Text style={styles.cardDescText}>{currentLevel.infoText}</Text>
              <Text style={styles.touchHint}>
                (Tekrar dinlemek için dokun 🔊)
              </Text>
            </TouchableOpacity>

            <View style={styles.cardDivider} />

            <View style={styles.learnExamplesContainer}>
              <Text style={styles.examplesTitle}>Bu mevsimde neler var?</Text>
              <View style={styles.examplesRow}>
                {currentLevel.examples?.map((ex, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.exampleItemBtn}
                    activeOpacity={0.75}
                    onPress={() => {
                      Vibration.vibrate(20);
                      SoundManager?.playSound?.("tap");
                      speakTurkish(
                        `${currentLevel.name} mevsiminde ${ex.name}!`,
                      );
                    }}
                  >
                    <View style={styles.exampleImgWrapper}>
                      <Image
                        source={ex.image}
                        style={styles.exampleImg}
                        resizeMode="contain"
                      />
                    </View>
                    <Text style={styles.exampleNameText}>{ex.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <View style={styles.navRow}>
            {levelIdx > 0 ? (
              <TouchableOpacity
                style={styles.navBtn}
                onPress={() => {
                  const prev = levelIdx - 1;
                  setLevelIdx(prev);
                  setProgressStep(prev);
                }}
              >
                <MaterialCommunityIcons
                  name="arrow-left"
                  size={20}
                  color="#fff"
                />
                <Text style={styles.navBtnText}>Önceki</Text>
              </TouchableOpacity>
            ) : (
              <View style={{ width: 100 }} />
            )}

            <TouchableOpacity
              style={[styles.navBtn, styles.nextNavBtn]}
              onPress={() => {
                addPointsAndSave(3);
                handleRoundComplete();
              }}
            >
              <Text style={styles.navBtnText}>
                {levelIdx + 1 >= questions.length ? "Bitir" : "Sonraki"}
              </Text>
              <MaterialCommunityIcons
                name="arrow-right"
                size={20}
                color="#fff"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.changeCatBtn}
            onPress={handleBackToMenu}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={16}
              color="#64748b"
            />
            <Text style={styles.changeCatText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      ) : selectedCategory.id === "wheel" ? (
        // 🎡 MODÜL 5: NEŞELİ MEVSİM ÇARKI
        <View style={styles.gameContainer}>
          <ProgressBar current={progressStep} total={questions.length} />

          {currentLevel ? (
            <SeasonWheelGame
              key={`wheel_game_${currentLevel.id}_${levelIdx}`}
              levelData={currentLevel}
              onPointEarned={(pts) => addPointsAndSave(pts)}
              onRoundCompleted={() => handleRoundComplete()}
            />
          ) : null}

          <TouchableOpacity
            style={styles.changeCatBtn}
            onPress={handleBackToMenu}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={16}
              color="#64748b"
            />
            <Text style={styles.changeCatText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      ) : selectedCategory.id === "tree" ? (
        // 🌳 MODÜL 2: SİHİRLİ AĞAÇ
        <View style={styles.gameContainer}>
          <ProgressBar current={progressStep} total={questions.length} />
          <TouchableOpacity
            style={styles.instructionBanner}
            activeOpacity={0.85}
            onPress={() => speakTurkish(currentLevel.instruction)}
          >
            <Text style={styles.instructionText}>
              {currentLevel.instruction}
            </Text>
            <View style={styles.standardSpeakerBadge}>
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </View>
          </TouchableOpacity>

          <Animated.View
            style={[
              styles.treeDisplayCard,
              { transform: [{ scale: scaleAnim }] },
            ]}
          >
            <Image
              source={treeImage}
              style={styles.treeMainImg}
              resizeMode="contain"
            />
          </Animated.View>

          <View style={styles.optionsRow}>
            {currentLevel.options.map((opt) => (
              <TouchableOpacity
                key={opt.id}
                style={styles.optionBox}
                activeOpacity={0.8}
                onPress={() => handleTreeOptionPress(opt)}
              >
                <Image
                  source={opt.image}
                  style={styles.optionBoxImg}
                  resizeMode="contain"
                />
                <Text style={styles.optionBoxText}>{opt.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity
            style={styles.changeCatBtn}
            onPress={handleBackToMenu}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={16}
              color="#64748b"
            />
            <Text style={styles.changeCatText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      ) : selectedCategory.id === "dress" ? (
        // 👗 MODÜL 3: GARDIROP
        <View style={styles.gameContainer}>
          <ProgressBar current={progressStep} total={questions.length} />
          <TouchableOpacity
            style={styles.instructionBanner}
            activeOpacity={0.85}
            onPress={() =>
              speakTurkish(
                currentLevel.steps[dressStepIdx]?.prompt ||
                  currentLevel.instruction,
              )
            }
          >
            <Text style={styles.instructionText}>
              {currentLevel.steps[dressStepIdx]?.prompt ||
                currentLevel.instruction}
            </Text>
            <View style={styles.standardSpeakerBadge}>
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </View>
          </TouchableOpacity>

          <View style={styles.charDisplayCard}>
            <Image
              source={
                dressFullReady ? currentLevel.charFull : currentLevel.charBase
              }
              style={styles.charMainImg}
              resizeMode="contain"
            />
          </View>

          <View style={styles.optionsRow}>
            {!dressFullReady &&
              currentLevel.steps[dressStepIdx]?.options.map((opt) => (
                <TouchableOpacity
                  key={opt.id}
                  style={styles.optionBox}
                  activeOpacity={0.8}
                  onPress={() => handleDressOptionPress(opt)}
                >
                  <Image
                    source={opt.image}
                    style={styles.optionBoxImg}
                    resizeMode="contain"
                  />
                  <Text style={styles.optionBoxText}>{opt.name}</Text>
                </TouchableOpacity>
              ))}
          </View>
          <TouchableOpacity
            style={styles.changeCatBtn}
            onPress={handleBackToMenu}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={16}
              color="#64748b"
            />
            <Text style={styles.changeCatText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      ) : (
        // 🔍 MODÜL 4: MEVSİM DEDEKTİFİ
        <View style={styles.gameContainer}>
          <ProgressBar current={progressStep} total={questions.length} />

          <TouchableOpacity
            style={styles.instructionBanner}
            activeOpacity={0.85}
            onPress={() => speakTurkish(currentLevel.instruction)}
          >
            <Text style={styles.instructionText}>
              {currentLevel.instruction}
            </Text>
            <View style={styles.standardSpeakerBadge}>
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </View>
          </TouchableOpacity>

          <Animated.View
            style={[
              styles.detectiveItemHeroCard,
              { transform: [{ scale: scaleAnim }] },
            ]}
          >
            <Image
              source={currentLevel.itemImage}
              style={styles.detectiveHeroImg}
              resizeMode="contain"
            />
            <Text style={styles.detectiveHeroName}>{currentLevel.itemName}</Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.seasonChoicesGrid,
              { transform: [{ translateX: shakeAnim }] },
            ]}
          >
            {SEASON_CHOICES.map((season) => {
              const isCorrect = correctSeasonId === season.id;
              const isWrong = wrongSeasonId === season.id;

              return (
                <TouchableOpacity
                  key={season.id}
                  activeOpacity={0.85}
                  onPress={() => handleSeasonSelectForDetective(season)}
                  style={[
                    styles.seasonSquareCard,
                    { borderColor: season.color },
                    isCorrect && styles.seasonSquareCardCorrect,
                    isWrong && styles.seasonSquareCardWrong,
                  ]}
                >
                  <Image
                    source={season.image}
                    style={styles.seasonSquareImg}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              );
            })}
          </Animated.View>

          <TouchableOpacity
            style={styles.changeCatBtn}
            onPress={handleBackToMenu}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={16}
              color="#64748b"
            />
            <Text style={styles.changeCatText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      )}
    </GameContainerScreen>
  );
};

const styles = StyleSheet.create({
  categoryMenuContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 40,
    alignItems: "center",
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    width: "100%",
  },
  categoryCard: {
    width: "48%",
    height: 130,
    backgroundColor: "#ffffff",
    borderRadius: 24,
    borderWidth: 3,
    marginBottom: 14,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    overflow: "hidden",
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  categoryCardInner: {
    paddingVertical: 18,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  catIconWrapper: {
    width: 76,
    height: 76,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    overflow: "hidden",
  },
  categoryBannerCard: {
    width: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 24,
    borderWidth: 3,
    elevation: 6,
    marginBottom: 14,
    overflow: "hidden",
  },
  categoryBannerInner: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
    gap: 16,
  },
  catBannerIconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  catSpeakerBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  catIconImg: {
    width: "100%",
    height: "100%",
    transform: [{ scale: 1.15 }],
  },
  categoryName: {
    fontSize: 15,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
  },
  categoryBannerName: {
    fontSize: 18,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
  },
  gameContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 4,
    paddingBottom: 24,
  },
  progressBarWrapper: {
    width: width * 0.82,
    alignItems: "center",
    marginVertical: 2,
  },
  progressBarTrack: {
    width: "100%",
    height: 16,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    justifyContent: "center",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#10b981",
    borderRadius: 10,
    position: "relative",
    justifyContent: "center",
  },
  progressBarStar: {
    position: "absolute",
    right: -12,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fde68a",
    elevation: 4,
  },
  counterBadge: {
    marginTop: 6,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    paddingHorizontal: 14,
    paddingVertical: 2,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
  },
  progressCounterText: {
    fontSize: 14,
    fontWeight: "900",
    color: "#1e293b",
    letterSpacing: 1,
  },
  standardSpeakerBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },
  instructionBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingVertical: 8,
    paddingLeft: 16,
    paddingRight: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    maxWidth: width * 0.9,
    gap: 8,
    alignSelf: "center",
  },
  instructionText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
  },
  learnDualCard: {
    width: width * 0.88,
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderRadius: 30,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    elevation: 7,
  },
  learnTopSection: {
    alignItems: "center",
    width: "100%",
  },
  learnSceneImg: {
    width: 170,
    height: 115,
    marginBottom: 6,
  },
  cardMainTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0f172a",
    marginBottom: 4,
  },
  cardDescText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 4,
  },
  touchHint: {
    fontSize: 11,
    fontWeight: "800",
    color: "#64748b",
  },
  cardDivider: {
    width: "90%",
    height: 1.5,
    backgroundColor: "#e2e8f0",
    marginVertical: 10,
  },
  learnExamplesContainer: {
    width: "100%",
    alignItems: "center",
  },
  examplesTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#94a3b8",
    marginBottom: 8,
  },
  examplesRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 14,
    width: "100%",
  },
  exampleItemBtn: {
    alignItems: "center",
    width: 76,
  },
  exampleImgWrapper: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#f8fafc",
    borderWidth: 2,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
    elevation: 2,
  },
  exampleImg: {
    width: 40,
    height: 40,
  },
  exampleNameText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#475569",
    textAlign: "center",
  },
  treeDisplayCard: {
    width: width * 0.84,
    height: 210,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    borderRadius: 28,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
  },
  treeMainImg: {
    width: "88%",
    height: "88%",
  },
  charDisplayCard: {
    width: width * 0.84,
    height: 220,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    borderRadius: 28,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
  },
  charMainImg: {
    width: "85%",
    height: "85%",
  },
  optionsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    width: "100%",
    paddingHorizontal: 16,
  },
  optionBox: {
    width: (width - 64) / 3,
    height: 105,
    backgroundColor: "#ffffff",
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
    padding: 6,
    elevation: 3,
  },
  optionBoxImg: {
    width: 55,
    height: 55,
    marginBottom: 4,
  },
  optionBoxText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#1e293b",
    textAlign: "center",
  },
  detectiveItemHeroCard: {
    width: width * 0.84,
    height: 165,
    backgroundColor: "#ffffff",
    borderRadius: 28,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    padding: 10,
  },
  detectiveHeroImg: {
    width: 90,
    height: 90,
    marginBottom: 4,
  },
  detectiveHeroName: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0f172a",
  },
  seasonChoicesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 14,
    width: width * 0.88,
  },
  seasonSquareCard: {
    width: (width * 0.88 - 14) / 2,
    aspectRatio: 1,
    backgroundColor: "#ffffff",
    borderRadius: 24,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    padding: 6,
    elevation: 4,
    overflow: "hidden",
  },
  seasonSquareCardCorrect: {
    borderColor: "#10b981",
    backgroundColor: "#dcfce7",
    elevation: 8,
    transform: [{ scale: 1.04 }],
  },
  seasonSquareCardWrong: {
    borderColor: "#ef4444",
    backgroundColor: "#fee2e2",
  },
  seasonSquareImg: {
    width: "100%",
    height: "100%",
    borderRadius: 18,
  },

  // 🎡 BÜYÜTÜLMÜŞ ÇARK VE DIŞ DÖNDÜRME BUTONU STİLLERİ
  wheelGameContainer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  wheelOuterFrame: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
    marginBottom: 8,
  },
  wheelPointerArrow: {
    position: "absolute",
    top: -16,
    zIndex: 99,
    elevation: 10,
  },
  wheelCircle: {
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 5,
    borderColor: "#cbd5e1",
    overflow: "hidden",
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
    elevation: 7,
  },
  wheelQuarter: {
    position: "absolute",
    width: "50%",
    height: "50%",
    alignItems: "center",
    justifyContent: "center",
  },
  quarterSpring: {
    top: 0,
    left: 0,
  },
  quarterSummer: {
    top: 0,
    right: 0,
  },
  quarterAutumn: {
    bottom: 0,
    right: 0,
  },
  quarterWinter: {
    bottom: 0,
    left: 0,
  },
  wheelQuarterText: {
    fontSize: 15,
    fontWeight: "900",
    color: "#ffffff",
    textShadowColor: "rgba(0,0,0,0.35)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  wheelCenterPin: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#ffffff",
    borderWidth: 3,
    borderColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    zIndex: 20,
  },
  wheelCenterPinDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#4648d4",
  },
  wheelSpinBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4648d4",
    paddingHorizontal: 26,
    paddingVertical: 11,
    borderRadius: 22,
    gap: 8,
    elevation: 5,
    marginBottom: 6,
  },
  wheelSpinBtnDisabled: {
    backgroundColor: "#94a3b8",
  },
  wheelSpinBtnText: {
    fontSize: 15,
    fontWeight: "900",
    color: "#ffffff",
    letterSpacing: 0.5,
  },
  wheelInstructionCard: {
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#8b5cf6",
    alignItems: "center",
    marginVertical: 6,
    width: width * 0.88,
    elevation: 3,
  },
  wheelInstructionTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#0f172a",
  },
  wheelInstructionSub: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748b",
    marginTop: 2,
    textAlign: "center",
  },
  wheelItemsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    width: width * 0.88,
  },
  wheelItemCard: {
    width: (width * 0.88 - 10) / 2,
    height: 82,
    backgroundColor: "#ffffff",
    borderRadius: 20,
    borderWidth: 2.5,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    padding: 6,
    elevation: 3,
    position: "relative",
  },
  wheelItemCardFound: {
    borderColor: "#10b981",
    backgroundColor: "#dcfce7",
    elevation: 6,
    transform: [{ scale: 1.03 }],
  },
  wheelItemImg: {
    width: 46,
    height: 46,
    marginBottom: 2,
  },
  wheelItemName: {
    fontSize: 12,
    fontWeight: "800",
    color: "#1e293b",
  },
  wheelItemCheckBadge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: "#10b981",
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  navRow: {
    flexDirection: "row",
    width: width * 0.88,
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  navBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#64748b",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 20,
    gap: 6,
    elevation: 4,
  },
  nextNavBtn: {
    backgroundColor: "#4648d4",
  },
  navBtnText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#fff",
  },
  changeCatBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    marginTop: 4,
  },
  changeCatText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#64748b",
  },
  completedContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  completedCard: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 32,
    padding: 24,
    alignItems: "center",
    elevation: 8,
  },
  completedTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: "#1e293b",
    marginTop: 8,
  },
  completedSubtitle: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 16,
  },
  completedScoreBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fef9c3",
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: "#fde68a",
  },
  completedScoreText: {
    fontSize: 16,
    fontWeight: "900",
    color: "#854d0e",
  },
  completedActions: {
    width: "100%",
    gap: 10,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 18,
  },
  replayBtn: {
    backgroundColor: "#eab308",
  },
  menuBtn: {
    backgroundColor: "#eef2ff",
  },
  actionBtnText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#fff",
  },
});

export default SeasonsScreen;