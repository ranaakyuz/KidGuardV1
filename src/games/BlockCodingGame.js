// src/games/BlockCodingGameScreen.js

import { MaterialCommunityIcons } from "@expo/vector-icons";
import { doc, onSnapshot } from "firebase/firestore";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  ImageBackground,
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
  ENTITIES,
  LEVELS_BY_CATEGORY,
  TILES,
  UI,
} from "./blockCodingData";

let Speech = null;
try {
  Speech = require("expo-speech");
} catch (e) {
  console.log("expo-speech hazır değil");
}

let speechTimeoutRef = null;
let categoryIntroTimerRef = null;
let levelTransitionTimerRef = null;

const stopAllSpeech = () => {
  if (speechTimeoutRef) {
    clearTimeout(speechTimeoutRef);
    speechTimeoutRef = null;
  }
  if (categoryIntroTimerRef) {
    clearTimeout(categoryIntroTimerRef);
    categoryIntroTimerRef = null;
  }
  if (levelTransitionTimerRef) {
    clearTimeout(levelTransitionTimerRef);
    levelTransitionTimerRef = null;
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
const GRID_CONTAINER_SIZE = Math.min(width - 48, 340);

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

const BlockCodingGameScreen = ({ navigation, route }) => {
  const kidId = route?.params?.kidId || route?.params?.params?.kidId;

  const [selectedCategory, setSelectedCategory] = useState(null);
  const selectedCategoryRef = useRef(null);
  useEffect(() => {
    selectedCategoryRef.current = selectedCategory;
  }, [selectedCategory]);

  const [levels, setLevels] = useState([]);
  const [levelIdx, setLevelIdx] = useState(0);

  // Skor Yönetimi
  const [todayGameScore, setTodayGameScore] = useState(0);
  const [moduleDailyScores, setModuleDailyScores] = useState({});
  const [sessionEarned, setSessionEarned] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Robot ve Oyun Motoru State'leri
  const [commands, setCommands] = useState([]);
  const [activeCmdIndex, setActiveCmdIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [collectedItems, setCollectedItems] = useState([]);

  const isTransitioningRef = useRef(false);
  const sessionScoreRef = useRef(sessionEarned);
  useEffect(() => {
    sessionScoreRef.current = sessionEarned;
  }, [sessionEarned]);

  // Animasyon Değerleri
  const robotAnimX = useRef(new Animated.Value(0)).current;
  const robotAnimY = useRef(new Animated.Value(0)).current;
  const robotRotation = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const trophyAnim = useRef(new Animated.Value(0.4)).current;

  // Firestore Canlı Skor Dinleme
  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser || !kidId) return;

    const kidDocRef = doc(db, "users", currentUser.uid, "kids", kidId);
    const unsubscribe = onSnapshot(kidDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const now = new Date();
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

        const bcStats = data.gameStats?.blockCoding;
        if (bcStats?.lastPlayedDate === todayStr) {
          setTodayGameScore(Number(bcStats.todayScore) || 0);
          setModuleDailyScores(bcStats.modules || {});
        } else {
          setTodayGameScore(0);
          setModuleDailyScores({});
        }
      }
    });

    return () => unsubscribe();
  }, [kidId]);

  // Ekrandan Ayrılma Temizliği
  useEffect(() => {
    const unsubscribeBlur = navigation?.addListener?.("beforeRemove", () => {
      stopAllSpeech();
    });

    return () => {
      stopAllSpeech();
      if (unsubscribeBlur) unsubscribeBlur();
    };
  }, [navigation]);

  const currentLevel = levels[levelIdx];
  const tileSize = currentLevel
    ? GRID_CONTAINER_SIZE / currentLevel.gridSize
    : 80;

  const addPointsAndSave = (pts) => {
    const updated = sessionScoreRef.current + pts;
    setSessionEarned(updated);
    if (kidId && selectedCategory?.id) {
      saveModuleScore(kidId, "blockCoding", selectedCategory.id, updated);
    }
  };

  const getDirectionDegree = (dir) => {
    switch (dir) {
      case "UP":
        return 0;
      case "RIGHT":
        return 90;
      case "DOWN":
        return 180;
      case "LEFT":
        return 270;
      default:
        return 0;
    }
  };

  // Tahtayı ve Robotu Sıfırlama
  const resetBoard = () => {
    if (!currentLevel) return;
    setIsPlaying(false);
    setActiveCmdIndex(-1);
    setCollectedItems([]);
    isTransitioningRef.current = false;

    setCommands([...(currentLevel.initialCommands || [])]);

    robotAnimX.setValue(currentLevel.start.x * tileSize);
    robotAnimY.setValue(currentLevel.start.y * tileSize);
    robotRotation.setValue(0);
  };

  // Kategori Seçimi
  const handleSelectCategory = (cat) => {
    stopAllSpeech();
    Vibration.vibrate(25);
    HapticHelper.light?.();
    SoundManager.playSound?.("tap");

    const priorScore = Number(moduleDailyScores[cat.id]) || 0;
    setSessionEarned(priorScore);

    const levelData = LEVELS_BY_CATEGORY[cat.id] || [];
    setLevels(levelData);
    setSelectedCategory(cat);
    setLevelIdx(0);
    setIsCompleted(false);
    isTransitioningRef.current = false;

    speakTurkish(`${cat.name} oyunu başladı! Haydi başlayalım!`, 100);

    categoryIntroTimerRef = setTimeout(() => {
      if (!selectedCategoryRef.current) return;
      speakTurkish(levelData[0]?.promptText || cat.instruction, 250);
    }, 4200);
  };

  useEffect(() => {
    if (!currentLevel || !selectedCategory) return;
    resetBoard();

    if (levelIdx > 0) {
      speakTurkish(currentLevel.promptText, 450);
    }
  }, [levelIdx, selectedCategory]);

  const handleAddCommand = (dir) => {
    if (isPlaying || isTransitioningRef.current) return;
    if (commands.length >= currentLevel.maxCommands) {
      Vibration.vibrate(40);
      SoundManager.playSound?.("wrong");
      return;
    }
    Vibration.vibrate(20);
    SoundManager.playSound?.("tap");
    HapticHelper.light?.();
    setCommands((prev) => [...prev, dir]);
  };

  const handleRemoveCommand = (idx) => {
    if (isPlaying || isTransitioningRef.current) return;
    Vibration.vibrate(20);
    SoundManager.playSound?.("tap");
    HapticHelper.light?.();
    setCommands((prev) => prev.filter((_, i) => i !== idx));
  };

  const triggerShake = () => {
    Vibration.vibrate([0, 50, 30, 50]);
    SoundManager.playSound?.("wrong");
    HapticHelper.error?.();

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

  const handleLevelSuccess = () => {
    addPointsAndSave(3);

    if (levelIdx + 1 >= levels.length) {
      addPointsAndSave(5);
      levelTransitionTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        isTransitioningRef.current = false;
        setIsCompleted(true);
        Vibration.vibrate([0, 80, 50, 80]);
        SoundManager.playSound?.("win");
        HapticHelper.celebration?.();
        speakTurkish(
          "Tebrikler! Robot Kodlama parkurundaki 10 seviyenin hepsini tamamladın!",
          200
        );

        Animated.spring(trophyAnim, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }).start();
      }, 2400);
    } else {
      levelTransitionTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        isTransitioningRef.current = false;
        setLevelIdx((prev) => prev + 1);
      }, 3200);
    }
  };

  // Robot Hareket ve Kod Yürütme
  const runCode = async () => {
    if (isPlaying || commands.length === 0 || isTransitioningRef.current) return;
    setIsPlaying(true);
    stopAllSpeech();

    let curX = currentLevel.start.x;
    let curY = currentLevel.start.y;
    let itemsCollected = [...collectedItems];

    for (let i = 0; i < commands.length; i++) {
      setActiveCmdIndex(i);
      const cmd = commands[i];
      const targetDeg = getDirectionDegree(cmd);

      await new Promise((res) => {
        Animated.timing(robotRotation, {
          toValue: targetDeg,
          duration: 180,
          useNativeDriver: true,
        }).start(res);
      });

      if (cmd === "UP") curY -= 1;
      if (cmd === "DOWN") curY += 1;
      if (cmd === "LEFT") curX -= 1;
      if (cmd === "RIGHT") curX += 1;

      // Sınır Kontrolü
      if (
        curX < 0 ||
        curX >= currentLevel.gridSize ||
        curY < 0 ||
        curY >= currentLevel.gridSize
      ) {
        triggerShake();
        speakTurkish("Aman dikkat! Robot ızgara dışına çıkamaz.", 100);
        setIsPlaying(false);
        setActiveCmdIndex(-1);
        return;
      }

      // Engel Kontrolü
      const hitObstacle = currentLevel.obstacles.find(
        (obs) => obs.x === curX && obs.y === curY
      );
      if (hitObstacle) {
        triggerShake();
        speakTurkish(
          "Dikkat! Engele çarptın, kodlarını düzeltip tekrar dene.",
          100
        );
        setIsPlaying(false);
        setActiveCmdIndex(-1);
        return;
      }

      // Adım Hareketi
      SoundManager.playSound?.("tap");
      HapticHelper.light?.();

      await new Promise((res) => {
        Animated.parallel([
          Animated.timing(robotAnimX, {
            toValue: curX * tileSize,
            duration: 320,
            useNativeDriver: true,
          }),
          Animated.timing(robotAnimY, {
            toValue: curY * tileSize,
            duration: 320,
            useNativeDriver: true,
          }),
        ]).start(res);
      });

      // Eşya (Pil veya Yıldız) Toplama
      const foundItem = currentLevel.items.find(
        (it) =>
          it.x === curX && it.y === curY && !itemsCollected.includes(it.id)
      );
      if (foundItem) {
        SoundManager.playSound?.("correct");
        Vibration.vibrate(30);
        itemsCollected.push(foundItem.id);
        setCollectedItems([...itemsCollected]);
      }

      await new Promise((res) => setTimeout(res, 140));
    }

    setActiveCmdIndex(-1);

    // Hedefe Ulaşma Kontrolü
    if (curX === currentLevel.target.x && curY === currentLevel.target.y) {
      if (
        selectedCategory.id === "hunt" &&
        itemsCollected.length < currentLevel.items.length
      ) {
        triggerShake();
        speakTurkish(
          "Bayrağa ulaştın ama haritadaki tüm enerjileri toplamadın!",
          100
        );
        setIsPlaying(false);
        return;
      }

      isTransitioningRef.current = true;
      SoundManager.playSound?.("correct");
      Vibration.vibrate([0, 60, 40, 80]);
      HapticHelper.success?.();
      speakTurkish("Harika! Robot hedefe başarıyla ulaştı!", 150);
      setIsPlaying(false);
      handleLevelSuccess();
    } else {
      triggerShake();
      speakTurkish(
        "Hedefe ulaşamadın. Kodlarını kontrol edip tekrar dene.",
        100
      );
      setIsPlaying(false);
    }
  };

  const handleBackToMenu = () => {
    stopAllSpeech();
    Vibration.vibrate(20);
    SoundManager.playSound?.("tap");

    isTransitioningRef.current = false;
    setIsPlaying(false);
    setSelectedCategory(null);
    setLevels([]);
    setLevelIdx(0);
    setCommands([]);
    setIsCompleted(false);
  };

  return (
    <GameContainerScreen
      navigation={navigation}
      route={route}
      score={selectedCategory ? sessionEarned : todayGameScore}
      title={selectedCategory ? selectedCategory.name : "Robot Kodlama"}
      backgroundImage={selectedCategory ? selectedCategory.bg : BG_MENU}
    >
      {/* 1. Menü Ekranı: 4 Eşit Kare Kart */}
      {!selectedCategory ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.menuContainer}
        >
          <Text style={styles.menuTitle}>Bir Kodlama Parkuru Seç!</Text>

          <View style={styles.catGrid}>
            {CATEGORIES.map((cat) => (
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
        /* 2. Bölüm Sonu Tebrikler Ekranı */
        <View style={styles.completedContainer}>
          <ConfettiExplosion />
          <View style={styles.completedCard}>
            <Animated.View style={{ transform: [{ scale: trophyAnim }] }}>
              <MaterialCommunityIcons name="trophy" size={88} color="#eab308" />
            </Animated.View>
            <Text style={styles.completedTitle}>Harika Bir Mühendissin!</Text>
            <Text style={styles.completedSubtitle}>
              {selectedCategory.name} modülündeki 10 seviyeyi başarıyla bitirdin!
            </Text>
            <View style={styles.scoreBadge}>
              <MaterialCommunityIcons name="star" size={24} color="#f59e0b" />
              <Text style={styles.scoreBadgeText}>
                Kazanılan Puan: {sessionEarned}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.completeActionBtn}
              onPress={handleBackToMenu}
            >
              <MaterialCommunityIcons name="view-grid" size={20} color="#fff" />
              <Text style={styles.completeActionBtnText}>Parkurlara Dön</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        /* 3. Oyun Ekranı */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={levels.length} />

          <View style={styles.promptBanner}>
            <Text style={styles.promptText}>
              {currentLevel?.promptText || selectedCategory.instruction}
            </Text>
            <TouchableOpacity
              style={styles.speakerMiniBtn}
              onPress={() =>
                speakTurkish(
                  currentLevel?.promptText || selectedCategory.instruction
                )
              }
            >
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </TouchableOpacity>
          </View>

          {/* Izgara */}
          <Animated.View
            style={[
              styles.gridBoard,
              {
                width: GRID_CONTAINER_SIZE,
                height: GRID_CONTAINER_SIZE,
                transform: [{ translateX: shakeAnim }],
              },
            ]}
          >
            {Array.from({ length: currentLevel?.gridSize || 4 }).map(
              (_, rIdx) => (
                <View key={`row-${rIdx}`} style={styles.gridRow}>
                  {Array.from({ length: currentLevel?.gridSize || 4 }).map(
                    (_, cIdx) => {
                      const isStart =
                        currentLevel.start.x === cIdx &&
                        currentLevel.start.y === rIdx;
                      const isTarget =
                        currentLevel.target.x === cIdx &&
                        currentLevel.target.y === rIdx;

                      let tileImg = TILES.normal;
                      if (isStart) tileImg = TILES.start;
                      if (isTarget) tileImg = TILES.target;

                      return (
                        <ImageBackground
                          key={`cell-${rIdx}-${cIdx}`}
                          source={tileImg}
                          style={{ width: tileSize, height: tileSize }}
                          resizeMode="cover"
                        >
                          {/* Hedef Bayrağı */}
                          {isTarget && (
                            <Image
                              source={ENTITIES.flag}
                              style={styles.cellEntity}
                              resizeMode="contain"
                            />
                          )}

                          {/* Engeller */}
                          {currentLevel.obstacles.map((obs, idx) => {
                            if (obs.x === cIdx && obs.y === rIdx) {
                              return (
                                <Image
                                  key={`obs-${idx}`}
                                  source={
                                    obs.type === "rock"
                                      ? ENTITIES.rock
                                      : ENTITIES.puddle
                                  }
                                  style={styles.cellEntity}
                                  resizeMode="contain"
                                />
                              );
                            }
                            return null;
                          })}

                          {/* Toplanabilir Eşyalar (Pil & Yıldız) */}
                          {currentLevel.items.map((it) => {
                            if (
                              it.x === cIdx &&
                              it.y === rIdx &&
                              !collectedItems.includes(it.id)
                            ) {
                              return (
                                <Image
                                  key={`item-${it.id}`}
                                  source={
                                    it.type === "star"
                                      ? ENTITIES.star
                                      : ENTITIES.battery
                                  }
                                  style={styles.cellItem}
                                  resizeMode="contain"
                                />
                              );
                            }
                            return null;
                          })}
                        </ImageBackground>
                      );
                    }
                  )}
                </View>
              )
            )}

            {/* Robot Karakteri */}
            <Animated.View
              style={[
                styles.robotContainer,
                {
                  width: tileSize,
                  height: tileSize,
                  transform: [
                    { translateX: robotAnimX },
                    { translateY: robotAnimY },
                    {
                      rotate: robotRotation.interpolate({
                        inputRange: [0, 360],
                        outputRange: ["0deg", "360deg"],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Image
                source={ENTITIES.robot}
                style={styles.robotImage}
                resizeMode="contain"
              />
            </Animated.View>
          </Animated.View>

          {/* Kod Listesi Tepsisi */}
          <View style={styles.commandSequenceContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.sequenceScroll}
            >
              {commands.length === 0 ? (
                <Text style={styles.emptyCodeText}>
                  Aşağıdan yön oklarına dokunarak kodunu yaz!
                </Text>
              ) : (
                commands.map((cmd, idx) => {
                  let arrowImg = UI.arrowUp;
                  if (cmd === "RIGHT") arrowImg = UI.arrowRight;
                  if (cmd === "LEFT") arrowImg = UI.arrowLeft;
                  if (cmd === "DOWN") arrowImg = UI.arrowDown;

                  const isCurrent = activeCmdIndex === idx;

                  return (
                    <TouchableOpacity
                      key={`cmd-${idx}`}
                      onPress={() => handleRemoveCommand(idx)}
                      disabled={isPlaying}
                      style={[
                        styles.cmdCard,
                        isCurrent && styles.activeCmdCard,
                      ]}
                    >
                      <Image source={arrowImg} style={styles.cmdCardIcon} />
                      <View style={styles.cmdIndexBadge}>
                        <Text style={styles.cmdIndexText}>{idx + 1}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>
          </View>

          {/* Kontrol Paneli */}
          <View style={styles.controlPanel}>
            <View style={styles.arrowRow}>
              <TouchableOpacity
                onPress={() => handleAddCommand("UP")}
                disabled={isPlaying}
                style={styles.arrowBtn}
              >
                <Image source={UI.arrowUp} style={styles.arrowImg} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleAddCommand("DOWN")}
                disabled={isPlaying}
                style={styles.arrowBtn}
              >
                <Image source={UI.arrowDown} style={styles.arrowImg} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleAddCommand("LEFT")}
                disabled={isPlaying}
                style={styles.arrowBtn}
              >
                <Image source={UI.arrowLeft} style={styles.arrowImg} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleAddCommand("RIGHT")}
                disabled={isPlaying}
                style={styles.arrowBtn}
              >
                <Image source={UI.arrowRight} style={styles.arrowImg} />
              </TouchableOpacity>
            </View>

            <View style={styles.actionRow}>
              <TouchableOpacity
                onPress={resetBoard}
                disabled={isPlaying}
                style={styles.actionBtn}
              >
                <Image source={UI.btnReset} style={styles.actionImg} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={isPlaying ? resetBoard : runCode}
                style={styles.actionBtn}
              >
                <Image
                  source={isPlaying ? UI.btnStop : UI.btnRun}
                  style={styles.actionImg}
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
    paddingVertical: 8,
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
  promptBanner: {
    backgroundColor: "rgba(255,255,255,0.95)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    marginHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  promptText: {
    fontSize: 14,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
    flexShrink: 1,
  },
  speakerMiniBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },
  gridBoard: {
    borderRadius: 20,
    overflow: "hidden",
    position: "relative",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.85)",
    elevation: 6,
  },
  gridRow: { flexDirection: "row" },
  cellEntity: {
    width: "80%",
    height: "80%",
    alignSelf: "center",
    marginTop: "10%",
  },
  cellItem: {
    width: "60%",
    height: "60%",
    alignSelf: "center",
    marginTop: "20%",
  },
  robotContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  robotImage: {
    width: "85%",
    height: "85%",
  },
  commandSequenceContainer: {
    height: 58,
    backgroundColor: "rgba(255,255,255,0.9)",
    marginHorizontal: 16,
    borderRadius: 16,
    paddingHorizontal: 10,
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#e2e8f0",
    width: width * 0.9,
  },
  sequenceScroll: {
    alignItems: "center",
  },
  emptyCodeText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#94a3b8",
    paddingHorizontal: 8,
  },
  cmdCard: {
    width: 42,
    height: 42,
    backgroundColor: "#fff",
    borderRadius: 10,
    marginRight: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#cbd5e1",
    position: "relative",
  },
  activeCmdCard: {
    borderColor: "#10b981",
    backgroundColor: "#ecfdf5",
    transform: [{ scale: 1.08 }],
  },
  cmdCardIcon: {
    width: 26,
    height: 26,
    resizeMode: "contain",
  },
  cmdIndexBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: "#3b82f6",
    borderRadius: 7,
    width: 14,
    height: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cmdIndexText: {
    fontSize: 9,
    color: "#fff",
    fontWeight: "bold",
  },
  controlPanel: {
    width: "100%",
    paddingHorizontal: 16,
    alignItems: "center",
  },
  arrowRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    marginBottom: 8,
  },
  arrowBtn: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowImg: {
    width: 50,
    height: 50,
    resizeMode: "contain",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 18,
  },
  actionBtn: {
    width: 58,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
  },
  actionImg: {
    width: 56,
    height: 56,
    resizeMode: "contain",
  },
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
  completeActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#4648d4",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 20,
    gap: 8,
  },
  completeActionBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
  },
});

export default BlockCodingGameScreen;