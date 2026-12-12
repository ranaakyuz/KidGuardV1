// src/games/ColorGroupingScreen.js
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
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
  BALL_ITEMS,
  BASKETS,
  BG_MENU,
  CATEGORIES,
  generateQuestionsForCategory,
  LEARN_ITEMS,
  PAINT_BUCKETS,
} from "./colorWorldData";

let Speech = null;
try {
  Speech = require("expo-speech");
} catch (e) {
  console.log("expo-speech modülü hazır değil");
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

  const run = () => {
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

  if (delay > 0) speechTimeoutRef = setTimeout(run, delay);
  else run();
};

const { width } = Dimensions.get("window");

// -------------------------------------------------------------
// 🎈 SÜRÜKLENEBİLİR TOP BİLEŞENİ (Top-Sepet ve Sıralama için Ortak)
// -------------------------------------------------------------
const DraggableBall = ({ ball, onDrop, dropTargets }) => {
  const pan = useRef(new Animated.ValueXY()).current;
  const isDragging = useRef(false);
  const isDropped = useRef(false);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !isDropped.current,
      onStartShouldSetPanResponderCapture: () => !isDropped.current,
      onMoveShouldSetPanResponder: () => !isDropped.current,
      onMoveShouldSetPanResponderCapture: () => !isDropped.current,

      onPanResponderGrant: () => {
        isDragging.current = true;
        Vibration.vibrate(20);
        try {
          HapticHelper.light?.();
        } catch (e) {}
        pan.setOffset({
          x: pan.x._value,
          y: pan.y._value,
        });
        pan.setValue({ x: 0, y: 0 });
      },

      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),

      onPanResponderRelease: (e, gesture) => {
        isDragging.current = false;
        pan.flattenOffset();

        const dropX = gesture.moveX;
        const dropY = gesture.moveY;

        let hitTarget = null;
        for (let i = 0; i < dropTargets.length; i++) {
          const t = dropTargets[i];
          if (
            t &&
            dropX >= t.x - 15 &&
            dropX <= t.x + t.width + 15 &&
            dropY >= t.y - 15 &&
            dropY <= t.y + t.height + 15
          ) {
            hitTarget = t;
            break;
          }
        }

        if (hitTarget) {
          onDrop(
            ball,
            hitTarget,
            () => {
              Animated.spring(pan, {
                toValue: { x: 0, y: 0 },
                friction: 5,
                useNativeDriver: false,
              }).start();
            },
            () => {
              isDropped.current = true;
            },
          );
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

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.draggableBallWrapper,
        {
          transform: pan.getTranslateTransform(),
          zIndex: isDragging.current ? 9999 : 1,
          elevation: isDragging.current ? 20 : 2,
        },
      ]}
    >
      <Image
        source={ball.ballImage}
        style={styles.draggableBallImg}
        resizeMode="contain"
      />
    </Animated.View>
  );
};

// -------------------------------------------------------------
// 🔘 KATEGORİ KARTI
// -------------------------------------------------------------
const AnimatedCategoryCard = ({ cat, onPress, onSpeak }) => (
  <View
    style={[
      cat.isBanner ? styles.categoryBannerCard : styles.categoryCard,
      { borderColor: cat.color },
    ]}
  >
    <TouchableOpacity
      style={styles.catSpeakerBtn}
      activeOpacity={0.7}
      onPress={(e) => {
        e.stopPropagation();
        onSpeak(cat.name);
      }}
    >
      <MaterialCommunityIcons name="volume-high" size={18} color={cat.color} />
    </TouchableOpacity>

    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={
        cat.isBanner ? styles.categoryBannerInner : styles.categoryCardInner
      }
    >
      <View
        style={[
          cat.isBanner ? styles.catBannerIconWrapper : styles.catIconWrapper,
          { backgroundColor: cat.color + "25" },
        ]}
      >
        <Image
          source={cat.icon}
          style={styles.catIconImg}
          resizeMode="contain"
        />
      </View>
      {cat.isBanner ? (
        <View style={styles.bannerTextContainer}>
          <Text style={styles.categoryBannerName}>Renkleri</Text>
          <Text style={styles.categoryBannerName}>Öğreniyorum</Text>
        </View>
      ) : (
        <Text style={styles.categoryName}>{cat.name}</Text>
      )}
    </TouchableOpacity>
  </View>
);

// 🌟 İlerleme Çubuğu
const ProgressBar = ({ current, total }) => {
  const animatedWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const percentage = total > 0 ? (current / total) * 100 : 0;
    Animated.spring(animatedWidth, {
      toValue: percentage,
      friction: 6,
      tension: 30,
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
            <View style={styles.progressBarStar}>
              <MaterialCommunityIcons name="star" size={16} color="#f59e0b" />
            </View>
          )}
        </Animated.View>
      </View>
    </View>
  );
};

// -------------------------------------------------------------
// 🎮 ANA OYUN EKRANI (ColorGroupingScreen)
// -------------------------------------------------------------
const ColorGroupingScreen = ({ navigation, route }) => {
  const kidId = route?.params?.kidId || route?.params?.params?.kidId;

  const [selectedCategory, setSelectedCategory] = useState(null);
  const selectedCategoryRef = useRef(null);
  useEffect(() => {
    selectedCategoryRef.current = selectedCategory;
  }, [selectedCategory]);

  const [questions, setQuestions] = useState([]);
  const [levelIdx, setLevelIdx] = useState(0);

  // 🎯 Skor Yönetimi
  const [todayGameScore, setTodayGameScore] = useState(0);
  const [moduleDailyScores, setModuleDailyScores] = useState({});
  const [sessionEarned, setSessionEarned] = useState(0);

  const [isCompleted, setIsCompleted] = useState(false);
  const [wrongOptId, setWrongOptId] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isColored, setIsColored] = useState(false);

  // Top & Sepet Modülü
  const [activeBalls, setActiveBalls] = useState([]);
  const basketLayouts = useRef([]);
  const basketRefs = [useRef(null), useRef(null), useRef(null)];

  // Örüntü (Pattern) Modülü Durumu
  const [patternSlots, setPatternSlots] = useState([]);
  const [availablePatternBalls, setAvailablePatternBalls] = useState([]);
  const slotLayouts = useRef([]);
  const slotRefs = useRef([]);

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

          const colorStats = data.gameStats?.color_world;
          if (colorStats?.lastPlayedDate === todayStr) {
            setTodayGameScore(Number(colorStats.todayScore) || 0);
            setModuleDailyScores(colorStats.modules || {});
          } else {
            setTodayGameScore(0);
            setModuleDailyScores({});
          }
        }
      },
      (error) => {
        console.error(
          "❌ [ColorGroupingScreen] Firestore Dinleme Hatası:",
          error,
        );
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

  const elementBounce = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const trophyAnim = useRef(new Animated.Value(0.4)).current;

  const currentLevel = questions[levelIdx];

  // 🎯 Puan Kaydetme Fonksiyonu
  const addPointsAndSave = (pts) => {
    const updated = sessionScoreRef.current + pts;
    setSessionEarned(updated);
    if (kidId && selectedCategory?.id) {
      saveModuleScore(kidId, "color_world", selectedCategory.id, updated);
    }
  };

  // 🏀 Sepetlerin Konumunu Ölçme
  const measureBaskets = () => {
    if (!currentLevel?.colors) return;
    basketRefs.forEach((ref, idx) => {
      if (ref.current) {
        ref.current.measureInWindow((x, y, w, h) => {
          if (w > 0 && h > 0) {
            basketLayouts.current[idx] = {
              colorId: currentLevel.colors[idx],
              x,
              y,
              width: w,
              height: h,
            };
          }
        });
      }
    });
  };

  // 🎯 Örüntü Hedef Yuvalarının Konumunu Ölçme
  const measurePatternSlots = () => {
    if (!currentLevel?.targetBalls) return;
    currentLevel.targetBalls.forEach((_, idx) => {
      const ref = slotRefs.current[idx];
      if (ref) {
        ref.measureInWindow((x, y, w, h) => {
          if (w > 0 && h > 0) {
            slotLayouts.current[idx] = {
              index: idx,
              expectedColor: currentLevel.targetBalls[idx].colorId,
              x,
              y,
              width: w,
              height: h,
            };
          }
        });
      }
    });
  };

  // Seviye Değiştiğinde Modül Durumlarını Hazırla
  useEffect(() => {
    if (!currentLevel) return;

    if (selectedCategory?.id === "balls") {
      setActiveBalls([...currentLevel.balls]);
      const timer = setTimeout(() => measureBaskets(), 350);
      return () => clearTimeout(timer);
    }

    if (selectedCategory?.id === "pattern") {
      setAvailablePatternBalls([...currentLevel.draggableBalls]);
      setPatternSlots(
        currentLevel.targetBalls.map((tb, idx) => ({
          index: idx,
          expectedColor: tb.colorId,
          filledBall: null,
        })),
      );
      slotRefs.current = currentLevel.targetBalls.map(() => null);
      const timer = setTimeout(() => measurePatternSlots(), 350);
      return () => clearTimeout(timer);
    }
  }, [selectedCategory, levelIdx, questions]);

  const handleSelectCategory = (cat) => {
    stopAllSpeech();
    Vibration.vibrate(30);
    try {
      HapticHelper.light?.();
    } catch (e) {}
    SoundManager.playSound?.("tap");

    const priorScore = Number(moduleDailyScores[cat.id]) || 0;
    setSessionEarned(priorScore);

    if (cat.id === "learn") {
      setQuestions(LEARN_ITEMS);
      setSelectedCategory(cat);
      setLevelIdx(0);
      setIsCompleted(false);
      speakTurkish(
        "Renkleri öğreniyorum başladı! Renkleri ve örnekleri dinlemek için dokunabilirsin.",
        150,
      );
    } else {
      const generated = generateQuestionsForCategory(cat.id);
      setQuestions(generated);
      setSelectedCategory(cat);
      setLevelIdx(0);
      setIsCompleted(false);
      setWrongOptId(null);
      setIsColored(false);

      if (cat.id === "balls") {
        setActiveBalls([...(generated[0]?.balls || [])]);
        speakTurkish("Topları doğru renkteki sepetlere sürükle!", 150);
      } else if (cat.id === "pattern") {
        speakTurkish("Yukarıdaki sıranın aynısını kutulara yerleştir!", 150);
      } else {
        speakTurkish(`${cat.name} oyunu başladı!`, 150);
        categoryIntroTimerRef = setTimeout(() => {
          if (!selectedCategoryRef.current) return;
          speakTurkish(generated[0]?.promptText, 200);
        }, 2800);
      }
    }
  };

  // 🏀 TOP & SEPET BIRAKMA
  const handleBallDrop = (droppedBall, targetBasket, onWrong, onSuccess) => {
    if (droppedBall.colorId === targetBasket.colorId) {
      onSuccess?.();
      Vibration.vibrate(40);
      try {
        HapticHelper.success?.();
      } catch (e) {}
      SoundManager.playSound?.("correct");

      addPointsAndSave(3);

      setActiveBalls((prev) => {
        const remaining = prev.filter((b) => b.uid !== droppedBall.uid);
        if (remaining.length === 0) {
          handleRoundComplete();
        }
        return remaining;
      });
    } else {
      Vibration.vibrate([0, 60, 40, 60]);
      try {
        HapticHelper.error?.();
      } catch (e) {}
      SoundManager.playSound?.("wrong");
      onWrong?.();
    }
  };

  // 🎯 ÖRÜNTÜ BIRAKMA
  const handlePatternSlotDrop = (
    droppedBall,
    targetSlot,
    onWrong,
    onSuccess,
  ) => {
    const currentSlotState = patternSlots[targetSlot.index];
    if (currentSlotState?.filledBall) {
      Vibration.vibrate(50);
      onWrong?.();
      return;
    }

    if (droppedBall.colorId === targetSlot.expectedColor) {
      onSuccess?.();
      Vibration.vibrate(40);
      try {
        HapticHelper.success?.();
      } catch (e) {}
      SoundManager.playSound?.("correct");

      addPointsAndSave(3);

      setPatternSlots((prevSlots) => {
        const nextSlots = prevSlots.map((s, idx) =>
          idx === targetSlot.index ? { ...s, filledBall: droppedBall } : s,
        );

        const isAllFilled = nextSlots.every((s) => s.filledBall !== null);
        if (isAllFilled) {
          handleRoundComplete();
        }

        return nextSlots;
      });

      setAvailablePatternBalls((prev) =>
        prev.filter((b) => b.uid !== droppedBall.uid),
      );
    } else {
      Vibration.vibrate([0, 60, 40, 60]);
      try {
        HapticHelper.error?.();
      } catch (e) {}
      SoundManager.playSound?.("wrong");
      onWrong?.();
    }
  };

  // Sepete Toplama ve Renk Sıralama Tamamlanma (Ekstra ses olmadan sadece "Harika!" der)
  const handleRoundComplete = () => {
    speakTurkish("Harika!", 100);

    roundTransitionTimerRef = setTimeout(() => {
      if (!selectedCategoryRef.current) return;
      if (levelIdx + 1 >= questions.length) {
        addPointsAndSave(5);

        setIsCompleted(true);
        Vibration.vibrate([0, 80, 50, 80]);
        SoundManager.playSound?.("win");
        speakTurkish("Tebrikler! Bütün renkleri tamamladın!", 200);
        try {
          HapticHelper.celebration?.();
        } catch (e) {}
        Animated.spring(trophyAnim, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }).start();
      } else {
        setLevelIdx((prev) => prev + 1);
      }
    }, 2200);
  };

  // 🍓 MEYVE VE SİHİRLİ BOYAMA
  const handleSelectOption = (opt) => {
    if (isAnswered || isCompleted || !currentLevel) return;

    if (opt.isCorrect) {
      setIsAnswered(true);
      Vibration.vibrate(40);
      try {
        HapticHelper.success?.();
      } catch (e) {}
      SoundManager.playSound?.("correct");

      if (selectedCategory.id === "paint") {
        setIsColored(true);
      }

      Animated.sequence([
        Animated.timing(elementBounce, {
          toValue: 1.25,
          duration: 140,
          useNativeDriver: true,
        }),
        Animated.spring(elementBounce, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }),
      ]).start();

      speakTurkish("Harika! Çok doğru!", 100);

      addPointsAndSave(3);

      roundTransitionTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        setIsAnswered(false);
        setIsColored(false);

        if (levelIdx + 1 >= questions.length) {
          addPointsAndSave(5);

          setIsCompleted(true);
          Vibration.vibrate([0, 80, 50, 80]);
          SoundManager.playSound?.("win");
          try {
            HapticHelper.celebration?.();
          } catch (e) {}
          speakTurkish("Tebrikler! Bütün renkleri tamamladın!", 200);
          Animated.spring(trophyAnim, {
            toValue: 1,
            friction: 3,
            useNativeDriver: true,
          }).start();
        } else {
          const nextIdx = levelIdx + 1;
          setLevelIdx(nextIdx);
          speakTurkish(questions[nextIdx]?.promptText, 400);
        }
      }, 2400);
    } else {
      setWrongOptId(opt.id);

      Vibration.vibrate([0, 60, 40, 60]);
      try {
        HapticHelper.error?.();
      } catch (e) {}
      SoundManager.playSound?.("wrong");

      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 14,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -14,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 50,
          useNativeDriver: true,
        }),
      ]).start();

      setTimeout(() => setWrongOptId(null), 600);
    }
  };

  const handleRestartCategory = () => {
    if (selectedCategory) {
      stopAllSpeech();
      Vibration.vibrate(25);
      SoundManager.playSound?.("tap");

      const priorScore = Number(moduleDailyScores[selectedCategory.id]) || 0;
      setSessionEarned(priorScore);

      if (selectedCategory.id === "learn") {
        setQuestions(LEARN_ITEMS);
      } else {
        const generated = generateQuestionsForCategory(selectedCategory.id);
        setQuestions(generated);
        if (selectedCategory.id === "balls")
          setActiveBalls([...(generated[0]?.balls || [])]);
      }

      setLevelIdx(0);
      setIsCompleted(false);
      setIsAnswered(false);
      setIsColored(false);
      setWrongOptId(null);
      trophyAnim.setValue(0.4);
    }
  };

  const handleBackToCategories = () => {
    stopAllSpeech();
    Vibration.vibrate(25);
    SoundManager.playSound?.("tap");

    setSelectedCategory(null);
    setQuestions([]);
    setActiveBalls([]);
    setPatternSlots([]);
    setAvailablePatternBalls([]);
    setLevelIdx(0);
    setIsCompleted(false);
    setIsAnswered(false);
    setIsColored(false);
    setWrongOptId(null);
    trophyAnim.setValue(0.4);
  };

  return (
    <GameContainerScreen
      navigation={navigation}
      route={route}
      score={selectedCategory ? sessionEarned : todayGameScore}
      title={selectedCategory ? selectedCategory.name : "Renkler Dünyası"}
      backgroundImage={selectedCategory ? selectedCategory.bg : BG_MENU}
    >
      {!selectedCategory ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.categoryMenuContainer}
        >
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => (
              <AnimatedCategoryCard
                key={cat.id}
                cat={cat}
                onPress={() => handleSelectCategory(cat)}
                onSpeak={(name) => {
                  stopAllSpeech();
                  speakTurkish(name);
                }}
              />
            ))}
          </View>
        </ScrollView>
      ) : isCompleted ? (
        <View style={styles.completedContainer}>
          <ConfettiExplosion />
          <View style={styles.completedCard}>
            <Animated.View style={{ transform: [{ scale: trophyAnim }] }}>
              <MaterialCommunityIcons name="trophy" size={88} color="#eab308" />
            </Animated.View>
            <Text style={styles.completedTitle}>Harikasın!</Text>
            <Text style={styles.completedSubtitle}>
              {selectedCategory.id === "learn"
                ? "Tüm renkleri başarıyla öğrendin!"
                : `${selectedCategory.name} modülünü başarıyla tamamladın!`}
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
                onPress={handleRestartCategory}
              >
                <MaterialCommunityIcons name="reload" size={22} color="#fff" />
                <Text style={styles.actionBtnText}>Tekrar Oyna</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, styles.menuBtn]}
                onPress={handleBackToCategories}
              >
                <MaterialCommunityIcons
                  name="view-grid"
                  size={22}
                  color="#4648d4"
                />
                <Text style={[styles.actionBtnText, { color: "#4648d4" }]}>
                  Kategoriler
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ) : selectedCategory.id === "learn" ? (
        // 📚 1. MODÜL: RENKLERİ ÖĞRENİYORUM
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />

          <View style={styles.learnCard}>
            <TouchableOpacity
              style={styles.learnTopSection}
              activeOpacity={0.8}
              onPress={() => speakTurkish(currentLevel.infoText)}
            >
              <Image
                source={currentLevel.image}
                style={styles.learnItemImage}
                resizeMode="contain"
              />
              <Text
                style={[
                  styles.learnTitle,
                  {
                    color:
                      currentLevel.hex === "#ffffff"
                        ? "#1e293b"
                        : currentLevel.hex,
                  },
                ]}
              >
                {currentLevel.name}
              </Text>
              <Text style={styles.learnInfoText}>{currentLevel.infoText}</Text>
              <Text style={styles.learnHintText}>(Dinlemek için dokun 🔊)</Text>
            </TouchableOpacity>

            <View style={styles.learnDivider} />

            <View style={styles.learnExamplesContainer}>
              <Text style={styles.learnExamplesLabel}>Bu renkte neler var?</Text>
              <View style={styles.learnExamplesRow}>
                {currentLevel.examples?.map((ex, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.exampleItemBtn}
                    activeOpacity={0.7}
                    onPress={() => {
                      Vibration.vibrate(20);
                      SoundManager.playSound?.("tap");
                      speakTurkish(`${currentLevel.name} ${ex.name}!`);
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

          <View style={styles.learnNavigationRow}>
            {levelIdx > 0 ? (
              <TouchableOpacity
                style={styles.navButton}
                activeOpacity={0.8}
                onPress={() => {
                  SoundManager.playSound?.("tap");
                  setLevelIdx((prev) => prev - 1);
                  speakTurkish(questions[levelIdx - 1].infoText);
                }}
              >
                <MaterialCommunityIcons
                  name="arrow-left"
                  size={22}
                  color="#fff"
                />
                <Text style={styles.navButtonText}>Önceki</Text>
              </TouchableOpacity>
            ) : (
              <View style={{ width: 110 }} />
            )}

            <TouchableOpacity
              style={[styles.navButton, styles.nextNavButton]}
              activeOpacity={0.8}
              onPress={() => {
                SoundManager.playSound?.("tap");
                if (levelIdx + 1 >= questions.length) {
                  setIsCompleted(true);
                  SoundManager.playSound?.("win");
                  try {
                    HapticHelper.celebration?.();
                  } catch (e) {}
                  speakTurkish("Tebrikler! Bütün renkleri öğrendin!");

                  addPointsAndSave(5);
                } else {
                  addPointsAndSave(3);
                  setLevelIdx((prev) => prev + 1);
                  speakTurkish(questions[levelIdx + 1].infoText);
                }
              }}
            >
              <Text style={styles.navButtonText}>
                {levelIdx + 1 >= questions.length ? "Bitir" : "Sonraki"}
              </Text>
              <MaterialCommunityIcons
                name="arrow-right"
                size={22}
                color="#fff"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.changeCatBtn}
            onPress={handleBackToCategories}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={16}
              color="#64748b"
            />
            <Text style={styles.changeCatText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      ) : selectedCategory.id === "balls" ? (
        // 🏀 2. MODÜL: TOP VE SEPET
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />

          <View style={styles.instructionBanner}>
            <Text style={styles.instructionText}>
              {currentLevel.promptText}
            </Text>
            <TouchableOpacity
              onPress={() => speakTurkish(currentLevel.promptText)}
              activeOpacity={0.7}
              style={styles.soundHintMini}
            >
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.ballsArea}>
            {activeBalls.map((b) => (
              <DraggableBall
                key={b.uid}
                ball={b}
                dropTargets={basketLayouts.current}
                onDrop={handleBallDrop}
              />
            ))}
          </View>

          <View style={styles.basketsRow}>
            {currentLevel.colors.map((colorKey, idx) => (
              <View
                key={colorKey + idx}
                ref={basketRefs[idx]}
                collapsable={false}
                onLayout={() => measureBaskets()}
                style={styles.basketTarget}
              >
                <Image
                  source={BASKETS[colorKey]}
                  style={styles.basketTargetImg}
                  resizeMode="contain"
                />
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={styles.changeCatBtn}
            onPress={handleBackToCategories}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={16}
              color="#64748b"
            />
            <Text style={styles.changeCatText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      ) : selectedCategory.id === "pattern" ? (
        // 🎯 3. MODÜL: RENK SIRALAMA (ÖRÜNTÜ MATCH)
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />

          <View style={styles.instructionBanner}>
            <Text style={styles.instructionText}>
              {currentLevel.promptText}
            </Text>
            <TouchableOpacity
              onPress={() => speakTurkish(currentLevel.promptText)}
              activeOpacity={0.7}
              style={styles.soundHintMini}
            >
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </TouchableOpacity>
          </View>

          {/* 1. ÜST PANEL: ÖRNEK SIRALAMA */}
          <View style={styles.patternSampleCard}>
            <View style={styles.patternSampleHeader}>
              <Text style={styles.patternSampleLabel}>
                Bak, Dinle ve Sırala 👇
              </Text>
              <Text style={styles.patternSampleSubLabel}>
                (Rengi duymak için dokun 🔊)
              </Text>
            </View>

            <View style={styles.patternRow}>
              {currentLevel.targetBalls.map((tb, idx) => (
                <TouchableOpacity
                  key={tb.slotId + idx}
                  style={styles.sampleBallWrapper}
                  activeOpacity={0.7}
                  onPress={() => {
                    Vibration.vibrate(20);
                    SoundManager.playSound?.("tap");
                    const colorName =
                      tb.colorName ||
                      BALL_ITEMS.find((b) => b.id === tb.colorId)?.colorName ||
                      "";
                    if (colorName) {
                      speakTurkish(colorName);
                    }
                  }}
                >
                  <Image
                    source={tb.ballImage}
                    style={styles.sampleBallImg}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* 2. ORTA PANEL: HEDEF YUVALAR */}
          <View style={styles.patternSlotsRow}>
            {patternSlots.map((slot, idx) => (
              <View
                key={"slot_" + idx}
                ref={(el) => {
                  slotRefs.current[idx] = el;
                }}
                collapsable={false}
                onLayout={() => {
                  setTimeout(() => measurePatternSlots(), 60);
                }}
                style={[
                  styles.patternTargetSlot,
                  slot.filledBall && styles.patternTargetSlotFilled,
                ]}
              >
                {slot.filledBall ? (
                  <Image
                    source={slot.filledBall.ballImage}
                    style={styles.placedBallImg}
                    resizeMode="contain"
                  />
                ) : (
                  <MaterialCommunityIcons
                    name="plus"
                    size={24}
                    color="#94a3b8"
                  />
                )}
              </View>
            ))}
          </View>

          {/* 3. ALT PANEL: SÜRÜKLENEBİLİR TOPLAR */}
          <View style={styles.patternDraggablesArea}>
            {availablePatternBalls.map((ball) => (
              <DraggableBall
                key={ball.uid}
                ball={ball}
                dropTargets={slotLayouts.current}
                onDrop={handlePatternSlotDrop}
              />
            ))}
          </View>

          <TouchableOpacity
            style={styles.changeCatBtn}
            onPress={handleBackToCategories}
            activeOpacity={0.7}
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
        // 🍓 4 & 5. MODÜLLER (Meyveler ve Sihirli Boyama)
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => speakTurkish(currentLevel.promptText)}
          >
            <Animated.View
              style={[
                styles.centerStageCard,
                { transform: [{ scale: elementBounce }] },
              ]}
            >
              {selectedCategory.id === "fruits" && (
                <Image
                  source={currentLevel.fruitImage}
                  style={styles.gameHeroImage}
                  resizeMode="contain"
                />
              )}
              {selectedCategory.id === "paint" && (
                <Image
                  source={isColored ? currentLevel.colored : currentLevel.outline}
                  style={styles.gameHeroImage}
                  resizeMode="contain"
                />
              )}
              <Text style={styles.cardPromptText}>{currentLevel.promptText}</Text>
              <TouchableOpacity
                style={styles.cardSpeakHintBtn}
                onPress={() => speakTurkish(currentLevel.promptText)}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons
                  name="volume-high"
                  size={18}
                  color={selectedCategory.color}
                />
              </TouchableOpacity>
            </Animated.View>
          </TouchableOpacity>

          <Animated.View
            style={[
              styles.optionsRow,
              { transform: [{ translateX: shakeAnim }] },
            ]}
          >
            {currentLevel.options.map((opt, idx) => {
              const isWrong = wrongOptId === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id + idx}
                  activeOpacity={0.8}
                  onPress={() => handleSelectOption(opt)}
                  style={[
                    styles.optionButton,
                    isWrong && styles.optionButtonWrong,
                  ]}
                >
                  <Image
                    source={PAINT_BUCKETS[opt.colorId]}
                    style={styles.optionImage}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              );
            })}
          </Animated.View>

          <TouchableOpacity
            style={styles.changeCatBtn}
            onPress={handleBackToCategories}
            activeOpacity={0.7}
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
  },
  categoryBannerCard: {
    width: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 24,
    borderWidth: 3,
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    position: "relative",
    marginBottom: 14,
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
  },
  categoryName: {
    fontSize: 15,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
    paddingHorizontal: 4,
  },
  bannerTextContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  categoryBannerName: {
    fontSize: 18,
    fontWeight: "900",
    color: "#1e293b",
    lineHeight: 22,
    textAlign: "center",
  },
  gameContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 8,
    paddingBottom: 40,
  },
  progressBarWrapper: {
    width: width * 0.82,
    paddingHorizontal: 4,
  },
  progressBarTrack: {
    height: 14,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    justifyContent: "center",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#10b981",
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  progressBarStar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: -6,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#fde68a",
  },
  instructionBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    gap: 8,
    maxWidth: width * 0.9,
  },
  instructionText: {
    fontSize: 14,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
    flexShrink: 1,
  },
  soundHintMini: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },
  ballsArea: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    width: width * 0.92,
    minHeight: 160,
    gap: 14,
    paddingVertical: 8,
    zIndex: 50,
  },
  draggableBallWrapper: {
    width: 58,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
  },
  draggableBallImg: {
    width: 54,
    height: 54,
  },
  basketsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 12,
    zIndex: 10,
  },
  basketTarget: {
    width: (width - 48) / 3,
    height: 110,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "#cbd5e1",
    padding: 6,
  },
  basketTargetImg: {
    width: "95%",
    height: "95%",
  },
  patternSampleCard: {
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    alignItems: "center",
    width: width * 0.9,
  },
  patternSampleHeader: {
    alignItems: "center",
    marginBottom: 6,
  },
  patternSampleLabel: {
    fontSize: 13,
    fontWeight: "800",
    color: "#64748b",
  },
  patternSampleSubLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#94a3b8",
    marginTop: -2,
  },
  patternRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  sampleBallWrapper: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
  },
  sampleBallImg: {
    width: 38,
    height: 38,
  },
  patternSlotsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    width: width * 0.92,
    paddingVertical: 8,
  },
  patternTargetSlot: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    borderStyle: "dashed",
    borderWidth: 2.5,
    borderColor: "#94a3b8",
    alignItems: "center",
    justifyContent: "center",
  },
  patternTargetSlotFilled: {
    borderStyle: "solid",
    borderColor: "#10b981",
    backgroundColor: "#ffffff",
  },
  placedBallImg: {
    width: 50,
    height: 50,
  },
  patternDraggablesArea: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    width: width * 0.94,
    minHeight: 140,
    zIndex: 50,
  },
  learnCard: {
    width: width * 0.88,
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderRadius: 30,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 14,
  },
  learnTopSection: {
    alignItems: "center",
    width: "100%",
  },
  learnItemImage: {
    width: 90,
    height: 90,
    marginBottom: 6,
  },
  learnTitle: {
    fontSize: 22,
    fontWeight: "900",
    marginBottom: 4,
  },
  learnInfoText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#334155",
    textAlign: "center",
    lineHeight: 19,
    marginBottom: 4,
  },
  learnHintText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#64748b",
  },
  learnDivider: {
    width: "90%",
    height: 1.5,
    backgroundColor: "#e2e8f0",
    marginVertical: 10,
  },
  learnExamplesContainer: {
    width: "100%",
    alignItems: "center",
  },
  learnExamplesLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: "#94a3b8",
    marginBottom: 8,
  },
  learnExamplesRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    width: "100%",
  },
  exampleItemBtn: {
    alignItems: "center",
    width: 72,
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
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  exampleImg: {
    width: 42,
    height: 42,
  },
  exampleNameText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#475569",
    textAlign: "center",
  },
  learnNavigationRow: {
    flexDirection: "row",
    width: width * 0.88,
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  navButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#64748b",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 20,
    gap: 6,
    elevation: 4,
  },
  nextNavButton: {
    backgroundColor: "#4648d4",
  },
  navButtonText: {
    fontSize: 15,
    fontWeight: "900",
    color: "#fff",
  },
  centerStageCard: {
    width: width * 0.82,
    height: 220,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 32,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 14,
    padding: 16,
    position: "relative",
  },
  gameHeroImage: {
    width: 130,
    height: 130,
    marginBottom: 8,
  },
  cardPromptText: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0f172a",
    textAlign: "center",
  },
  cardSpeakHintBtn: {
    position: "absolute",
    top: 14,
    right: 14,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },
  optionsRow: {
    flexDirection: "row",
    gap: 14,
    paddingHorizontal: 16,
    width: "100%",
    justifyContent: "center",
  },
  optionButton: {
    width: (width - 68) / 3,
    height: 100,
    borderRadius: 22,
    backgroundColor: "#ffffff",
    borderWidth: 3,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    padding: 8,
  },
  optionButtonWrong: {
    borderColor: "#ef4444",
    backgroundColor: "#fee2e2",
  },
  optionImage: {
    width: "100%",
    height: "100%",
  },
  changeCatBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    marginTop: 12,
    marginBottom: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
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
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 18,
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
  completedScoreBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fef9c3",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 18,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: "#fde68a",
  },
  completedScoreText: {
    fontSize: 17,
    fontWeight: "900",
    color: "#854d0e",
  },
  completedActions: {
    width: "100%",
    gap: 12,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 20,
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

export default ColorGroupingScreen;