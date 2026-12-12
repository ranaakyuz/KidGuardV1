// src/games/AnimalFeedScreen.js
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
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
  ALL_ANIMALS_INFO,
  CATEGORIES,
  generateDetectiveQuestions,
  generateQuestionsForCategory,
} from "./animalFeedData";

let Speech = null;
try {
  Speech = require("expo-speech");
} catch (e) {
  console.log("expo-speech modülü hazır değil");
}
const BG_MENU = require("../../assets/games/animal_feed/ui/bg_menu.jpeg");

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

// 🔘 Kategori Butonu (Standart Yuvarlak Çerçeveli Ses İkonu)
const AnimatedCategoryCard = ({ cat, onPress, onSpeak }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  return (
    <Animated.View
      style={[
        cat.isBanner ? styles.categoryBannerCard : styles.categoryCard,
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
            <Text style={styles.categoryBannerName}>{cat.name}</Text>
          </View>
        ) : (
          <Text style={styles.categoryName}>{cat.name}</Text>
        )}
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

const AnimalFeedScreen = ({ navigation, route }) => {
  const kidId = route?.params?.kidId || route?.params?.params?.kidId;

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [levelIdx, setLevelIdx] = useState(0);

  // 🎯 Skor Yönetimi
  const [todayGameScore, setTodayGameScore] = useState(0);
  const [moduleDailyScores, setModuleDailyScores] = useState({});
  const [sessionEarned, setSessionEarned] = useState(0);

  const [isCompleted, setIsCompleted] = useState(false);
  const [wrongOptId, setWrongOptId] = useState(null);
  const [selectedOptId, setSelectedOptId] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [flyingFood, setFlyingFood] = useState(null);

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

          const animalStats = data.gameStats?.animal_feed;
          if (animalStats?.lastPlayedDate === todayStr) {
            setTodayGameScore(Number(animalStats.todayScore) || 0);
            setModuleDailyScores(animalStats.modules || {});
          } else {
            setTodayGameScore(0);
            setModuleDailyScores({});
          }
        }
      },
      (error) => {
        console.error("❌ [AnimalFeedScreen] Firestore Dinleme Hatası:", error);
      }
    );

    return () => unsubscribe();
  }, [kidId]);

  useEffect(() => {
    return () => {
      if (Speech?.stop) Speech.stop();
    };
  }, []);

  const flyAnim = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const foodScale = useRef(new Animated.Value(1)).current;
  const animalBounce = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const trophyAnim = useRef(new Animated.Value(0.4)).current;

  // 🎯 Puan Kaydetme Fonksiyonu
  const addPointsAndSave = (pts) => {
    const updated = sessionScoreRef.current + pts;
    setSessionEarned(updated);
    if (kidId && selectedCategory?.id) {
      saveModuleScore(kidId, "animal_feed", selectedCategory.id, updated);
    }
  };

  const handleSelectCategory = (cat) => {
    Vibration.vibrate(25);
    HapticHelper.light?.();
    SoundManager.playSound?.("tap");

    const priorScore = Number(moduleDailyScores[cat.id]) || 0;
    setSessionEarned(priorScore);

    if (cat.id === "learn") {
      setQuestions(ALL_ANIMALS_INFO);
      setSelectedCategory(cat);
      setLevelIdx(0);
      setIsCompleted(false);
      speakTurkish(
        "Hayvanları öğreniyorum bölümü başladı! Hayvanları tanımak için üzerlerine dokunabilirsin."
      );
    } else if (cat.id === "detective") {
      const generated = generateDetectiveQuestions();
      setQuestions(generated);
      setSelectedCategory(cat);
      setLevelIdx(0);
      setIsCompleted(false);
      setIsAnswered(false);
      setSelectedOptId(null);
      setWrongOptId(null);
      speakTurkish("Dedektif iş başına! İpuçlarına bak ve bu hayvanın kim olduğunu bul!");
    } else {
      const generated = generateQuestionsForCategory(cat.id);
      setQuestions(generated);
      setSelectedCategory(cat);
      setLevelIdx(0);
      setIsCompleted(false);
      setWrongOptId(null);
      speakTurkish(`${cat.name} besleme oyunu başladı!`);
    }
  };

  const currentLevel = questions[levelIdx];

  // 🐾 Normal Besleme Modu Seçeneği
  const handleSelectFeedOption = (opt, index) => {
    if (isAnswered || isCompleted || !currentLevel) return;

    if (opt.isCorrect) {
      setIsAnswered(true);
      setFlyingFood(opt);

      const startX = (index - 1) * 96;
      flyAnim.setValue({ x: startX, y: 150 });
      foodScale.setValue(1);

      Vibration.vibrate(40);
      HapticHelper.success?.();
      SoundManager.playSound?.("correct");

      speakTurkish(`Afiyet olsun! ${currentLevel.animalName} çok sevdi!`);

      Animated.parallel([
        Animated.timing(flyAnim, {
          toValue: { x: 0, y: -20 },
          duration: 480,
          easing: Easing.out(Easing.back(1.2)),
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(320),
          Animated.timing(foodScale, {
            toValue: 0.1,
            duration: 160,
            useNativeDriver: true,
          }),
        ]),
      ]).start(() => {
        setFlyingFood(null);

        Animated.sequence([
          Animated.timing(animalBounce, {
            toValue: 1.25,
            duration: 140,
            useNativeDriver: true,
          }),
          Animated.spring(animalBounce, {
            toValue: 1,
            friction: 3,
            useNativeDriver: true,
          }),
        ]).start();

        addPointsAndSave(3);

        setTimeout(async () => {
          setIsAnswered(false);

          if (levelIdx + 1 >= questions.length) {
            addPointsAndSave(5);
            setIsCompleted(true);
            Vibration.vibrate([0, 80, 50, 80]);
            SoundManager.playSound?.("win");
            HapticHelper.celebration?.();
            speakTurkish("Tebrikler! Bütün hayvanları doyurdun!");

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
      });
    } else {
      triggerWrongAnimation(opt.id);
    }
  };

  // 🔍 Gizemli Dedektif Modu Seçeneği
  const handleSelectDetectiveOption = (opt) => {
    if (isAnswered || isCompleted || !currentLevel) return;

    if (opt.isCorrect) {
      setIsAnswered(true);
      setSelectedOptId(opt.id);

      Vibration.vibrate(40);
      HapticHelper.success?.();
      SoundManager.playSound?.("correct");

      speakTurkish(`Harikasın Dedektif! Bu bir ${currentLevel.name}!`);

      Animated.sequence([
        Animated.timing(animalBounce, {
          toValue: 1.15,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.spring(animalBounce, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }),
      ]).start();

      addPointsAndSave(3);

      setTimeout(() => {
        setIsAnswered(false);
        setSelectedOptId(null);

        if (levelIdx + 1 >= questions.length) {
          addPointsAndSave(5);
          setIsCompleted(true);
          Vibration.vibrate([0, 80, 50, 80]);
          SoundManager.playSound?.("win");
          HapticHelper.celebration?.();
          speakTurkish("Tebrikler Usta Dedektif! Tüm gizemli hayvanları çözdün!");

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
      triggerWrongAnimation(opt.id);
    }
  };

  const triggerWrongAnimation = (id) => {
    setWrongOptId(id);
    Vibration.vibrate([0, 50, 30, 50]);
    HapticHelper.error?.();
    SoundManager.playSound?.("wrong");

    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 14, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -14, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();

    setTimeout(() => {
      setWrongOptId(null);
    }, 600);
  };

  const handleRestartCategory = () => {
    if (selectedCategory) {
      if (Speech?.stop) Speech.stop();
      Vibration.vibrate(20);
      SoundManager.playSound?.("tap");

      const priorScore = Number(moduleDailyScores[selectedCategory.id]) || 0;
      setSessionEarned(priorScore);

      if (selectedCategory.id === "learn") {
        setQuestions(ALL_ANIMALS_INFO);
      } else if (selectedCategory.id === "detective") {
        setQuestions(generateDetectiveQuestions());
      } else {
        setQuestions(generateQuestionsForCategory(selectedCategory.id));
      }
      setLevelIdx(0);
      setIsCompleted(false);
      setIsAnswered(false);
      setSelectedOptId(null);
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
    setSelectedOptId(null);
    setWrongOptId(null);
    trophyAnim.setValue(0.4);
  };

  return (
    <GameContainerScreen
      navigation={navigation}
      route={route}
      score={selectedCategory ? sessionEarned : todayGameScore}
      title={selectedCategory ? selectedCategory.name : "Hayvanlar Alemi"}
      backgroundImage={selectedCategory ? selectedCategory.bg : BG_MENU}
    >
      {!selectedCategory ? (
        /* Kategori Menüsü */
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
                  if (Speech?.stop) Speech.stop();
                  speakTurkish(name);
                }}
              />
            ))}
          </View>
        </ScrollView>
      ) : isCompleted ? (
        /* Tebrik Kartı */
        <View style={styles.completedContainer}>
          <ConfettiExplosion />
          <View style={styles.completedCard}>
            <Animated.View style={{ transform: [{ scale: trophyAnim }] }}>
              <MaterialCommunityIcons name="trophy" size={88} color="#eab308" />
            </Animated.View>
            <Text style={styles.completedTitle}>Harikasın!</Text>
            <Text style={styles.completedSubtitle}>
              {selectedCategory.id === "learn"
                ? "Tüm hayvanları başarıyla öğrendin!"
                : selectedCategory.id === "detective"
                ? "Bütün gizemli ipuçlarını başarıyla çözdün!"
                : `${selectedCategory.name} kategorisindeki tüm hayvanları doyurdun!`}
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
                <MaterialCommunityIcons name="view-grid" size={22} color="#4648d4" />
                <Text style={[styles.actionBtnText, { color: "#4648d4" }]}>
                  Kategoriler
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ) : selectedCategory.id === "learn" ? (
        /* Bilgi Modu */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx + 1} total={questions.length} />

          <TouchableOpacity
            style={styles.learnCard}
            activeOpacity={0.9}
            onPress={() => speakTurkish(currentLevel.infoText)}
          >
            <View style={styles.learnRow}>
              <Image
                source={currentLevel.animalImage || currentLevel.animal}
                style={styles.learnAnimalImage}
                resizeMode="contain"
              />
              <MaterialCommunityIcons name="heart" size={32} color="#ef4444" />
              <Image
                source={currentLevel.food}
                style={styles.learnFoodImage}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.learnTitle}>{currentLevel.name}</Text>
            <Text style={styles.learnInfoText}>{currentLevel.infoText}</Text>
            <Text style={styles.learnHintText}>(Dinlemek için dokun 🔊)</Text>
          </TouchableOpacity>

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
                <MaterialCommunityIcons name="arrow-left" size={20} color="#fff" />
                <Text style={styles.navButtonText}>Önceki</Text>
              </TouchableOpacity>
            ) : (
              <View style={{ width: 100 }} />
            )}

            <TouchableOpacity
              style={[styles.navButton, styles.nextNavButton]}
              activeOpacity={0.8}
              onPress={() => {
                SoundManager.playSound?.("tap");
                if (levelIdx + 1 >= questions.length) {
                  setIsCompleted(true);
                  SoundManager.playSound?.("win");
                  HapticHelper.celebration?.();
                  speakTurkish("Tebrikler! Bütün hayvanları öğrendin!");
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
              <MaterialCommunityIcons name="arrow-right" size={20} color="#fff" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.changeCatBtn}
            onPress={handleBackToCategories}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="arrow-left" size={16} color="#64748b" />
            <Text style={styles.changeCatText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      ) : selectedCategory.id === "detective" ? (
        /* 🔍 GİZEMLİ HAYVAN DEDEKTİFİ EKRANI */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />

          {/* İpuçları Paneli */}
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => speakTurkish(currentLevel.hintVoice)}
          >
            <Animated.View
              style={[
                styles.detectiveBoardCard,
                isAnswered && styles.detectiveBoardCardSolved,
                { transform: [{ scale: animalBounce }] },
              ]}
            >
              {isAnswered ? (
                <View style={styles.solvedWrapper}>
                  <Image
                    source={currentLevel.fullImage}
                    style={styles.solvedAnimalImage}
                    resizeMode="contain"
                  />
                  <Text style={styles.solvedText}>{currentLevel.name}!</Text>
                </View>
              ) : (
                <View style={{ width: "100%", alignItems: "center" }}>
                  <Text style={styles.detectiveTitle}>Bu ipuçları kime ait?</Text>
                  <View style={styles.cluesRow}>
                    {currentLevel.clues.map((clueImg, idx) => (
                      <View key={idx} style={styles.clueSlot}>
                        <Image
                          source={clueImg}
                          style={styles.clueImage}
                          resizeMode="contain"
                        />
                      </View>
                    ))}
                  </View>
                  <Text style={styles.detectiveHintNote}>(İpucu dinlemek için dokun 🔊)</Text>
                </View>
              )}
            </Animated.View>
          </TouchableOpacity>

          {/* Seçenek Hayvan Kartları */}
          <Animated.View
            style={[
              styles.optionsRow,
              { transform: [{ translateX: shakeAnim }] },
            ]}
          >
            {currentLevel.options.map((opt) => {
              const isWrong = wrongOptId === opt.id;
              const isMatch = isAnswered && selectedOptId === opt.id;

              return (
                <TouchableOpacity
                  key={opt.id}
                  activeOpacity={0.8}
                  onPress={() => handleSelectDetectiveOption(opt)}
                  style={[
                    styles.optionButton,
                    isWrong && styles.optionButtonWrong,
                    isMatch && styles.optionButtonCorrect,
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
            <MaterialCommunityIcons name="arrow-left" size={16} color="#64748b" />
            <Text style={styles.changeCatText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      ) : (
        /* Normal Besleme Modu */
        <View style={styles.gameContainer}>
          <ProgressBar current={levelIdx} total={questions.length} />

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() =>
              speakTurkish(`${currentLevel.animalName} ne yemeyi sever?`)
            }
          >
            <Animated.View
              style={[
                styles.animalCard,
                { transform: [{ scale: animalBounce }] },
              ]}
            >
              <Image
                source={currentLevel.animalImage}
                style={styles.animalImage}
                resizeMode="contain"
              />
              <Text style={styles.cardPromptText}>
                {currentLevel.animalName} ne yemeyi sever?
              </Text>
              <TouchableOpacity
                style={styles.cardSpeakHintBtn}
                onPress={() =>
                  speakTurkish(`${currentLevel.animalName} ne yemeyi sever?`)
                }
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

          {flyingFood && (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.flyingFoodContainer,
                {
                  transform: [
                    { translateX: flyAnim.x },
                    { translateY: flyAnim.y },
                    { scale: foodScale },
                  ],
                },
              ]}
            >
              <Image
                source={flyingFood.food}
                style={styles.flyingFoodImage}
                resizeMode="contain"
              />
            </Animated.View>
          )}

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
                  key={opt.id}
                  activeOpacity={0.8}
                  onPress={() => handleSelectFeedOption(opt, idx)}
                  style={[
                    styles.optionButton,
                    isWrong && styles.optionButtonWrong,
                  ]}
                >
                  <Image
                    source={opt.food}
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
            <MaterialCommunityIcons name="arrow-left" size={16} color="#64748b" />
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
  },
  categoryBannerName: {
    fontSize: 17,
    fontWeight: "900",
    color: "#1e293b",
    lineHeight: 22,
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
  learnCard: {
    width: width * 0.86,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 32,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 14,
  },
  learnRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    marginBottom: 16,
  },
  learnAnimalImage: {
    width: 110,
    height: 110,
  },
  learnFoodImage: {
    width: 80,
    height: 80,
  },
  learnTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#1e293b",
    marginBottom: 8,
  },
  learnInfoText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#334155",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 8,
  },
  learnHintText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#64748b",
  },
  learnNavigationRow: {
    flexDirection: "row",
    width: width * 0.88,
    justifyContent: "space-between",
    alignItems: "center",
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
    fontWeight: "800",
    color: "#fff",
  },
  detectiveBoardCard: {
    width: width * 0.88,
    minHeight: 210,
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderRadius: 28,
    borderWidth: 3,
    borderColor: "#8b5cf6",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    elevation: 7,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 10,
  },
  detectiveBoardCardSolved: {
    borderColor: "#10b981",
    backgroundColor: "#f0fdf4",
  },
  detectiveTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#1e293b",
    marginBottom: 12,
  },
  cluesRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    width: "100%",
    marginBottom: 10,
  },
  clueSlot: {
    width: 82,
    height: 82,
    borderRadius: 18,
    backgroundColor: "#f5f3ff",
    borderWidth: 2,
    borderColor: "#ddd6fe",
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    padding: 6,
  },
  clueImage: {
    width: "100%",
    height: "100%",
  },
  detectiveHintNote: {
    fontSize: 12,
    fontWeight: "800",
    color: "#8b5cf6",
  },
  solvedWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  solvedAnimalImage: {
    width: 140,
    height: 140,
    marginBottom: 6,
  },
  solvedText: {
    fontSize: 22,
    fontWeight: "900",
    color: "#10b981",
  },
  animalCard: {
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
  animalImage: {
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
  flyingFoodContainer: {
    position: "absolute",
    top: "42%",
    zIndex: 999,
  },
  flyingFoodImage: {
    width: 60,
    height: 60,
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

export default AnimalFeedScreen;