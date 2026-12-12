// src/games/ScaleBalanceScreen.js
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
  BG_BALANCE_MENU,
  generateLevelsForScale,
  SCALE_CATEGORIES,
  SCALE_LEARN_CARDS,
  SCALE_PARTS,
} from "./scaleBalanceData";

let Speech = null;
try {
  Speech = require("expo-speech");
} catch (e) {}

let speechTimeoutRef = null;
let categoryIntroTimerRef = null;
let learnDropTimerRef = null;

const stopAllSpeech = () => {
  if (speechTimeoutRef) {
    clearTimeout(speechTimeoutRef);
    speechTimeoutRef = null;
  }
  if (categoryIntroTimerRef) {
    clearTimeout(categoryIntroTimerRef);
    categoryIntroTimerRef = null;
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

// 🎯 TÜM MODÜLLERDE KULLANILAN DOĞRUDAN SÜRÜKLENEBİLİR KART MOTORU
const DirectDraggableCard = ({ item, onDropOnRightPan, disabled }) => {
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const scale = useRef(new Animated.Value(1)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled,
      onMoveShouldSetPanResponder: () => !disabled,
      onPanResponderGrant: () => {
        pan.setOffset({ x: 0, y: 0 });
        pan.setValue({ x: 0, y: 0 });
        Vibration.vibrate(20);
        HapticHelper.light?.();
        SoundManager.playSound?.("tap");
        speakTurkish(
          item.showWeight ? `${item.name}, ${item.weight} kilo` : item.name
        );

        Animated.spring(scale, {
          toValue: 1.2,
          friction: 5,
          useNativeDriver: false,
        }).start();
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, gestureState) => {
        Animated.spring(scale, {
          toValue: 1,
          friction: 6,
          useNativeDriver: false,
        }).start();

        onDropOnRightPan(item, gestureState.moveX, gestureState.moveY);

        Animated.spring(pan, {
          toValue: { x: 0, y: 0 },
          friction: 5,
          tension: 40,
          useNativeDriver: false,
        }).start();
      },
      onPanResponderTerminate: () => {
        Animated.spring(scale, {
          toValue: 1,
          friction: 6,
          useNativeDriver: false,
        }).start();
        Animated.spring(pan, {
          toValue: { x: 0, y: 0 },
          friction: 5,
          tension: 40,
          useNativeDriver: false,
        }).start();
      },
    })
  ).current;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.paletteCard,
        {
          transform: [
            { translateX: pan.x },
            { translateY: pan.y },
            { scale: scale },
          ],
        },
      ]}
    >
      <Image
        source={item.image}
        style={styles.paletteImg}
        resizeMode="contain"
      />
      {item.showWeight && (
        <Text style={styles.paletteText}>{item.weight} kg</Text>
      )}
    </Animated.View>
  );
};

const ScaleBalanceScreen = ({ navigation, route }) => {
  const kidId = route?.params?.kidId || route?.params?.params?.kidId;

  const [selectedCategory, setSelectedCategory] = useState(null);
  const selectedCategoryRef = useRef(null);
  useEffect(() => {
    selectedCategoryRef.current = selectedCategory;
  }, [selectedCategory]);

  const [levels, setLevels] = useState([]);
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);

  const [leftPanItems, setLeftPanItems] = useState([]);
  const [rightPanItems, setRightPanItems] = useState([]);
  const [learnCardIdx, setLearnCardIdx] = useState(0);
  const [learnItemsPlaced, setLearnItemsPlaced] = useState(false);

  const [todayGameScore, setTodayGameScore] = useState(0);
  const [moduleDailyScores, setModuleDailyScores] = useState({});
  const [sessionEarned, setSessionEarned] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const beamAngleAnim = useRef(new Animated.Value(0)).current;
  const learnBeamAnim = useRef(new Animated.Value(0)).current;
  const rightPanLayoutRef = useRef(null);
  const rightPanViewRef = useRef(null);
  const isTransitioningRef = useRef(false);

  const sessionScoreRef = useRef(sessionEarned);
  useEffect(() => {
    sessionScoreRef.current = sessionEarned;
  }, [sessionEarned]);

  const trophyAnim = useRef(new Animated.Value(0.4)).current;

  // Firestore Dinleyicisi
  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser || !kidId) return;

    const kidDocRef = doc(db, "users", currentUser.uid, "kids", kidId);
    const unsubscribe = onSnapshot(kidDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const now = new Date();
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

        const sbStats = data.gameStats?.scaleBalance;
        if (sbStats?.lastPlayedDate === todayStr) {
          setTodayGameScore(Number(sbStats.todayScore) || 0);
          setModuleDailyScores(sbStats.modules || {});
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
      if (learnDropTimerRef) clearTimeout(learnDropTimerRef);
    });
    return () => {
      stopAllSpeech();
      if (learnDropTimerRef) clearTimeout(learnDropTimerRef);
      if (unsub) unsub();
    };
  }, [navigation]);

  // 📖 TERAZİYİ KEŞFET: ÖNCE BOŞ TERAZİ, SONRA MEYVE BELİRİR VE AĞIR TARAF AŞAĞI İNER
  useEffect(() => {
    if (selectedCategory?.id !== "learn_balance") return;

    if (learnDropTimerRef) {
      clearTimeout(learnDropTimerRef);
      learnDropTimerRef = null;
    }

    setLearnItemsPlaced(false);
    learnBeamAnim.setValue(0);

    learnDropTimerRef = setTimeout(() => {
      setLearnItemsPlaced(true);
      const card = SCALE_LEARN_CARDS[learnCardIdx];
      const leftW = card.leftItems.reduce((s, i) => s + (i.weight || 0), 0);
      const rightW = card.rightItems.reduce((s, i) => s + (i.weight || 0), 0);
      const delta = rightW - leftW;
      const targetDeg = Math.min(Math.max(delta * 3, -9), 9);

      Animated.spring(learnBeamAnim, {
        toValue: targetDeg,
        friction: 4.5,
        tension: 35,
        useNativeDriver: true,
      }).start();
    }, 950);

    return () => {
      if (learnDropTimerRef) clearTimeout(learnDropTimerRef);
    };
  }, [selectedCategory, learnCardIdx]);

  const addPointsAndSave = (pts) => {
    const updated = sessionScoreRef.current + pts;
    setSessionEarned(updated);
    if (kidId && selectedCategory?.id) {
      saveModuleScore(kidId, "scaleBalance", selectedCategory.id, updated);
    }
  };

  // ⚖️ AĞIRLIK VE SALINIM HESABI (OYUN MODÜLLERİ)
  useEffect(() => {
    if (!selectedCategory || selectedCategory.id === "learn_balance") return;

    if (selectedCategory.id === "solve_for_x") {
      Animated.spring(beamAngleAnim, {
        toValue: 0,
        friction: 6,
        tension: 30,
        useNativeDriver: true,
      }).start();
      return;
    }

    const totalLeft = leftPanItems.reduce(
      (acc, curr) => acc + (curr.weight || 0),
      0
    );
    const totalRight = rightPanItems.reduce(
      (acc, curr) => acc + (curr.weight || 0),
      0
    );

    const delta = totalRight - totalLeft;
    const targetDegrees = Math.min(Math.max(delta * 1.5, -9), 9);

    Animated.spring(beamAngleAnim, {
      toValue: targetDegrees,
      friction: 4.5,
      tension: 35,
      useNativeDriver: true,
    }).start();

    if (delta === 0 && rightPanItems.length > 0 && !isTransitioningRef.current) {
      handleBalanceAchieved();
    }
  }, [leftPanItems, rightPanItems, selectedCategory]);

  const handleBalanceAchieved = (customFeedback) => {
    isTransitioningRef.current = true;
    Vibration.vibrate([0, 60, 40, 80]);
    HapticHelper.success?.();
    SoundManager.playSound?.("correct");
    speakTurkish(customFeedback || "Harika! Terazi tam dengede durdu!", 150);
    addPointsAndSave(3);

    setTimeout(() => {
      if (!selectedCategoryRef.current) return;
      if (currentLevelIdx + 1 >= levels.length) {
        addPointsAndSave(5);
        setIsCompleted(true);
        SoundManager.playSound?.("win");
        HapticHelper.celebration?.();
        speakTurkish(
          "Tebrikler! Bütün tartı ve denge görevlerini başarıyla tamamladın!",
          200
        );
        Animated.spring(trophyAnim, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }).start();
      } else {
        const nextIdx = currentLevelIdx + 1;
        setCurrentLevelIdx(nextIdx);
        setLeftPanItems(levels[nextIdx]?.leftItems || []);
        setRightPanItems(levels[nextIdx]?.rightItems || []);
        isTransitioningRef.current = false;
        speakTurkish(levels[nextIdx]?.prompt, 450);
      }
    }, 4200);
  };

  const handleSelectCategory = (cat) => {
    stopAllSpeech();
    Vibration.vibrate(25);
    HapticHelper.light?.();
    SoundManager.playSound?.("tap");

    const prior = Number(moduleDailyScores[cat.id]) || 0;
    setSessionEarned(prior);
    setSelectedCategory(cat);
    setCurrentLevelIdx(0);
    setIsCompleted(false);
    isTransitioningRef.current = false;

    if (cat.id === "learn_balance") {
      setLearnCardIdx(0);
      speakTurkish(`${cat.name} başladı!`, 100);
      categoryIntroTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        speakTurkish(SCALE_LEARN_CARDS[0].desc, 200);
      }, 2400);
    } else {
      const generated = generateLevelsForScale(cat.id);
      setLevels(generated);
      setLeftPanItems(generated[0]?.leftItems || []);
      setRightPanItems(generated[0]?.rightItems || []);
      speakTurkish(`${cat.name} oyunu başladı!`, 100);
      categoryIntroTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        speakTurkish(generated[0]?.prompt, 250);
      }, 2800);
    }
  };

  const measureRightPan = () => {
    if (rightPanViewRef.current?.measureInWindow) {
      rightPanViewRef.current.measureInWindow((x, y, w, h) => {
        if (w > 0 && h > 0) {
          rightPanLayoutRef.current = { x, y, width: w, height: h };
        }
      });
    }
  };

  const handleDropOnRightPan = (item, dropX, dropY) => {
    if (!item || isTransitioningRef.current) return false;
    const layout = rightPanLayoutRef.current;
    if (!layout) return false;

    if (
      dropX >= layout.x - 40 &&
      dropX <= layout.x + layout.width + 40 &&
      dropY >= layout.y - 40 &&
      dropY <= layout.y + layout.height + 70
    ) {
      Vibration.vibrate(30);
      SoundManager.playSound?.("tap");
      setRightPanItems((prev) => [
        ...prev,
        { ...item, instanceId: Date.now() + Math.random() },
      ]);
      return true;
    }
    return false;
  };

  const handleRemoveFromRightPan = (instanceId) => {
    if (isTransitioningRef.current) return;
    Vibration.vibrate(20);
    SoundManager.playSound?.("tap");
    setRightPanItems((prev) => prev.filter((i) => i.instanceId !== instanceId));
  };

  const handleMysteryOptionSelect = (optItem) => {
    if (isTransitioningRef.current) return;
    const currentLvl = levels[currentLevelIdx];
    if (optItem.weight === currentLvl.targetMystery) {
      handleBalanceAchieved(
        `Aferin! Sandığın içinde tam ${optItem.weight} kilo vardı!`
      );
    } else {
      Vibration.vibrate([0, 50, 30, 50]);
      HapticHelper.error?.();
      SoundManager.playSound?.("wrong");
      speakTurkish(
        `${optItem.weight} kilo sandığa eşit değil, tekrar düşün!`,
        100
      );
    }
  };

  const handleBackToMenu = () => {
    stopAllSpeech();
    if (learnDropTimerRef) clearTimeout(learnDropTimerRef);
    Vibration.vibrate(20);
    SoundManager.playSound?.("tap");
    setSelectedCategory(null);
    setLevels([]);
    setCurrentLevelIdx(0);
    setLeftPanItems([]);
    setRightPanItems([]);
    setIsCompleted(false);
  };

  const beamRotateStr = beamAngleAnim.interpolate({
    inputRange: [-20, 20],
    outputRange: ["-20deg", "20deg"],
  });

  const reverseRotateStr = beamAngleAnim.interpolate({
    inputRange: [-20, 20],
    outputRange: ["20deg", "-20deg"],
  });

  const learnBeamRotateStr = learnBeamAnim.interpolate({
    inputRange: [-20, 20],
    outputRange: ["-20deg", "20deg"],
  });

  const learnReverseRotateStr = learnBeamAnim.interpolate({
    inputRange: [-20, 20],
    outputRange: ["20deg", "-20deg"],
  });

  const currentLevel = levels[currentLevelIdx];
  const heroCategory = SCALE_CATEGORIES.find((c) => c.isHero);
  const otherCategories = SCALE_CATEGORIES.filter((c) => !c.isHero);

  return (
    <GameContainerScreen
      navigation={navigation}
      route={route}
      score={selectedCategory ? sessionEarned : todayGameScore}
      title={selectedCategory ? selectedCategory.name : "Tartı & Eşitlik"}
      backgroundImage={selectedCategory ? selectedCategory.bg : BG_BALANCE_MENU}
      scrollEnabled={false}
    >
      {!selectedCategory ? (
        /* 1. Menü Ekranı */
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.menuContainer}
        >
          <Text style={styles.menuTitle}>Bir Tartı Görevi Seç!</Text>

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
                style={styles.heroSpeakerBtn}
                activeOpacity={0.7}
                onPress={(e) => {
                  e.stopPropagation();
                  Vibration.vibrate(15);
                  speakTurkish(heroCategory.speakText);
                }}
              >
                <MaterialCommunityIcons
                  name="volume-high"
                  size={20}
                  color="#10b981"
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
        /* 2. Bölüm Sonu */
        <View style={styles.completedContainer}>
          <ConfettiExplosion />
          <View style={styles.completedCard}>
            <Animated.View style={{ transform: [{ scale: trophyAnim }] }}>
              <MaterialCommunityIcons
                name="scale-balance"
                size={88}
                color="#10b981"
              />
            </Animated.View>
            <Text style={styles.completedTitle}>Harika Bir Dengedesin!</Text>
            <Text style={styles.completedSubtitle}>
              {selectedCategory.name} modülünü başarıyla tamamladın!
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
      ) : selectedCategory.id === "learn_balance" ? (
        /* 3. ÖĞRENME MODÜLÜ */
        <View style={styles.learnScreenContainer}>
          <View style={styles.learnShowcaseCard}>
            <TouchableOpacity
              style={styles.learnSpeakBtn}
              onPress={() => {
                Vibration.vibrate(15);
                speakTurkish(SCALE_LEARN_CARDS[learnCardIdx].desc);
              }}
            >
              <MaterialCommunityIcons
                name="volume-high"
                size={20}
                color="#10b981"
              />
            </TouchableOpacity>

            <Text style={styles.learnTitle}>
              {SCALE_LEARN_CARDS[learnCardIdx].title}
            </Text>
            <Text style={styles.learnDesc}>
              {SCALE_LEARN_CARDS[learnCardIdx].desc}
            </Text>

            {/* Vitrin Terazisi */}
            <View style={styles.scaleStageContainer}>
              <Image
                source={SCALE_PARTS.base}
                style={styles.scaleBaseImg}
                resizeMode="contain"
              />

              <Animated.View
                style={[
                  styles.beamRotateWrapper,
                  { transform: [{ rotate: learnBeamRotateStr }] },
                ]}
              >
                <Image
                  source={SCALE_PARTS.beam}
                  style={styles.scaleBeamImg}
                  resizeMode="contain"
                />

                {/* Sol Kefe */}
                <Animated.View
                  style={[
                    styles.leftPanHang,
                    { transform: [{ rotate: learnReverseRotateStr }] },
                  ]}
                >
                  <Image
                    source={SCALE_PARTS.pan}
                    style={styles.scalePanImg}
                    resizeMode="contain"
                  />
                  {learnItemsPlaced && (
                    <View style={styles.panItemsStack}>
                      {SCALE_LEARN_CARDS[learnCardIdx].leftItems.map(
                        (item, i) => (
                          <Image
                            key={i}
                            source={item.image}
                            style={styles.inPanItemImg}
                            resizeMode="contain"
                          />
                        )
                      )}
                    </View>
                  )}
                </Animated.View>

                {/* Sağ Kefe */}
                <Animated.View
                  style={[
                    styles.rightPanHang,
                    { transform: [{ rotate: learnReverseRotateStr }] },
                  ]}
                >
                  <Image
                    source={SCALE_PARTS.pan}
                    style={styles.scalePanImg}
                    resizeMode="contain"
                  />
                  {learnItemsPlaced && (
                    <View style={styles.panItemsStack}>
                      {SCALE_LEARN_CARDS[learnCardIdx].rightItems.map(
                        (item, i) => (
                          <Image
                            key={i}
                            source={item.image}
                            style={styles.inPanItemImg}
                            resizeMode="contain"
                          />
                        )
                      )}
                    </View>
                  )}
                </Animated.View>
              </Animated.View>
            </View>

            <TouchableOpacity
              style={styles.learnHintBox}
              onPress={() => {
                Vibration.vibrate(15);
                speakTurkish(SCALE_LEARN_CARDS[learnCardIdx].hint);
              }}
            >
              <MaterialCommunityIcons
                name="lightbulb-on"
                size={22}
                color="#f59e0b"
              />
              <Text style={styles.learnHintText}>
                {SCALE_LEARN_CARDS[learnCardIdx].hint}
              </Text>
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color="#d97706"
              />
            </TouchableOpacity>
          </View>

          <View style={styles.learnNavActionRow}>
            {learnCardIdx > 0 ? (
              <TouchableOpacity
                style={styles.learnPrevBtn}
                onPress={() => {
                  const p = learnCardIdx - 1;
                  setLearnCardIdx(p);
                  speakTurkish(SCALE_LEARN_CARDS[p].desc, 150);
                }}
              >
                <MaterialCommunityIcons
                  name="arrow-left"
                  size={20}
                  color="#3b82f6"
                />
                <Text style={styles.learnPrevBtnText}>Önceki</Text>
              </TouchableOpacity>
            ) : (
              <View style={{ width: 100 }} />
            )}

            {learnCardIdx + 1 < SCALE_LEARN_CARDS.length ? (
              <TouchableOpacity
                style={styles.learnNextBtn}
                onPress={() => {
                  const n = learnCardIdx + 1;
                  setLearnCardIdx(n);
                  speakTurkish(SCALE_LEARN_CARDS[n].desc, 150);
                }}
              >
                <Text style={styles.learnNextBtnText}>Sonraki</Text>
                <MaterialCommunityIcons
                  name="arrow-right"
                  size={20}
                  color="#fff"
                />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.learnNextBtn, { backgroundColor: "#10b981" }]}
                onPress={() => {
                  addPointsAndSave(5);
                  handleBackToMenu();
                }}
              >
                <Text style={styles.learnNextBtnText}>Bitir</Text>
                <MaterialCommunityIcons name="check" size={20} color="#fff" />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            style={[styles.backBtnWide, { marginTop: 14 }]}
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
        /* 4. TÜM OYUN MODÜLLERİ */
        <View style={styles.playFullContainer}>
          <View style={styles.playTopHeader}>
            <View style={styles.playLevelPill}>
              <Text style={styles.playLevelPillText}>
                Seviye {currentLevelIdx + 1} / {levels.length}
              </Text>
            </View>

            <View style={styles.promptBannerWithSpeak}>
              <Text style={[styles.playPromptTitle, { flex: 1 }]}>
                {currentLevel?.prompt}
              </Text>
              <TouchableOpacity
                style={[
                  styles.inlineSpeakBtn,
                  { backgroundColor: selectedCategory.color + "20" },
                ]}
                activeOpacity={0.75}
                onPress={() => {
                  Vibration.vibrate(15);
                  speakTurkish(currentLevel?.prompt);
                }}
              >
                <MaterialCommunityIcons
                  name="volume-high"
                  size={22}
                  color={selectedCategory.color}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* FİZİKSEL MEKANİK TERAZİ */}
          <View style={styles.scaleStageContainer}>
            <Image
              source={SCALE_PARTS.base}
              style={styles.scaleBaseImg}
              resizeMode="contain"
            />

            {/* DÖNEN KİRİŞ */}
            <Animated.View
              style={[
                styles.beamRotateWrapper,
                { transform: [{ rotate: beamRotateStr }] },
              ]}
            >
              <Image
                source={SCALE_PARTS.beam}
                style={styles.scaleBeamImg}
                resizeMode="contain"
              />

              {/* Sol Kefe */}
              <Animated.View
                style={[
                  styles.leftPanHang,
                  { transform: [{ rotate: reverseRotateStr }] },
                ]}
              >
                <Image
                  source={SCALE_PARTS.pan}
                  style={styles.scalePanImg}
                  resizeMode="contain"
                />
                <View style={styles.panItemsStack}>
                  {leftPanItems.map((item, idx) => (
                    <Image
                      key={idx}
                      source={item.image}
                      style={styles.inPanItemImg}
                      resizeMode="contain"
                    />
                  ))}
                </View>
              </Animated.View>

              {/* Sağ Kefe */}
              <Animated.View
                ref={rightPanViewRef}
                onLayout={measureRightPan}
                style={[
                  styles.rightPanHang,
                  { transform: [{ rotate: reverseRotateStr }] },
                ]}
              >
                <Image
                  source={SCALE_PARTS.pan}
                  style={styles.scalePanImg}
                  resizeMode="contain"
                />
                <View style={styles.panItemsStack}>
                  {rightPanItems.map((item, idx) => (
                    <TouchableOpacity
                      key={item.instanceId || idx}
                      activeOpacity={0.7}
                      disabled={selectedCategory.id === "solve_for_x"}
                      onPress={() => handleRemoveFromRightPan(item.instanceId)}
                    >
                      <Image
                        source={item.image}
                        style={styles.inPanItemImg}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              </Animated.View>
            </Animated.View>
          </View>

          {/* DOĞRUDAN KART SIRALAMASI */}
          {selectedCategory.id === "solve_for_x" ? (
            <View style={styles.cardsRowContainer}>
              {currentLevel?.options.map((optItem) => (
                <TouchableOpacity
                  key={optItem.id}
                  style={styles.paletteCard}
                  activeOpacity={0.82}
                  onPress={() => handleMysteryOptionSelect(optItem)}
                >
                  <Image
                    source={optItem.image}
                    style={styles.paletteImg}
                    resizeMode="contain"
                  />
                  <Text style={styles.paletteText}>{optItem.weight} kg</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={styles.cardsRowContainer}>
              {currentLevel?.paletteItems.map((item) => (
                <DirectDraggableCard
                  key={item.id}
                  item={item}
                  onDropOnRightPan={handleDropOnRightPan}
                  disabled={isTransitioningRef.current}
                />
              ))}
            </View>
          )}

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
  heroSpeakerBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#d1fae5",
    alignItems: "center",
    justifyContent: "center",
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

  /* ÖĞRENME MODÜLÜ */
  learnScreenContainer: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  learnShowcaseCard: {
    width: width * 0.94,
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderRadius: 32,
    padding: 16,
    alignItems: "center",
    elevation: 6,
    position: "relative",
  },
  learnSpeakBtn: {
    position: "absolute",
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#d1fae5",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  learnTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: "#0f172a",
    marginBottom: 4,
    paddingHorizontal: 28,
    textAlign: "center",
  },
  learnDesc: {
    fontSize: 13,
    fontWeight: "700",
    color: "#64748b",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 6,
  },
  learnHintBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fef3c7",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    marginTop: 8,
  },
  learnHintText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#92400e",
    flex: 1,
  },
  learnNavActionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: width * 0.9,
    marginTop: 14,
  },
  learnPrevBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
  },
  learnPrevBtnText: { fontSize: 13, fontWeight: "800", color: "#3b82f6" },
  learnNextBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#1e3a8a",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 22,
    elevation: 4,
  },
  learnNextBtnText: { fontSize: 14, fontWeight: "900", color: "#ffffff" },

  /* OYUN ALANI */
  playFullContainer: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
  },
  playTopHeader: { width: width * 0.92, alignItems: "center", gap: 8 },
  playLevelPill: {
    backgroundColor: "rgba(255,255,255,0.95)",
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#cbd5e1",
  },
  playLevelPillText: { fontSize: 12, fontWeight: "900", color: "#334155" },
  promptBannerWithSpeak: {
    backgroundColor: "rgba(255,255,255,0.96)",
    paddingLeft: 16,
    paddingRight: 10,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    elevation: 3,
  },
  inlineSpeakBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  playPromptTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
  },

  /* ⚖️ TÜM MODÜLLERDE KULLANILAN SABİTLENMİŞ TERAZİ HİZALAMASI */
  scaleStageContainer: {
    width: width * 0.94,
    height: 270,
    alignItems: "center",
    justifyContent: "flex-end",
    position: "relative",
    zIndex: 1,
  },
  scaleBaseImg: {
    width: 170,
    height: 210,
    position: "absolute",
    bottom: 0,
    zIndex: 1,
  },
  beamRotateWrapper: {
    width: width * 0.9,
    height: 200,
    alignItems: "center",
    position: "absolute",
    top: 26,
    zIndex: 2,
  },
  scaleBeamImg: {
    width: "100%",
    height: 200,
    transform: [{ scale: 1.3 }],
  },
  leftPanHang: {
    position: "absolute",
    left: 2,
    top: 93,
    width: 110,
    height: 130,
    alignItems: "center",
  },
  rightPanHang: {
    position: "absolute",
    right: 4,
    top: 93,
    width: 110,
    height: 130,
    alignItems: "center",
  },
  scalePanImg: {
    width: "100%",
    height: "100%",
  },
  panItemsStack: {
    position: "absolute",
    bottom: 23,
    width: 85,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
  },
  inPanItemImg: {
    width: 32,
    height: 32,
  },

  /* DOĞRUDAN KART SIRALAMASI */
  cardsRowContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    width: "100%",
    paddingHorizontal: 16,
    marginVertical: 10,
    zIndex: 9999,
    elevation: 20,
  },
  paletteCard: {
    width: 82,
    height: 92,
    backgroundColor: "#ffffff",
    borderRadius: 22,
    borderWidth: 2.5,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  paletteImg: {
    width: 52,
    height: 52,
  },
  paletteText: {
    fontSize: 12,
    fontWeight: "900",
    color: "#1e293b",
    marginTop: 2,
  },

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
  backBtnText: { fontSize: 12, fontWeight: "800", color: "#64748b" },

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
    fontSize: 26,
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
    backgroundColor: "#10b981",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 20,
    gap: 8,
  },
  actionBtnText: { color: "#fff", fontSize: 15, fontWeight: "800" },
});

export default ScaleBalanceScreen;