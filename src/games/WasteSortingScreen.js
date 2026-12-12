// src/games/WasteSortingScreen.js
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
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
  BG_WASTE_MENU,
  generateLevelsForCategory,
  LEARN_CARDS,
  WASTE_CATEGORIES,
} from "./wasteSortingData";

let Speech = null;
try {
  Speech = require("expo-speech");
} catch (e) {}

let speechTimeoutRef = null;
let levelTransitionTimerRef = null;

const stopAllSpeech = () => {
  if (speechTimeoutRef) {
    clearTimeout(speechTimeoutRef);
    speechTimeoutRef = null;
  }
  if (levelTransitionTimerRef) {
    clearTimeout(levelTransitionTimerRef);
    levelTransitionTimerRef = null;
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

// 🌟 DİĞER OYUNLARLA BİREBİR AYNI İLERLEME ÇUBUĞU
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

// 🎯 SÜRÜKLE-BIRAK BİLEŞENİ
const DraggableWasteItem = ({
  item,
  onDropOnBin,
  disabled,
  onDragStart,
  onDragEnd,
  frameless = false,
}) => {
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const scale = useRef(new Animated.Value(1)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled,
      onStartShouldSetPanResponderCapture: () => !disabled,
      onMoveShouldSetPanResponder: () => !disabled,
      onMoveShouldSetPanResponderCapture: () => !disabled,
      onShouldBlockAppResponder: () => true,

      onPanResponderGrant: () => {
        if (onDragStart) onDragStart(item.id);
        pan.setOffset({
          x: pan.x._value,
          y: pan.y._value,
        });
        pan.setValue({ x: 0, y: 0 });

        Vibration.vibrate(20);
        HapticHelper.light?.();
        SoundManager.playSound?.("tap");
        speakTurkish(item.name);

        Animated.spring(scale, {
          toValue: 1.25,
          friction: 5,
          useNativeDriver: false,
        }).start();
      },

      onPanResponderMove: (_, gestureState) => {
        pan.setValue({ x: gestureState.dx, y: gestureState.dy });
      },

      onPanResponderRelease: (e, gestureState) => {
        pan.flattenOffset();
        Animated.spring(scale, {
          toValue: 1,
          friction: 6,
          useNativeDriver: false,
        }).start();

        const dropX = gestureState.moveX;
        const dropY = gestureState.moveY;

        const dropped = onDropOnBin(item, dropX, dropY);
        if (!dropped) {
          if (onDragEnd) onDragEnd(item.id, false);
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            friction: 5,
            tension: 40,
            useNativeDriver: false,
          }).start();
        } else {
          if (onDragEnd) onDragEnd(item.id, true);
        }
      },

      onPanResponderTerminate: () => {
        if (onDragEnd) onDragEnd(item.id, false);
        pan.flattenOffset();
        Animated.spring(pan, {
          toValue: { x: 0, y: 0 },
          friction: 5,
          useNativeDriver: false,
        }).start();
      },
    }),
  ).current;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        {
          transform: [
            { translateX: pan.x },
            { translateY: pan.y },
            { scale: scale },
          ],
        },
        frameless ? styles.conveyorItemRaw : styles.draggableItemCard,
      ]}
    >
      <Image
        source={item.image}
        style={frameless ? styles.conveyorItemImg : styles.draggableItemImg}
        resizeMode="contain"
      />
      {!frameless && <Text style={styles.draggableItemName}>{item.name}</Text>}
    </Animated.View>
  );
};

// 🏭 BANT ÜZERİNDE SIRAYLA VE KESİNTİSİZ AKAN TEKİL ATIK
const ConveyorStreamItem = ({
  item,
  index,
  onDropOnBin,
  disabled,
}) => {
  const SPACING = 155;
  const initialOffset = width + index * SPACING;

  const moveAnim = useRef(new Animated.Value(initialOffset)).current;
  const isDraggingRef = useRef(false);
  const animRef = useRef(null);
  const currentPosRef = useRef(initialOffset);

  useEffect(() => {
    const listenerId = moveAnim.addListener(({ value }) => {
      currentPosRef.current = value;
    });
    return () => moveAnim.removeListener(listenerId);
  }, []);

  const runConveyorLoop = (startFrom) => {
    moveAnim.setValue(startFrom);
    const distance = startFrom - -140;
    const duration = distance * 25;

    animRef.current = Animated.timing(moveAnim, {
      toValue: -140,
      duration: Math.max(1000, duration),
      easing: Easing.linear,
      useNativeDriver: false,
    });

    animRef.current.start(({ finished }) => {
      if (finished && !isDraggingRef.current) {
        runConveyorLoop(width + 60);
      }
    });
  };

  // Yalnızca nesne ilk oluştuğunda başlar; diğer nesneler kutuya atıldığında sıfırlanmaz
  useEffect(() => {
    runConveyorLoop(initialOffset);
    return () => {
      if (animRef.current) animRef.current.stop();
    };
  }, [item.id]);

  const handleDragStart = () => {
    isDraggingRef.current = true;
    if (animRef.current) animRef.current.stop();
  };

  const handleDragEnd = (_, success) => {
    if (success) {
      if (animRef.current) animRef.current.stop();
    } else {
      isDraggingRef.current = false;
      const remainDistance = currentPosRef.current - -140;
      animRef.current = Animated.timing(moveAnim, {
        toValue: -140,
        duration: Math.max(1000, remainDistance * 25),
        easing: Easing.linear,
        useNativeDriver: false,
      });
      animRef.current.start(({ finished }) => {
        if (finished && !isDraggingRef.current) runConveyorLoop(width + 60);
      });
    }
  };

  return (
    <Animated.View style={[styles.conveyorMoverBox, { left: moveAnim }]}>
      <DraggableWasteItem
        item={item}
        onDropOnBin={onDropOnBin}
        disabled={disabled}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        frameless={true}
      />
    </Animated.View>
  );
};

// 🏭 KONVEYÖR BANT KAPSAYICISI
const ConveyorStage = ({ items, onDropOnBin, disabled }) => {
  const treadAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(treadAnim, {
        toValue: -44,
        duration: 750,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <View style={styles.conveyorAreaContainer}>
      <View style={styles.conveyorBeltStructure}>
        <View style={styles.conveyorBeltBase}>
          <Animated.View
            style={[
              styles.conveyorBeltTreads,
              { transform: [{ translateX: treadAnim }] },
            ]}
          >
            {Array.from({ length: 24 }).map((_, i) => (
              <View key={i} style={styles.conveyorRollerBar} />
            ))}
          </Animated.View>
        </View>
        <View style={styles.conveyorGuardRailTop} />
        <View style={styles.conveyorGuardRailBottom} />
      </View>

      {items.map((item, idx) => (
        <ConveyorStreamItem
          key={item.id}
          item={item}
          index={idx}
          onDropOnBin={onDropOnBin}
          disabled={disabled}
        />
      ))}
    </View>
  );
};

const WasteSortingScreen = ({ navigation, route }) => {
  const kidId = route?.params?.kidId || route?.params?.params?.kidId;

  const [selectedCategory, setSelectedCategory] = useState(null);
  const selectedCategoryRef = useRef(null);
  useEffect(() => {
    selectedCategoryRef.current = selectedCategory;
  }, [selectedCategory]);

  const [levels, setLevels] = useState([]);
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);

  const [remainingItems, setRemainingItems] = useState([]);
  const [learnCardIdx, setLearnCardIdx] = useState(0);

  const [todayGameScore, setTodayGameScore] = useState(0);
  const [moduleDailyScores, setModuleDailyScores] = useState({});
  const [sessionEarned, setSessionEarned] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const binRefs = useRef({});
  const binLayoutsRef = useRef({});
  const isTransitioningRef = useRef(false);

  const sessionScoreRef = useRef(sessionEarned);
  useEffect(() => {
    sessionScoreRef.current = sessionEarned;
  }, [sessionEarned]);

  const trophyAnim = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser || !kidId) return;

    const kidDocRef = doc(db, "users", currentUser.uid, "kids", kidId);
    const unsubscribe = onSnapshot(kidDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const now = new Date();
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

        const wsStats = data.gameStats?.wasteSorting;
        if (wsStats?.lastPlayedDate === todayStr) {
          setTodayGameScore(Number(wsStats.todayScore) || 0);
          setModuleDailyScores(wsStats.modules || {});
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

  const addPointsAndSave = (pts) => {
    const updated = sessionScoreRef.current + pts;
    setSessionEarned(updated);
    if (kidId && selectedCategory?.id) {
      saveModuleScore(kidId, "wasteSorting", selectedCategory.id, updated);
    }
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
    binLayoutsRef.current = {};

    if (cat.id === "learn_waste") {
      setLearnCardIdx(0);
      const firstCard = LEARN_CARDS[0];
      speakTurkish(`${firstCard.bin.name}! ${firstCard.bin.desc}`, 350);
    } else {
      const generated = generateLevelsForCategory(cat.id);
      setLevels(generated);
      setRemainingItems(generated[0]?.items || []);
      speakTurkish(generated[0]?.prompt, 400);
    }
  };

  // 🎯 SEVİYE GEÇİŞ TETİKLEYİCİSİ (Sesler tamamlansın diye süreler artırıldı)
  const handleLevelComplete = () => {
    isTransitioningRef.current = true;
    addPointsAndSave(5);

    if (currentLevelIdx + 1 >= levels.length) {
      setIsCompleted(true);
      Vibration.vibrate([0, 80, 50, 80]);
      SoundManager.playSound?.("win");
      HapticHelper.celebration?.();
      speakTurkish(
        "Tebrikler! Bütün atıkları doğaya zarar vermeden başarıyla ayrıştırdın!",
        500,
      );

      Animated.spring(trophyAnim, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }).start();
    } else {
      speakTurkish("Harika iş çıkardın! Sıradaki seviyeye geçiyoruz!", 300);
      levelTransitionTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        const nextIdx = currentLevelIdx + 1;
        setCurrentLevelIdx(nextIdx);
        setRemainingItems(levels[nextIdx]?.items || []);
        isTransitioningRef.current = false;
        speakTurkish(levels[nextIdx]?.prompt, 600);
      }, 4000);
    }
  };

  const measureBin = (binId) => {
    const node = binRefs.current[binId];
    if (node?.measureInWindow) {
      node.measureInWindow((x, y, w, h) => {
        if (w > 0 && h > 0) {
          binLayoutsRef.current[binId] = { x, y, width: w, height: h };
        }
      });
    }
  };

  const handleDropOnBin = (item, dropX, dropY) => {
    if (isTransitioningRef.current) return false;

    for (const [binId, layout] of Object.entries(binLayoutsRef.current)) {
      if (
        dropX >= layout.x &&
        dropX <= layout.x + layout.width &&
        dropY >= layout.y &&
        dropY <= layout.y + layout.height
      ) {
        if (item.binId === binId) {
          Vibration.vibrate(40);
          HapticHelper.success?.();
          SoundManager.playSound?.("correct");
          speakTurkish(`Aferin sana! ${item.name} doğru kutusuna girdi!`, 150);
          addPointsAndSave(3);

          setRemainingItems((prevItems) => {
            const nextList = prevItems.filter((i) => i.id !== item.id);
            if (nextList.length === 0) {
              levelTransitionTimerRef = setTimeout(() => {
                if (!selectedCategoryRef.current) return;
                handleLevelComplete();
              }, 3000);
            }
            return nextList;
          });

          return true;
        } else {
          Vibration.vibrate([0, 50, 30, 50]);
          HapticHelper.error?.();
          SoundManager.playSound?.("wrong");

          if (item.reason) {
            speakTurkish(item.reason, 150);
          } else {
            speakTurkish(
              `Dikkat et! ${item.name} bu kutuya atılamaz, tekrar dene!`,
              150,
            );
          }
          return false;
        }
      }
    }
    return false;
  };

  const handleBackToMenu = () => {
    stopAllSpeech();
    Vibration.vibrate(20);
    SoundManager.playSound?.("tap");

    isTransitioningRef.current = false;
    setSelectedCategory(null);
    setLevels([]);
    setCurrentLevelIdx(0);
    setRemainingItems([]);
    setIsCompleted(false);
  };

  const currentLevel = levels[currentLevelIdx];
  const heroCategory = WASTE_CATEGORIES.find((c) => c.isHero);
  const otherCategories = WASTE_CATEGORIES.filter((c) => !c.isHero);
  const isConveyorMode = selectedCategory?.id === "conveyor_rush";

  return (
    <GameContainerScreen
      navigation={navigation}
      route={route}
      score={selectedCategory ? sessionEarned : todayGameScore}
      title={selectedCategory ? selectedCategory.name : "Atık Ayrıştırma"}
      backgroundImage={selectedCategory ? selectedCategory.bg : BG_WASTE_MENU}
      scrollEnabled={false}
    >
      {!selectedCategory ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.menuContainer}
        >
          <Text style={styles.menuTitle}>Bir Görev Seç!</Text>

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
        <View style={styles.completedContainer}>
          <ConfettiExplosion />
          <View style={styles.completedCard}>
            <Animated.View style={{ transform: [{ scale: trophyAnim }] }}>
              <MaterialCommunityIcons name="leaf" size={88} color="#10b981" />
            </Animated.View>
            <Text style={styles.completedTitle}>Harika Bir Çevrecisin!</Text>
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
      ) : selectedCategory.id === "learn_waste" ? (
        /* 🌸 MODÜL 1: ÖĞRENME KARTLARI */
        <View style={styles.learnScreenContainer}>
          <ProgressBar current={learnCardIdx} total={LEARN_CARDS.length} />

          <View style={styles.learnShowcaseCard}>
            <TouchableOpacity
              activeOpacity={0.88}
              style={styles.learnHeroClickArea}
              onPress={() => {
                Vibration.vibrate(20);
                speakTurkish(
                  `${LEARN_CARDS[learnCardIdx].bin.name}! ${LEARN_CARDS[learnCardIdx].bin.desc}`,
                );
              }}
            >
              <Image
                source={LEARN_CARDS[learnCardIdx].bin.image}
                style={styles.learnHeroImage}
                resizeMode="contain"
              />
              <View style={styles.learnTitleWithSpeaker}>
                <Text style={styles.learnHeroTitle}>
                  {LEARN_CARDS[learnCardIdx].bin.name}
                </Text>
                <View style={styles.standardSpeakerBadge}>
                  <MaterialCommunityIcons
                    name="volume-high"
                    size={18}
                    color={selectedCategory.color}
                  />
                </View>
              </View>
              <View style={styles.banaDokunBadge}>
                <Text style={styles.banaDokunText}>
                  (Tekrar dinlemek için dokun 🔊)
                </Text>
              </View>
            </TouchableOpacity>

            <View style={styles.learnExamplesRow}>
              {LEARN_CARDS[learnCardIdx].items.slice(0, 3).map((item, idx) => (
                <TouchableOpacity
                  key={idx}
                  activeOpacity={0.8}
                  style={styles.exampleItemCol}
                  onPress={() => {
                    Vibration.vibrate(15);
                    SoundManager.playSound?.("tap");
                    HapticHelper.light?.();
                    speakTurkish(item.name);
                  }}
                >
                  <View style={styles.exampleIconBox}>
                    <Image
                      source={item.image}
                      style={styles.exampleItemImg}
                      resizeMode="contain"
                    />
                  </View>
                  <Text style={styles.exampleItemLabel} numberOfLines={1}>
                    {item.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.learnNavActionRow}>
            {learnCardIdx > 0 ? (
              <TouchableOpacity
                style={styles.learnPrevBtn}
                onPress={() => {
                  const prevIdx = learnCardIdx - 1;
                  setLearnCardIdx(prevIdx);
                  speakTurkish(
                    `${LEARN_CARDS[prevIdx].bin.name}! ${LEARN_CARDS[prevIdx].bin.desc}`,
                    150,
                  );
                }}
              >
                <MaterialCommunityIcons
                  name="arrow-left"
                  size={20}
                  color="#fff"
                />
                <Text style={styles.learnPrevBtnText}>Önceki</Text>
              </TouchableOpacity>
            ) : (
              <View style={{ width: 100 }} />
            )}

            {learnCardIdx + 1 < LEARN_CARDS.length ? (
              <TouchableOpacity
                style={styles.learnNextBtn}
                onPress={() => {
                  const nextIdx = learnCardIdx + 1;
                  setLearnCardIdx(nextIdx);
                  speakTurkish(
                    `${LEARN_CARDS[nextIdx].bin.name}! ${LEARN_CARDS[nextIdx].bin.desc}`,
                    150,
                  );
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
                  addPointsAndSave(10);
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
        /* 🎮 OYUN MODÜLLERİ (BANTLI & SABİT) */
        <View style={styles.playFullContainer}>
          <ProgressBar current={currentLevelIdx} total={levels.length} />

          <TouchableOpacity
            style={styles.playPromptInteractiveCard}
            activeOpacity={0.8}
            onPress={() => {
              Vibration.vibrate(15);
              speakTurkish(currentLevel?.prompt);
            }}
          >
            <Text style={styles.playPromptTitleFlex}>
              {currentLevel?.prompt}
            </Text>
            <View style={styles.standardSpeakerBadge}>
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </View>
          </TouchableOpacity>

          {isConveyorMode && (
            <View style={styles.binsTopArea}>
              {currentLevel?.bins.map((bin) => (
                <View
                  key={bin.id}
                  ref={(ref) => {
                    binRefs.current[bin.id] = ref;
                  }}
                  onLayout={() => measureBin(bin.id)}
                  style={[styles.largeTargetBin, { borderColor: bin.color }]}
                >
                  <Image
                    source={bin.image}
                    style={styles.largeBinImage}
                    resizeMode="contain"
                  />
                  <Text
                    style={[styles.largeBinText, { color: bin.color }]}
                    numberOfLines={1}
                  >
                    {bin.name.replace(" Kutusu", "")}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {isConveyorMode ? (
            <ConveyorStage
              items={remainingItems}
              onDropOnBin={handleDropOnBin}
              disabled={isTransitioningRef.current}
            />
          ) : (
            <View style={styles.stageFloatingZone}>
              {remainingItems.map((item) => (
                <DraggableWasteItem
                  key={item.id}
                  item={item}
                  onDropOnBin={handleDropOnBin}
                  disabled={isTransitioningRef.current}
                />
              ))}
            </View>
          )}

          {!isConveyorMode && (
            <View style={styles.binsBottomArea}>
              {currentLevel?.bins.map((bin) => (
                <View
                  key={bin.id}
                  ref={(ref) => {
                    binRefs.current[bin.id] = ref;
                  }}
                  onLayout={() => measureBin(bin.id)}
                  style={[styles.largeTargetBin, { borderColor: bin.color }]}
                >
                  <Image
                    source={bin.image}
                    style={styles.largeBinImage}
                    resizeMode="contain"
                  />
                  <Text
                    style={[styles.largeBinText, { color: bin.color }]}
                    numberOfLines={1}
                  >
                    {bin.name.replace(" Kutusu", "")}
                  </Text>
                </View>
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

  /* 🌟 İLERLEME ÇUBUĞU STİLLERİ */
  progressBarWrapper: {
    width: width * 0.84,
    alignItems: "center",
    marginVertical: 4,
  },
  progressBarTrack: {
    width: "100%",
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
    position: "relative",
    justifyContent: "center",
  },
  progressBarStar: {
    position: "absolute",
    right: -10,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#ffffff",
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

  /* ÖĞRENME MODÜLÜ */
  learnScreenContainer: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  learnShowcaseCard: {
    width: width * 0.88,
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderRadius: 34,
    paddingTop: 20,
    paddingBottom: 18,
    paddingHorizontal: 16,
    alignItems: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 16,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  learnHeroClickArea: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  learnHeroImage: {
    width: 140,
    height: 140,
    marginBottom: 8,
  },
  learnTitleWithSpeaker: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    justifyContent: "center",
  },
  learnHeroTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#0f172a",
  },
  banaDokunBadge: {
    marginTop: 4,
  },
  banaDokunText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#d97706",
  },
  learnExamplesRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    width: "100%",
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  exampleItemCol: {
    alignItems: "center",
    flex: 1,
    paddingHorizontal: 4,
  },
  exampleIconBox: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  exampleItemImg: {
    width: "100%",
    height: "100%",
  },
  exampleItemLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: "#1e293b",
    textAlign: "center",
  },
  learnNavActionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: width * 0.88,
    marginTop: 8,
  },
  learnPrevBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#64748b",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 20,
    elevation: 4,
  },
  learnPrevBtnText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#ffffff",
  },
  learnNextBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#4648d4",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 20,
    elevation: 4,
  },
  learnNextBtnText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#ffffff",
  },

  /* OYUN ALANI */
  playFullContainer: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  playPromptInteractiveCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(255,255,255,0.95)",
    paddingLeft: 16,
    paddingRight: 10,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    marginHorizontal: 16,
    maxWidth: width * 0.92,
    gap: 10,
    elevation: 3,
  },
  playPromptTitleFlex: {
    flex: 1,
    fontSize: 14,
    fontWeight: "900",
    color: "#0f172a",
    textAlign: "center",
  },
  stageFloatingZone: {
    flex: 1,
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: 18,
    zIndex: 9999,
  },
  draggableItemCard: {
    width: 104,
    height: 116,
    backgroundColor: "#ffffff",
    borderRadius: 24,
    borderWidth: 3,
    borderColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.22,
    shadowRadius: 10,
    padding: 8,
    zIndex: 10000,
  },
  draggableItemImg: {
    width: 68,
    height: 68,
    marginBottom: 4,
  },
  draggableItemName: {
    fontSize: 11,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
  },

  /* ÇERÇEVESİZ BANT NESNESİ */
  conveyorItemRaw: {
    width: 90,
    height: 90,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    borderWidth: 0,
    elevation: 0,
    shadowOpacity: 0,
  },
  conveyorItemImg: {
    width: 86,
    height: 86,
  },

  /* 3'ERLİ HEDEF KUTULAR */
  binsBottomArea: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: width * 0.94,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    paddingBottom: 6,
    zIndex: 1,
  },
  binsTopArea: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: width * 0.94,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    marginTop: 6,
    zIndex: 1,
  },
  largeTargetBin: {
    width: (width * 0.94 - 30) / 3,
    height: 118,
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderRadius: 24,
    borderWidth: 3,
    paddingVertical: 6,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  largeBinImage: {
    width: 58,
    height: 68,
    marginTop: 2,
  },
  largeBinText: {
    fontSize: 11,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 2,
  },

  /* 🏭 FABRİKA KONVEYÖR BANT ALANI */
  conveyorAreaContainer: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    position: "relative",
  },
  conveyorBeltStructure: {
    width: "100%",
    height: 100,
    backgroundColor: "#334155",
    justifyContent: "center",
    position: "relative",
    borderTopWidth: 4,
    borderBottomWidth: 4,
    borderColor: "#1e293b",
    overflow: "hidden",
  },
  conveyorBeltBase: {
    width: "100%",
    height: "100%",
    backgroundColor: "#475569",
    overflow: "hidden",
  },
  conveyorBeltTreads: {
    flexDirection: "row",
    width: width * 2.5,
    height: "100%",
    alignItems: "center",
  },
  conveyorRollerBar: {
    width: 8,
    height: "100%",
    backgroundColor: "#64748b",
    marginHorizontal: 14,
    borderRadius: 4,
  },
  conveyorGuardRailTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 6,
    backgroundColor: "#f59e0b",
  },
  conveyorGuardRailBottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 6,
    backgroundColor: "#f59e0b",
  },
  conveyorMoverBox: {
    position: "absolute",
    bottom: 110,
    zIndex: 9999,
  },

  backBtnWide: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    gap: 6,
  },
  backBtnText: {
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

export default WasteSortingScreen;