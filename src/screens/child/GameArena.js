// src/screens/child/GameArena.js
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { CommonActions, useFocusEffect } from "@react-navigation/native";
import * as Speech from "expo-speech";
import {
  doc,
  getDoc,
  increment,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  AppState,
  BackHandler,
  Image,
  ImageBackground,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { auth, db } from "../../api/firebaseConfig";
import { lockToKiosk, unlockKiosk } from "../../utils/kioskManager";
import { styles } from "./GameArena.style";

// 🎯 Rozet Kataloğu, Görselleri ve Rozet Motoru
import { BADGES_CATALOG, BADGE_IMAGES } from "../../constants/badges";
import { checkAndAwardBadges } from "../../api/badgeService";

// 🎯 Doğru Yol: src/services/SoundManager
import SoundManager from "../../services/SoundManager";

// 🎯 Arka Plan Görseli
const ARENA_BG_IMAGE = require("../../../assets/game_arena_bg.jpeg");

const INTERNAL_GAMES_MAP = {
  shadow_match: {
    id: "shadow_match",
    name: "Gölge Eşleştirme",
    color: "#ec4899",
    icon: require("../../../assets/games/shadow_match/icon.png"),
  },
  animal_feed: {
    id: "animal_feed",
    name: "Hayvanlar Alemi",
    color: "#f97316",
    icon: require("../../../assets/games/animal_feed/ui/main_icon.png"),
  },
  opposites: {
    id: "opposites",
    name: "Zıt Kavramlar",
    color: "#6366f1",
    icon: require("../../../assets/games/opposites/ui/icon_main_square.jpeg"),
  },
  community_helpers: {
    id: "community_helpers",
    name: "Topluluk Yardımcıları",
    color: "#06b6d4",
    icon: require("../../../assets/games/community_helpers/icon_square.jpeg"),
  },
  color_world: {
    id: "color_world",
    name: "Renklerin Dünyası",
    color: "#3b82f6",
    icon: require("../../../assets/games/color_world/icons/main_icon.jpeg"),
  },
  shape_learn: {
    id: "shape_learn",
    name: "Şekilleri Öğreniyorum",
    color: "#8b5cf6",
    icon: require("../../../assets/games/shape_learn/ui/main_icon.jpeg"),
  },
  seasons: {
    id: "seasons",
    name: "Mevsimler",
    color: "#10b981",
    icon: require("../../../assets/games/seasons/ui/icon_main.jpeg"),
  },
  number_learn: {
    id: "number_learn",
    name: "Sayılar",
    color: "#f59e0b",
    icon: require("../../../assets/games/number_learn/ui/main_icon.jpeg"),
  },
  math_village: {
    id: "math_village",
    name: "Matematik Köyü",
    color: "#d3e4fe",
    icon: require("../../../assets/games/math_village/ui/icon_main.jpeg"),
  },
  emotion_face: {
    id: "emotion_face",
    name: "Duygularımız",
    color: "#fef08a",
    icon: require("../../../assets/games/emotion_face/ui/icon_main.jpeg"),
  },
  pattern_game: {
    id: "pattern_game",
    name: "Sıradaki Nesne Ne?",
    color: "#a78bfa",
    icon: require("../../../assets/games/pattern_game/ui/main_icon.jpeg"),
  },
  memory_game: {
    id: "memory_game",
    name: "Hafıza Kartları",
    color: "#ffd9e4",
    icon: require("../../../assets/games/memory_game/ui/main_icon.jpeg"),
  },
  waste_sorting: {
    id: "waste_sorting",
    name: "Atık Sınıflandırma",
    color: "#f3e8ff",
    icon: require("../../../assets/games/waste_sorting/ui/main_icon.jpeg"),
  },
  scale_balance: {
    id: "scale_balance",
    name: "Dengeleme",
    color: "#fef3c7",
    icon: require("../../../assets/games/scale_balance/ui/icon_main.jpeg"),
  },
  block_coding: {
    id: "block_coding",
    name: "Blok Kodlama",
    color: "#d1fae5",
    icon: require("../../../assets/games/block_coding/icons/main_icon.jpeg"),
  },
};

const SCORE_TIERS = [
  { id: "badge_bronze_star", target: 100 },
  { id: "badge_silver_shield", target: 500 },
  { id: "badge_gold_trophy", target: 1000 },
  { id: "badge_diamond_crown", target: 2500 },
  { id: "badge_legendary_dragon", target: 5000 },
];

const formatDateStr = (d) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const GameArenaScreen = ({ navigation, route }) => {
  const initialParamsRef = useRef(route.params || {});
  if (route.params?.kidId) {
    initialParamsRef.current = { ...initialParamsRef.current, ...route.params };
  }

  const kidId = initialParamsRef.current.kidId;
  const paramSessionMins = initialParamsRef.current.sessionLimitMinutes;
  const initialLockMode = initialParamsRef.current.lockMode;

  const insets = useSafeAreaInsets();

  const [allowedGames, setAllowedGames] = useState([]);
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const remainingSecondsRef = useRef(null);

  const [totalLifetimeScore, setTotalLifetimeScore] = useState(0);
  const [unlockedBadges, setUnlockedBadges] = useState([]);

  const timerRef = useRef(null);
  const appState = useRef(AppState.currentState);

  const isInitialGracePeriod = useRef(true);

  const [currentLockMode, setCurrentLockMode] = useState(
    initialLockMode || "math",
  );
  const [currentPin, setCurrentPin] = useState("1234");
  const [currentPattern, setCurrentPattern] = useState([1, 2, 3, 4]);

  const initialTotalSecondsRef = useRef(null);
  const isTimeSavedRef = useRef(false);
  const leftArenaTimestampRef = useRef(null);

  // 🔊 5 Dakika Uyarısı Bayrağı
  const hasSpoken5MinWarning = useRef(false);

  // ✨ Süre Rozeti Yanıp Sönme Animasyonu
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    remainingSecondsRef.current = remainingSeconds;
  }, [remainingSeconds]);

  // Son 30 saniye nabız animasyonu
  useEffect(() => {
    if (remainingSeconds !== null && remainingSeconds <= 30 && remainingSeconds > 0) {
      const pulseLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 0.35,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      );
      pulseLoop.start();
      return () => pulseLoop.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [remainingSeconds <= 20 && remainingSeconds > 0]);

  // Ekran unmount olduğunda sayacı ve sesleri kapat
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      Speech.stop();
      SoundManager?.stopSound?.("ticking");
    };
  }, []);

  useEffect(() => {
    const graceTimer = setTimeout(() => {
      isInitialGracePeriod.current = false;
    }, 12000);

    return () => clearTimeout(graceTimer);
  }, []);

  const recordElapsedPlayTime = async () => {
    if (isTimeSavedRef.current) return;
    const currentUser = auth.currentUser;
    if (!currentUser || !kidId) return;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (initialTotalSecondsRef.current === null || remainingSecondsRef.current === null) return;

    const currentLeft = Math.max(0, remainingSecondsRef.current);
    const initialSec = initialTotalSecondsRef.current;
    const actualPlayedSeconds = Math.max(0, initialSec - currentLeft);

    if (actualPlayedSeconds < 10) return;

    const totalElapsedMinutes = Math.max(1, Math.round(actualPlayedSeconds / 60));
    const newRemainingSession = Math.max(0, Math.floor(currentLeft / 60));

    isTimeSavedRef.current = true;

    try {
      const now = new Date();
      const todayStr = formatDateStr(now);

      const kidDocRef = doc(db, "users", currentUser.uid, "kids", kidId);
      const kidDocSnap = await getDoc(kidDocRef);

      if (!kidDocSnap.exists()) return;

      const kidData = kidDocSnap.data();
      const isSameAsLastPlayed = kidData.lastPlayedDate === todayStr;

      if (isSameAsLastPlayed) {
        await updateDoc(kidDocRef, {
          usedMinutesToday: increment(totalElapsedMinutes),
          [`dailyHistory.${todayStr}`]: increment(totalElapsedMinutes),
          sessionLimitMinutes: newRemainingSession,
          lastPlayedDate: todayStr,
        });
      } else {
        await updateDoc(kidDocRef, {
          usedMinutesToday: totalElapsedMinutes,
          [`dailyHistory.${todayStr}`]: increment(totalElapsedMinutes),
          sessionLimitMinutes: newRemainingSession,
          lastPlayedDate: todayStr,
        });
      }
    } catch (error) {
      console.log("Süre kaydetme hatası:", error);
      isTimeSavedRef.current = false;
    }
  };

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      async (nextAppState) => {
        if (
          appState.current.match(/inactive|background/) &&
          nextAppState === "active"
        ) {
          if (isInitialGracePeriod.current) {
            appState.current = nextAppState;
            return;
          }

          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          Speech.stop();
          SoundManager?.stopSound?.("ticking");

          await recordElapsedPlayTime();
          await unlockKiosk();
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: "Dashboard" }],
            }),
          );
        }
        appState.current = nextAppState;
      },
    );

    return () => {
      subscription.remove();
    };
  }, [navigation, kidId]);

  useFocusEffect(
    useCallback(() => {
      lockToKiosk();

      const backAction = () => true;
      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        backAction,
      );

      if (kidId) {
        checkAndAwardBadges(kidId);
      }

      if (leftArenaTimestampRef.current !== null) {
        const secondsSpentInGame = Math.floor(
          (Date.now() - leftArenaTimestampRef.current) / 1000,
        );
        leftArenaTimestampRef.current = null;

        const currentLeft = remainingSecondsRef.current ?? 0;
        const adjusted = Math.max(0, currentLeft - secondsSpentInGame);

        remainingSecondsRef.current = adjusted;
        setRemainingSeconds(adjusted);

        if (adjusted <= 1) {
          SoundManager?.stopSound?.("ticking");
          recordElapsedPlayTime();
          setTimeout(() => {
            if (navigation.isFocused()) {
              navigation.navigate("SleepMode", {
                lockMode: currentLockMode,
                kidId,
                pinCode: currentPin,
                patternPath: currentPattern,
                isTimeExpired: true,
              });
            }
          }, 0);
          return;
        }
      }

      if (timerRef.current) clearInterval(timerRef.current);

      timerRef.current = setInterval(() => {
        const currentSec = remainingSecondsRef.current;

        // 🔊 1. SON 5 DAKİKA KALA TTS UYARISI
        if (currentSec !== null && currentSec === 300 && !hasSpoken5MinWarning.current) {
          hasSpoken5MinWarning.current = true;
          Speech.speak("Son beş dakikan kaldı, süremiz azalıyor!", {
            language: "tr-TR",
            pitch: 1.25,
            rate: 1.15,
          });
        }

        if (currentSec === 20) {
          SoundManager?.playSound?.("ticking");
        }

        // 🛑 Süre Bitiş Kontrolü
        if (currentSec !== null && currentSec <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }

          // 🛑 Tik-tak sesini anında sustur
          SoundManager?.stopSound?.("ticking");

          remainingSecondsRef.current = 0;
          setRemainingSeconds(0);
          recordElapsedPlayTime();

          if (navigation.isFocused()) {
            setTimeout(() => {
              navigation.navigate("SleepMode", {
                lockMode: currentLockMode,
                kidId,
                pinCode: currentPin,
                patternPath: currentPattern,
                isTimeExpired: true,
              });
            }, 0);
          }
          return;
        }

        setRemainingSeconds((prev) => (prev === null ? null : prev - 1));
      }, 1000);

      return () => {
        backHandler.remove();
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        Speech.stop();
        // Çocuk oyuna girerken ses arka planda akmaya devam etsin diye stopSound çağrılmıyor
        leftArenaTimestampRef.current = Date.now();
      };
    }, [navigation, currentLockMode, kidId, currentPin, currentPattern]),
  );

  useEffect(() => {
    const unsubscribeBeforeRemove = navigation.addListener(
      "beforeRemove",
      (e) => {
        const action = e.data.action;
        const targetName = action?.payload?.name;
        const actionType = action?.type;
        const isParentAuth = action?.payload?.params?.isParentAuthSuccess;

        if (
          isParentAuth ||
          targetName === "Dashboard" ||
          actionType === "RESET" ||
          action?.payload?.routes?.some((r) => r.name === "Dashboard")
        ) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          Speech.stop();
          SoundManager?.stopSound?.("ticking");

          unlockKiosk();

          setTimeout(() => {
            recordElapsedPlayTime();
          }, 500);

          return;
        }

        const allowedScreens = [
          "SecurityOverlay",
          "SleepMode",
          "shadow_match",
          "animal_feed",
          "opposites",
          "community_helpers",
          "color_world",
          "shape_learn",
          "seasons",
          "number_learn",
          "math_village",
          "emotion_face",
          "pattern_game",
          "memory_game",
          "waste_sorting",
          "scale_balance",
          "block_coding",
        ];

        if (allowedScreens.includes(targetName)) {
          return;
        }

        e.preventDefault();
      },
    );

    return unsubscribeBeforeRemove;
  }, [navigation, kidId]);

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser || !kidId) return;

    const kidDocRef = doc(db, "users", currentUser.uid, "kids", kidId);
    const unsubscribe = onSnapshot(kidDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();

        const modes = Array.isArray(data.allowedModes)
          ? data.allowedModes.map(String)
          : [];
        const active = modes
          .map((id) => INTERNAL_GAMES_MAP[id])
          .filter(Boolean);
        setAllowedGames(active);

        const lifetime = Number(data.totalLifetimeScore) || 0;
        setTotalLifetimeScore(lifetime);

        const badges = Array.isArray(data.unlockedBadges)
          ? data.unlockedBadges
          : [];
        setUnlockedBadges(badges);

        if (data.lockMode) setCurrentLockMode(data.lockMode);
        if (data.pinCode !== undefined && data.pinCode !== null) {
          setCurrentPin(String(data.pinCode));
        }
        if (Array.isArray(data.patternPath)) {
          setCurrentPattern(data.patternPath);
        }

        if (initialTotalSecondsRef.current === null) {
          const sessionMins = data.sessionLimitMinutes ?? paramSessionMins ?? 15;
          const totalSessionSeconds = sessionMins * 60;
          initialTotalSecondsRef.current = totalSessionSeconds;
          setRemainingSeconds(totalSessionSeconds);
        }
      }
    });

    return () => unsubscribe();
  }, [kidId, paramSessionMins]);

  

  const progressData = useMemo(() => {
    const score = Number(totalLifetimeScore) || 0;

    let prevTierScore = 0;
    const nextTier = SCORE_TIERS.find((t) => score < t.target);

    if (!nextTier) {
      return {
        nextBadgeId: "badge_legendary_dragon",
        percent: 100,
        isMaxLevel: true,
        currentPoints: score,
        targetPoints: 5000,
      };
    }

    const tierIndex = SCORE_TIERS.indexOf(nextTier);
    if (tierIndex > 0) {
      prevTierScore = SCORE_TIERS[tierIndex - 1].target;
    }

    const range = nextTier.target - prevTierScore;
    const currentProgress = Math.max(0, score - prevTierScore);
    const calculatedPercent = range > 0 ? (currentProgress / range) * 100 : 0;
    const percent = Math.min(100, Math.max(0, calculatedPercent));

    return {
      nextBadgeId: nextTier.id,
      percent,
      isMaxLevel: false,
      currentPoints: score,
      targetPoints: nextTier.target,
    };
  }, [totalLifetimeScore]);

  const formatTime = (secs) => {
    if (secs === null) return "--:--";
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleExitAttempt = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    Speech.stop();
    SoundManager?.stopSound?.("ticking");
    recordElapsedPlayTime();
    const isExpired = remainingSeconds !== null && remainingSeconds <= 0;
    navigation.navigate("SecurityOverlay", {
      type: currentLockMode,
      kidId,
      isTimeExpired: isExpired,
      remainingSeconds,
      pinCode: currentPin,
      patternPath: currentPattern,
    });
  };

  const handleLaunchGame = (game) => {
    navigation.navigate(game.id, {
      kidId,
      remainingSeconds,
      lockMode: currentLockMode,
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#000" }}>
      <ImageBackground
        source={ARENA_BG_IMAGE}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          width: "100%",
          height: "100%",
        }}
        resizeMode="cover"
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(15, 10, 40, 0.20)",
          }}
        />
      </ImageBackground>

      <SafeAreaView
        style={[styles.container, { backgroundColor: "transparent", paddingBottom: Math.max(insets.bottom, 20) }]}
      >
        <View
          style={{
            position: "absolute",
            top: 36,
            left: 16,
            right: 16,
            zIndex: 10,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "rgba(255, 255, 255, 0.94)",
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 22,
              borderWidth: 1.5,
              borderColor: "#17184d",
              elevation: 4,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              width: "100%",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginRight: 8 }}>
              <MaterialCommunityIcons name="star-circle" size={17} color="#190f03" />
              <Text style={{ fontSize: 13, fontWeight: "900", color: "#190f03" }}>
                {totalLifetimeScore}
              </Text>
              <Text style={{ fontSize: 10, fontWeight: "700", color: "#190f03" }}>
                {progressData.isMaxLevel ? "P" : `/ ${progressData.targetPoints}`}
              </Text>
            </View>

            <View
              style={{
                flex: 1,
                height: 15,
                backgroundColor: "rgba(226, 232, 240, 0.85)",
                borderRadius: 5,
                overflow: "hidden",
                marginHorizontal: 4,
                borderWidth: 1,
                borderColor: "rgba(203, 213, 225, 0.6)",
                justifyContent: "center",
              }}
            >
              <View
                style={{
                  width: `${Math.max(4, Math.round(progressData.percent))}%`,
                  height: "100%",
                  backgroundColor: "#17184d",
                  borderRadius: 5,
                  shadowColor: "#17184d",
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.8,
                  shadowRadius: 3,
                }}
              />
            </View>

            <View
              style={{
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: "#dfe9fa",
                borderWidth: 1.2,
                borderColor: "#0f0c01",
                justifyContent: "center",
                alignItems: "center",
                marginLeft: 8,
                overflow: "hidden",
              }}
            >
              {BADGE_IMAGES[progressData.nextBadgeId] ? (
                <Image
                  source={BADGE_IMAGES[progressData.nextBadgeId]}
                  style={{
                    width: 22,
                    height: 22,
                    opacity: progressData.isMaxLevel ? 1 : 0.88,
                  }}
                  resizeMode="contain"
                />
              ) : (
                <MaterialCommunityIcons name="trophy" size={16} color="#eab308" />
              )}
            </View>
          </View>

          {remainingSeconds !== null && (
            <Animated.View
              style={{
                alignSelf: "center",
                marginTop: 6,
                backgroundColor: "rgba(255, 255, 255, 0.94)",
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 14,
                flexDirection: "row",
                alignItems: "center",
                gap: 5,
                borderWidth: 1,
                borderColor: remainingSeconds < 300 ? "#fca5a5" : "#e2e8f0",
                elevation: 3,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.08,
                shadowRadius: 3,
                opacity: remainingSeconds <= 30 ? pulseAnim : 1,
              }}
            >
              <MaterialCommunityIcons
                name={
                  remainingSeconds < 300 ? "timer-alert-outline" : "clock-outline"
                }
                size={14}
                color={remainingSeconds < 300 ? "#ef4444" : "#4648d4"}
              />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "800",
                  color: remainingSeconds < 300 ? "#ef4444" : "#4648d4",
                }}
              >
                {formatTime(remainingSeconds)}
              </Text>
            </Animated.View>
          )}
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: 105,
            paddingBottom: 130 + insets.bottom,
            paddingHorizontal: 20,
          }}
          style={{ flex: 1, width: "100%" }}
        >
          <View style={styles.mainContent}>
            {allowedGames.length === 0 ? (
              <View
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 20,
                  marginTop: 60,
                }}
              >
                <MaterialCommunityIcons
                  name="gamepad-variant-outline"
                  size={54}
                  color="rgba(255,255,255,0.7)"
                />
                <Text
                  style={{
                    color: "#fff",
                    fontSize: 16,
                    fontWeight: "700",
                    marginTop: 12,
                    textAlign: "center",
                  }}
                >
                  Henüz izin verilmiş oyun yok!
                </Text>
                <Text
                  style={{
                    color: "rgba(255,255,255,0.8)",
                    fontSize: 12,
                    marginTop: 4,
                    textAlign: "center",
                  }}
                >
                  Ebeveyninden kontrol panelinden oyunlara izin vermesini
                  isteyebilirsin.
                </Text>
              </View>
            ) : (
              <View style={styles.grid}>
                {allowedGames.map((game) => (
                  <TouchableOpacity
                    key={game.id}
                    style={styles.gameCard}
                    activeOpacity={0.8}
                    onPress={() => handleLaunchGame(game)}
                  >
                    <View
                      style={[
                        styles.iconWrapper,
                        { backgroundColor: game.color },
                      ]}
                    >
                      <Image
                        source={
                          typeof game.icon === "string"
                            ? { uri: game.icon }
                            : game.icon
                        }
                        style={styles.gameIcon}
                        resizeMode="cover"
                      />
                    </View>
                    <Text style={styles.gameTitle}>{game.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </ScrollView>

        <View
          style={[
            styles.exitButtonWrapper,
            { bottom: 40 + insets.bottom, zIndex: 999, elevation: 10 },
          ]}
        >
          <TouchableOpacity style={styles.exitButton} onPress={handleExitAttempt}>
            <MaterialCommunityIcons
              name="lock"
              size={32}
              color="rgba(70, 72, 212, 0.7)"
            />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
};

export default GameArenaScreen;