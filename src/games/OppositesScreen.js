// src/games/OppositesScreen.js
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  ImageBackground,
  PanResponder,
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
  PUZZLE_LEFT_IMG,
  PUZZLE_RIGHT_IMG,
  generateQuestionsForCategory,
} from "./oppositesData";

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

// Bildirideki "(3 çift)" gibi parantez içi çift sayısı ifadelerini sadeleştirir
const cleanMatchPromptText = (rawText) => {
  if (!rawText || typeof rawText !== "string") return "Zıt kavramları birleştir!";
  const cleaned = rawText
    .replace(/\(\s*\d+\s*çift\s*\)/gi, "")
    .replace(/\b\d+\s*çifti?\b/gi, "zıt kavramları")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || "Zıt kavramları birleştir!";
};

// 📦 Modül 3: Beyaz Kartlı Sürüklenebilir Kutu Nesnesi
const DraggableSortItem = ({ item, getBoxes, onDroppedInBox, isUsed }) => {
  const pan = useRef(new Animated.ValueXY()).current;
  const isDroppedRef = useRef(false);

  useEffect(() => {
    if (!isUsed) {
      isDroppedRef.current = false;
      pan.setValue({ x: 0, y: 0 });
    }
  }, [isUsed]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !isDroppedRef.current && !isUsed,
      onMoveShouldSetPanResponder: () => !isDroppedRef.current && !isUsed,
      onPanResponderGrant: () => {
        Vibration.vibrate(20);
        HapticHelper.light?.();
        pan.setOffset({ x: pan.x._value, y: pan.y._value });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, gesture) => {
        pan.flattenOffset();
        const boxes = getBoxes ? getBoxes() : {};
        let hitBoxId = null;

        if (
          boxes.left &&
          gesture.moveX >= boxes.left.x - 20 &&
          gesture.moveX <= boxes.left.x + boxes.left.width + 20 &&
          gesture.moveY >= boxes.left.y - 20 &&
          gesture.moveY <= boxes.left.y + boxes.left.height + 20
        ) {
          hitBoxId = "left";
        } else if (
          boxes.right &&
          gesture.moveX >= boxes.right.x - 20 &&
          gesture.moveX <= boxes.right.x + boxes.right.width + 20 &&
          gesture.moveY >= boxes.right.y - 20 &&
          gesture.moveY <= boxes.right.y + boxes.right.height + 20
        ) {
          hitBoxId = "right";
        }

        if (hitBoxId) {
          if (hitBoxId === item.targetBox) {
            isDroppedRef.current = true;
            onDroppedInBox(item.uid);
          } else {
            Vibration.vibrate([0, 50, 30, 50]);
            HapticHelper.error?.();
            SoundManager.playSound?.("wrong");
            speakTurkish(`Hayır, bu ${item.name}! Diğer kutuyu dene.`);
            Animated.spring(pan, {
              toValue: { x: 0, y: 0 },
              friction: 5,
              useNativeDriver: false,
            }).start();
          }
        } else {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            friction: 5,
            useNativeDriver: false,
          }).start();
        }
      },
    }),
  ).current;

  if (isUsed || isDroppedRef.current)
    return <View style={styles.sortItemEmptySlot} />;

  return (
    <Animated.View
      collapsable={false}
      {...panResponder.panHandlers}
      style={[styles.sortItemCard, { transform: pan.getTranslateTransform() }]}
    >
      <Image
        source={item.image}
        style={styles.sortItemImg}
        resizeMode="contain"
      />
      <Text style={styles.sortItemLabel}>{item.name}</Text>
    </Animated.View>
  );
};

// 🌟 İlerleme Çubuğu (Yıldızlı ve Adım Sayaçlı)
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

const OppositesScreen = ({ navigation, route }) => {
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

  // Modül 2 Quiz State
  const [wrongOptId, setWrongOptId] = useState(null);
  const [correctOptId, setCorrectOptId] = useState(null);

  // Modül 3 Kutuya Ayır State
  const [usedSortItems, setUsedSortItems] = useState({});
  const [sortedCount, setSortedCount] = useState(0);
  const boxLeftRef = useRef(null);
  const boxRightRef = useRef(null);
  const boxLayoutsRef = useRef({ left: null, right: null });

  // Modül 4 Yapboz Eşleme State
  const [selectedLeftPiece, setSelectedLeftPiece] = useState(null);
  const [matchedPuzzlePairs, setMatchedPuzzlePairs] = useState({});
  const [completedPairsList, setCompletedPairsList] = useState([]);

  const sessionScoreRef = useRef(sessionEarned);
  useEffect(() => {
    sessionScoreRef.current = sessionEarned;
  }, [sessionEarned]);

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const trophyAnim = useRef(new Animated.Value(0.4)).current;
  const cardScaleA = useRef(new Animated.Value(1)).current;
  const cardScaleB = useRef(new Animated.Value(1)).current;

  // 🎯 Firestore Canlı Skor Dinleme
  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser || !kidId) return;

    const kidDocRef = doc(db, "users", currentUser.uid, "kids", kidId);
    const unsubscribe = onSnapshot(kidDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const now = new Date();
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

        const opStats = data.gameStats?.opposites;
        if (opStats?.lastPlayedDate === todayStr) {
          setTodayGameScore(Number(opStats.todayScore) || 0);
          setModuleDailyScores(opStats.modules || {});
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
      saveModuleScore(kidId, "opposites", selectedCategory.id, updated);
    }
  };

  const measureBoxes = () => {
    if (boxLeftRef.current) {
      boxLeftRef.current.measureInWindow((x, y, width, height) => {
        if (width > 0) boxLayoutsRef.current.left = { x, y, width, height };
      });
    }
    if (boxRightRef.current) {
      boxRightRef.current.measureInWindow((x, y, width, height) => {
        if (width > 0) boxLayoutsRef.current.right = { x, y, width, height };
      });
    }
  };

  // 🌟 Kategori Seçimi & Karşılama Anonsu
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
    setUsedSortItems({});
    setSortedCount(0);
    setSelectedLeftPiece(null);
    setMatchedPuzzlePairs({});
    setCompletedPairsList([]);

    speakTurkish(`${cat.name} oyunu başladı! Haydi başlayalım!`, 100);

    categoryIntroTimerRef = setTimeout(() => {
      if (!selectedCategoryRef.current) return;

      if (cat.id === "explore") speakTurkish(generated[0]?.promptText, 400);
      else if (cat.id === "quiz") speakTurkish(generated[0]?.promptText, 400);
      else if (cat.id === "sort") {
        measureBoxes();
        speakTurkish(generated[0]?.promptText, 400);
      } else if (cat.id === "match")
        speakTurkish(cleanMatchPromptText(generated[0]?.promptText), 400);
    }, 3800);
  };

  // Seviye Değiştiğinde Soruyu Oku
  useEffect(() => {
    if (!currentLevel || !selectedCategory) return;
    setWrongOptId(null);
    setCorrectOptId(null);
    setSelectedLeftPiece(null);

    if (levelIdx > 0) {
      if (selectedCategory.id === "explore")
        speakTurkish(currentLevel.promptText, 600);
      else if (selectedCategory.id === "quiz")
        speakTurkish(currentLevel.promptText, 600);
      else if (selectedCategory.id === "sort") {
        setUsedSortItems({});
        setSortedCount(0);
        setTimeout(measureBoxes, 350);
        speakTurkish(currentLevel.promptText, 600);
      } else if (selectedCategory.id === "match") {
        setMatchedPuzzlePairs({});
        setCompletedPairsList([]);
        speakTurkish(cleanMatchPromptText(currentLevel.promptText), 600);
      }
    }
  }, [levelIdx, selectedCategory]);

  const handleRoundComplete = () => {
    isTransitioningRef.current = false;
    if (levelIdx + 1 >= questions.length) {
      addPointsAndSave(5);

      setIsCompleted(true);
      Vibration.vibrate([0, 80, 50, 80]);
      SoundManager.playSound?.("win");
      HapticHelper.celebration?.();
      speakTurkish("Tebrikler! Bütün zıt kavramları harika tamamladın!", 300);

      Animated.spring(trophyAnim, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }).start();
    } else {
      setLevelIdx((prev) => prev + 1);
    }
  };

  // Modül 2: Quiz Seçimi
  const handleQuizSelect = (opt) => {
    if (correctOptId || isTransitioningRef.current) return;

    if (opt.isCorrect) {
      setCorrectOptId(opt.id);
      setWrongOptId(null);
      Vibration.vibrate(40);
      HapticHelper.success?.();
      SoundManager.playSound?.("correct");

      addPointsAndSave(3);
      isTransitioningRef.current = true;
      speakTurkish(
        `Aferin! ${currentLevel.questionItem.name} kavramının zıttı ${opt.name}!`,
        100,
      );

      roundTransitionTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        handleRoundComplete();
      }, 3200);
    } else {
      setWrongOptId(opt.id);
      Vibration.vibrate([0, 50, 30, 50]);
      HapticHelper.error?.();
      SoundManager.playSound?.("wrong");

      speakTurkish(`Hayır, bu ${opt.name}! Tekrar dene.`, 100);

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
    }
  };

  // Modül 3: Kutuya Bırakma
  const handleItemDroppedInBox = (itemUid) => {
    if (isTransitioningRef.current) return;

    setUsedSortItems((prev) => ({ ...prev, [itemUid]: true }));
    const nextCount = sortedCount + 1;
    setSortedCount(nextCount);

    Vibration.vibrate(35);
    HapticHelper.success?.();
    SoundManager.playSound?.("correct");

    addPointsAndSave(3);

    if (nextCount >= currentLevel.totalItems) {
      isTransitioningRef.current = true;
      speakTurkish("Harika! Bütün nesneleri doğru kutulara ayırdın!", 100);
      roundTransitionTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        handleRoundComplete();
      }, 3200);
    }
  };

  // Modül 4: Yapboz Parçası Eşleştirme
  const handlePuzzleRightPress = (rightPiece) => {
    if (!selectedLeftPiece || isTransitioningRef.current) return;

    if (selectedLeftPiece.matchId === rightPiece.id) {
      Vibration.vibrate(40);
      HapticHelper.success?.();
      SoundManager.playSound?.("correct");

      addPointsAndSave(3);
      speakTurkish(
        `${selectedLeftPiece.name} ve ${rightPiece.name}! Harika birleştirdin!`,
        100,
      );

      const nextMatched = {
        ...matchedPuzzlePairs,
        [selectedLeftPiece.id]: true,
        [rightPiece.id]: true,
      };
      setMatchedPuzzlePairs(nextMatched);

      setCompletedPairsList((prev) => [
        ...prev,
        {
          id: `${selectedLeftPiece.id}_${rightPiece.id}`,
          left: selectedLeftPiece,
          right: rightPiece,
        },
      ]);

      setSelectedLeftPiece(null);

      if (Object.keys(nextMatched).length >= currentLevel.totalPairs * 2) {
        isTransitioningRef.current = true;
        roundTransitionTimerRef = setTimeout(() => {
          if (!selectedCategoryRef.current) return;
          handleRoundComplete();
        }, 3200);
      }
    } else {
      Vibration.vibrate([0, 50, 30, 50]);
      HapticHelper.error?.();
      SoundManager.playSound?.("wrong");
      speakTurkish("Bu iki parça birbirine uymadı! Tekrar dene.", 100);
      setSelectedLeftPiece(null);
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

  const heroCategory = CATEGORIES.find((c) => c.isHero);
  const otherCategories = CATEGORIES.filter((c) => !c.isHero);
  const matchPromptDisplay = cleanMatchPromptText(currentLevel?.promptText);

  return (
    <GameContainerScreen
      navigation={navigation}
      route={route}
      score={selectedCategory ? sessionEarned : todayGameScore}
      title={selectedCategory ? selectedCategory.name : "Zıttımı Bul"}
      backgroundImage={selectedCategory ? selectedCategory.bg : BG_MENU}
    >
      {/* 1. Menü Ekranı */}
      {!selectedCategory ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.menuContainer}
        >
          <Text style={styles.menuTitle}>Bir Zıtlık Macerası Seç!</Text>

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
        /* 3. Modül 1: Zıtlıkları Keşfet */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />

          <TouchableOpacity
            style={styles.promptBanner}
            activeOpacity={0.8}
            onPress={() => {
              Vibration.vibrate(15);
              speakTurkish(currentLevel.promptText);
            }}
          >
            <Text style={styles.promptText}>{currentLevel.promptText}</Text>
            <View style={styles.standardSpeakerBadge}>
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </View>
          </TouchableOpacity>

          <View style={styles.exploreCardsRow}>
            {/* Kart A */}
            <TouchableOpacity
              style={styles.exploreSideCard}
              activeOpacity={0.88}
              onPress={() => {
                Vibration.vibrate(20);
                speakTurkish(currentLevel.itemA.info, 50);
                Animated.sequence([
                  Animated.timing(cardScaleA, {
                    toValue: 1.15,
                    duration: 150,
                    useNativeDriver: true,
                  }),
                  Animated.spring(cardScaleA, {
                    toValue: 1,
                    friction: 3,
                    useNativeDriver: true,
                  }),
                ]).start();
              }}
            >
              <Animated.Image
                source={currentLevel.itemA.image}
                style={[
                  styles.exploreItemImg,
                  { transform: [{ scale: cardScaleA }] },
                ]}
                resizeMode="contain"
              />
              <Text style={styles.exploreItemTitle}>
                {currentLevel.itemA.name}
              </Text>
              <Text style={styles.exploreItemHint}>(Dokun 🔊)</Text>
            </TouchableOpacity>

            {/* Daireyi Tam Ortalayan Ok İkonu */}
            <View style={styles.vsBadge}>
              <MaterialCommunityIcons
                name="swap-horizontal"
                size={22}
                color="#ffffff"
              />
            </View>

            {/* Kart B */}
            <TouchableOpacity
              style={styles.exploreSideCard}
              activeOpacity={0.88}
              onPress={() => {
                Vibration.vibrate(20);
                speakTurkish(currentLevel.itemB.info, 50);
                Animated.sequence([
                  Animated.timing(cardScaleB, {
                    toValue: 1.15,
                    duration: 150,
                    useNativeDriver: true,
                  }),
                  Animated.spring(cardScaleB, {
                    toValue: 1,
                    friction: 3,
                    useNativeDriver: true,
                  }),
                ]).start();
              }}
            >
              <Animated.Image
                source={currentLevel.itemB.image}
                style={[
                  styles.exploreItemImg,
                  { transform: [{ scale: cardScaleB }] },
                ]}
                resizeMode="contain"
              />
              <Text style={styles.exploreItemTitle}>
                {currentLevel.itemB.name}
              </Text>
              <Text style={styles.exploreItemHint}>(Dokun 🔊)</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.navRow}>
            {levelIdx > 0 ? (
              <TouchableOpacity
                style={styles.navBtn}
                onPress={() => {
                  stopAllSpeech();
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

          <TouchableOpacity style={styles.backBtn} onPress={handleBackToMenu}>
            <MaterialCommunityIcons
              name="arrow-left"
              size={16}
              color="#64748b"
            />
            <Text style={styles.backBtnText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      ) : selectedCategory.id === "quiz" ? (
        /* 4. Modül 2: Zıttımı Seç (Karta Dokununca Kavramı Okur) */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />

          <TouchableOpacity
            style={styles.quizTargetCard}
            activeOpacity={0.88}
            onPress={() => {
              Vibration.vibrate(20);
              SoundManager.playSound?.("tap");
              speakTurkish(currentLevel.questionItem.name);
            }}
          >
            <Image
              source={currentLevel.questionItem.image}
              style={styles.quizTargetImg}
              resizeMode="contain"
            />
            <Text style={styles.quizTargetText}>
              {currentLevel.questionItem.name}
            </Text>
            <TouchableOpacity
              style={styles.quizSpeakBtn}
              activeOpacity={0.7}
              onPress={(e) => {
                e.stopPropagation();
                Vibration.vibrate(15);
                speakTurkish(currentLevel.promptText);
              }}
            >
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </TouchableOpacity>
          </TouchableOpacity>

          <Animated.View
            style={[styles.quizRow, { transform: [{ translateX: shakeAnim }] }]}
          >
            {currentLevel.options.map((opt) => (
              <TouchableOpacity
                key={opt.id}
                style={[
                  styles.quizOptionCard,
                  correctOptId === opt.id && styles.quizOptionCorrect,
                  wrongOptId === opt.id && styles.quizOptionWrong,
                ]}
                activeOpacity={0.82}
                onPress={() => handleQuizSelect(opt)}
              >
                <Image
                  source={opt.image}
                  style={styles.quizOptionImg}
                  resizeMode="contain"
                />
                <Text style={styles.quizOptionLabel}>{opt.name}</Text>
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
      ) : selectedCategory.id === "sort" ? (
        /* 5. Modül 3: İki Kutuya Ayır */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />

          <TouchableOpacity
            style={styles.promptBanner}
            activeOpacity={0.8}
            onPress={() => {
              Vibration.vibrate(15);
              speakTurkish(currentLevel.promptText);
            }}
          >
            <Text style={styles.promptText}>{currentLevel.promptText}</Text>
            <View style={styles.standardSpeakerBadge}>
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </View>
          </TouchableOpacity>

          <View style={styles.sortItemsPool}>
            {currentLevel.items.map((it) => (
              <DraggableSortItem
                key={it.uid}
                item={it}
                getBoxes={() => boxLayoutsRef.current}
                onDroppedInBox={handleItemDroppedInBox}
                isUsed={!!usedSortItems[it.uid]}
              />
            ))}
          </View>

          <View style={styles.boxesRow}>
            <View
              ref={boxLeftRef}
              onLayout={measureBoxes}
              collapsable={false}
              style={styles.boxTarget}
            >
              <Image
                source={currentLevel.boxLeft.image}
                style={styles.boxImg}
                resizeMode="contain"
              />
              <TouchableOpacity
                style={styles.boxLabelBadge}
                activeOpacity={0.8}
                onPress={() => {
                  Vibration.vibrate(15);
                  speakTurkish(`${currentLevel.boxLeft.name} kutusu!`);
                }}
              >
                <Text style={styles.boxLabelText}>
                  {currentLevel.boxLeft.name}
                </Text>
                <MaterialCommunityIcons
                  name="volume-high"
                  size={16}
                  color="#fff"
                />
              </TouchableOpacity>
            </View>

            <View
              ref={boxRightRef}
              onLayout={measureBoxes}
              collapsable={false}
              style={styles.boxTarget}
            >
              <Image
                source={currentLevel.boxRight.image}
                style={styles.boxImg}
                resizeMode="contain"
              />
              <TouchableOpacity
                style={styles.boxLabelBadge}
                activeOpacity={0.8}
                onPress={() => {
                  Vibration.vibrate(15);
                  speakTurkish(`${currentLevel.boxRight.name} kutusu!`);
                }}
              >
                <Text style={styles.boxLabelText}>
                  {currentLevel.boxRight.name}
                </Text>
                <MaterialCommunityIcons
                  name="volume-high"
                  size={16}
                  color="#fff"
                />
              </TouchableOpacity>
            </View>
          </View>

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
        /* 6. Modül 4: Karşıtını Eşleştir */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />

          <TouchableOpacity
            style={styles.promptBanner}
            activeOpacity={0.8}
            onPress={() => {
              Vibration.vibrate(15);
              speakTurkish(matchPromptDisplay);
            }}
          >
            <Text style={styles.promptText}>{matchPromptDisplay}</Text>
            <View style={styles.standardSpeakerBadge}>
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </View>
          </TouchableOpacity>

          {/* Tamamlanmış / Birleşmiş Çiftler (Daha Büyük Gösterim) */}
          {completedPairsList.length > 0 && (
            <View style={styles.matchedPairsRow}>
              {completedPairsList.map((pair) => (
                <View key={pair.id} style={styles.puzzleMatchedCard}>
                  <Image
                    source={pair.left.image}
                    style={styles.matchedLargeImg}
                    resizeMode="contain"
                  />
                  <MaterialCommunityIcons
                    name="link-variant"
                    size={18}
                    color="#10b981"
                  />
                  <Image
                    source={pair.right.image}
                    style={styles.matchedLargeImg}
                    resizeMode="contain"
                  />
                  <View style={styles.matchedCheckBadge}>
                    <MaterialCommunityIcons
                      name="check"
                      size={12}
                      color="#fff"
                    />
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Dinamik Kart Ölçekleme */}
          {(() => {
            const pairCount = currentLevel.totalPairs || 3;
            const pieceHeight =
              pairCount <= 2
                ? 120
                : pairCount === 3
                  ? 100
                  : pairCount === 4
                    ? 82
                    : 68;
            const innerImgSize =
              pairCount <= 2
                ? 72
                : pairCount === 3
                  ? 60
                  : pairCount === 4
                    ? 48
                    : 38;
            const pieceFontSize = pairCount >= 5 ? 11 : 12;

            return (
              <View style={styles.puzzleBoard}>
                {/* Sol Sütun */}
                <View
                  style={[
                    styles.puzzleColumn,
                    { gap: pairCount >= 5 ? 6 : 10 },
                  ]}
                >
                  {currentLevel.leftPieces.map((lp) => {
                    const isMatched = !!matchedPuzzlePairs[lp.id];
                    const isSelected = selectedLeftPiece?.id === lp.id;

                    if (isMatched) {
                      return (
                        <View
                          key={lp.id}
                          style={[
                            styles.puzzlePieceEmptySlot,
                            { height: pieceHeight },
                          ]}
                        />
                      );
                    }

                    return (
                      <TouchableOpacity
                        key={lp.id}
                        activeOpacity={0.85}
                        onPress={() => {
                          Vibration.vibrate(20);
                          HapticHelper.light?.();
                          setSelectedLeftPiece(lp);
                          speakTurkish(lp.name);
                        }}
                        style={[
                          styles.puzzlePieceWrap,
                          { height: pieceHeight },
                          isSelected && styles.puzzlePieceSelected,
                        ]}
                      >
                        <ImageBackground
                          source={PUZZLE_LEFT_IMG}
                          style={styles.puzzleBg}
                          resizeMode="contain"
                        >
                          <Image
                            source={lp.image}
                            style={{
                              width: innerImgSize,
                              height: innerImgSize,
                            }}
                            resizeMode="contain"
                          />
                          <Text
                            style={[
                              styles.puzzlePieceText,
                              { fontSize: pieceFontSize },
                            ]}
                          >
                            {lp.name}
                          </Text>
                        </ImageBackground>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Sağ Sütun */}
                <View
                  style={[
                    styles.puzzleColumn,
                    { gap: pairCount >= 5 ? 6 : 10 },
                  ]}
                >
                  {currentLevel.rightPieces.map((rp) => {
                    const isMatched = !!matchedPuzzlePairs[rp.id];

                    if (isMatched) {
                      return (
                        <View
                          key={rp.id}
                          style={[
                            styles.puzzlePieceEmptySlot,
                            { height: pieceHeight },
                          ]}
                        />
                      );
                    }

                    return (
                      <TouchableOpacity
                        key={rp.id}
                        activeOpacity={0.85}
                        disabled={!selectedLeftPiece}
                        onPress={() => handlePuzzleRightPress(rp)}
                        style={[
                          styles.puzzlePieceWrap,
                          { height: pieceHeight },
                          !selectedLeftPiece && { opacity: 0.7 },
                        ]}
                      >
                        <ImageBackground
                          source={PUZZLE_RIGHT_IMG}
                          style={styles.puzzleBg}
                          resizeMode="contain"
                        >
                          <Image
                            source={rp.image}
                            style={{
                              width: innerImgSize,
                              height: innerImgSize,
                            }}
                            resizeMode="contain"
                          />
                          <Text
                            style={[
                              styles.puzzlePieceText,
                              { fontSize: pieceFontSize },
                            ]}
                          >
                            {rp.name}
                          </Text>
                        </ImageBackground>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            );
          })()}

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
  heroIconImg: { width: "110%", height: "110%" },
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
    width: 80,
    height: 80,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    marginBottom: 8,
  },
  catIconImg: { width: "110%", height: "110%" },
  catName: {
    fontSize: 14,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
  },

  gameContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
  },

  progressBarWrapper: {
    width: width * 0.84,
    alignItems: "center",
    marginVertical: 4,
  },
  progressBarTrack: {
    height: 14,
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    justifyContent: "center",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#10b981",
    borderRadius: 8,
    position: "relative",
    justifyContent: "center",
  },
  progressBarStar: {
    position: "absolute",
    right: -10,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#fde68a",
    elevation: 3,
  },
  counterBadge: {
    marginTop: 6,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    paddingHorizontal: 12,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  progressCounterText: {
    fontSize: 13,
    fontWeight: "900",
    color: "#1e293b",
    letterSpacing: 1,
  },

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

  promptBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(255,255,255,0.95)",
    paddingLeft: 16,
    paddingRight: 10,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    gap: 10,
    maxWidth: width * 0.92,
  },
  promptText: {
    fontSize: 15,
    fontWeight: "900",
    color: "#1e293b",
    flex: 1,
    textAlign: "center",
  },

  exploreCardsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    width: width * 0.92,
  },
  exploreSideCard: {
    width: (width - 78) / 2,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 28,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    alignItems: "center",
    padding: 14,
    elevation: 5,
  },
  exploreItemImg: { width: 95, height: 95, marginBottom: 8 },
  exploreItemTitle: { fontSize: 18, fontWeight: "900", color: "#1e293b" },
  exploreItemHint: {
    fontSize: 11,
    fontWeight: "800",
    color: "#64748b",
    marginTop: 4,
  },
  vsBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f59e0b",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
    elevation: 3,
  },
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
  navBtnText: { color: "#fff", fontSize: 15, fontWeight: "800" },

  quizTargetCard: {
    width: width * 0.82,
    height: 180,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 28,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    position: "relative",
  },
  quizTargetImg: { width: 100, height: 100, marginBottom: 6 },
  quizTargetText: { fontSize: 20, fontWeight: "900", color: "#1e293b" },
  quizSpeakBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },
  quizRow: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  quizOptionCard: {
    width: (width - 64) / 3,
    height: 120,
    backgroundColor: "#fff",
    borderRadius: 24,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    padding: 8,
  },
  quizOptionCorrect: {
    borderColor: "#10b981",
    backgroundColor: "#ecfdf5",
    transform: [{ scale: 1.05 }],
  },
  quizOptionWrong: { borderColor: "#ef4444", backgroundColor: "#fee2e2" },
  quizOptionImg: { width: 68, height: 68, marginBottom: 4 },
  quizOptionLabel: { fontSize: 13, fontWeight: "900", color: "#1e293b" },

  /* 📦 Modül 3: Beyaz Kartlı Sürüklenebilir Nesneler */
  sortItemsPool: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
    width: width * 0.92,
    minHeight: 100,
  },
  sortItemCard: {
    width: 82,
    height: 90,
    backgroundColor: "#ffffff",
    borderRadius: 20,
    borderWidth: 2.5,
    borderColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 5,
    padding: 4,
  },
  sortItemEmptySlot: { width: 82, height: 90, opacity: 0 },
  sortItemImg: { width: 54, height: 54 },
  sortItemLabel: {
    fontSize: 11,
    fontWeight: "900",
    color: "#1e293b",
    marginTop: 2,
  },

  boxesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: width * 0.9,
  },
  boxTarget: {
    width: (width - 60) / 2,
    height: 132,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  boxImg: { width: "100%", height: "100%" },
  boxLabelBadge: {
    position: "absolute",
    bottom: -6,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#10b981",
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#fff",
    elevation: 3,
  },
  boxLabelText: { color: "#fff", fontSize: 14, fontWeight: "900" },

  /* 🧩 Modül 4: Yapboz Parçaları ve Büyük Birleşik Görünüm */
  matchedPairsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    width: width * 0.94,
    marginVertical: 4,
  },
  puzzleMatchedCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ecfdf5",
    borderRadius: 20,
    borderWidth: 2.5,
    borderColor: "#10b981",
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 8,
    elevation: 3,
    position: "relative",
  },
  matchedLargeImg: { width: 52, height: 52 },
  matchedCheckBadge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: "#10b981",
    borderRadius: 9,
    width: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  puzzleBoard: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 18,
    width: width * 0.95,
  },
  puzzleColumn: { gap: 12 },
  puzzlePieceWrap: {
    width: (width - 56) / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  puzzlePieceEmptySlot: { width: (width - 56) / 2, opacity: 0 },
  puzzlePieceSelected: { transform: [{ scale: 1.08 }] },
  puzzleBg: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  puzzlePieceText: { fontWeight: "900", color: "#1e293b", marginTop: 2 },

  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.85)",
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1.5,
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

export default OppositesScreen;