// src/games/PatternGameScreen.js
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
  BG_MENU,
  CATEGORIES,
  generateQuestionsForCategory,
  PATTERN_ASSETS,
} from "./patternData";

let Speech = null;
try {
  Speech = require("expo-speech");
} catch (e) {
  console.log("expo-speech hazır değil");
}

let speechTimeoutRef = null;
let categoryIntroTimerRef = null;
let exploreNextTimerRef = null;

const stopAllSpeech = () => {
  if (speechTimeoutRef) {
    clearTimeout(speechTimeoutRef);
    speechTimeoutRef = null;
  }
  if (categoryIntroTimerRef) {
    clearTimeout(categoryIntroTimerRef);
    categoryIntroTimerRef = null;
  }
  if (exploreNextTimerRef) {
    clearTimeout(exploreNextTimerRef);
    exploreNextTimerRef = null;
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

// Ortak İlerleme Çubuğu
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

// Genel Kaydırma İpucu Rozeti
const ScrollHintBadge = ({ isVisible }) => {
  const bounceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!isVisible) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: 5,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: -5,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <Animated.View
      style={[styles.scrollHintBadge, { transform: [{ translateX: bounceAnim }] }]}
    >
      <MaterialCommunityIcons
        name="gesture-swipe-horizontal"
        size={16}
        color="#4338ca"
      />
      <Text style={styles.scrollHintText}>Örüntünün tamamı için kaydır</Text>
    </Animated.View>
  );
};

// Modül 1 Kartı
const AnimatedExploreCard = ({
  item,
  isTapped,
  isCurrent,
  onPress,
  cardWidth,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    if (isCurrent) {
      Animated.sequence([
        Animated.spring(scaleAnim, {
          toValue: 1.25,
          friction: 4,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1.0,
          friction: 5,
          useNativeDriver: true,
        }),
      ]).start();
    }
    onPress();
  };

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={handlePress}
      style={{ width: cardWidth, alignItems: "center" }}
    >
      <Animated.View
        style={[
          styles.exploreCard,
          { width: cardWidth },
          isTapped && styles.exploreCardTapped,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <Image
          source={item.image}
          style={styles.exploreImg}
          resizeMode="contain"
        />
        <Text style={styles.exploreLabel} numberOfLines={1}>
          {item.name}
        </Text>
        {isTapped && (
          <View style={styles.tappedCheckBadge}>
            <MaterialCommunityIcons name="check" size={12} color="#fff" />
          </View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

const PatternGameScreen = ({ navigation, route }) => {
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

  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [wrongOptId, setWrongOptId] = useState(null);
  const [correctOptId, setCorrectOptId] = useState(null);

  const [resolvedBlankObj, setResolvedBlankObj] = useState(null);
  const [debugBugFound, setDebugBugFound] = useState(false);
  const [userDesignedSequence, setUserDesignedSequence] = useState([]);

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

        const pgStats = data.gameStats?.patternGame;
        if (pgStats?.lastPlayedDate === todayStr) {
          setTodayGameScore(Number(pgStats.todayScore) || 0);
          setModuleDailyScores(pgStats.modules || {});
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
      saveModuleScore(kidId, "patternGame", selectedCategory.id, updated);
    }
  };

  const handleSelectCategory = (cat) => {
    stopAllSpeech();
    Vibration.vibrate(25);
    HapticHelper.light?.();
    SoundManager.playSound?.("tap");

    const priorScore = Number(moduleDailyScores[cat.id]) || 0;
    setSessionEarned(priorScore);

    const generated = generateQuestionsForCategory(cat.id);
    setQuestions(generated);
    setSelectedCategory(cat);
    setLevelIdx(0);
    setIsCompleted(false);
    isTransitioningRef.current = false;
    setActiveStepIdx(0);
    setResolvedBlankObj(null);
    setDebugBugFound(false);
    setUserDesignedSequence([]);

    speakTurkish(`${cat.name} oyunu başladı! Haydi başlayalım!`, 150);

    categoryIntroTimerRef = setTimeout(() => {
      if (!selectedCategoryRef.current) return;
      const firstIntro = generated[0]?.introSpeech || generated[0]?.promptText;
      speakTurkish(firstIntro, 250);
    }, 3600);
  };

  useEffect(() => {
    if (!currentLevel || !selectedCategory) return;
    setWrongOptId(null);
    setCorrectOptId(null);
    setResolvedBlankObj(null);
    setActiveStepIdx(0);
    setDebugBugFound(false);
    setUserDesignedSequence([]);

    if (levelIdx > 0) {
      const speechToPlay = currentLevel.introSpeech || currentLevel.promptText;
      speakTurkish(speechToPlay, 450);
    }

    if (currentLevel.sequence?.length > 5) {
      const hintTimer = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        speakTurkish(
          "Örüntünün devamını görmek için parmağınla yana kaydırabilirsin!",
          4200
        );
      }, 600);
      return () => clearTimeout(hintTimer);
    }
  }, [levelIdx, selectedCategory]);

  const handleRoundComplete = () => {
    isTransitioningRef.current = false;
    setResolvedBlankObj(null);
    setDebugBugFound(false);
    if (levelIdx + 1 >= questions.length) {
      addPointsAndSave(5);
      setIsCompleted(true);
      Vibration.vibrate([0, 80, 50, 80]);
      SoundManager.playSound?.("win");
      HapticHelper.celebration?.();
      speakTurkish(
        "Tebrikler! Bütün örüntü görevlerini başarıyla tamamladın!",
        200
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

  const triggerWrongShake = (id, message) => {
    setWrongOptId(id);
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

    setTimeout(() => setWrongOptId(null), 800);
  };

  const handleExploreTap = (index, item) => {
    if (isTransitioningRef.current) return;

    if (index === activeStepIdx) {
      Vibration.vibrate(25);
      HapticHelper.light?.();
      SoundManager.playSound?.("tap");

      const nextStep = activeStepIdx + 1;
      setActiveStepIdx(nextStep);

      if (nextStep === currentLevel.sequence.length) {
        isTransitioningRef.current = true;
        Vibration.vibrate(40);
        HapticHelper.success?.();
        SoundManager.playSound?.("correct");
        addPointsAndSave(3);

        // Son nesnenin adını ve ardından tam kural açıklamasını okur; konuşma bitene kadar 4.5 sn bekler
        speakTurkish(`${item.name}! ${currentLevel.feedback || ""}`, 150);

        exploreNextTimerRef = setTimeout(() => {
          if (!selectedCategoryRef.current) return;
          handleRoundComplete();
        }, 4500);
      } else {
        speakTurkish(item.name);
      }
    } else if (index > activeStepIdx) {
      Vibration.vibrate(20);
      speakTurkish("Sıradaki nesneye dokun!");
    }
  };

  // Modül 2 & 3: Doğru Seçimde Tamamlanmış Halini Gösterme
  const handleQuizSelect = (opt) => {
    if (correctOptId || isTransitioningRef.current) return;

    if (opt.isCorrect) {
      setCorrectOptId(opt.id);
      setWrongOptId(null);
      setResolvedBlankObj(opt);

      Vibration.vibrate(40);
      HapticHelper.success?.();
      SoundManager.playSound?.("correct");

      addPointsAndSave(3);
      isTransitioningRef.current = true;
      speakTurkish(currentLevel.feedback, 150);

      exploreNextTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        handleRoundComplete();
      }, 3200);
    } else {
      triggerWrongShake(opt.id, "Hayır, bu değil! Tekrar dene.");
    }
  };

  // Modül 4 (Tasarım) Seçim Mantığı
  const handleDesignSelect = (obj) => {
    if (isTransitioningRef.current) return;
    Vibration.vibrate(20);
    SoundManager.playSound?.("tap");

    const updated = [...userDesignedSequence, obj];
    setUserDesignedSequence(updated);

    if (updated.length === currentLevel.targetPattern.length) {
      const isMatch = updated.every(
        (item, idx) => item.name === currentLevel.targetPattern[idx].name
      );
      if (isMatch) {
        Vibration.vibrate(40);
        HapticHelper.success?.();
        SoundManager.playSound?.("correct");
        addPointsAndSave(3);
        isTransitioningRef.current = true;
        speakTurkish(currentLevel.feedback, 150);

        exploreNextTimerRef = setTimeout(() => {
          if (!selectedCategoryRef.current) return;
          handleRoundComplete();
        }, 3200);
      } else {
        triggerWrongShake(null, "Sıralama hedefe uymadı, baştan dene!");
        setUserDesignedSequence([]);
      }
    }
  };

  // Modül 5 - 1. Aşama: Hatalı Karta Dokunma
  const handleDebugCardPress = (idx) => {
    if (isTransitioningRef.current || debugBugFound) return;

    if (idx === currentLevel.bugIndex) {
      Vibration.vibrate(35);
      HapticHelper.light?.();
      SoundManager.playSound?.("tap");
      setDebugBugFound(true);
      speakTurkish(
        "Bravo, hatayı buldun! Peki yerine hangisi gelmeliydi? Aşağıdan seç!",
        100
      );
    } else {
      triggerWrongShake(
        idx,
        "Bu nesne doğru, burada hata yok! Başka nesneye bak."
      );
    }
  };

  // Modül 5 - 2. Aşama: Alttaki Seçeneklerden Doğrusunu Seçip Yerleştirme
  const handleDebugFixSelect = (opt) => {
    if (correctOptId || isTransitioningRef.current) return;

    if (opt.isCorrect) {
      setCorrectOptId(opt.id);
      setWrongOptId(null);
      setResolvedBlankObj(opt);

      Vibration.vibrate(40);
      HapticHelper.success?.();
      SoundManager.playSound?.("correct");
      addPointsAndSave(3);
      isTransitioningRef.current = true;
      speakTurkish(currentLevel.feedback, 150);

      exploreNextTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        handleRoundComplete();
      }, 3200);
    } else {
      triggerWrongShake(opt.id, "Hayır, bu nesne kurala uymuyor! Tekrar dene.");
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
    setResolvedBlankObj(null);
    setDebugBugFound(false);
  };

  const heroCategory = CATEGORIES.find((c) => c.isHero);
  const otherCategories = CATEGORIES.filter((c) => !c.isHero);

  const seqLength = currentLevel?.sequence?.length || 4;
  const horizontalPadding = 32;
  const itemGap = 8;
  const availableWidth = width - horizontalPadding - (seqLength - 1) * itemGap;
  const cardWidth = Math.min(Math.max(availableWidth / seqLength, 48), 80);

  const isLongSequence = seqLength > 5;

  return (
    <GameContainerScreen
      navigation={navigation}
      route={route}
      score={selectedCategory ? sessionEarned : todayGameScore}
      title={selectedCategory ? selectedCategory.name : "Sıradaki Ne?"}
      backgroundImage={selectedCategory ? selectedCategory.bg : BG_MENU}
    >
      {!selectedCategory ? (
        /* 1. Menü Ekranı */
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.menuContainer}
        >
          <Text style={styles.menuTitle}>Bir Örüntü Macerası Seç!</Text>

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
      ) : selectedCategory.id === "explore" ? (
        /* 3. MODÜL 1: Örüntüyü Keşfet */
        <View style={styles.gameContainerCompact}>
          <ProgressBar current={levelIdx} total={questions.length} />

          <View style={styles.centerMainSection}>
            <View style={styles.ruleCenteredWrapper}>
              <TouchableOpacity
                style={styles.ruleBadgeCentered}
                activeOpacity={0.8}
                onPress={() => {
                  Vibration.vibrate(15);
                  speakTurkish(
                    currentLevel.introSpeech || currentLevel.ruleName
                  );
                }}
              >
                <MaterialCommunityIcons
                  name="school"
                  size={22}
                  color="#ec4899"
                />
                <Text style={styles.ruleBadgeText}>
                  Kural: {currentLevel.ruleName}
                </Text>
                <View style={styles.standardSpeakerBadge}>
                  <MaterialCommunityIcons
                    name="volume-high"
                    size={18}
                    color="#ec4899"
                  />
                </View>
              </TouchableOpacity>
            </View>

            <View style={[styles.sequenceFlexContainer, { gap: itemGap }]}>
              {currentLevel.sequence.map((item, idx) => (
                <AnimatedExploreCard
                  key={idx}
                  item={item}
                  cardWidth={cardWidth}
                  isTapped={idx < activeStepIdx}
                  isCurrent={idx === activeStepIdx}
                  onPress={() => handleExploreTap(idx, item)}
                />
              ))}
            </View>

            <TouchableOpacity
              style={styles.speakerMainBtnCompact}
              onPress={() => {
                Vibration.vibrate(15);
                speakTurkish(
                  currentLevel.introSpeech || currentLevel.promptText
                );
              }}
            >
              <View style={styles.standardSpeakerBadge}>
                <MaterialCommunityIcons
                  name="volume-high"
                  size={18}
                  color="#ec4899"
                />
              </View>
              <Text style={styles.speakerMainText}>Kuralı Dinle</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.bottomSection}>
            {/* Standart Önceki / Sonraki Butonları */}
            <View style={styles.navRow}>
              {levelIdx > 0 ? (
                <TouchableOpacity
                  style={styles.navBtn}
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
                style={[styles.navBtn, styles.nextNavBtn]}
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
              style={styles.backBtnCompact}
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
      ) : selectedCategory.id === "fill_blank" ||
        selectedCategory.id === "complete_chain" ? (
        /* 4. MODÜL 2 & 3: Boşluğu Doldur / Zinciri Tamamla */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />

          <TouchableOpacity
            style={styles.promptBannerInteractive}
            activeOpacity={0.8}
            onPress={() => {
              Vibration.vibrate(15);
              speakTurkish(currentLevel.promptText);
            }}
          >
            <Text style={styles.promptTextFlex}>{currentLevel.promptText}</Text>
            <View style={styles.standardSpeakerBadge}>
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </View>
          </TouchableOpacity>

          <ScrollHintBadge isVisible={isLongSequence} />

          <View style={styles.sequenceWrapper}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.sequenceDynamicRow}
            >
              {currentLevel.sequence.map((item, idx) => {
                const isThisTheBlank = item.isBlank;
                const showResolved = isThisTheBlank && resolvedBlankObj;

                return (
                  <View
                    key={idx}
                    style={[
                      styles.dynamicSequenceCard,
                      isThisTheBlank &&
                        !showResolved &&
                        styles.blankCardHighlight,
                      showResolved && styles.resolvedCardHighlight,
                    ]}
                  >
                    <Image
                      source={
                        showResolved ? resolvedBlankObj.image : item.image
                      }
                      style={styles.dynamicSequenceImg}
                      resizeMode="contain"
                    />
                    {showResolved && (
                      <View style={styles.resolvedCheckBadge}>
                        <MaterialCommunityIcons
                          name="check"
                          size={12}
                          color="#fff"
                        />
                      </View>
                    )}
                  </View>
                );
              })}
            </ScrollView>
          </View>

          <Animated.View
            style={[
              styles.quizRow3,
              { transform: [{ translateX: shakeAnim }] },
            ]}
          >
            {currentLevel.options.map((opt) => (
              <TouchableOpacity
                key={opt.id}
                style={[
                  styles.quizOptionCard3,
                  correctOptId === opt.id && styles.quizOptionCorrect,
                  wrongOptId === opt.id && styles.quizOptionWrong,
                ]}
                activeOpacity={0.82}
                onPress={() => handleQuizSelect(opt)}
              >
                <Image
                  source={opt.image}
                  style={styles.quizOptionImg3}
                  resizeMode="contain"
                />
                <Text style={styles.quizOptionLabel} numberOfLines={1}>
                  {opt.name}
                </Text>
              </TouchableOpacity>
            ))}
          </Animated.View>

          <TouchableOpacity style={styles.backBtn} onPress={handleBackToMenu}>
            <MaterialCommunityIcons
              name="arrow-left"
              size={16}
              color="#64748b"
            />
            <Text style={styles.backBtnText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      ) : selectedCategory.id === "design_pattern" ? (
        /* 5. MODÜL 4: Kuralını Tasarla */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />

          <TouchableOpacity
            style={styles.promptBannerInteractive}
            activeOpacity={0.8}
            onPress={() => {
              Vibration.vibrate(15);
              speakTurkish(currentLevel.promptText);
            }}
          >
            <Text style={styles.promptTextFlex}>{currentLevel.promptText}</Text>
            <View style={styles.standardSpeakerBadge}>
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </View>
          </TouchableOpacity>

          <ScrollHintBadge isVisible={currentLevel.targetPattern?.length > 5} />

          <View style={styles.sequenceWrapper}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.sequenceDynamicRow}
            >
              {Array.from({ length: currentLevel.targetPattern.length }).map(
                (_, idx) => {
                  const placedItem = userDesignedSequence[idx];
                  return (
                    <View
                      key={idx}
                      style={[
                        styles.dynamicSequenceCard,
                        !placedItem && styles.blankCardHighlight,
                      ]}
                    >
                      {placedItem ? (
                        <Image
                          source={placedItem.image}
                          style={styles.dynamicSequenceImg}
                          resizeMode="contain"
                        />
                      ) : (
                        <Text style={styles.slotPlaceholderText}>
                          {idx + 1}
                        </Text>
                      )}
                    </View>
                  );
                }
              )}
            </ScrollView>
          </View>

          <Animated.View
            style={[
              styles.quizRow3,
              { transform: [{ translateX: shakeAnim }] },
            ]}
          >
            {currentLevel.availableOptions.map((opt, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.quizOptionCard3}
                activeOpacity={0.82}
                onPress={() => handleDesignSelect(opt)}
              >
                <Image
                  source={opt.image}
                  style={styles.quizOptionImg3}
                  resizeMode="contain"
                />
                <Text style={styles.quizOptionLabel} numberOfLines={1}>
                  {opt.name}
                </Text>
              </TouchableOpacity>
            ))}
          </Animated.View>

          <TouchableOpacity style={styles.backBtn} onPress={handleBackToMenu}>
            <MaterialCommunityIcons
              name="arrow-left"
              size={16}
              color="#64748b"
            />
            <Text style={styles.backBtnText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      ) : (
        /* 6. MODÜL 5: Hatayı Bul / Debugging (2 Aşamalı Dedektiflik) */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />

          <TouchableOpacity
            style={styles.promptBannerInteractive}
            activeOpacity={0.8}
            onPress={() => {
              Vibration.vibrate(15);
              const promptToSpeak = debugBugFound
                ? "Harika! Şimdi kutunun yerine gelmesi gereken doğru nesneyi seç:"
                : currentLevel.promptText;
              speakTurkish(promptToSpeak);
            }}
          >
            <Text style={styles.promptTextFlex}>
              {debugBugFound
                ? "Harika! Şimdi kutunun yerine gelmesi gereken doğru nesneyi seç:"
                : currentLevel.promptText}
            </Text>
            <View style={styles.standardSpeakerBadge}>
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </View>
          </TouchableOpacity>

          <ScrollHintBadge isVisible={currentLevel.sequence?.length > 5} />

          <Animated.View
            style={[
              styles.sequenceWrapperElevated,
              { transform: [{ translateX: shakeAnim }] },
            ]}
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.sequenceDynamicRow}
            >
              {currentLevel.sequence.map((item, idx) => {
                const isBug = idx === currentLevel.bugIndex;
                const showBox = isBug && debugBugFound && !resolvedBlankObj;
                const showResolved = isBug && resolvedBlankObj;

                return (
                  <TouchableOpacity
                    key={idx}
                    style={[
                      styles.dynamicSequenceCard,
                      wrongOptId === idx && styles.quizOptionWrong,
                      showBox && styles.blankCardHighlight,
                      showResolved && styles.resolvedCardHighlight,
                    ]}
                    activeOpacity={0.85}
                    onPress={() => handleDebugCardPress(idx)}
                  >
                    <Image
                      source={
                        showResolved
                          ? resolvedBlankObj.image
                          : showBox
                          ? PATTERN_ASSETS.ui.question_box
                          : item.image
                      }
                      style={styles.dynamicSequenceImg}
                      resizeMode="contain"
                    />
                    {showResolved && (
                      <View style={styles.resolvedCheckBadge}>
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
            </ScrollView>
          </Animated.View>

          {debugBugFound ? (
            <Animated.View
              style={[
                styles.quizRow3,
                { transform: [{ translateX: shakeAnim }] },
              ]}
            >
              {currentLevel.fixOptions.map((opt) => (
                <TouchableOpacity
                  key={opt.id}
                  style={[
                    styles.quizOptionCard3,
                    correctOptId === opt.id && styles.quizOptionCorrect,
                    wrongOptId === opt.id && styles.quizOptionWrong,
                  ]}
                  activeOpacity={0.82}
                  onPress={() => handleDebugFixSelect(opt)}
                >
                  <Image
                    source={opt.image}
                    style={styles.quizOptionImg3}
                    resizeMode="contain"
                  />
                  <Text style={styles.quizOptionLabel} numberOfLines={1}>
                    {opt.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </Animated.View>
          ) : (
            <View style={styles.debugEmptyPlaceholder}>
              <MaterialCommunityIcons
                name="magnify"
                size={26}
                color="#94a3b8"
              />
              <Text style={styles.debugPlaceholderText}>
                Kuralı bozan hatalı nesneye dokun!
              </Text>
            </View>
          )}

          <TouchableOpacity style={styles.backBtn} onPress={handleBackToMenu}>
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

  /* Modül 1 Özel Düzenlemeler */
  gameContainerCompact: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
  },
  centerMainSection: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  ruleCenteredWrapper: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  ruleBadgeCentered: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fdf2f8",
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "#fbcfe8",
    gap: 8,
  },
  ruleBadgeText: { fontSize: 16, fontWeight: "900", color: "#db2777" },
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
  sequenceFlexContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    paddingHorizontal: 16,
    marginVertical: 4,
  },
  exploreCard: {
    height: 94,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
    position: "relative",
  },
  exploreCardTapped: {
    borderColor: "#10b981",
    backgroundColor: "#ecfdf5",
    borderWidth: 2.5,
  },
  exploreImg: { width: "68%", height: "68%" },
  exploreLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "#1e293b",
    marginTop: 2,
  },
  tappedCheckBadge: {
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
  speakerMainBtnCompact: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    gap: 8,
    elevation: 2,
  },
  speakerMainText: { fontSize: 13, fontWeight: "900", color: "#db2777" },
  bottomSection: {
    width: "100%",
    alignItems: "center",
    gap: 12,
    marginTop: -12,
    marginBottom: 6,
  },
  /* Standart Önceki / Sonraki Butonları */
  navRow: {
    flexDirection: "row",
    width: width * 0.88,
    justifyContent: "space-between",
    alignItems: "center",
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
    color: "#ffffff",
  },
  backBtnCompact: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.85)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 6,
  },

  /* Genel / Ortak Stiller */
  gameContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
  },
  progressBarWrapper: { width: width * 0.82, paddingHorizontal: 4 },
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
  promptBannerInteractive: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(255,255,255,0.95)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    marginHorizontal: 16,
    maxWidth: width * 0.9,
    gap: 8,
  },
  promptTextFlex: {
    flex: 1,
    fontSize: 15,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
  },

  /* Kaydırma Bildirim Rozeti */
  scrollHintBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#e0e7ff",
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#c7d2fe",
    marginTop: -2,
    marginBottom: 2,
  },
  scrollHintText: { fontSize: 11, fontWeight: "900", color: "#4338ca" },

  sequenceWrapper: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    marginVertical: 6,
  },
  sequenceWrapperElevated: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    marginTop: -8,
    marginBottom: 8,
  },
  sequenceDynamicRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 12,
    minWidth: "100%",
  },
  dynamicSequenceCard: {
    width: 62,
    height: 78,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 2.5,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    padding: 4,
    position: "relative",
  },
  dynamicSequenceImg: { width: "80%", height: "80%" },
  blankCardHighlight: {
    borderColor: "#f59e0b",
    backgroundColor: "#fef3c7",
    borderStyle: "dashed",
  },
  resolvedCardHighlight: {
    borderColor: "#10b981",
    backgroundColor: "#ecfdf5",
    transform: [{ scale: 1.06 }],
  },
  resolvedCheckBadge: {
    position: "absolute",
    top: 2,
    right: 2,
    backgroundColor: "#10b981",
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  slotPlaceholderText: { fontSize: 20, fontWeight: "900", color: "#d97706" },

  /* 3 Seçenekli Buton Izgarası */
  quizRow3: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  quizOptionCard3: {
    flex: 1,
    height: 105,
    backgroundColor: "#fff",
    borderRadius: 20,
    borderWidth: 2.5,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    padding: 6,
  },
  quizOptionCorrect: {
    borderColor: "#10b981",
    backgroundColor: "#ecfdf5",
    transform: [{ scale: 1.05 }],
  },
  quizOptionWrong: { borderColor: "#ef4444", backgroundColor: "#fee2e2" },
  quizOptionImg3: { width: 52, height: 52, marginBottom: 4 },
  quizOptionLabel: {
    fontSize: 11,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
  },

  /* Modül 5 Boş Durum Yer Tutucu */
  debugEmptyPlaceholder: {
    height: 105,
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  debugPlaceholderText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#94a3b8",
  },

  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.85)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 6,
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

export default PatternGameScreen;