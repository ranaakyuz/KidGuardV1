// src/games/ShadowMatchScreen.js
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
import { CATEGORIES, generateQuestionsForCategory } from "./shadowMatchData";

// 🗣️ expo-speech Entegrasyonu
let Speech = null;
try {
  Speech = require("expo-speech");
} catch (e) {
  console.log("expo-speech modülü hazır değil");
}

const speakTurkish = (text) => {
  if (Speech?.speak) {
    Speech.stop();
    Speech.speak(text, {
      language: "tr-TR",
      pitch: 1.25,
      rate: 1.15,
    });
  }
};

const { width } = Dimensions.get("window");
const BG_IMAGE = require("../../assets/games/shadow_match/bg.jpeg");

// 🔘 Basılma Hissi Veren Yaylı Kategori Butonu (Standart Yuvarlak Çerçeveli Ses İkonu)
const AnimatedCategoryCard = ({ cat, onPress, onSpeak }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.92,
      useNativeDriver: true,
      friction: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.categoryCard,
        { borderColor: cat.color, transform: [{ scale: scaleAnim }] },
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
        activeOpacity={1}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        style={styles.categoryCardInner}
      >
        <View
          style={[styles.catIconWrapper, { backgroundColor: cat.color + "25" }]}
        >
          <Image
            source={cat.icon}
            style={styles.catIconImg}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.categoryName}>{cat.name}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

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

const ShadowMatchScreen = ({ navigation, route }) => {
  const kidId = route?.params?.kidId || route?.params?.params?.kidId;

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [levelIdx, setLevelIdx] = useState(0);

  // 🎯 Skor Yönetimi (Günlük ve Modül Bazlı)
  const [todayGameScore, setTodayGameScore] = useState(0);
  const [moduleDailyScores, setModuleDailyScores] = useState({});
  const [sessionEarned, setSessionEarned] = useState(0);

  const [isCompleted, setIsCompleted] = useState(false);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [wrongOptId, setWrongOptId] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const sessionScoreRef = useRef(sessionEarned);
  useEffect(() => {
    sessionScoreRef.current = sessionEarned;
  }, [sessionEarned]);

  // 🎯 Firestore'dan Güncel Oyun ve Modül Puanlarını Canlı Dinleme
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

          const shadowStats = data.gameStats?.shadow_match;
          if (shadowStats?.lastPlayedDate === todayStr) {
            setTodayGameScore(Number(shadowStats.todayScore) || 0);
            setModuleDailyScores(shadowStats.modules || {});
          } else {
            setTodayGameScore(0);
            setModuleDailyScores({});
          }
        }
      },
      (error) => {
        console.error(
          "❌ [ShadowMatchScreen] Firestore Dinleme Hatası:",
          error,
        );
      },
    );

    return () => unsubscribe();
  }, [kidId]);

  useEffect(() => {
    return () => {
      if (Speech?.stop) Speech.stop();
    };
  }, []);

  // Animasyonlar
  const bounceAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const trophyAnim = useRef(new Animated.Value(0.4)).current;
  const successBadgeAnim = useRef(new Animated.Value(0)).current;

  // 🎯 Puan Kaydetme Fonksiyonu
  const addPointsAndSave = (pts) => {
    const updated = sessionScoreRef.current + pts;
    setSessionEarned(updated);
    if (kidId && selectedCategory?.id) {
      saveModuleScore(kidId, "shadow_match", selectedCategory.id, updated);
    }
  };

  // Kategori Seçilince
  const handleSelectCategory = (cat) => {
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
    setWrongOptId(null);

    speakTurkish(`${cat.name}! Bakalım gölgeleri bulabilecek misin?`);
  };

  const currentLevel = questions[levelIdx];

  const handleSelectOption = (opt) => {
    if (isAnswered || isCompleted || !currentLevel) return;

    if (opt.id === currentLevel.correctId) {
      // ✅ DOĞRU CEVAP
      setIsAnswered(true);
      setSelectedOpt(opt);
      setWrongOptId(null);

      Vibration.vibrate(40);
      HapticHelper.success?.();
      SoundManager.playSound?.("correct");

      speakTurkish(`Harikasın! Bu bir ${currentLevel.name}!`);

      addPointsAndSave(3);

      Animated.parallel([
        Animated.sequence([
          Animated.timing(bounceAnim, {
            toValue: 1.18,
            duration: 160,
            useNativeDriver: true,
          }),
          Animated.spring(bounceAnim, {
            toValue: 1,
            friction: 3,
            tension: 40,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.spring(successBadgeAnim, {
            toValue: 1,
            friction: 4,
            useNativeDriver: true,
          }),
          Animated.timing(successBadgeAnim, {
            toValue: 0,
            duration: 200,
            delay: 500,
            useNativeDriver: true,
          }),
        ]),
      ]).start();

      setTimeout(async () => {
        setIsAnswered(false);
        setSelectedOpt(null);

        if (levelIdx + 1 >= questions.length) {
          addPointsAndSave(5);

          setIsCompleted(true);
          Vibration.vibrate([0, 80, 50, 80]);
          SoundManager.playSound?.("win");
          HapticHelper.celebration?.();
          speakTurkish("Tebrikler! Bütün gölgeleri buldun!");

          Animated.spring(trophyAnim, {
            toValue: 1,
            friction: 3,
            tension: 50,
            useNativeDriver: true,
          }).start();
        } else {
          setLevelIdx((prev) => prev + 1);
        }
      }, 2000);
    } else {
      // ❌ YANLIŞ CEVAP
      setWrongOptId(opt.id);

      Vibration.vibrate([0, 50, 30, 50]);
      HapticHelper.error?.();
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

      setTimeout(() => {
        setWrongOptId(null);
      }, 600);
    }
  };

  const handleRestartCategory = () => {
    if (selectedCategory) {
      if (Speech?.stop) Speech.stop();
      Vibration.vibrate(20);
      SoundManager.playSound?.("tap");

      const priorScore = Number(moduleDailyScores[selectedCategory.id]) || 0;
      setSessionEarned(priorScore);

      const generated = generateQuestionsForCategory(selectedCategory.id);
      setQuestions(generated);
      setLevelIdx(0);
      setIsCompleted(false);
      setIsAnswered(false);
      setSelectedOpt(null);
      setWrongOptId(null);
      trophyAnim.setValue(0.4);
    }
  };

  const handleBackToCategories = () => {
    if (Speech?.stop) Speech.stop();
    Vibration.vibrate(20);
    SoundManager.playSound?.("tap");

    setSelectedCategory(null);
    setQuestions([]);
    setLevelIdx(0);
    setIsCompleted(false);
    setIsAnswered(false);
    setSelectedOpt(null);
    setWrongOptId(null);
    trophyAnim.setValue(0.4);
  };

  return (
    <GameContainerScreen
      navigation={navigation}
      route={route}
      score={selectedCategory ? sessionEarned : todayGameScore}
      title={selectedCategory ? selectedCategory.name : "Gölge Eşleştirme"}
      backgroundImage={BG_IMAGE}
    >
      {/* 1. Kategori Seçim Menüsü */}
      {!selectedCategory ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.categoryMenuContainer}
        >
          <Text style={styles.menuPrompt}>Bir Kategori Seç!</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => (
              <AnimatedCategoryCard
                key={cat.id}
                cat={cat}
                onPress={() => handleSelectCategory(cat)}
                onSpeak={(name) => speakTurkish(name)}
              />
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

            <Text style={styles.completedTitle}>Süpersin!</Text>
            <Text style={styles.completedSubtitle}>
              {selectedCategory.name} kategorisindeki bütün gölgeleri başarıyla
              buldun!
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
                  Diğer Kategoriler
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ) : (
        /* 3. Oyun Ekranı */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />

          {/* Soru Kartına Tıklanınca da Ses Çalması İçin TouchableOpacity */}
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              if (!isAnswered) speakTurkish("Bu gölge kime ait?");
            }}
          >
            <Animated.View
              style={[
                styles.shadowCard,
                isAnswered && styles.shadowCardCorrect,
                { transform: [{ scale: bounceAnim }] },
              ]}
            >
              <Image
                source={currentLevel.image}
                style={[
                  styles.shadowImage,
                  !isAnswered && { tintColor: "#1e293b" },
                ]}
                resizeMode="contain"
              />
              <Text style={styles.cardPromptText}>
                {isAnswered
                  ? `Harika! ${currentLevel.name}!`
                  : "Bu gölge kime ait?"}
              </Text>

              {!isAnswered && (
                <TouchableOpacity
                  style={styles.cardSpeakHintBtn}
                  onPress={() => speakTurkish("Bu gölge kime ait?")}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons
                    name="volume-high"
                    size={18}
                    color={selectedCategory.color}
                  />
                </TouchableOpacity>
              )}

              {isAnswered && (
                <Animated.View
                  style={[
                    styles.successCheckBadge,
                    { transform: [{ scale: successBadgeAnim }] },
                  ]}
                >
                  <MaterialCommunityIcons
                    name="check-bold"
                    size={28}
                    color="#fff"
                  />
                </Animated.View>
              )}
            </Animated.View>
          </TouchableOpacity>

          <Animated.View
            style={[
              styles.optionsRow,
              { transform: [{ translateX: shakeAnim }] },
            ]}
          >
            {currentLevel.options.map((opt) => {
              const isMatch = isAnswered && selectedOpt?.id === opt.id;
              const isWrong = wrongOptId === opt.id;

              return (
                <TouchableOpacity
                  key={opt.id}
                  activeOpacity={0.8}
                  onPress={() => handleSelectOption(opt)}
                  style={[
                    styles.optionButton,
                    isMatch && styles.optionButtonCorrect,
                    isWrong && styles.optionButtonWrong,
                  ]}
                >
                  <Image
                    source={opt.image}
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
  menuPrompt: {
    fontSize: 22,
    fontWeight: "900",
    color: "#1e293b",
    marginBottom: 16,
    textShadowColor: "rgba(255, 255, 255, 0.9)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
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
  categoryCardInner: {
    flex: 1,
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },
  catIconWrapper: {
    width: 70,
    height: 70,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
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
  },
  gameContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-evenly",
    paddingVertical: 10,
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
    overflow: "visible",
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
  shadowCard: {
    width: width * 0.82,
    height: 220,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 32,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 14,
    padding: 16,
    position: "relative",
  },
  shadowCardCorrect: {
    borderColor: "#10b981",
    borderStyle: "solid",
    backgroundColor: "#f0fdf4",
  },
  shadowImage: {
    width: 135,
    height: 135,
    marginBottom: 6,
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
  successCheckBadge: {
    position: "absolute",
    top: 14,
    right: 14,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#10b981",
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#10b981",
    shadowOpacity: 0.4,
    shadowRadius: 8,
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
  optionButtonCorrect: {
    borderColor: "#10b981",
    backgroundColor: "#ecfdf5",
    transform: [{ scale: 1.05 }],
  },
  optionButtonWrong: {
    borderColor: "#ef4444",
    backgroundColor: "#fee2e2",
    transform: [{ scale: 0.98 }],
  },
  optionImage: {
    width: "100%",
    height: "100%",
  },
  changeCatBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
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

export default ShadowMatchScreen;