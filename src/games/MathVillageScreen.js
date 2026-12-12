// src/games/MathVillageScreen.js
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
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
  BG_MATH_MENU,
  generateQuestionsForCategory,
  MATH_ASSETS,
  MATH_CATEGORIES,
} from "./mathVillageData";

let Speech = null;
try {
  Speech = require("expo-speech");
} catch (e) {
  console.log("expo-speech hazır değil");
}

let speechTimeoutRef = null;
let categoryIntroTimerRef = null;
let roundTransitionTimerRef = null;

const stopAllSpeech = () => {
  if (speechTimeoutRef) {
    clearTimeout(speechTimeoutRef);
    speechTimeoutRef = null;
  }
  if (categoryIntroTimerRef) {
    clearTimeout(categoryIntroTimerRef);
    categoryIntroTimerRef = null;
  }
  if (roundTransitionTimerRef) {
    clearTimeout(roundTransitionTimerRef);
    roundTransitionTimerRef = null;
  }
  try {
    if (Speech?.stop) {
      Speech.stop();
    }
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

  const run = () => {
    try {
      Speech.stop();
      Speech.speak(text.trim(), { language: "tr-TR", pitch: 1.25, rate: 1.15 });
    } catch (e) {}
  };
  if (delay > 0) speechTimeoutRef = setTimeout(run, delay);
  else run();
};

const { width } = Dimensions.get("window");

// Cevap adedini ve alttaki havuz meyvelerini çocuk için dengeli hale getirir
const prepareBalancedLevel = (rawLevel, catId) => {
  if (!rawLevel) return rawLevel;
  const level = { ...rawLevel };

  if (
    catId === "garden_addition" ||
    catId === "carrot_subtraction" ||
    catId === "mystery_basket"
  ) {
    const targetItem = level.targetItem || level.item;
    const targetName = targetItem?.name || "meyve";

    // Çok kalabalık cevapları (örn. 7-10 adet) en fazla 5 adet olacak şekilde dengeler
    if (catId === "garden_addition" && level.leftGroup && level.rightGroup) {
      let l = [...level.leftGroup];
      let r = [...level.rightGroup];
      while (l.length + r.length > 5 && (l.length > 1 || r.length > 1)) {
        if (l.length >= r.length && l.length > 1) l.pop();
        else if (r.length > 1) r.pop();
      }
      const total = l.length + r.length;
      if (total !== level.expected) {
        level.leftGroup = l;
        level.rightGroup = r;
        level.expected = total;
        level.promptText = `${l.length} ${targetName} ile ${r.length} ${targetName} daha kaç tane eder? Sepete koy!`;
        level.feedback = `Harika! ${l.length} ile ${r.length} toplam ${total} ${targetName} eder!`;
      }
    } else if (
      catId === "carrot_subtraction" &&
      level.initialGroup &&
      level.removeGroup
    ) {
      let initG = [...level.initialGroup];
      let remG = [...level.removeGroup];
      while (initG.length - remG.length > 5 && initG.length > remG.length + 1) {
        initG.pop();
      }
      const remCount = Math.max(1, initG.length - remG.length);
      if (remCount !== level.remaining) {
        level.initialGroup = initG;
        level.removeGroup = remG;
        level.remaining = remCount;
        level.promptText = `${initG.length} ${targetName} vardı, ${remG.length} tanesi eksildi. Geriye kaç ${targetName} kaldı?`;
        level.feedback = `Aferin! Geriye tam ${remCount} ${targetName} kaldı!`;
      }
    } else if (
      catId === "mystery_basket" &&
      level.visibleGroup &&
      level.targetGroup
    ) {
      let visG = [...level.visibleGroup];
      let tarG = [...level.targetGroup];
      while (tarG.length - visG.length > 5 && tarG.length > visG.length + 1) {
        tarG.pop();
      }
      const miss = Math.max(1, tarG.length - visG.length);
      if (miss !== level.missingCount) {
        level.visibleGroup = visG;
        level.targetGroup = tarG;
        level.missingCount = miss;
        level.promptText = `${visG.length} ${targetName} ile kaç ${targetName} daha eklersek ${tarG.length} olur?`;
        level.feedback = `Süpersin! Sepete ${miss} ${targetName} koyunca tam ${tarG.length} oldu!`;
      }
    }

    // Havuzu hedef adet + 3 farklı çeldirici olacak şekilde sadeleştir ve benzersiz ID ver
    const needed =
      level.expected ?? level.remaining ?? level.missingCount ?? 2;
    const rawPool = Array.isArray(level.poolItems) ? level.poolItems : [];
    const distractors = rawPool
      .filter((f) => f && f.name !== targetName)
      .slice(0, 3);

    const balancedPool = [];
    if (targetItem) {
      for (let i = 0; i < needed; i++) {
        balancedPool.push({ ...targetItem, uid: `target_${i}_${Math.random()}` });
      }
    }
    distractors.forEach((d, idx) => {
      balancedPool.push({ ...d, uid: `dist_${idx}_${Math.random()}` });
    });

    level.poolItems = balancedPool.sort(() => 0.5 - Math.random());
  }

  return level;
};

// İlerleme Çubuğu
const ProgressBar = ({ current, total }) => {
  const animatedWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const pct =
      total > 0 ? Math.min(Math.max((current / total) * 100, 0), 100) : 0;
    Animated.spring(animatedWidth, {
      toValue: pct,
      friction: 8,
      tension: 40,
      useNativeDriver: false,
    }).start();
  }, [current, total]);

  return (
    <View style={styles.progressBarWrapper}>
      <View style={styles.progressBarTrack}>
        <Animated.View
          style={[
            styles.progressBarFill,
            {
              width: animatedWidth.interpolate({
                inputRange: [0, 100],
                outputRange: ["0%", "100%"],
              }),
            },
          ]}
        >
          {current > 0 && (
            <View style={styles.progressBarStar}>
              <MaterialCommunityIcons name="star" size={16} color="#f59e0b" />
            </View>
          )}
        </Animated.View>
      </View>
    </View>
  );
};

// Vektörel İşlem Rozeti (+, -, ×, =)
const MathBadge = ({ type }) => {
  const iconMap = {
    "+": { name: "plus", bg: "#fecdd3", color: "#e11d48" },
    "-": { name: "minus", bg: "#bae6fd", color: "#0284c7" },
    "×": { name: "close", bg: "#f5d0fe", color: "#a21caf" },
    "=": { name: "equal", bg: "#fef08a", color: "#ca8a04" },
  };
  const current = iconMap[type] || iconMap["+"];

  return (
    <View style={[styles.mathSymbolBadge, { backgroundColor: current.bg }]}>
      <MaterialCommunityIcons
        name={current.name}
        size={28}
        color={current.color}
      />
    </View>
  );
};

const MathVillageScreen = ({ navigation, route }) => {
  const kidId = route?.params?.kidId || route?.params?.params?.kidId;

  const [selectedCategory, setSelectedCategory] = useState(null);
  const selectedCategoryRef = useRef(null);
  useEffect(() => {
    selectedCategoryRef.current = selectedCategory;
  }, [selectedCategory]);

  const [questions, setQuestions] = useState([]);
  const [levelIdx, setLevelIdx] = useState(0);

  const isTransitioningRef = useRef(false);

  const [todayGameScore, setTodayGameScore] = useState(0);
  const [moduleDailyScores, setModuleDailyScores] = useState({});
  const [sessionEarned, setSessionEarned] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Öğrenme modülü etkileşimleri
  const [exploreTappedItems, setExploreTappedItems] = useState([]);

  // Toplama, Çıkarma & Gizemli Sepet: Çocuğun kutuya/kasaya koyduğu ve havuzda kalan meyveler
  const [placedItems, setPlacedItems] = useState([]);
  const [availablePool, setAvailablePool] = useState([]);

  const sessionScoreRef = useRef(sessionEarned);
  useEffect(() => {
    sessionScoreRef.current = sessionEarned;
  }, [sessionEarned]);

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const trophyAnim = useRef(new Animated.Value(0.4)).current;

  // Firestore Skor Dinleyici
  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser || !kidId) return;

    const kidDocRef = doc(db, "users", currentUser.uid, "kids", kidId);
    const unsubscribe = onSnapshot(kidDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const now = new Date();
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

        const mvStats = data.gameStats?.mathVillage;
        if (mvStats?.lastPlayedDate === todayStr) {
          setTodayGameScore(Number(mvStats.todayScore) || 0);
          setModuleDailyScores(mvStats.modules || {});
        } else {
          setTodayGameScore(0);
          setModuleDailyScores({});
        }
      }
    });

    return () => unsubscribe();
  }, [kidId]);

  useEffect(() => {
    const unsubscribeBlur = navigation?.addListener?.("beforeRemove", () => {
      stopAllSpeech();
    });

    return () => {
      stopAllSpeech();
      if (unsubscribeBlur) unsubscribeBlur();
    };
  }, [navigation]);

  const currentLevel = questions[levelIdx];

  const addPointsAndSave = (pts) => {
    const updated = sessionScoreRef.current + pts;
    setSessionEarned(updated);
    if (kidId && selectedCategory?.id) {
      saveModuleScore(kidId, "mathVillage", selectedCategory.id, updated);
    }
  };

  const handleSelectCategory = (cat) => {
    stopAllSpeech();
    Vibration.vibrate(25);
    HapticHelper.light?.();
    SoundManager.playSound?.("tap");

    const priorScore = Number(moduleDailyScores[cat.id]) || 0;
    setSessionEarned(priorScore);

    const rawGenerated = generateQuestionsForCategory(cat.id);
    const generated = rawGenerated.map((q) => prepareBalancedLevel(q, cat.id));

    setQuestions(generated);
    setSelectedCategory(cat);
    setLevelIdx(0);
    setIsCompleted(false);
    isTransitioningRef.current = false;
    setExploreTappedItems([]);
    setPlacedItems([]);
    setAvailablePool(generated[0]?.poolItems ? [...generated[0].poolItems] : []);

    speakTurkish(`${cat.name} başladı! Haydi matematik köyünü keşfedelim!`, 150);

    categoryIntroTimerRef = setTimeout(() => {
      if (!selectedCategoryRef.current) return;
      const firstIntro = generated[0]?.introSpeech || generated[0]?.promptText;
      speakTurkish(firstIntro, 250);
    }, 4200);
  };

  useEffect(() => {
    if (!currentLevel || !selectedCategory) return;
    setExploreTappedItems([]);
    setPlacedItems([]);
    setAvailablePool(
      currentLevel.poolItems ? [...currentLevel.poolItems] : []
    );

    if (levelIdx > 0) {
      const speechToPlay = currentLevel.introSpeech || currentLevel.promptText;
      speakTurkish(speechToPlay, 450);
    }
  }, [levelIdx, selectedCategory]);

  const handleRoundComplete = () => {
    isTransitioningRef.current = false;
    setExploreTappedItems([]);
    setPlacedItems([]);
    if (levelIdx + 1 >= questions.length) {
      addPointsAndSave(5);
      setIsCompleted(true);
      Vibration.vibrate([0, 80, 50, 80]);
      SoundManager.playSound?.("win");
      HapticHelper.celebration?.();
      speakTurkish(
        "Tebrikler! Matematik Köyü'ndeki bütün görevleri başardın!",
        300
      );

      Animated.spring(trophyAnim, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }).start();
    } else {
      setLevelIdx((prev) => prev + 1);
    }
  };

  const triggerWrongShake = (message) => {
    Vibration.vibrate([0, 50, 30, 50]);
    HapticHelper.error?.();
    SoundManager.playSound?.("wrong");
    speakTurkish(message, 100);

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
  };

  // Öğrenme Modülü Dokunma Mantığı
  const handleExploreItemTap = (uniqueId, speechLabel, isTargetComplete) => {
    if (isTransitioningRef.current || exploreTappedItems.includes(uniqueId))
      return;

    Vibration.vibrate(25);
    HapticHelper.light?.();
    SoundManager.playSound?.("tap");

    const updated = [...exploreTappedItems, uniqueId];
    setExploreTappedItems(updated);

    if (isTargetComplete(updated)) {
      isTransitioningRef.current = true;
      Vibration.vibrate(40);
      HapticHelper.success?.();
      SoundManager.playSound?.("correct");
      addPointsAndSave(3);

      speakTurkish(`${speechLabel}! ${currentLevel.feedback || ""}`, 150);

      roundTransitionTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        handleRoundComplete();
      }, 4500);
    } else {
      speakTurkish(speechLabel);
    }
  };

  // Toplama, Çıkarma & Gizemli Sepet: Alttaki Havuzdan Meyve Seçip Yerleştirme (Havuzdan Kaybolur)
  const handleAddFruitToEquation = (item) => {
    if (isTransitioningRef.current) return;

    Vibration.vibrate(20);
    SoundManager.playSound?.("tap");
    HapticHelper.light?.();

    let targetExpected = 0;
    if (currentLevel.expected !== undefined)
      targetExpected = currentLevel.expected;
    else if (currentLevel.remaining !== undefined)
      targetExpected = currentLevel.remaining;
    else if (currentLevel.missingCount !== undefined)
      targetExpected = currentLevel.missingCount;

    const targetItemName =
      currentLevel.targetItem?.name || currentLevel.item?.name;

    if (item.name !== targetItemName) {
      triggerWrongShake(
        `Bu bir ${item.name}! İşlem için ${targetItemName} gerekiyor.`
      );
      return;
    }

    // Seçilen meyveyi alttaki havuzdan kaldırıp yukarıdaki işleme ekle
    setAvailablePool((prev) => prev.filter((f) => f.uid !== item.uid));

    const updated = [...placedItems, item];
    setPlacedItems(updated);

    if (updated.length === targetExpected) {
      isTransitioningRef.current = true;
      Vibration.vibrate(40);
      HapticHelper.success?.();
      SoundManager.playSound?.("correct");
      addPointsAndSave(3);

      speakTurkish(`${updated.length}! ${currentLevel.feedback || ""}`, 150);

      roundTransitionTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        handleRoundComplete();
      }, 3800);
    } else {
      speakTurkish(`${updated.length}`);
      if (updated.length > targetExpected) {
        triggerWrongShake(
          "Fazla meyve koydun! Geri almak için yukarıdaki meyveye dokun."
        );
      }
    }
  };

  // Meyveye dokunarak geri alma (Alttaki havuza geri döner)
  const handleRemoveFruitFromEquation = (index) => {
    if (isTransitioningRef.current) return;
    Vibration.vibrate(15);
    HapticHelper.light?.();

    const removedFruit = placedItems[index];
    const updated = [...placedItems];
    updated.splice(index, 1);
    setPlacedItems(updated);

    if (removedFruit) {
      setAvailablePool((prev) => [...prev, removedFruit]);
    }
  };

  const handleBackToMenu = () => {
    stopAllSpeech();
    Vibration.vibrate(20);
    SoundManager.playSound?.("tap");

    isTransitioningRef.current = false;
    setSelectedCategory(null);
    setQuestions([]);
    setLevelIdx(0);
    setIsCompleted(false);
  };

  const heroCategory = MATH_CATEGORIES.find((c) => c.isHero);
  const otherCategories = MATH_CATEGORIES.filter((c) => !c.isHero);

  let targetRequired = 0;
  if (currentLevel?.expected !== undefined)
    targetRequired = currentLevel.expected;
  else if (currentLevel?.remaining !== undefined)
    targetRequired = currentLevel.remaining;
  else if (currentLevel?.missingCount !== undefined)
    targetRequired = currentLevel.missingCount;

  return (
    <GameContainerScreen
      navigation={navigation}
      route={route}
      score={selectedCategory ? sessionEarned : todayGameScore}
      title={selectedCategory ? selectedCategory.name : "Matematik Köyü"}
      backgroundImage={selectedCategory ? selectedCategory.bg : BG_MATH_MENU}
    >
      {!selectedCategory ? (
        /* 1. Menü Ekranı */
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.menuContainer}
        >
          <Text style={styles.menuTitle}>Bir Matematik Alanı Seç!</Text>

          {heroCategory && (
            <TouchableOpacity
              style={[styles.heroCard, { borderColor: heroCategory.color }]}
              activeOpacity={0.88}
              onPress={() => handleSelectCategory(heroCategory)}
            >
              <View
                style={[
                  styles.heroIconWrap,
                  { backgroundColor: heroCategory.color + "22" },
                ]}
              >
                <Image
                  source={heroCategory.icon}
                  style={styles.heroIconImg}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.heroTextContent}>
                <Text style={styles.heroCardTitle}>{heroCategory.name}</Text>
                <Text style={styles.heroCardDesc}>
                  {heroCategory.speakText}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.cardSpeakerBtn}
                activeOpacity={0.7}
                onPress={(e) => {
                  e.stopPropagation();
                  Vibration.vibrate(15);
                  speakTurkish(heroCategory.speakText);
                }}
              >
                <MaterialCommunityIcons
                  name="volume-high"
                  size={18}
                  color={heroCategory.color}
                />
              </TouchableOpacity>
            </TouchableOpacity>
          )}

          <View style={styles.catGrid}>
            {otherCategories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.catCard, { borderColor: cat.color }]}
                activeOpacity={0.88}
                onPress={() => handleSelectCategory(cat)}
              >
                <TouchableOpacity
                  style={styles.cardSpeakerBtn}
                  activeOpacity={0.7}
                  onPress={(e) => {
                    e.stopPropagation();
                    Vibration.vibrate(15);
                    speakTurkish(cat.speakText);
                  }}
                >
                  <MaterialCommunityIcons
                    name="volume-high"
                    size={18}
                    color={cat.color}
                  />
                </TouchableOpacity>
                <View
                  style={[
                    styles.catIconWrap,
                    { backgroundColor: cat.color + "22" },
                  ]}
                >
                  <Image
                    source={cat.icon}
                    style={styles.catIconImg}
                    resizeMode="contain"
                  />
                </View>
                <Text style={styles.catName}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      ) : isCompleted ? (
        /* 2. Bölüm Sonu Tebrikler */
        <View style={styles.completedContainer}>
          <ConfettiExplosion />
          <View style={styles.completedCard}>
            <Animated.View style={{ transform: [{ scale: trophyAnim }] }}>
              <MaterialCommunityIcons name="trophy" size={88} color="#eab308" />
            </Animated.View>
            <Text style={styles.completedTitle}>Süpersin!</Text>
            <Text style={styles.completedSubtitle}>
              {selectedCategory.name} modülünü başarıyla bitirdin!
            </Text>
            <View style={styles.scoreBadge}>
              <MaterialCommunityIcons name="star" size={24} color="#f59e0b" />
              <Text style={styles.scoreBadgeText}>
                Kazanılan Puan: {sessionEarned}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={handleBackToMenu}
            >
              <MaterialCommunityIcons name="view-grid" size={20} color="#fff" />
              <Text style={styles.actionBtnText}>Kategorilere Dön</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : selectedCategory.id === "explore_math" ? (
        /* 3. MODÜL 1: Öğrenme / Keşif */
        <View style={styles.screenFullSpread}>
          <ProgressBar current={levelIdx} total={questions.length} />

          <TouchableOpacity
            style={styles.heroSymbolTopDisplay}
            activeOpacity={0.88}
            onPress={() =>
              speakTurkish(currentLevel.introSpeech || currentLevel.ruleTitle)
            }
          >
            <View style={styles.heroSymbolBigFrame}>
              <Image
                source={currentLevel.symbolChar.image}
                style={styles.heroSymbolGiantImg}
                resizeMode="contain"
              />
            </View>
            <View style={styles.heroSymbolTitleBadge}>
              <Text style={styles.heroSymbolTitleText}>
                {currentLevel.symbolChar.name} Kardeş
              </Text>
              <View style={styles.standardSpeakerBadge}>
                <MaterialCommunityIcons
                  name="volume-high"
                  size={18}
                  color={selectedCategory.color}
                />
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.widePromptContainer}
            activeOpacity={0.85}
            onPress={() => {
              Vibration.vibrate(15);
              speakTurkish(currentLevel.promptText);
            }}
          >
            <Text style={styles.widePromptText}>{currentLevel.promptText}</Text>
            <View style={styles.standardSpeakerBadge}>
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </View>
          </TouchableOpacity>

          <View style={styles.scrollableStageContainer}>
            {currentLevel.type === "addition" && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalStageScrollContent}
              >
                <View style={styles.groupSpaciousContainer}>
                  {Array.from({ length: currentLevel.groupA }).map((_, i) => {
                    const uId = `left_${i}`;
                    const isTapped = exploreTappedItems.includes(uId);
                    return (
                      <TouchableOpacity
                        key={uId}
                        style={[
                          styles.spaciousItemCard,
                          isTapped && styles.itemCardTapped,
                        ]}
                        activeOpacity={0.85}
                        onPress={() =>
                          handleExploreItemTap(
                            uId,
                            `${i + 1} Elma`,
                            (tapped) => tapped.length === currentLevel.total
                          )
                        }
                      >
                        <Image
                          source={currentLevel.item.image}
                          style={styles.spaciousItemImg}
                          resizeMode="contain"
                        />
                        {isTapped && (
                          <View style={styles.spaciousCheckBadge}>
                            <MaterialCommunityIcons
                              name="check"
                              size={12}
                              color="#fff"
                            />
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
                <MathBadge type="+" />
                <View style={styles.groupSpaciousContainer}>
                  {Array.from({ length: currentLevel.groupB }).map((_, i) => {
                    const uId = `right_${i}`;
                    const isTapped = exploreTappedItems.includes(uId);
                    return (
                      <TouchableOpacity
                        key={uId}
                        style={[
                          styles.spaciousItemCard,
                          isTapped && styles.itemCardTapped,
                        ]}
                        activeOpacity={0.85}
                        onPress={() =>
                          handleExploreItemTap(
                            uId,
                            `${currentLevel.groupA + i + 1} Elma`,
                            (tapped) => tapped.length === currentLevel.total
                          )
                        }
                      >
                        <Image
                          source={currentLevel.item.image}
                          style={styles.spaciousItemImg}
                          resizeMode="contain"
                        />
                        {isTapped && (
                          <View style={styles.spaciousCheckBadge}>
                            <MaterialCommunityIcons
                              name="check"
                              size={12}
                              color="#fff"
                            />
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>
            )}

            {currentLevel.type === "subtraction" && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalStageScrollContent}
              >
                <View style={styles.groupSpaciousContainer}>
                  {Array.from({ length: currentLevel.initialCount }).map(
                    (_, i) => {
                      const uId = `sub_${i}`;
                      const isEaten = exploreTappedItems.includes(uId);
                      return (
                        <TouchableOpacity
                          key={uId}
                          style={[
                            styles.spaciousItemCard,
                            isEaten && styles.itemCardEaten,
                          ]}
                          activeOpacity={0.85}
                          onPress={() =>
                            handleExploreItemTap(
                              uId,
                              `${i + 1} havuç eksildi`,
                              (tapped) =>
                                tapped.length === currentLevel.removeCount
                            )
                          }
                        >
                          <Image
                            source={currentLevel.item.image}
                            style={[
                              styles.spaciousItemImg,
                              isEaten && { opacity: 0.25 },
                            ]}
                            resizeMode="contain"
                          />
                          {isEaten && (
                            <MaterialCommunityIcons
                              name="close"
                              size={32}
                              color="#ef4444"
                              style={styles.eatenCross}
                            />
                          )}
                        </TouchableOpacity>
                      );
                    }
                  )}
                </View>
              </ScrollView>
            )}

            {currentLevel.type === "groups" && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalStageScrollContent}
              >
                {Array.from({ length: currentLevel.platesCount }).map(
                  (_, pIdx) => {
                    const uId = `plate_${pIdx}`;
                    const isCounted = exploreTappedItems.includes(uId);
                    return (
                      <TouchableOpacity
                        key={uId}
                        style={[
                          styles.spaciousPlateWrapper,
                          isCounted && styles.plateWrapperCounted,
                        ]}
                        activeOpacity={0.85}
                        onPress={() =>
                          handleExploreItemTap(
                            uId,
                            `${(pIdx + 1) * currentLevel.itemsPerPlate} Kurabiye`,
                            (tapped) =>
                              tapped.length === currentLevel.platesCount
                          )
                        }
                      >
                        <Image
                          source={MATH_ASSETS.ui.plate}
                          style={styles.plateBg}
                          resizeMode="contain"
                        />
                        <View style={styles.cookiesOnPlate}>
                          {Array.from({
                            length: currentLevel.itemsPerPlate,
                          }).map((_, cIdx) => (
                            <Image
                              key={cIdx}
                              source={currentLevel.item.image}
                              style={styles.cookieLargeImg}
                              resizeMode="contain"
                            />
                          ))}
                        </View>
                      </TouchableOpacity>
                    );
                  }
                )}
              </ScrollView>
            )}

            {currentLevel.type === "equal" && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalStageScrollContent}
              >
                <View style={styles.groupSpaciousContainer}>
                  {Array.from({ length: currentLevel.countSide }).map(
                    (_, i) => {
                      const uId = `eq_left_${i}`;
                      const isTapped = exploreTappedItems.includes(uId);
                      return (
                        <TouchableOpacity
                          key={uId}
                          style={[
                            styles.spaciousItemCard,
                            isTapped && styles.itemCardTapped,
                          ]}
                          activeOpacity={0.85}
                          onPress={() =>
                            handleExploreItemTap(
                              uId,
                              `Solda ${i + 1} Çilek`,
                              (tapped) => tapped.length === currentLevel.total
                            )
                          }
                        >
                          <Image
                            source={currentLevel.item.image}
                            style={styles.spaciousItemImg}
                            resizeMode="contain"
                          />
                          {isTapped && (
                            <View style={styles.spaciousCheckBadge}>
                              <MaterialCommunityIcons
                                name="check"
                                size={12}
                                color="#fff"
                              />
                            </View>
                          )}
                        </TouchableOpacity>
                      );
                    }
                  )}
                </View>
                <MathBadge type="=" />
                <View style={styles.groupSpaciousContainer}>
                  {Array.from({ length: currentLevel.countSide }).map(
                    (_, i) => {
                      const uId = `eq_right_${i}`;
                      const isTapped = exploreTappedItems.includes(uId);
                      return (
                        <TouchableOpacity
                          key={uId}
                          style={[
                            styles.spaciousItemCard,
                            isTapped && styles.itemCardTapped,
                          ]}
                          activeOpacity={0.85}
                          onPress={() =>
                            handleExploreItemTap(
                              uId,
                              `Sağda ${i + 1} Çilek`,
                              (tapped) => tapped.length === currentLevel.total
                            )
                          }
                        >
                          <Image
                            source={currentLevel.item.image}
                            style={styles.spaciousItemImg}
                            resizeMode="contain"
                          />
                          {isTapped && (
                            <View style={styles.spaciousCheckBadge}>
                              <MaterialCommunityIcons
                                name="check"
                                size={12}
                                color="#fff"
                              />
                            </View>
                          )}
                        </TouchableOpacity>
                      );
                    }
                  )}
                </View>
              </ScrollView>
            )}
          </View>

          <View style={styles.bottomBarContainer}>
            {/* Standart Önceki / Sonraki Butonları */}
            <View style={styles.navRowWide}>
              {levelIdx > 0 ? (
                <TouchableOpacity
                  style={styles.navBtnWide}
                  onPress={() => {
                    stopAllSpeech();
                    isTransitioningRef.current = false;
                    SoundManager.playSound?.("tap");
                    setLevelIdx((prev) => prev - 1);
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
                style={[styles.navBtnWide, styles.nextNavBtnWide]}
                onPress={() => {
                  stopAllSpeech();
                  SoundManager.playSound?.("tap");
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
              style={styles.backBtnWide}
              onPress={handleBackToMenu}
            >
              <MaterialCommunityIcons
                name="arrow-left"
                size={16}
                color="#64748b"
              />
              <Text style={styles.backBtnText}>Modül Değiştir</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : selectedCategory.id === "garden_addition" ||
        selectedCategory.id === "carrot_subtraction" ||
        selectedCategory.id === "mystery_basket" ? (
        /* 4. TOPLAMA, ÇIKARMA & GİZEMLİ SEPET: TAMAMEN SOMUT MEYVE DİZME */
        <View style={styles.screenFullSpread}>
          <ProgressBar current={levelIdx} total={questions.length} />

          <TouchableOpacity
            style={styles.widePromptContainer}
            activeOpacity={0.85}
            onPress={() => {
              Vibration.vibrate(15);
              speakTurkish(currentLevel.promptText);
            }}
          >
            <Text style={styles.widePromptText}>{currentLevel.promptText}</Text>
            <View style={styles.standardSpeakerBadge}>
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </View>
          </TouchableOpacity>

          {/* DENKLEM SAHNESİ */}
          <View style={styles.scrollableStageContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalStageScrollContent}
            >
              {/* BAHÇEDE TOPLAMA */}
              {selectedCategory.id === "garden_addition" && (
                <>
                  <View style={styles.groupSpaciousContainer}>
                    {currentLevel.leftGroup.map((item, idx) => (
                      <View key={`l_${idx}`} style={styles.spaciousItemCard}>
                        <Image
                          source={item.image}
                          style={styles.spaciousItemImg}
                          resizeMode="contain"
                        />
                      </View>
                    ))}
                  </View>
                  <MathBadge type="+" />
                  <View style={styles.groupSpaciousContainer}>
                    {currentLevel.rightGroup.map((item, idx) => (
                      <View key={`r_${idx}`} style={styles.spaciousItemCard}>
                        <Image
                          source={item.image}
                          style={styles.spaciousItemImg}
                          resizeMode="contain"
                        />
                      </View>
                    ))}
                  </View>
                  <MathBadge type="=" />
                  {/* Çocuğun Doldurduğu Sepet */}
                  <View
                    style={[
                      styles.resultBasketContainer,
                      placedItems.length === targetRequired &&
                        styles.resultBasketSuccess,
                    ]}
                  >
                    {placedItems.length === 0 ? (
                      <View style={styles.emptyBasketPlaceholder}>
                        <MaterialCommunityIcons
                          name="basket-outline"
                          size={32}
                          color="#94a3b8"
                        />
                        <Text style={styles.emptyBasketText}>Aşağıdan seç</Text>
                      </View>
                    ) : (
                      placedItems.map((item, idx) => (
                        <TouchableOpacity
                          key={item.uid || idx}
                          style={styles.placedItemCard}
                          activeOpacity={0.7}
                          onPress={() => handleRemoveFruitFromEquation(idx)}
                        >
                          <Image
                            source={item.image}
                            style={styles.spaciousItemImg}
                            resizeMode="contain"
                          />
                          <View style={styles.removeBadgeMini}>
                            <MaterialCommunityIcons
                              name="minus"
                              size={10}
                              color="#fff"
                            />
                          </View>
                        </TouchableOpacity>
                      ))
                    )}
                  </View>
                </>
              )}

              {/* EKSİLEN MEYVELER */}
              {selectedCategory.id === "carrot_subtraction" && (
                <>
                  <View style={styles.groupSpaciousContainer}>
                    {currentLevel.initialGroup.map((item, idx) => (
                      <View key={`init_${idx}`} style={styles.spaciousItemCard}>
                        <Image
                          source={item.image}
                          style={styles.spaciousItemImg}
                          resizeMode="contain"
                        />
                      </View>
                    ))}
                  </View>
                  <MathBadge type="-" />
                  <View style={styles.groupSpaciousContainer}>
                    {currentLevel.removeGroup.map((item, idx) => (
                      <View key={`rem_${idx}`} style={styles.spaciousItemCard}>
                        <Image
                          source={item.image}
                          style={styles.spaciousItemImg}
                          resizeMode="contain"
                        />
                      </View>
                    ))}
                  </View>
                  <MathBadge type="=" />
                  <View
                    style={[
                      styles.resultBasketContainer,
                      placedItems.length === targetRequired &&
                        styles.resultBasketSuccess,
                    ]}
                  >
                    {placedItems.length === 0 ? (
                      <View style={styles.emptyBasketPlaceholder}>
                        <MaterialCommunityIcons
                          name="basket-outline"
                          size={32}
                          color="#94a3b8"
                        />
                        <Text style={styles.emptyBasketText}>Aşağıdan seç</Text>
                      </View>
                    ) : (
                      placedItems.map((item, idx) => (
                        <TouchableOpacity
                          key={item.uid || idx}
                          style={styles.placedItemCard}
                          activeOpacity={0.7}
                          onPress={() => handleRemoveFruitFromEquation(idx)}
                        >
                          <Image
                            source={item.image}
                            style={styles.spaciousItemImg}
                            resizeMode="contain"
                          />
                          <View style={styles.removeBadgeMini}>
                            <MaterialCommunityIcons
                              name="minus"
                              size={10}
                              color="#fff"
                            />
                          </View>
                        </TouchableOpacity>
                      ))
                    )}
                  </View>
                </>
              )}

              {/* GİZEMLİ SEPET */}
              {selectedCategory.id === "mystery_basket" && (
                <>
                  <View style={styles.groupSpaciousContainer}>
                    {currentLevel.visibleGroup.map((item, idx) => (
                      <View key={`vis_${idx}`} style={styles.spaciousItemCard}>
                        <Image
                          source={item.image}
                          style={styles.spaciousItemImg}
                          resizeMode="contain"
                        />
                      </View>
                    ))}
                  </View>
                  <MathBadge type="+" />

                  <View
                    style={[
                      styles.mysteryCrateSpaciousWrapper,
                      placedItems.length === targetRequired &&
                        styles.resultBasketSuccess,
                    ]}
                  >
                    {placedItems.length === 0 ? (
                      <View style={styles.emptyBasketPlaceholder}>
                        <Image
                          source={MATH_ASSETS.ui.question_basket}
                          style={styles.mysteryCrateSpaciousImg}
                          resizeMode="contain"
                        />
                      </View>
                    ) : (
                      placedItems.map((item, idx) => (
                        <TouchableOpacity
                          key={item.uid || idx}
                          style={styles.placedItemCardMini}
                          activeOpacity={0.7}
                          onPress={() => handleRemoveFruitFromEquation(idx)}
                        >
                          <Image
                            source={item.image}
                            style={styles.spaciousItemImg}
                            resizeMode="contain"
                          />
                          <View style={styles.removeBadgeMini}>
                            <MaterialCommunityIcons
                              name="minus"
                              size={10}
                              color="#fff"
                            />
                          </View>
                        </TouchableOpacity>
                      ))
                    )}
                  </View>

                  <MathBadge type="=" />

                  <View style={styles.groupSpaciousContainer}>
                    {currentLevel.targetGroup.map((item, idx) => (
                      <View key={`tar_${idx}`} style={styles.spaciousItemCard}>
                        <Image
                          source={item.image}
                          style={styles.spaciousItemImg}
                          resizeMode="contain"
                        />
                      </View>
                    ))}
                  </View>
                </>
              )}
            </ScrollView>
          </View>

          {/* ALTTAN SEÇİLDİKÇE KAYBOLAN MEYVE HAVUZU */}
          <View style={styles.poolSectionWrapper}>
            <Text style={styles.poolTitle}>
              Meyvelere Dokunarak Yerleştir:
            </Text>
            <Animated.View
              style={[
                styles.poolScrollWrapper,
                { transform: [{ translateX: shakeAnim }] },
              ]}
            >
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.poolScrollContent}
              >
                {availablePool.map((fruit) => (
                  <TouchableOpacity
                    key={fruit.uid}
                    style={styles.poolItemButton}
                    activeOpacity={0.8}
                    onPress={() => handleAddFruitToEquation(fruit)}
                  >
                    <Image
                      source={fruit.image}
                      style={styles.poolFruitImg}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </Animated.View>
          </View>

          <TouchableOpacity
            style={styles.backBtnWide}
            onPress={handleBackToMenu}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={16}
              color="#64748b"
            />
            <Text style={styles.backBtnText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      ) : (
        /* 5. TABAKLARI GRUPLA (Ritmik Sayma) */
        <View style={styles.screenFullSpread}>
          <ProgressBar current={levelIdx} total={questions.length} />

          <TouchableOpacity
            style={styles.widePromptContainer}
            activeOpacity={0.85}
            onPress={() => {
              Vibration.vibrate(15);
              speakTurkish(currentLevel.promptText);
            }}
          >
            <Text style={styles.widePromptText}>{currentLevel.promptText}</Text>
            <View style={styles.standardSpeakerBadge}>
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </View>
          </TouchableOpacity>

          <View style={styles.scrollableStageContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalStageScrollContent}
            >
              <View style={styles.formulaSpaciousRow}>
                {Array.from({ length: currentLevel.platesCount }).map(
                  (_, pIdx) => (
                    <View key={pIdx} style={styles.spaciousPlateWrapper}>
                      <Image
                        source={MATH_ASSETS.ui.plate}
                        style={styles.plateBg}
                        resizeMode="contain"
                      />
                      <View style={styles.cookiesOnPlate}>
                        {Array.from({
                          length: currentLevel.itemsPerPlate,
                        }).map((_, cIdx) => (
                          <Image
                            key={cIdx}
                            source={currentLevel.item.image}
                            style={styles.cookieLargeImg}
                            resizeMode="contain"
                          />
                        ))}
                      </View>
                    </View>
                  )
                )}
              </View>
            </ScrollView>
          </View>

          <Animated.View
            style={[
              styles.quizRowSpread,
              { transform: [{ translateX: shakeAnim }] },
            ]}
          >
            {currentLevel.options.map((opt) => (
              <TouchableOpacity
                key={opt.id}
                style={styles.quizOptionCardSpread}
                activeOpacity={0.82}
                onPress={() => {
                  if (isTransitioningRef.current) return;
                  if (opt.isCorrect) {
                    Vibration.vibrate(40);
                    HapticHelper.success?.();
                    SoundManager.playSound?.("correct");
                    addPointsAndSave(3);
                    isTransitioningRef.current = true;
                    speakTurkish(currentLevel.feedback, 150);
                    roundTransitionTimerRef = setTimeout(() => {
                      if (!selectedCategoryRef.current) return;
                      handleRoundComplete();
                    }, 3600);
                  } else {
                    triggerWrongShake("Hayır, tekrar sayıp dene!");
                  }
                }}
              >
                <Text style={styles.quizOptionValueBig}>{opt.value}</Text>
              </TouchableOpacity>
            ))}
          </Animated.View>

          <TouchableOpacity
            style={styles.backBtnWide}
            onPress={handleBackToMenu}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={16}
              color="#64748b"
            />
            <Text style={styles.backBtnText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      )}
    </GameContainerScreen>
  );
};

const styles = StyleSheet.create({
  menuContainer: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 40,
    alignItems: "center",
  },
  menuTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#1e293b",
    marginBottom: 16,
  },
  heroCard: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: 24,
    borderWidth: 3,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    elevation: 4,
    position: "relative",
  },
  heroIconWrap: {
    width: 76,
    height: 76,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  heroIconImg: { width: "85%", height: "85%" },
  heroTextContent: { flex: 1, paddingRight: 32 },
  heroCardTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#1e293b",
    marginBottom: 4,
  },
  heroCardDesc: {
    fontSize: 13,
    fontWeight: "700",
    color: "#64748b",
    lineHeight: 18,
  },
  catGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    width: "100%",
  },
  catCard: {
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
  cardSpeakerBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  catIconWrap: {
    width: 68,
    height: 68,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    marginBottom: 8,
  },
  catIconImg: { width: "85%", height: "85%" },
  catName: {
    fontSize: 14,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
  },

  screenFullSpread: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  progressBarWrapper: { width: width * 0.9, paddingHorizontal: 4 },
  progressBarTrack: {
    height: 14,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#10b981",
    borderRadius: 8,
    justifyContent: "center",
  },
  progressBarStar: {
    position: "absolute",
    right: -8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#fde68a",
  },

  heroSymbolTopDisplay: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 4,
  },
  heroSymbolBigFrame: {
    width: 110,
    height: 110,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 28,
    borderWidth: 3,
    borderColor: "#c4b5fd",
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#8b5cf6",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  heroSymbolGiantImg: { width: "86%", height: "86%" },
  heroSymbolTitleBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#ddd6fe",
    gap: 8,
    marginTop: -10,
    elevation: 3,
  },
  heroSymbolTitleText: { fontSize: 14, fontWeight: "900", color: "#6d28d9" },

  standardSpeakerBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },

  widePromptContainer: {
    width: width * 0.92,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingVertical: 10,
    paddingLeft: 16,
    paddingRight: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    elevation: 3,
  },
  widePromptText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
    lineHeight: 21,
  },

  scrollableStageContainer: {
    width: "100%",
    minHeight: 140,
    maxHeight: 180,
    alignItems: "center",
    justifyContent: "center",
  },
  horizontalStageScrollContent: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    minWidth: "100%",
    gap: 12,
  },
  formulaSpaciousRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
  },
  groupSpaciousContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    padding: 10,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    gap: 8,
  },
  spaciousItemCard: {
    width: 66,
    height: 66,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    position: "relative",
  },
  itemCardTapped: {
    borderColor: "#10b981",
    backgroundColor: "#ecfdf5",
    borderWidth: 2.5,
  },
  itemCardEaten: { borderColor: "#ef4444", backgroundColor: "#fee2e2" },
  spaciousItemImg: { width: "80%", height: "80%" },
  spaciousCheckBadge: {
    position: "absolute",
    top: 3,
    right: 3,
    backgroundColor: "#10b981",
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  eatenCross: { position: "absolute" },
  mathSymbolBadge: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },

  /* Çocuğun Doldurduğu Eşittir Sepeti */
  resultBasketContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderWidth: 2.5,
    borderColor: "#f59e0b",
    borderStyle: "dashed",
    borderRadius: 22,
    padding: 10,
    minWidth: 100,
    minHeight: 86,
    gap: 8,
  },
  resultBasketSuccess: {
    borderColor: "#10b981",
    borderStyle: "solid",
    backgroundColor: "#ecfdf5",
  },
  emptyBasketPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  emptyBasketText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#94a3b8",
    marginTop: 2,
  },
  placedItemCard: {
    width: 66,
    height: 66,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#10b981",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    position: "relative",
  },
  placedItemCardMini: {
    width: 56,
    height: 56,
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#10b981",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    position: "relative",
  },
  removeBadgeMini: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: "#ef4444",
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  /* Gizemli Kasa */
  mysteryCrateSpaciousWrapper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 22,
    borderWidth: 2.5,
    borderColor: "#f59e0b",
    borderStyle: "dashed",
    padding: 10,
    minWidth: 90,
    minHeight: 86,
    gap: 6,
  },
  mysteryCrateSpaciousImg: { width: 50, height: 50 },

  /* Alttaki Havuz */
  poolSectionWrapper: {
    width: width * 0.94,
    alignItems: "center",
    marginVertical: 6,
  },
  poolTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: "#475569",
    marginBottom: 6,
  },
  poolScrollWrapper: { width: "100%", alignItems: "center" },
  poolScrollContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "100%",
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  poolItemButton: {
    width: 68,
    height: 68,
    backgroundColor: "#ffffff",
    borderRadius: 20,
    borderWidth: 2.5,
    borderColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  poolFruitImg: { width: "75%", height: "75%" },

  /* Tabaklar / Gruplama */
  spaciousPlateWrapper: {
    width: 90,
    height: 90,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  plateWrapperCounted: { transform: [{ scale: 1.1 }] },
  plateBg: { width: "100%", height: "100%", position: "absolute" },
  cookiesOnPlate: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
    width: "70%",
  },
  cookieLargeImg: { width: 26, height: 26 },

  quizRowSpread: {
    flexDirection: "row",
    gap: 12,
    width: width * 0.92,
    justifyContent: "center",
  },
  quizOptionCardSpread: {
    flex: 1,
    minHeight: 90,
    backgroundColor: "#fff",
    borderRadius: 22,
    borderWidth: 2.5,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    padding: 6,
  },
  quizOptionValueBig: { fontSize: 28, fontWeight: "900", color: "#1e293b" },

  bottomBarContainer: { width: "100%", alignItems: "center", gap: 10 },
  navRowWide: {
    flexDirection: "row",
    width: width * 0.88,
    justifyContent: "space-between",
    alignItems: "center",
  },
  navBtnWide: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#64748b",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 20,
    gap: 6,
    elevation: 4,
  },
  nextNavBtnWide: {
    backgroundColor: "#4648d4",
  },
  navBtnText: { color: "#fff", fontSize: 15, fontWeight: "800" },
  backBtnWide: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
  },
  backBtnText: { fontSize: 13, fontWeight: "800", color: "#64748b" },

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
    elevation: 10,
  },
  completedTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: "#1e293b",
    marginTop: 10,
  },
  completedSubtitle: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 16,
  },
  scoreBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fef9c3",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 18,
    marginBottom: 20,
  },
  scoreBadgeText: { fontSize: 17, fontWeight: "900", color: "#854d0e" },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#4648d4",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 20,
    gap: 8,
  },
  actionBtnText: { color: "#fff", fontSize: 15, fontWeight: "800" },
});

export default MathVillageScreen;