// src/games/NumberLearnScreen.js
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
  BASKET_IMG,
  BG_MENU,
  BLANK_BLOCK_IMG,
  CATEGORIES,
  PLATE_IMG,
  generateQuestionsForCategory,
} from "./numberLearnData";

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
      Speech.speak(text.trim(), { language: "tr-TR", pitch: 1.25, rate: 1.15 });
    } catch (e) {}
  };
  if (delay > 0) speechTimeoutRef = setTimeout(run, delay);
  else run();
};

const { width } = Dimensions.get("window");

// 🍎 Sepete Atılabilir Nesne (Kesin Çalışan Dokunmatik Motor)
const DraggableItem = ({ item, getBasketLayout, onDroppedInside, isUsed }) => {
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
        const basket = getBasketLayout ? getBasketLayout() : null;

        const isInside =
          basket &&
          gesture.moveX >= basket.x - 30 &&
          gesture.moveX <= basket.x + basket.width + 30 &&
          gesture.moveY >= basket.y - 30 &&
          gesture.moveY <= basket.y + basket.height + 40;

        if (isInside) {
          isDroppedRef.current = true;
          onDroppedInside();
        } else {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            friction: 5,
            useNativeDriver: false,
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        pan.flattenOffset();
        Animated.spring(pan, {
          toValue: { x: 0, y: 0 },
          friction: 5,
          useNativeDriver: false,
        }).start();
      },
    })
  ).current;

  if (isUsed || isDroppedRef.current)
    return <View style={styles.draggableItemEmptySlot} />;

  return (
    <Animated.View
      collapsable={false}
      {...panResponder.panHandlers}
      style={[
        styles.draggableItemWrapper,
        { transform: pan.getTranslateTransform() },
      ]}
    >
      <Image
        source={item.image}
        style={styles.draggableItemImg}
        resizeMode="contain"
      />
    </Animated.View>
  );
};

// 🍪 Kurabiye Ahşap Blok
const DraggableWoodBlock = ({ block, getTargets, onDropSuccess }) => {
  const pan = useRef(new Animated.ValueXY()).current;
  const isMatched = useRef(false);

  useEffect(() => {
    isMatched.current = false;
    pan.setValue({ x: 0, y: 0 });
  }, [block]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !isMatched.current,
      onMoveShouldSetPanResponder: () => !isMatched.current,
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
        const targets = getTargets ? getTargets() : [];
        let hit = null;

        for (let t of targets) {
          if (
            t &&
            Math.hypot(gesture.moveX - t.centerX, gesture.moveY - t.centerY) <
              85
          ) {
            hit = t;
            break;
          }
        }

        if (hit && hit.value === block.value) {
          isMatched.current = true;
          onDropSuccess(block.value);
        } else {
          Vibration.vibrate([0, 50, 30, 50]);
          HapticHelper.error?.();
          SoundManager.playSound?.("wrong");
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            friction: 5,
            useNativeDriver: false,
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        pan.flattenOffset();
        Animated.spring(pan, {
          toValue: { x: 0, y: 0 },
          friction: 5,
          useNativeDriver: false,
        }).start();
      },
    })
  ).current;

  if (isMatched.current) return <View style={styles.woodBlockSlotEmpty} />;

  return (
    <Animated.View
      collapsable={false}
      {...panResponder.panHandlers}
      style={[
        styles.woodBlockWrapper,
        { transform: pan.getTranslateTransform() },
      ]}
    >
      <ImageBackground
        source={BLANK_BLOCK_IMG}
        style={styles.woodBlockBg}
        resizeMode="contain"
      >
        <Text style={styles.woodBlockText}>{block.value}</Text>
      </ImageBackground>
    </Animated.View>
  );
};

// 🌟 İlerleme Çubuğu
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

const NumberLearnScreen = ({ navigation, route }) => {
  const kidId = route?.params?.kidId || route?.params?.params?.kidId;

  const [selectedCategory, setSelectedCategory] = useState(null);
  const selectedCategoryRef = useRef(null);
  useEffect(() => {
    selectedCategoryRef.current = selectedCategory;
  }, [selectedCategory]);

  const [questions, setQuestions] = useState([]);
  const [levelIdx, setLevelIdx] = useState(0);

  const isTransitioningRef = useRef(false);

  // Skor Yönetimi
  const [todayGameScore, setTodayGameScore] = useState(0);
  const [moduleDailyScores, setModuleDailyScores] = useState({});
  const [sessionEarned, setSessionEarned] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Modül 2 Quiz State
  const [wrongOptVal, setWrongOptVal] = useState(null);
  const [correctOptVal, setCorrectOptVal] = useState(null);

  // Modül 3 Sepet State
  const [basketCount, setBasketCount] = useState(0);
  const basketCountRef = useRef(0);
  const [usedItems, setUsedItems] = useState({});
  const basketRef = useRef(null);
  const basketLayoutRef = useRef(null);

  // Modül 4 Kurabiye State
  const [matchedCookies, setMatchedCookies] = useState({});
  const plateRefs = useRef([]);
  const plateLayouts = useRef([]);

  const sessionScoreRef = useRef(sessionEarned);
  useEffect(() => {
    sessionScoreRef.current = sessionEarned;
  }, [sessionEarned]);

  useEffect(() => {
    basketCountRef.current = basketCount;
  }, [basketCount]);

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const trophyAnim = useRef(new Animated.Value(0.4)).current;

  // 🎯 Firestore Canlı Skor Dinleme
  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser || !kidId) return;

    const kidDocRef = doc(db, "users", currentUser.uid, "kids", kidId);
    const unsubscribe = onSnapshot(kidDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, "0");
        const d = String(now.getDate()).padStart(2, "0");
        const todayStr = `${y}-${m}-${d}`;

        const numStats = data.gameStats?.number_learn;
        if (numStats?.lastPlayedDate === todayStr) {
          setTodayGameScore(Number(numStats.todayScore) || 0);
          setModuleDailyScores(numStats.modules || {});
        } else {
          setTodayGameScore(0);
          setModuleDailyScores({});
        }
      }
    });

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

  // Kategori Seçimi
  const handleSelectCategory = (cat) => {
    stopAllSpeech();
    Vibration.vibrate(25);
    HapticHelper.light?.();
    SoundManager.playSound?.("tap");

    const priorModuleScore = Number(moduleDailyScores[cat.id]) || 0;
    setSessionEarned(priorModuleScore);

    const generated = generateQuestionsForCategory(cat.id);
    setQuestions(generated);
    setSelectedCategory(cat);
    setLevelIdx(0);
    setIsCompleted(false);

    isTransitioningRef.current = false;
    basketCountRef.current = 0;
    setBasketCount(0);
    setUsedItems({});
    setMatchedCookies({});

    // 📢 Modül başlama anonsu ve konuşma bitimine göre dengelenmiş ilk soru okuma gecikmesi
    speakTurkish(`${cat.name} oyunu başladı! Haydi başlayalım!`, 150);

    categoryIntroTimerRef = setTimeout(() => {
      if (!selectedCategoryRef.current) return;
      if (cat.id === "explore") speakTurkish(generated[0]?.info, 250);
      else speakTurkish(generated[0]?.promptText, 250);
    }, 3800);
  };

  const measureBasket = () => {
    if (basketRef.current) {
      basketRef.current.measureInWindow((x, y, width, height) => {
        if (width > 0 && height > 0) {
          basketLayoutRef.current = { x, y, width, height };
        }
      });
    }
  };

  const measurePlates = () => {
    plateLayouts.current = [];
    currentLevel?.cookies?.forEach((c, idx) => {
      const ref = plateRefs.current[idx];
      if (ref) {
        ref.measureInWindow((x, y, w, h) => {
          if (w > 0) {
            plateLayouts.current[idx] = {
              value: c.value,
              centerX: x + w / 2,
              centerY: y + h / 2,
            };
          }
        });
      }
    });
  };

  // 📢 Seviye Değiştiğinde Soruyu Oku
  useEffect(() => {
    if (!currentLevel || !selectedCategory) return;
    setWrongOptVal(null);
    setCorrectOptVal(null);

    if (selectedCategory.id === "explore") {
      if (levelIdx > 0) speakTurkish(currentLevel.info, 400);
    } else if (selectedCategory.id === "quiz") {
      if (levelIdx > 0) speakTurkish(currentLevel.promptText, 450);
    } else if (selectedCategory.id === "basket") {
      basketCountRef.current = 0;
      setBasketCount(0);
      setUsedItems({});
      setTimeout(measureBasket, 250);
      if (levelIdx > 0) speakTurkish(currentLevel.promptText, 450);
    } else if (selectedCategory.id === "cookie") {
      setMatchedCookies({});
      plateRefs.current = currentLevel.cookies.map(() => null);
      setTimeout(measurePlates, 250);
      if (levelIdx > 0) speakTurkish(currentLevel.promptText, 450);
    }
  }, [levelIdx, selectedCategory]);

  const addPointsAndSave = (pts) => {
    const updated = sessionScoreRef.current + pts;
    setSessionEarned(updated);
    if (kidId && selectedCategory?.id) {
      saveModuleScore(kidId, "number_learn", selectedCategory.id, updated);
    }
  };

  const handleRoundComplete = () => {
    isTransitioningRef.current = false;
    if (levelIdx + 1 >= questions.length) {
      addPointsAndSave(5);

      setIsCompleted(true);
      Vibration.vibrate([0, 80, 50, 80]);
      SoundManager.playSound?.("win");
      HapticHelper.celebration?.();
      speakTurkish("Tebrikler! Sayılar oyununu harika tamamladın!", 300);

      Animated.spring(trophyAnim, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }).start();
    } else {
      setLevelIdx((prev) => prev + 1);
    }
  };

  // Modül 2 Quiz Seçim
  const handleQuizSelect = (opt) => {
    if (correctOptVal || isTransitioningRef.current) return;

    if (opt.isCorrect) {
      setCorrectOptVal(opt.value);
      setWrongOptVal(null);
      Vibration.vibrate(40);
      HapticHelper.success?.();
      SoundManager.playSound?.("correct");

      addPointsAndSave(3);
      isTransitioningRef.current = true;

      speakTurkish(`Aferin! Bu ${opt.value}!`, 100);

      roundTransitionTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        handleRoundComplete();
      }, 3000);
    } else {
      setWrongOptVal(opt.value);
      Vibration.vibrate([0, 50, 30, 50]);
      HapticHelper.error?.();
      SoundManager.playSound?.("wrong");

      speakTurkish(`Hayır, bu ${opt.value}! Tekrar dene.`, 100);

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

      setTimeout(() => setWrongOptVal(null), 800);
    }
  };

  // 🍎 Modül 3 Sepete Bırakma
  const handleItemDroppedInBasket = (itemIndex) => {
    if (isTransitioningRef.current) return;

    setUsedItems((prev) => ({ ...prev, [itemIndex]: true }));

    const nextCount = basketCountRef.current + 1;
    basketCountRef.current = nextCount;
    setBasketCount(nextCount);

    Vibration.vibrate(35);
    HapticHelper.success?.();
    SoundManager.playSound?.("correct");

    addPointsAndSave(3);

    if (nextCount >= currentLevel.targetCount) {
      isTransitioningRef.current = true;
      speakTurkish(
        `Harika! Tam ${currentLevel.targetCount} tane topladın!`,
        100
      );

      roundTransitionTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        handleRoundComplete();
      }, 3400);
    } else {
      speakTurkish(`${nextCount}!`);
    }
  };

  // Modül 4 Kurabiye Eşleşme
  const handleCookieMatched = (val) => {
    if (isTransitioningRef.current) return;

    Vibration.vibrate(40);
    HapticHelper.success?.();
    SoundManager.playSound?.("correct");

    addPointsAndSave(3);

    setMatchedCookies((prev) => {
      const next = { ...prev, [val]: true };
      const isRoundFinished =
        Object.keys(next).length >= currentLevel.cookies.length;

      if (isRoundFinished) {
        isTransitioningRef.current = true;
        speakTurkish(`Doğru! ${val} çikolata!`, 100);

        roundTransitionTimerRef = setTimeout(() => {
          if (!selectedCategoryRef.current) return;
          handleRoundComplete();
        }, 3000);
      } else {
        speakTurkish(`Doğru! ${val} çikolata!`);
      }
      return next;
    });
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

  const heroCategory = CATEGORIES.find((c) => c.id === "explore");
  const otherCategories = CATEGORIES.filter((c) => c.id !== "explore");

  return (
    <GameContainerScreen
      navigation={navigation}
      route={route}
      score={selectedCategory ? sessionEarned : todayGameScore}
      title={selectedCategory ? selectedCategory.name : "Sayıları Öğreniyorum"}
      backgroundImage={selectedCategory ? selectedCategory.bg : BG_MENU}
    >
      {/* 1. Menü Ekranı */}
      {!selectedCategory ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.menuContainer}
        >
          <Text style={styles.menuTitle}>Bir Sayı Macerası Seç!</Text>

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
        /* 3. Modül 1: Sayıları Tanı */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />
          <TouchableOpacity
            style={styles.exploreCard}
            activeOpacity={0.9}
            onPress={() => {
              Vibration.vibrate(20);
              speakTurkish(currentLevel.info);
            }}
          >
            <Image
              source={currentLevel.image}
              style={styles.exploreNumberImg}
              resizeMode="contain"
            />
            <Text style={styles.exploreNumberTitle}>{currentLevel.name}</Text>
            <Text style={styles.exploreNumberInfo}>{currentLevel.info}</Text>
            <Text style={styles.listenHint}>
              (Dinlemek için dokun 🔊)
            </Text>
          </TouchableOpacity>

          <View style={styles.exploreNavRow}>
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
        /* 4. Modül 2: Sesi Duy & Bul */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />
          <TouchableOpacity
            style={styles.promptBanner}
            onPress={() => speakTurkish(currentLevel.promptText)}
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

          <Animated.View
            style={[styles.quizRow, { transform: [{ translateX: shakeAnim }] }]}
          >
            {currentLevel.options.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={[
                  styles.quizOptionCard,
                  correctOptVal === opt.value && styles.quizOptionCorrect,
                  wrongOptVal === opt.value && styles.quizOptionWrong,
                ]}
                activeOpacity={0.8}
                onPress={() => handleQuizSelect(opt)}
              >
                <Image
                  source={opt.image}
                  style={styles.quizOptionImg}
                  resizeMode="contain"
                />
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
      ) : selectedCategory.id === "basket" ? (
        /* 5. Modül 3: Sepete Topla */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />
          <TouchableOpacity
            style={styles.promptBanner}
            onPress={() => speakTurkish(currentLevel.promptText)}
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

          <View
            ref={basketRef}
            onLayout={measureBasket}
            collapsable={false}
            style={styles.basketArea}
          >
            <Image
              source={BASKET_IMG}
              style={styles.basketImg}
              resizeMode="contain"
            />
            <View style={styles.basketCounterBadge}>
              <Text style={styles.basketCounterText}>
                {basketCount} / {currentLevel.targetCount}
              </Text>
            </View>
          </View>

          <View style={styles.itemsPoolRow}>
            {Array.from({ length: currentLevel.poolCount }).map((_, i) => (
              <DraggableItem
                key={`lvl_${levelIdx}_item_${i}`}
                item={currentLevel.item}
                getBasketLayout={() => basketLayoutRef.current}
                isUsed={!!usedItems[i]}
                onDroppedInside={() => handleItemDroppedInBasket(i)}
              />
            ))}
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
        /* 6. Modül 4: Kurabiye Şöleni */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />
          <TouchableOpacity
            style={styles.promptBanner}
            onPress={() => speakTurkish(currentLevel.promptText)}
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

          <View style={styles.cookiesRow}>
            {currentLevel.cookies.map((c, idx) => {
              const isMatched = !!matchedCookies[c.value];
              return (
                <View
                  key={`${currentLevel.id}_cookie_${c.value}`}
                  ref={(el) => (plateRefs.current[idx] = el)}
                  collapsable={false}
                  onLayout={measurePlates}
                  style={[
                    styles.cookiePlateWrap,
                    isMatched && styles.cookiePlateMatched,
                  ]}
                >
                  <Image
                    source={PLATE_IMG}
                    style={styles.plateBgImg}
                    resizeMode="contain"
                  />
                  <Image
                    source={c.image}
                    style={styles.cookieFrontImg}
                    resizeMode="contain"
                  />
                  {isMatched && (
                    <View style={styles.matchedNumberBadge}>
                      <Text style={styles.matchedNumberText}>{c.value}</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>

          <View style={styles.woodBlocksArea}>
            {currentLevel.blocks.map((b) => (
              <DraggableWoodBlock
                key={b.id}
                block={b}
                getTargets={() => plateLayouts.current}
                onDropSuccess={handleCookieMatched}
              />
            ))}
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
  gameContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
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
  exploreCard: {
    width: width * 0.82,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 32,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    padding: 20,
    alignItems: "center",
    elevation: 6,
  },
  exploreNumberImg: { width: 140, height: 140, marginBottom: 10 },
  exploreNumberTitle: {
    fontSize: 26,
    fontWeight: "900",
    color: "#0f172a",
    marginBottom: 6,
  },
  exploreNumberInfo: {
    fontSize: 15,
    fontWeight: "700",
    color: "#334155",
    textAlign: "center",
    lineHeight: 22,
  },
  listenHint: {
    fontSize: 12,
    fontWeight: "800",
    color: "#64748b",
    marginTop: 8,
  },
  exploreNavRow: {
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
    paddingLeft: 18,
    paddingRight: 10,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    maxWidth: width * 0.9,
    gap: 10,
  },
  promptText: {
    fontSize: 16,
    fontWeight: "900",
    color: "#1e293b",
    flexShrink: 1,
    textAlign: "center",
  },
  quizRow: {
    flexDirection: "row",
    gap: 14,
    width: "100%",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  quizOptionCard: {
    width: (width - 68) / 3,
    height: 120,
    backgroundColor: "#fff",
    borderRadius: 24,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  quizOptionCorrect: {
    borderColor: "#10b981",
    backgroundColor: "#ecfdf5",
    transform: [{ scale: 1.05 }],
  },
  quizOptionWrong: { borderColor: "#ef4444", backgroundColor: "#fee2e2" },
  quizOptionImg: { width: "85%", height: "85%" },
  basketArea: {
    width: 170,
    height: 150,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  basketImg: { width: "100%", height: "100%" },
  basketCounterBadge: {
    position: "absolute",
    bottom: -6,
    backgroundColor: "#10b981",
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#fff",
  },
  basketCounterText: { color: "#fff", fontSize: 15, fontWeight: "900" },
  itemsPoolRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
    width: width * 0.9,
    minHeight: 90,
  },
  draggableItemWrapper: {
    width: 64,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
  },
  draggableItemEmptySlot: { width: 64, height: 64, opacity: 0 },
  draggableItemImg: { width: 56, height: 56 },
  cookiesRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    width: width * 0.95,
  },
  cookiePlateWrap: {
    width: (width - 54) / 3,
    height: 110,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  cookiePlateMatched: { transform: [{ scale: 1.04 }] },
  plateBgImg: { position: "absolute", width: "100%", height: "100%" },
  cookieFrontImg: { width: 80, height: 80 },
  matchedNumberBadge: {
    position: "absolute",
    bottom: 4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#10b981",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  matchedNumberText: { color: "#fff", fontSize: 16, fontWeight: "900" },
  woodBlocksArea: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    width: width * 0.9,
    minHeight: 90,
  },
  woodBlockWrapper: {
    width: 72,
    height: 72,
    alignItems: "center",
    justifyContent: "center",
  },
  woodBlockSlotEmpty: { width: 72, height: 72, opacity: 0 },
  woodBlockBg: { width: 68, height: 68, alignItems: "center", justifyContent: "center" },
  woodBlockText: { fontSize: 28, fontWeight: "900", color: "#854d0e" },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingHorizontal: 18,
    paddingVertical: 8,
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

export default NumberLearnScreen;