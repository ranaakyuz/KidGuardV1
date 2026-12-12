// src/games/CommunityHelpersScreen.js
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
} from "./communityHelpersData";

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

const CommunityHelpersScreen = ({ navigation, route }) => {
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

  const [wrongOptId, setWrongOptId] = useState(null);
  const [correctOptId, setCorrectOptId] = useState(null);

  const sessionScoreRef = useRef(sessionEarned);
  useEffect(() => {
    sessionScoreRef.current = sessionEarned;
  }, [sessionEarned]);

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const trophyAnim = useRef(new Animated.Value(0.4)).current;
  const cardScale = useRef(new Animated.Value(1)).current;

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

        const chStats = data.gameStats?.communityHelpers;
        if (chStats?.lastPlayedDate === todayStr) {
          setTodayGameScore(Number(chStats.todayScore) || 0);
          setModuleDailyScores(chStats.modules || {});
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
      saveModuleScore(kidId, "communityHelpers", selectedCategory.id, updated);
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

    speakTurkish(`${cat.name} oyunu başladı! Haydi başlayalım!`, 100);

    categoryIntroTimerRef = setTimeout(() => {
      if (!selectedCategoryRef.current) return;
      if (cat.id === "explore") {
        speakTurkish(generated[0]?.intro, 200);
      } else {
        speakTurkish(generated[0]?.promptText, 200);
      }
    }, 4000);
  };

  // Seviye Değiştiğinde Soruyu Oku
  useEffect(() => {
    if (!currentLevel || !selectedCategory) return;
    setWrongOptId(null);
    setCorrectOptId(null);

    if (levelIdx > 0) {
      if (selectedCategory.id === "explore") {
        speakTurkish(currentLevel.intro, 400);
      } else {
        speakTurkish(currentLevel.promptText, 400);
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
      speakTurkish(
        "Tebrikler! Bütün meslek görevlerini başarıyla tamamladın!",
        200,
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

  // 🎯 Quiz Seçenek Kontrolü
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
      speakTurkish(currentLevel.feedback, 100);

      roundTransitionTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        handleRoundComplete();
      }, 4000);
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

  // 🛑 Modülden Menüye Dönüş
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

  return (
    <GameContainerScreen
      navigation={navigation}
      route={route}
      score={selectedCategory ? sessionEarned : todayGameScore}
      title={selectedCategory ? selectedCategory.name : "Meslekler & Eşyaları"}
      backgroundImage={selectedCategory ? selectedCategory.bg : BG_MENU}
    >
      {/* 1. Menü Ekranı */}
      {!selectedCategory ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.menuContainer}
        >
          <Text style={styles.menuTitle}>Bir Meslek Macerası Seç!</Text>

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
        /* 3. Modül 1: Meslekleri Tanı */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />

          <View style={styles.exploreHeroCard}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                Vibration.vibrate(20);
                speakTurkish(currentLevel.intro);
                Animated.sequence([
                  Animated.timing(cardScale, {
                    toValue: 1.12,
                    duration: 120,
                    useNativeDriver: true,
                  }),
                  Animated.spring(cardScale, {
                    toValue: 1,
                    friction: 3,
                    useNativeDriver: true,
                  }),
                ]).start();
              }}
              style={styles.exploreCharWrap}
            >
              <Animated.Image
                source={currentLevel.characterImg}
                style={[
                  styles.exploreCharImg,
                  { transform: [{ scale: cardScale }] },
                ]}
                resizeMode="contain"
              />
              <Text style={styles.exploreCharName}>{currentLevel.name}</Text>
              <Text style={styles.exploreHint}>(Bana Dokun 🔊)</Text>
            </TouchableOpacity>

            {/* Özellik Rozetleri */}
            <View style={styles.exploreBadgesRow}>
              <View style={styles.exploreBadgeItem}>
                <Image
                  source={currentLevel.toolImg}
                  style={styles.exploreBadgeImg}
                  resizeMode="contain"
                />
                <Text style={styles.exploreBadgeLabel}>
                  {currentLevel.toolName}
                </Text>
              </View>
              <View style={styles.exploreBadgeItem}>
                <Image
                  source={currentLevel.placeImg}
                  style={styles.exploreBadgeImg}
                  resizeMode="contain"
                />
                <Text style={styles.exploreBadgeLabel}>
                  {currentLevel.placeName}
                </Text>
              </View>
              <View style={styles.exploreBadgeItem}>
                <Image
                  source={currentLevel.vehicleImg}
                  style={styles.exploreBadgeImg}
                  resizeMode="contain"
                />
                <Text style={styles.exploreBadgeLabel}>
                  {currentLevel.vehicleName}
                </Text>
              </View>
            </View>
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
      ) : (
        /* 4. Modül 2, 3, 4, 5 (Quiz Şablonları) */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />

          {/* Soru / Hedef Kartı */}
          <View style={styles.quizTargetCard}>
            <Image
              source={
                selectedCategory.id === "sos"
                  ? currentLevel.eventImg
                  : currentLevel.targetImg
              }
              style={
                selectedCategory.id === "sos"
                  ? styles.quizSosImg
                  : styles.quizTargetImg
              }
              resizeMode="contain"
            />
            {selectedCategory.id !== "sos" && (
              <Text style={styles.quizTargetText}>
                {currentLevel.targetName}
              </Text>
            )}
            <TouchableOpacity
              style={styles.quizSpeakBtn}
              onPress={() => speakTurkish(currentLevel.promptText)}
            >
              <MaterialCommunityIcons
                name="volume-high"
                size={18}
                color={selectedCategory.color}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.promptBanner}>
            <Text style={styles.promptText}>{currentLevel.promptText}</Text>
          </View>

          {/* 3'lü Seçenek Kutusu */}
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
  promptBanner: {
    backgroundColor: "rgba(255,255,255,0.95)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    marginHorizontal: 16,
    alignItems: "center",
  },
  promptText: {
    fontSize: 15,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
  },
  exploreHeroCard: {
    width: width * 0.88,
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: 28,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    alignItems: "center",
    padding: 18,
    elevation: 6,
  },
  exploreCharWrap: { alignItems: "center", marginBottom: 14 },
  exploreCharImg: { width: 130, height: 130, marginBottom: 8 },
  exploreCharName: { fontSize: 24, fontWeight: "900", color: "#1e293b" },
  exploreHint: {
    fontSize: 12,
    fontWeight: "800",
    color: "#f59e0b",
    marginTop: 2,
  },
  exploreBadgesRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    borderTopWidth: 1.5,
    borderTopColor: "#f1f5f9",
    paddingTop: 14,
  },
  exploreBadgeItem: { alignItems: "center", width: "30%" },
  exploreBadgeImg: { width: 52, height: 52, marginBottom: 4 },
  exploreBadgeLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: "#475569",
    textAlign: "center",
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
    height: 175,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 28,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    position: "relative",
  },
  quizTargetImg: { width: 95, height: 95, marginBottom: 6 },
  quizSosImg: { width: 140, height: 140 },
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
    gap: 10,
    width: "100%",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  quizOptionCard: {
    width: (width - 56) / 3,
    height: 125,
    backgroundColor: "#fff",
    borderRadius: 22,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    padding: 6,
  },
  quizOptionCorrect: {
    borderColor: "#10b981",
    backgroundColor: "#ecfdf5",
    transform: [{ scale: 1.05 }],
  },
  quizOptionWrong: { borderColor: "#ef4444", backgroundColor: "#fee2e2" },
  quizOptionImg: { width: 62, height: 62, marginBottom: 4 },
  quizOptionLabel: {
    fontSize: 12,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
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

export default CommunityHelpersScreen;