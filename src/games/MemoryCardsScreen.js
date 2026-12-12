// src/games/MemoryCardsScreen.js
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
  BG_MEMORY_MENU,
  generateDeck,
  MEMORY_ASSETS,
  MEMORY_CATEGORIES,
  MODULE_LEVELS,
} from "./memoryGameData";

let Speech = null;
try {
  Speech = require("expo-speech");
} catch (e) {}

let speechTimeoutRef = null;
let levelPreviewTimerRef = null;
let levelTransitionTimerRef = null;

const stopAllSpeech = () => {
  if (speechTimeoutRef) {
    clearTimeout(speechTimeoutRef);
    speechTimeoutRef = null;
  }
  if (levelPreviewTimerRef) {
    clearTimeout(levelPreviewTimerRef);
    levelPreviewTimerRef = null;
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

// 3D Flip Animasyonlu Tekil Kart Bileşeni
const FlipCard = ({
  card,
  isOpen,
  isMatched,
  onPress,
  cardWidth,
  cardHeight,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(animatedValue, {
      toValue: isOpen || isMatched ? 180 : 0,
      friction: 8,
      tension: 10,
      useNativeDriver: true,
    }).start();
  }, [isOpen, isMatched]);

  const frontInterpolate = animatedValue.interpolate({
    inputRange: [0, 180],
    outputRange: ["0deg", "180deg"],
  });

  const backInterpolate = animatedValue.interpolate({
    inputRange: [0, 180],
    outputRange: ["180deg", "360deg"],
  });

  const frontAnimatedStyle = {
    transform: [{ rotateY: frontInterpolate }],
  };

  const backAnimatedStyle = {
    transform: [{ rotateY: backInterpolate }],
  };

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={onPress}
      style={[styles.cardAnchor, { width: cardWidth, height: cardHeight }]}
    >
      {/* Kartın Kapalı Yüzü (Card Back) */}
      <Animated.View
        style={[
          styles.cardFace,
          styles.cardBackFace,
          frontAnimatedStyle,
          { width: cardWidth, height: cardHeight },
        ]}
      >
        <Image
          source={MEMORY_ASSETS.ui.card_back}
          style={styles.cardBackImage}
          resizeMode="cover"
        />
      </Animated.View>

      {/* Kartın Açık Yüzü (Card Front) */}
      <Animated.View
        style={[
          styles.cardFace,
          styles.cardFrontFace,
          isMatched && styles.cardMatchedBorder,
          backAnimatedStyle,
          { width: cardWidth, height: cardHeight },
        ]}
      >
        <Image
          source={card.image}
          style={styles.cardObjectImage}
          resizeMode="contain"
        />
        {isMatched && (
          <View style={styles.matchedCheckBadge}>
            <MaterialCommunityIcons name="check-bold" size={14} color="#fff" />
          </View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

const MemoryCardsScreen = ({ navigation, route }) => {
  const kidId = route?.params?.kidId || route?.params?.params?.kidId;

  // Modül & Seviye Durumları
  const [selectedCategory, setSelectedCategory] = useState(null);
  const selectedCategoryRef = useRef(null);
  useEffect(() => {
    selectedCategoryRef.current = selectedCategory;
  }, [selectedCategory]);

  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);

  // Kart Destesi & Eşleşmeler
  const [cards, setCards] = useState([]);
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [matchedPairs, setMatchedPairs] = useState([]);
  const [isBusy, setIsBusy] = useState(false);

  // Odak Kalkanı (Modül 3 Kalkan Limiti)
  const [shields, setShields] = useState(6);

  // Puan & Tamamlanma
  const [todayGameScore, setTodayGameScore] = useState(0);
  const [moduleDailyScores, setModuleDailyScores] = useState({});
  const [sessionEarned, setSessionEarned] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const sessionScoreRef = useRef(sessionEarned);
  useEffect(() => {
    sessionScoreRef.current = sessionEarned;
  }, [sessionEarned]);

  const trophyAnim = useRef(new Animated.Value(0.4)).current;

  // Firestore Dinleyici
  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser || !kidId) return;

    const kidDocRef = doc(db, "users", currentUser.uid, "kids", kidId);
    const unsubscribe = onSnapshot(kidDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const now = new Date();
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

        const memStats = data.gameStats?.memoryCards;
        if (memStats?.lastPlayedDate === todayStr) {
          setTodayGameScore(Number(memStats.todayScore) || 0);
          setModuleDailyScores(memStats.modules || {});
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
      saveModuleScore(kidId, "memoryCards", selectedCategory.id, updated);
    }
  };

  // Seviye Başlatma
  const startLevel = (cat, lvlIndex) => {
    stopAllSpeech();
    setIsBusy(true);

    const levelConfig = MODULE_LEVELS[lvlIndex];
    const deck = generateDeck(cat.id, levelConfig);

    setCards(deck);
    setFlippedIndices([]);
    setMatchedPairs([]);
    if (cat.id === "focus_shield") {
      setShields(Math.max(4, levelConfig.pairCount + 2));
    }

    // Pedagojik Ön Gösterim: Konuşma yarıda kesilmeyecek şekilde 2.8 saniye göster
    const allIndices = deck.map((_, i) => i);
    setFlippedIndices(allIndices);

    speakTurkish(`${levelConfig.title}! Kartları hafızana kazı!`, 150);

    levelPreviewTimerRef = setTimeout(() => {
      if (!selectedCategoryRef.current) return;
      setFlippedIndices([]);
      setIsBusy(false);
    }, 2800);
  };

  // Kategori Seçimi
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

    startLevel(cat, 0);
  };

  // Kart Dokunma Mantığı
  const handleCardPress = (index) => {
    if (
      isBusy ||
      flippedIndices.includes(index) ||
      matchedPairs.includes(cards[index].pairId)
    ) {
      return;
    }

    Vibration.vibrate(20);
    HapticHelper.light?.();
    SoundManager.playSound?.("tap");

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    // İki kart açıldı mı?
    if (newFlipped.length === 2) {
      setIsBusy(true);
      const [firstIdx, secondIdx] = newFlipped;
      const cardA = cards[firstIdx];
      const cardB = cards[secondIdx];

      if (cardA.pairId === cardB.pairId) {
        // ✅ Eşleşme Başarılı!
        setTimeout(() => {
          if (!selectedCategoryRef.current) return;
          Vibration.vibrate(40);
          HapticHelper.success?.();
          SoundManager.playSound?.("correct");

          const nextMatched = [...matchedPairs, cardA.pairId];
          setMatchedPairs(nextMatched);
          setFlippedIndices([]);
          addPointsAndSave(3);

          const currentConfig = MODULE_LEVELS[currentLevelIdx];
          if (nextMatched.length === currentConfig.pairCount) {
            handleLevelComplete(cardA.speakMatch);
          } else {
            speakTurkish(cardA.speakMatch || "Doğru eşleşme!", 100);
            setIsBusy(false);
          }
        }, 500);
      } else {
        // ❌ Hatalı Eşleşme
        setTimeout(() => {
          if (!selectedCategoryRef.current) return;
          Vibration.vibrate([0, 50, 30, 50]);
          HapticHelper.error?.();
          SoundManager.playSound?.("wrong");

          // Modül 3 Kalkan Eksiltme
          if (selectedCategory.id === "focus_shield") {
            setShields((prev) => {
              const updated = prev - 1;
              if (updated <= 0) {
                speakTurkish(
                  "Kalkanların tükendi! Tekrar deneyelim mi?",
                  100
                );
                levelTransitionTimerRef = setTimeout(() => {
                  if (!selectedCategoryRef.current) return;
                  startLevel(selectedCategory, currentLevelIdx);
                }, 3200);
              }
              return Math.max(0, updated);
            });
          }

          setFlippedIndices([]);
          setIsBusy(false);
        }, 1000);
      }
    }
  };

  // Seviye Tamamlandığında Sonraki Seviyeye Geçiş
  const handleLevelComplete = (lastMatchSpeech) => {
    setIsBusy(true);
    addPointsAndSave(5);

    if (currentLevelIdx + 1 >= MODULE_LEVELS.length) {
      speakTurkish(
        `${lastMatchSpeech ? lastMatchSpeech + " " : ""}Tebrikler! Bütün hafıza aşamalarını başarıyla tamamladın!`,
        150
      );
      levelTransitionTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        setIsCompleted(true);
        Vibration.vibrate([0, 80, 50, 80]);
        SoundManager.playSound?.("win");
        HapticHelper.celebration?.();

        Animated.spring(trophyAnim, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }).start();
      }, 1800);
    } else {
      speakTurkish(
        `${lastMatchSpeech ? lastMatchSpeech + " " : ""}Harikasın! Bir sonraki aşamaya geçiyoruz!`,
        150
      );
      levelTransitionTimerRef = setTimeout(() => {
        if (!selectedCategoryRef.current) return;
        const nextIdx = currentLevelIdx + 1;
        setCurrentLevelIdx(nextIdx);
        startLevel(selectedCategory, nextIdx);
      }, 3600);
    }
  };

  const handleBackToMenu = () => {
    stopAllSpeech();
    Vibration.vibrate(20);
    SoundManager.playSound?.("tap");

    setIsBusy(false);
    setSelectedCategory(null);
    setCards([]);
    setFlippedIndices([]);
    setMatchedPairs([]);
    setIsCompleted(false);
  };

  // Kart Boyutlarını Dinamik Hesaplama
  const currentConfig = MODULE_LEVELS[currentLevelIdx] || MODULE_LEVELS[0];
  const cols = currentConfig.cols;
  const boardWidth = width * 0.92;
  const cardGap = 10;
  const cardWidth = (boardWidth - cardGap * (cols - 1)) / cols;
  const cardHeight = cardWidth * 1.25;

  return (
    <GameContainerScreen
      navigation={navigation}
      route={route}
      score={selectedCategory ? sessionEarned : todayGameScore}
      title={selectedCategory ? selectedCategory.name : "Hafıza Kartları"}
      backgroundImage={selectedCategory ? selectedCategory.bg : BG_MEMORY_MENU}
    >
      {!selectedCategory ? (
        /* 1. Menü Ekranı (Düzgün Geniş Kart Düzeni + Standart Ses İkonu) */
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.menuContainer}
        >
          <Text style={styles.menuTitle}>Bir Hafıza Modülü Seç!</Text>

          <View style={styles.catList}>
            {MEMORY_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.catRowCard, { borderColor: cat.color }]}
                activeOpacity={0.88}
                onPress={() => handleSelectCategory(cat)}
              >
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

                <View style={styles.catTextContent}>
                  <Text style={styles.catName}>{cat.name}</Text>
                  <Text style={styles.catSubtext}>{cat.speakText}</Text>
                </View>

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
            <Text style={styles.completedTitle}>İnanılmaz Bir Hafıza!</Text>
            <Text style={styles.completedSubtitle}>
              {selectedCategory.name} modülünün bütün aşamalarını bitirdin!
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
              <Text style={styles.actionBtnText}>Modüllere Dön</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        /* 3. Oyun Ekranı (Kademeli Grid) */
        <View style={styles.gameContainer}>
          {/* Üst Bar: Seviye Başlığı ve Odak Kalkanı */}
          <View style={styles.topHeaderBar}>
            <View style={styles.levelBadge}>
              <MaterialCommunityIcons
                name="lightning-bolt"
                size={18}
                color="#f59e0b"
              />
              <Text style={styles.levelBadgeText}>{currentConfig.title}</Text>
            </View>

            {selectedCategory.id === "focus_shield" && (
              <View style={styles.shieldRow}>
                {Array.from({ length: shields }).map((_, sIdx) => (
                  <Image
                    key={sIdx}
                    source={MEMORY_ASSETS.ui.shield}
                    style={styles.shieldMiniIcon}
                    resizeMode="contain"
                  />
                ))}
              </View>
            )}
          </View>

          {/* Kart Izgarası (Grid) */}
          <View
            style={[styles.gridContainer, { width: boardWidth, gap: cardGap }]}
          >
            {cards.map((card, idx) => {
              const isOpen = flippedIndices.includes(idx);
              const isMatched = matchedPairs.includes(card.pairId);

              return (
                <FlipCard
                  key={card.uniqueId}
                  card={card}
                  isOpen={isOpen}
                  isMatched={isMatched}
                  onPress={() => handleCardPress(idx)}
                  cardWidth={cardWidth}
                  cardHeight={cardHeight}
                />
              );
            })}
          </View>

          {/* Alt Bar: Modül Değiştir (Sola Oklu) */}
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
  catList: {
    width: "100%",
    gap: 14,
  },
  catRowCard: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: 24,
    borderWidth: 3,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    position: "relative",
  },
  cardSpeakerBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  catIconWrap: {
    width: 74,
    height: 74,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  catIconImg: { width: "85%", height: "85%" },
  catTextContent: {
    flex: 1,
    paddingRight: 32,
  },
  catName: {
    fontSize: 18,
    fontWeight: "900",
    color: "#1e293b",
    marginBottom: 4,
  },
  catSubtext: {
    fontSize: 13,
    fontWeight: "700",
    color: "#64748b",
    lineHeight: 18,
  },

  gameContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
  },
  topHeaderBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: width * 0.92,
    marginBottom: 8,
  },
  levelBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    gap: 6,
    elevation: 2,
  },
  levelBadgeText: { fontSize: 14, fontWeight: "900", color: "#1e293b" },
  shieldRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  shieldMiniIcon: { width: 28, height: 28 },

  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: "auto",
  },
  cardAnchor: {
    position: "relative",
  },
  cardFace: {
    position: "absolute",
    top: 0,
    left: 0,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backfaceVisibility: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  cardBackFace: {
    backgroundColor: "#ffffff",
    overflow: "hidden",
  },
  cardBackImage: {
    width: "100%",
    height: "100%",
  },
  cardFrontFace: {
    backgroundColor: "#ffffff",
    borderWidth: 2.5,
    borderColor: "#e2e8f0",
    padding: 8,
  },
  cardMatchedBorder: {
    borderColor: "#10b981",
    backgroundColor: "#ecfdf5",
  },
  cardObjectImage: {
    width: "82%",
    height: "82%",
  },
  matchedCheckBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "#10b981",
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },

  backBtnWide: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    marginTop: 10,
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

export default MemoryCardsScreen;