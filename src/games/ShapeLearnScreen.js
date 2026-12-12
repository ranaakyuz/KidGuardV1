// src/games/ShapeLearnScreen.js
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
import Svg, { Path } from "react-native-svg";
import { auth, db } from "../api/firebaseConfig";
import { saveModuleScore } from "../api/gameScoreService";
import { ConfettiExplosion } from "../components/Confetti";
import GameContainerScreen from "../screens/child/GameContainerScreen";
import HapticHelper from "../services/hapticHelper";
import SoundManager from "../services/SoundManager";
import {
  BG_MENU,
  CATEGORIES,
  DICE_COLORS,
  DICE_SHAPES,
  generateQuestionsForCategory,
} from "./shapeLearnData";

let Speech = null;
try {
  Speech = require("expo-speech");
} catch (e) {
  console.log("expo-speech hazır değil");
}

let speechTimeoutRef = null;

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

  const runSpeech = () => {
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

  if (delay > 0) {
    speechTimeoutRef = setTimeout(runSpeech, delay);
  } else {
    runSpeech();
  }
};

const { width } = Dimensions.get("window");

// -------------------------------------------------------------
// 🎈 GENEL SÜRÜKLENEBİLİR PARÇA (Modül 2 İçin)
// -------------------------------------------------------------
const DraggableShapeBlock = ({
  item,
  getDropTargets,
  onDrop,
  imageSource,
  style,
}) => {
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
          if (typeof HapticHelper?.light === "function") HapticHelper.light();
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

        const targets = getDropTargets ? getDropTargets() : [];
        let hitTarget = null;
        let minDistance = 9999;

        for (let i = 0; i < targets.length; i++) {
          const t = targets[i];
          if (t && t.centerX && t.centerY && !t.isOccupied) {
            const distance = Math.hypot(dropX - t.centerX, dropY - t.centerY);
            if (distance < 90 && distance < minDistance) {
              minDistance = distance;
              hitTarget = t;
            }
          }
        }

        if (hitTarget) {
          onDrop(
            item,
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
        style || styles.draggableBlockWrapper,
        {
          transform: pan.getTranslateTransform(),
          zIndex: isDragging.current ? 9999 : 1,
          elevation: isDragging.current ? 20 : 2,
        },
      ]}
    >
      <Image
        source={imageSource || item.block || item.image}
        style={styles.draggableBlockImg}
        resizeMode="contain"
      />
    </Animated.View>
  );
};

// -------------------------------------------------------------
// 🎲 SİHİRLİ ŞEKİL TABLOSU BİLEŞENİ (Seviyeli & Kompakt)
// -------------------------------------------------------------
const MagicShapeTableGame = ({ levelData, onRoundCompleted, onPointEarned }) => {
  const [gridItems, setGridItems] = useState(levelData?.grid || []);
  const [currentDice, setCurrentDice] = useState(null);
  const [isRolling, setIsRolling] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const lastColorIdRef = useRef(null);
  const diceRollTimerRef = useRef(null);

  const diceSpinAnim = useRef(new Animated.Value(0)).current;
  const shakeItemAnim = useRef(new Animated.Value(0)).current;
  const [shakeId, setShakeId] = useState(null);

  useEffect(() => {
    return () => {
      if (diceRollTimerRef.current) clearTimeout(diceRollTimerRef.current);
    };
  }, []);

  const rollDice = (currentGrid) => {
    setIsRolling(true);
    Vibration.vibrate(30);
    SoundManager.playSound?.("tap");

    const unpaintedShapes = [
      ...new Set(
        currentGrid
          .filter((item) => !item.isPainted)
          .map((item) => item.shapeId),
      ),
    ];

    if (unpaintedShapes.length === 0) {
      setIsFinished(true);
      return;
    }

    const pickedShapeId =
      unpaintedShapes[Math.floor(Math.random() * unpaintedShapes.length)];
    const shapeObj = DICE_SHAPES.find((s) => s.id === pickedShapeId);

    const availableColors = DICE_COLORS.filter(
      (c) => c.id !== lastColorIdRef.current,
    );
    const colorObj =
      availableColors[Math.floor(Math.random() * availableColors.length)] ||
      DICE_COLORS[0];
    lastColorIdRef.current = colorObj.id;

    diceSpinAnim.setValue(0);
    Animated.timing(diceSpinAnim, {
      toValue: 1,
      duration: 650,
      easing: Easing.out(Easing.back(1.5)),
      useNativeDriver: true,
    }).start(() => {
      setIsRolling(false);
      const newDice = { shape: shapeObj, color: colorObj };
      setCurrentDice(newDice);
      speakTurkish(`${colorObj.name} ${shapeObj.name}! Tablodan bul ve boya!`, 150);
    });
  };

  useEffect(() => {
    if (levelData?.grid && levelData.grid.length > 0) {
      setGridItems(levelData.grid);
      setIsFinished(false);
      lastColorIdRef.current = null;

      // ⏳ Giriş seslendirmesi tamamen bittikten sonra zar döner
      diceRollTimerRef.current = setTimeout(() => {
        rollDice(levelData.grid);
      }, 3800);

      return () => {
        if (diceRollTimerRef.current) clearTimeout(diceRollTimerRef.current);
      };
    }
  }, [levelData]);

  const handleCellPress = (cell) => {
    if (isRolling || isFinished || !currentDice) return;

    if (cell.isPainted) {
      speakTurkish("Bu şekil zaten boyandı!");
      return;
    }

    if (cell.shapeId === currentDice.shape.id) {
      Vibration.vibrate(35);
      HapticHelper.success?.();
      SoundManager.playSound?.("correct");
      onPointEarned?.(2);

      const nextGrid = gridItems.map((item) =>
        item.uid === cell.uid
          ? { ...item, isPainted: true, colorHex: currentDice.color.hex }
          : item,
      );
      setGridItems(nextGrid);

      const remainingOfThis = nextGrid.filter(
        (item) => item.shapeId === currentDice.shape.id && !item.isPainted,
      );

      const allDone = nextGrid.every((item) => item.isPainted);

      if (allDone) {
        setIsFinished(true);
        speakTurkish("Harika! Bütün tabloyu rengarenk tamamladın!", 100);
        diceRollTimerRef.current = setTimeout(() => onRoundCompleted?.(), 3600);
      } else if (remainingOfThis.length === 0) {
        setIsRolling(true);
        speakTurkish("Aferin! Bu şekiller bitti, zar tekrar atılıyor!", 100);
        diceRollTimerRef.current = setTimeout(() => rollDice(nextGrid), 3800);
      }
    } else {
      setShakeId(cell.uid);
      Vibration.vibrate([0, 50, 30, 50]);
      HapticHelper.error?.();
      SoundManager.playSound?.("wrong");

      const clickedShape = DICE_SHAPES.find((s) => s.id === cell.shapeId);
      speakTurkish(
        `Bu bir ${clickedShape.name}, biz ${currentDice.shape.name} arıyoruz!`,
      );

      Animated.sequence([
        Animated.timing(shakeItemAnim, {
          toValue: 8,
          duration: 45,
          useNativeDriver: true,
        }),
        Animated.timing(shakeItemAnim, {
          toValue: -8,
          duration: 45,
          useNativeDriver: true,
        }),
        Animated.timing(shakeItemAnim, {
          toValue: 6,
          duration: 45,
          useNativeDriver: true,
        }),
        Animated.timing(shakeItemAnim, {
          toValue: 0,
          duration: 45,
          useNativeDriver: true,
        }),
      ]).start(() => setShakeId(null));
    }
  };

  const spinInterpolation = diceSpinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "720deg"],
  });

  const columns = levelData?.columns || 4;
  const cellWidth = (width * 0.86 - (columns + 1) * 8) / columns;

  return (
    <View style={styles.diceGameContainer}>
      <View style={styles.diceHeaderCard}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => !isRolling && rollDice(gridItems)}
          style={styles.diceButtonWrapper}
        >
          <Animated.View
            style={[
              styles.diceCube,
              { transform: [{ rotate: spinInterpolation }] },
            ]}
          >
            {currentDice ? (
              <MaterialCommunityIcons
                name={currentDice.shape.filledIcon}
                size={30}
                color={currentDice.color.hex}
              />
            ) : (
              <MaterialCommunityIcons name="dice-6" size={30} color="#6366f1" />
            )}
          </Animated.View>
        </TouchableOpacity>

        <View style={styles.diceInstructionBox}>
          <Text style={styles.diceInstructionTitle}>
            {currentDice
              ? `${currentDice.color.name} ${currentDice.shape.name}`
              : "Zarı At!"}
          </Text>
          <Text style={styles.diceInstructionSub}>
            {currentDice ? "Bu şekli tabloda bul ve boya 👇" : "Zara dokun"}
          </Text>
        </View>
      </View>

      <View style={styles.tablePaper}>
        <View style={styles.gridTableContainer}>
          {gridItems.map((cell) => {
            const shapeDef = DICE_SHAPES.find((s) => s.id === cell.shapeId);
            const isShaking = shakeId === cell.uid;

            return (
              <TouchableOpacity
                key={cell.uid}
                activeOpacity={0.7}
                onPress={() => handleCellPress(cell)}
              >
                <Animated.View
                  style={[
                    styles.gridCell,
                    { width: cellWidth, height: cellWidth * 0.88 },
                    cell.isPainted && {
                      backgroundColor: cell.colorHex + "25",
                      borderColor: cell.colorHex,
                    },
                    isShaking && {
                      transform: [{ translateX: shakeItemAnim }],
                      borderColor: "#ef4444",
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={cell.isPainted ? shapeDef.filledIcon : shapeDef.icon}
                    size={Math.min(cellWidth * 0.52, 28)}
                    color={cell.isPainted ? cell.colorHex : "#64748b"}
                  />
                </Animated.View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};

// -------------------------------------------------------------
// 🏗️ MODÜL 5: ŞEKİL DEDEKTİFİ
// -------------------------------------------------------------
const BuildModuleGame = ({ model, onLevelCompleted, onPointEarned }) => {
  const [foundShapes, setFoundShapes] = useState(new Set());
  const [wrongShapes, setWrongShapes] = useState(new Set());
  const [isCompleted, setIsCompleted] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleShapePress = (shapeItem) => {
    if (isCompleted) return;

    if (wrongShapes.has(shapeItem.id)) {
      speakTurkish(`Bu bir ${shapeItem.name}, ama resimde yok!`);
      return;
    }

    const isRequired = model.requiredShapes.includes(shapeItem.id);

    if (isRequired) {
      if (foundShapes.has(shapeItem.id)) {
        speakTurkish(`Bu bir ${shapeItem.name}!`);
        return;
      }

      Vibration.vibrate(30);
      try {
        if (typeof HapticHelper?.success === "function") HapticHelper.success();
      } catch (e) {}
      try {
        if (typeof SoundManager?.playSound === "function")
          SoundManager.playSound("correct");
      } catch (e) {}

      if (typeof onPointEarned === "function") {
        onPointEarned(3);
      }

      speakTurkish(`Aferin, bu bir ${shapeItem.name}!`);

      const nextFound = new Set(foundShapes);
      nextFound.add(shapeItem.id);
      setFoundShapes(nextFound);

      if (nextFound.size >= model.requiredShapes.length) {
        setIsCompleted(true);
        Vibration.vibrate([0, 60, 40, 60]);
        try {
          if (typeof HapticHelper?.celebration === "function")
            HapticHelper.celebration();
        } catch (e) {}
        try {
          if (typeof SoundManager?.playSound === "function")
            SoundManager.playSound("win");
        } catch (e) {}

        speakTurkish("Tebrikler! Bütün şekilleri buldun!");

        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.12,
            duration: 220,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 4,
            useNativeDriver: true,
          }),
        ]).start();

        setTimeout(() => {
          if (Speech?.stop) Speech.stop();
          if (typeof onLevelCompleted === "function") {
            onLevelCompleted();
          }
        }, 2800);
      }
    } else {
      Vibration.vibrate([0, 50, 30, 50]);
      try {
        if (typeof HapticHelper?.error === "function") HapticHelper.error();
      } catch (e) {}
      try {
        if (typeof SoundManager?.playSound === "function")
          SoundManager.playSound("wrong");
      } catch (e) {}

      speakTurkish(`Bu bir ${shapeItem.name}, ama resimde yok!`);

      setWrongShapes((prev) => {
        const next = new Set(prev);
        next.add(shapeItem.id);
        return next;
      });
    }
  };

  return (
    <View style={styles.detectorContainer}>
      <View style={styles.instructionBanner}>
        <Text style={styles.instructionText}>{model.instruction}</Text>
      </View>

      <Animated.View
        style={[
          styles.detectorCenterCard,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <Image
          source={isCompleted ? model.completeImage : model.blueprintImage}
          style={[
            styles.detectorCenterImg,
            !isCompleted && styles.blueprintTint,
          ]}
          resizeMode="contain"
        />
        {isCompleted && (
          <View style={styles.detectorDoneBadge}>
            <Text style={styles.detectorDoneText}>✨ Harika Buldun! ✨</Text>
          </View>
        )}
      </Animated.View>

      <View style={styles.detectorPoolContainer}>
        <Text style={styles.poolTitle}>
          Resimde Gördüğün Şekillere Dokun 👇
        </Text>
        <View style={styles.detectorPoolGrid}>
          {model.pool.map((item) => {
            const isFound = foundShapes.has(item.id);
            const isWrong = wrongShapes.has(item.id);

            return (
              <TouchableOpacity
                key={`pool_${item.id}`}
                activeOpacity={0.7}
                onPress={() => handleShapePress(item)}
                style={[
                  styles.detectorPoolItem,
                  isFound && styles.detectorPoolItemFound,
                  isWrong && styles.detectorPoolItemWrong,
                ]}
              >
                <Image
                  source={item.image}
                  style={[
                    styles.detectorPoolItemImg,
                    isWrong && { opacity: 0.45 },
                  ]}
                  resizeMode="contain"
                />

                {isFound && (
                  <View style={styles.poolCheckmarkBadge}>
                    <MaterialCommunityIcons
                      name="check-bold"
                      size={16}
                      color="#fff"
                    />
                  </View>
                )}

                {isWrong && (
                  <View style={styles.poolWrongBadge}>
                    <MaterialCommunityIcons
                      name="close-thick"
                      size={14}
                      color="#fff"
                    />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};

// 🌟 İlerleme Çubuğu & Sayaç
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

// -------------------------------------------------------------
// 🎮 ANA EKRAN BİLEŞENİ
// -------------------------------------------------------------
const ShapeLearnScreen = ({ navigation, route }) => {
  const kidId = route?.params?.kidId || route?.params?.params?.kidId;

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [levelIdx, setLevelIdx] = useState(0);
  const [progressStep, setProgressStep] = useState(0);

  const [todayGameScore, setTodayGameScore] = useState(0);
  const [moduleDailyScores, setModuleDailyScores] = useState({});
  const [sessionEarned, setSessionEarned] = useState(0);

  const [isCompleted, setIsCompleted] = useState(false);
  const [showLiveConfetti, setShowLiveConfetti] = useState(false);

  const [wrongOptId, setWrongOptId] = useState(null);
  const [correctOptId, setCorrectOptId] = useState(null);

  const [matchedSlots, setMatchedSlots] = useState({});
  const [availableBlocks, setAvailableBlocks] = useState([]);
  const slotLayouts = useRef([]);
  const slotRefs = useRef([]);

  const [strokes, setStrokes] = useState([]);
  const [visitedPoints, setVisitedPoints] = useState(new Set());
  const [traceProgress, setTraceProgress] = useState(0);
  const [isTraceFinished, setIsTraceFinished] = useState(false);
  const traceCanvasSize = width * 0.82;

  const guidePulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (selectedCategory?.id === "trace") {
      Animated.loop(
        Animated.sequence([
          Animated.timing(guidePulseAnim, {
            toValue: 1.35,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(guidePulseAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    }
  }, [selectedCategory]);

  const sessionScoreRef = useRef(sessionEarned);
  useEffect(() => {
    sessionScoreRef.current = sessionEarned;
  }, [sessionEarned]);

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

          const shapeStats = data.gameStats?.shape_learn;
          if (shapeStats?.lastPlayedDate === todayStr) {
            setTodayGameScore(Number(shapeStats.todayScore) || 0);
            setModuleDailyScores(shapeStats.modules || {});
          } else {
            setTodayGameScore(0);
            setModuleDailyScores({});
          }
        }
      },
      (error) => {
        console.error("❌ [ShapeLearnScreen] Firestore Dinleme Hatası:", error);
      },
    );

    return () => unsubscribe();
  }, [kidId]);

  useEffect(() => {
    return () => {
      if (speechTimeoutRef) clearTimeout(speechTimeoutRef);
      if (Speech?.stop) Speech.stop();
    };
  }, []);

  const bounceAnim = useRef(new Animated.Value(1)).current;
  const heroBadgeAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const trophyAnim = useRef(new Animated.Value(0.4)).current;

  const currentLevel = questions[levelIdx];

  const addPointsAndSave = (pts) => {
    const updated = sessionScoreRef.current + pts;
    setSessionEarned(updated);
    if (kidId && selectedCategory?.id) {
      saveModuleScore(kidId, "shape_learn", selectedCategory.id, updated);
    }
  };

  // 🎯 Kılavuzlu ve Pürüzsüz Noktalar (Trace Modülü)
  const getShapeWaypoints = (shapeId, size) => {
    const center = size / 2;
    const points = [];

    if (shapeId === "circle") {
      const r = size * 0.28;
      for (let i = 0; i < 24; i++) {
        const angle = (i * 2 * Math.PI) / 24 - Math.PI / 2;
        points.push({
          x: center + r * Math.cos(angle),
          y: center + r * Math.sin(angle),
        });
      }
    } else if (shapeId === "square") {
      const half = size * 0.26;
      const step = (half * 2) / 6;
      for (let x = center - half; x <= center + half; x += step)
        points.push({ x, y: center - half });
      for (let y = center - half; y <= center + half; y += step)
        points.push({ x: center + half, y });
      for (let x = center + half; x >= center - half; x -= step)
        points.push({ x, y: center + half });
      for (let y = center - half; y >= center - half; y -= step)
        points.push({ x: center - half, y });
    } else if (shapeId === "triangle") {
      const top = { x: center, y: center - size * 0.26 };
      const right = { x: center + size * 0.29, y: center + size * 0.24 };
      const left = { x: center - size * 0.29, y: center + size * 0.24 };
      [0, 0.2, 0.4, 0.6, 0.8, 1.0].forEach((t) => {
        points.push({
          x: top.x + (right.x - top.x) * t,
          y: top.y + (right.y - top.y) * t,
        });
      });
      [0.2, 0.4, 0.6, 0.8, 1.0].forEach((t) => {
        points.push({
          x: right.x + (left.x - right.x) * t,
          y: right.y + (left.y - right.y) * t,
        });
      });
      [0.2, 0.4, 0.6, 0.8, 1.0].forEach((t) => {
        points.push({
          x: left.x + (top.x - left.x) * t,
          y: left.y + (top.y - left.y) * t,
        });
      });
    } else if (shapeId === "rectangle") {
      const hw = size * 0.32;
      const hh = size * 0.2;
      const stepX = (hw * 2) / 6;
      const stepY = (hh * 2) / 4;
      for (let x = center - hw; x <= center + hw; x += stepX)
        points.push({ x, y: center - hh });
      for (let y = center - hh; y <= center + hh; y += stepY)
        points.push({ x: center + hw, y });
      for (let x = center + hw; x >= center - hw; x -= stepX)
        points.push({ x, y: center + hh });
      for (let y = center + hh; y >= center - hh; y -= stepY)
        points.push({ x: center - hw, y });
    } else {
      const r = size * 0.28;
      for (let i = 0; i < 24; i++) {
        const angle = (i * 2 * Math.PI) / 24 - Math.PI / 2;
        points.push({
          x: center + r * Math.cos(angle),
          y: center + r * Math.sin(angle),
        });
      }
    }
    return points;
  };

  const strokesToSvgPath = (allStrokes) => {
    return allStrokes
      .map((stroke) => {
        if (!stroke || stroke.length < 2) return "";
        let d = `M ${stroke[0].x} ${stroke[0].y}`;
        for (let i = 1; i < stroke.length; i++) {
          d += ` L ${stroke[i].x} ${stroke[i].y}`;
        }
        return d;
      })
      .join(" ");
  };

  const handleTouchStart = (e) => {
    if (isTraceFinished) return;
    const { locationX, locationY } = e.nativeEvent;
    if (locationX !== undefined && locationY !== undefined) {
      setStrokes((prev) => [...prev, [{ x: locationX, y: locationY }]]);
    }
  };

  const handleTraceTouch = (evt) => {
    if (isTraceFinished || !currentLevel) return;

    const { locationX, locationY } = evt.nativeEvent;
    if (locationX === undefined || locationY === undefined) return;

    const waypoints = getShapeWaypoints(currentLevel.id, traceCanvasSize);

    let closestWp = null;
    let minDistance = 9999;
    let closestIdx = -1;

    waypoints.forEach((wp, idx) => {
      const dist = Math.hypot(locationX - wp.x, locationY - wp.y);
      if (dist < minDistance) {
        minDistance = dist;
        closestWp = wp;
        closestIdx = idx;
      }
    });

    const isSnapped = minDistance < 42;
    const targetPoint =
      isSnapped && closestWp
        ? { x: closestWp.x, y: closestWp.y }
        : { x: locationX, y: locationY };

    setStrokes((prev) => {
      if (prev.length === 0) return [[targetPoint]];
      const updated = [...prev];
      updated[updated.length - 1] = [
        ...updated[updated.length - 1],
        targetPoint,
      ];
      return updated;
    });

    if (isSnapped && closestIdx !== -1) {
      setVisitedPoints((prevSet) => {
        if (prevSet.has(closestIdx)) return prevSet;
        const newSet = new Set(prevSet);
        newSet.add(closestIdx);

        const progress = Math.min((newSet.size / waypoints.length) * 100, 100);
        setTraceProgress(progress);

        if (
          newSet.size >= Math.ceil(waypoints.length * 0.88) &&
          !isTraceFinished
        ) {
          setIsTraceFinished(true);

          addPointsAndSave(3);

          Vibration.vibrate([0, 50, 40, 50]);
          try {
            if (typeof HapticHelper?.celebration === "function")
              HapticHelper.celebration();
          } catch (e) {}
          try {
            if (typeof SoundManager?.playSound === "function")
              SoundManager.playSound("correct");
          } catch (e) {}
          speakTurkish("Aferin! Şekli harika çizdin!");

          setTimeout(() => handleRoundComplete(), 2800);
        }
        return newSet;
      });

      try {
        if (typeof HapticHelper?.light === "function") HapticHelper.light();
      } catch (e) {}
    }
  };

  const measureMatchSlots = () => {
    if (!currentLevel?.slots) return;
    slotLayouts.current = [];
    currentLevel.slots.forEach((s, idx) => {
      const ref = slotRefs.current[idx];
      if (ref) {
        ref.measureInWindow((x, y, w, h) => {
          if (w > 0 && h > 0) {
            slotLayouts.current[idx] = {
              id: s.id,
              x,
              y,
              width: w,
              height: h,
              centerX: x + w / 2,
              centerY: y + h / 2,
            };
          }
        });
      }
    });
  };

  useEffect(() => {
    if (!currentLevel) return;

    setWrongOptId(null);
    setCorrectOptId(null);

    if (selectedCategory?.id === "identify") {
      setProgressStep(levelIdx);
    }

    if (selectedCategory?.id === "dice_table") {
      setProgressStep(levelIdx);
    }

    if (selectedCategory?.id === "match") {
      setMatchedSlots({});
      setAvailableBlocks([...currentLevel.blocks]);
      slotRefs.current = currentLevel.slots.map(() => null);
      setProgressStep(levelIdx);
      setTimeout(() => measureMatchSlots(), 150);
      setTimeout(() => measureMatchSlots(), 450);
      speakTurkish(currentLevel.promptText, 350);
    }

    if (selectedCategory?.id === "trace") {
      setTraceProgress(0);
      setIsTraceFinished(false);
      setStrokes([]);
      setVisitedPoints(new Set());
      setProgressStep(levelIdx);
      speakTurkish(currentLevel.prompt, 400);
    }

    if (selectedCategory?.id === "explore") {
      setProgressStep(levelIdx);
      speakTurkish(currentLevel.promptText, 350);
    }

    if (selectedCategory?.id === "build") {
      setProgressStep(levelIdx);
      speakTurkish(currentLevel.instruction, 500);
    }
  }, [selectedCategory, levelIdx, questions]);

  const handleSelectCategory = (cat) => {
    Vibration.vibrate(30);
    try {
      if (typeof HapticHelper?.light === "function") HapticHelper.light();
    } catch (e) {}
    try {
      if (typeof SoundManager?.playSound === "function")
        SoundManager.playSound("tap");
    } catch (e) {}

    const priorScore = Number(moduleDailyScores[cat.id]) || 0;
    setSessionEarned(priorScore);

    const generated = generateQuestionsForCategory(cat.id);
    setQuestions(generated);
    setSelectedCategory(cat);
    setLevelIdx(0);
    setProgressStep(0);
    setIsCompleted(false);
    setShowLiveConfetti(false);
    setWrongOptId(null);
    setCorrectOptId(null);

    if (cat.id === "identify") {
      speakTurkish(generated[0]?.infoText || "Şekilleri tanıyalım!");
    } else if (cat.id === "dice_table") {
      speakTurkish("Sihirli Şekil Tablosu başladı! Zarı at ve boya!");
    }
  };

  const handleMatchDrop = (block, targetSlot, onWrong, onSuccess) => {
    if (block.id === targetSlot.id) {
      onSuccess?.();
      Vibration.vibrate(40);
      try {
        if (typeof HapticHelper?.success === "function") HapticHelper.success();
      } catch (e) {}
      try {
        if (typeof SoundManager?.playSound === "function")
          SoundManager.playSound("correct");
      } catch (e) {}

      addPointsAndSave(3);

      setMatchedSlots((prev) => {
        const next = { ...prev, [block.id]: true };
        if (Object.keys(next).length >= currentLevel.slots.length) {
          setTimeout(() => {
            handleRoundComplete();
          }, 800);
        }
        return next;
      });

      setAvailableBlocks((prev) => prev.filter((b) => b.id !== block.id));
    } else {
      Vibration.vibrate([0, 60, 40, 60]);
      try {
        if (typeof HapticHelper?.error === "function") HapticHelper.error();
      } catch (e) {}
      try {
        if (typeof SoundManager?.playSound === "function")
          SoundManager.playSound("wrong");
      } catch (e) {}
      onWrong?.();
    }
  };

  const handleExploreSelect = (opt) => {
    if (isCompleted || !currentLevel || correctOptId) return;

    if (opt.isCorrect) {
      setCorrectOptId(opt.id);
      setWrongOptId(null);

      Vibration.vibrate(40);
      try {
        if (typeof HapticHelper?.success === "function") HapticHelper.success();
      } catch (e) {}
      try {
        if (typeof SoundManager?.playSound === "function")
          SoundManager.playSound("correct");
      } catch (e) {}
      speakTurkish("Aferin!");

      Animated.sequence([
        Animated.timing(heroBadgeAnim, {
          toValue: 1.25,
          duration: 160,
          useNativeDriver: true,
        }),
        Animated.spring(heroBadgeAnim, {
          toValue: 1,
          friction: 3,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();

      addPointsAndSave(3);

      setTimeout(() => {
        handleRoundComplete();
      }, 950);
    } else {
      setWrongOptId(opt.id);
      setCorrectOptId(null);

      Vibration.vibrate([0, 60, 40, 60]);
      try {
        if (typeof HapticHelper?.error === "function") HapticHelper.error();
      } catch (e) {}
      try {
        if (typeof SoundManager?.playSound === "function")
          SoundManager.playSound("wrong");
      } catch (e) {}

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

  const handleRoundComplete = () => {
    if (levelIdx + 1 >= questions.length) {
      setProgressStep(questions.length);

      addPointsAndSave(5);

      setShowLiveConfetti(true);
      try {
        if (typeof SoundManager?.playSound === "function")
          SoundManager.playSound("win");
      } catch (e) {}
      Vibration.vibrate([0, 80, 50, 80]);
      try {
        if (typeof HapticHelper?.celebration === "function")
          HapticHelper.celebration();
      } catch (e) {}
      speakTurkish("Tebrikler! Oyunu tamamladın!", 250);

      setTimeout(() => {
        setIsCompleted(true);
        Animated.spring(trophyAnim, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }).start();
      }, 2800);
    } else {
      const next = levelIdx + 1;
      setLevelIdx(next);
      setProgressStep(next);
    }
  };

  const handleRestart = () => {
    if (selectedCategory) {
      if (Speech?.stop) Speech.stop();
      Vibration.vibrate(25);
      try {
        if (typeof SoundManager?.playSound === "function")
          SoundManager.playSound("tap");
      } catch (e) {}

      const priorScore = Number(moduleDailyScores[selectedCategory.id]) || 0;
      setSessionEarned(priorScore);

      const generated = generateQuestionsForCategory(selectedCategory.id);
      setQuestions(generated);
      setLevelIdx(0);
      setProgressStep(0);
      setIsCompleted(false);
      setShowLiveConfetti(false);
      setWrongOptId(null);
      setCorrectOptId(null);
      trophyAnim.setValue(0.4);
      heroBadgeAnim.setValue(1);
    }
  };

  const handleBackToMenu = () => {
    if (Speech?.stop) Speech.stop();
    Vibration.vibrate(25);
    try {
      if (typeof SoundManager?.playSound === "function")
        SoundManager.playSound("tap");
    } catch (e) {}

    setSelectedCategory(null);
    setQuestions([]);
    setLevelIdx(0);
    setProgressStep(0);
    setIsCompleted(false);
    setShowLiveConfetti(false);
    setWrongOptId(null);
    setCorrectOptId(null);
    trophyAnim.setValue(0.4);
    heroBadgeAnim.setValue(1);
  };

  return (
    <GameContainerScreen
      navigation={navigation}
      route={route}
      score={selectedCategory ? sessionEarned : todayGameScore}
      title={selectedCategory ? selectedCategory.name : "Şekilleri Öğreniyorum"}
      backgroundImage={selectedCategory ? selectedCategory.bg : BG_MENU}
    >
      {showLiveConfetti && <ConfettiExplosion />}

      {!selectedCategory ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.categoryMenuContainer}
        >
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => (
              <View
                key={cat.id}
                style={[
                  cat.isBanner
                    ? styles.categoryBannerCard
                    : styles.categoryCard,
                  { borderColor: cat.color },
                ]}
              >
                <TouchableOpacity
                  style={styles.catSpeakerBtn}
                  activeOpacity={0.7}
                  onPress={(e) => {
                    e.stopPropagation();
                    Vibration.vibrate(20);
                    try {
                      if (typeof SoundManager?.playSound === "function")
                        SoundManager.playSound("tap");
                    } catch (err) {}
                    speakTurkish(cat.speakText);
                  }}
                >
                  <MaterialCommunityIcons
                    name="volume-high"
                    size={18}
                    color={cat.color}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => handleSelectCategory(cat)}
                  style={
                    cat.isBanner
                      ? styles.categoryBannerInner
                      : styles.categoryCardInner
                  }
                >
                  <View
                    style={[
                      cat.isBanner
                        ? styles.catBannerIconWrapper
                        : styles.catIconWrapper,
                      { backgroundColor: cat.color + "25" },
                    ]}
                  >
                    <Image
                      source={cat.icon}
                      style={styles.catIconImg}
                      resizeMode="cover"
                    />
                  </View>
                  <Text
                    style={
                      cat.isBanner
                        ? styles.categoryBannerName
                        : styles.categoryName
                    }
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              </View>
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
              {selectedCategory.name} modülünü tamamladın!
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
                onPress={handleRestart}
              >
                <MaterialCommunityIcons name="reload" size={22} color="#fff" />
                <Text style={styles.actionBtnText}>Tekrar Oyna</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, styles.menuBtn]}
                onPress={handleBackToMenu}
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
      ) : selectedCategory.id === "identify" ? (
        <View style={styles.gameContainer}>
          <ProgressBar current={progressStep} total={questions.length} />

          <View style={styles.identifyCard}>
            <TouchableOpacity
              style={styles.identifyTopSection}
              activeOpacity={0.85}
              onPress={() => {
                Vibration.vibrate(25);
                try {
                  if (typeof SoundManager?.playSound === "function")
                    SoundManager.playSound("tap");
                } catch (e) {}
                Animated.sequence([
                  Animated.timing(bounceAnim, {
                    toValue: 1.2,
                    duration: 130,
                    useNativeDriver: true,
                  }),
                  Animated.spring(bounceAnim, {
                    toValue: 1,
                    friction: 3,
                    useNativeDriver: true,
                  }),
                ]).start();
                speakTurkish(currentLevel.infoText);
              }}
            >
              <Animated.Image
                source={currentLevel.image}
                style={[
                  styles.charImage,
                  { transform: [{ scale: bounceAnim }] },
                ]}
                resizeMode="contain"
              />
              <Text style={styles.charTitle}>{currentLevel.name}</Text>
              <Text style={styles.charInfo}>{currentLevel.infoText}</Text>
              <Text style={styles.touchHint}>
                (Tekrar dinlemek için dokun 🔊)
              </Text>
            </TouchableOpacity>

            <View style={styles.identifyDivider} />

            <View style={styles.identifyExamplesContainer}>
              <Text style={styles.identifyExamplesLabel}>
                Bu şekilde neler var?
              </Text>
              <View style={styles.identifyExamplesRow}>
                {currentLevel.examples?.map((ex, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.exampleShapeItemBtn}
                    activeOpacity={0.7}
                    onPress={() => {
                      Vibration.vibrate(20);
                      SoundManager.playSound?.("tap");
                      speakTurkish(`${currentLevel.name} ${ex.name}!`);
                    }}
                  >
                    <View style={styles.exampleShapeImgWrapper}>
                      <Image
                        source={ex.image}
                        style={styles.exampleShapeImg}
                        resizeMode="contain"
                      />
                    </View>
                    <Text style={styles.exampleShapeNameText}>{ex.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <View style={styles.navRow}>
            {levelIdx > 0 ? (
              <TouchableOpacity
                style={styles.navBtn}
                onPress={() => {
                  try {
                    if (typeof SoundManager?.playSound === "function")
                      SoundManager.playSound("tap");
                  } catch (e) {}
                  const prevIdx = levelIdx - 1;
                  setLevelIdx(prevIdx);
                  setProgressStep(prevIdx);
                  speakTurkish(questions[prevIdx].infoText);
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
                try {
                  if (typeof SoundManager?.playSound === "function")
                    SoundManager.playSound("tap");
                } catch (e) {}

                addPointsAndSave(3);

                if (levelIdx + 1 >= questions.length) {
                  handleRoundComplete();
                } else {
                  const nextIdx = levelIdx + 1;
                  setLevelIdx(nextIdx);
                  setProgressStep(nextIdx);
                  speakTurkish(questions[nextIdx].infoText, 150);
                }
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

          <TouchableOpacity
            style={styles.changeCatBtn}
            onPress={handleBackToMenu}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={16}
              color="#64748b"
            />
            <Text style={styles.changeCatText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      ) : selectedCategory.id === "dice_table" ? (
        <View style={styles.gameContainer}>
          <ProgressBar current={progressStep} total={questions.length} />

          {currentLevel && currentLevel.grid ? (
            <MagicShapeTableGame
              key={`dice_table_screen_${currentLevel.id}_${levelIdx}`}
              levelData={currentLevel}
              onPointEarned={(pts) => addPointsAndSave(pts)}
              onRoundCompleted={() => handleRoundComplete()}
            />
          ) : null}

          <TouchableOpacity
            style={styles.changeCatBtn}
            onPress={handleBackToMenu}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={16}
              color="#64748b"
            />
            <Text style={styles.changeCatText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      ) : selectedCategory.id === "match" ? (
        <View style={styles.gameContainer}>
          <ProgressBar current={progressStep} total={questions.length} />

          <View style={styles.instructionBanner}>
            <Text style={styles.instructionText}>
              {currentLevel.promptText}
            </Text>
          </View>

          <View style={styles.matchSlotsRow}>
            {currentLevel.slots.map((s, idx) => {
              const isMatched = !!matchedSlots[s.id];
              return (
                <View
                  key={s.id + idx}
                  ref={(el) => (slotRefs.current[idx] = el)}
                  collapsable={false}
                  onLayout={() => measureMatchSlots()}
                  style={[
                    styles.matchSlotTarget,
                    isMatched && styles.matchSlotTargetSuccess,
                    currentLevel.slots.length === 4 && {
                      width: (width - 64) / 4,
                      height: 86,
                    },
                  ]}
                >
                  <Image
                    source={isMatched ? s.block : s.slot}
                    style={styles.matchSlotImg}
                    resizeMode="contain"
                  />
                </View>
              );
            })}
          </View>

          <View style={styles.matchBlocksArea}>
            {availableBlocks.map((b) => (
              <DraggableShapeBlock
                key={b.id}
                item={b}
                getDropTargets={() => slotLayouts.current}
                onDrop={handleMatchDrop}
                imageSource={b.block}
              />
            ))}
          </View>

          <TouchableOpacity
            style={styles.changeCatBtn}
            onPress={handleBackToMenu}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={16}
              color="#64748b"
            />
            <Text style={styles.changeCatText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      ) : selectedCategory.id === "trace" ? (
        <View style={styles.gameContainer}>
          <ProgressBar current={progressStep} total={questions.length} />

          <View style={styles.instructionBanner}>
            <Text style={styles.instructionText}>{currentLevel.prompt}</Text>
          </View>

          <View
            style={[
              styles.traceCanvas,
              { width: traceCanvasSize, height: traceCanvasSize },
            ]}
            onStartShouldSetResponder={() => true}
            onMoveShouldSetResponder={() => true}
            onResponderTerminationRequest={() => false}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTraceTouch}
          >
            <Animated.Image
              source={
                isTraceFinished ? currentLevel.reward : currentLevel.guide
              }
              style={[
                styles.traceImage,
                isTraceFinished && styles.traceRewardPop,
              ]}
              resizeMode="contain"
              pointerEvents="none"
            />

            {!isTraceFinished &&
              traceProgress < 15 &&
              (() => {
                const waypoints = getShapeWaypoints(
                  currentLevel.id,
                  traceCanvasSize,
                );
                const startPt = waypoints[0];
                if (!startPt) return null;

                return (
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      styles.traceGuidePoint,
                      {
                        left: startPt.x - 14,
                        top: startPt.y - 14,
                        transform: [{ scale: guidePulseAnim }],
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="star"
                      size={20}
                      color="#f59e0b"
                    />
                  </Animated.View>
                );
              })()}

            {!isTraceFinished && strokes.length > 0 && (
              <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
                <Path
                  d={strokesToSvgPath(strokes)}
                  stroke="#ef4444"
                  strokeWidth={16}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  opacity={0.85}
                />
              </Svg>
            )}

            {!isTraceFinished && (
              <View style={styles.traceProgressBar} pointerEvents="none">
                <View
                  style={[
                    styles.traceProgressFill,
                    { width: `${traceProgress}%` },
                  ]}
                />
              </View>
            )}
          </View>

          <Text style={styles.traceHint}>
            {isTraceFinished
              ? "Tebrikler! Şekil bir çıkartmaya dönüştü! 🌟"
              : "Yıldızdan başla ve kesikli çizgileri takip et! 🔴"}
          </Text>

          <TouchableOpacity
            style={styles.changeCatBtn}
            onPress={handleBackToMenu}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={16}
              color="#64748b"
            />
            <Text style={styles.changeCatText}>Modül Değiştir</Text>
          </TouchableOpacity>
        </View>
      ) : selectedCategory.id === "explore" ? (
        <View style={styles.gameContainer}>
          <ProgressBar current={progressStep} total={questions.length} />

          <View style={styles.exploreHeroContainer}>
            <Animated.View
              style={[
                styles.exploreHeroBadge,
                { transform: [{ scale: heroBadgeAnim }] },
              ]}
            >
              <Image
                source={currentLevel.shapeImage}
                style={styles.exploreHeroImg}
                resizeMode="contain"
              />
            </Animated.View>
            <View style={styles.instructionBanner}>
              <Text style={styles.instructionText}>
                {currentLevel.promptText}
              </Text>
            </View>
          </View>

          <Animated.View
            style={[
              styles.optionsGrid,
              { transform: [{ translateX: shakeAnim }] },
            ]}
          >
            {currentLevel.options.map((opt, idx) => {
              const isWrong = wrongOptId === opt.id;
              const isCorrect = correctOptId === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id + idx}
                  activeOpacity={0.82}
                  onPress={() => handleExploreSelect(opt)}
                  style={[
                    styles.exploreCard,
                    isWrong && styles.exploreCardWrong,
                    isCorrect && styles.exploreCardCorrect,
                  ]}
                >
                  <View style={styles.exploreCardImgWrapper}>
                    <Image
                      source={opt.image}
                      style={styles.exploreImage}
                      resizeMode="contain"
                    />
                  </View>
                  <Text
                    style={[
                      styles.exploreName,
                      isCorrect && styles.exploreNameCorrect,
                    ]}
                  >
                    {opt.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </Animated.View>

          <TouchableOpacity
            style={styles.changeCatBtn}
            onPress={handleBackToMenu}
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
        <View style={styles.gameContainer}>
          <ProgressBar current={progressStep} total={questions.length} />

          <BuildModuleGame
            key={`build_module_screen_${currentLevel.id}`}
            model={currentLevel}
            onPointEarned={(pts) => addPointsAndSave(pts)}
            onLevelCompleted={() => handleRoundComplete()}
          />

          <TouchableOpacity
            style={styles.changeCatBtn}
            onPress={handleBackToMenu}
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
    overflow: "hidden",
  },
  categoryBannerCard: {
    width: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 24,
    borderWidth: 3,
    elevation: 6,
    marginBottom: 14,
    overflow: "hidden",
    position: "relative",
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
    overflow: "hidden",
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
    transform: [{ scale: 1.15 }],
  },
  categoryName: {
    fontSize: 15,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
  },
  categoryBannerName: {
    fontSize: 18,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
  },
  gameContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 4,
    paddingBottom: 30,
  },
  progressBarWrapper: {
    width: width * 0.82,
    alignItems: "center",
    marginVertical: 4,
  },
  progressBarTrack: {
    width: "100%",
    height: 16,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    justifyContent: "center",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#10b981",
    borderRadius: 10,
    position: "relative",
    justifyContent: "center",
  },
  progressBarStar: {
    position: "absolute",
    right: -12,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fde68a",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  counterBadge: {
    marginTop: 8,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    paddingHorizontal: 14,
    paddingVertical: 3,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    elevation: 2,
  },
  progressCounterText: {
    fontSize: 15,
    fontWeight: "900",
    color: "#1e293b",
    letterSpacing: 1,
    textAlign: "center",
  },
  instructionBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    maxWidth: width * 0.9,
    alignSelf: "center",
  },
  instructionText: {
    fontSize: 15,
    fontWeight: "900",
    color: "#1e293b",
    textAlign: "center",
  },
  exploreHeroContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
    marginBottom: 8,
    width: "100%",
  },
  exploreHeroBadge: {
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#e2e8f0",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    marginBottom: 8,
  },
  exploreHeroImg: {
    width: 78,
    height: 78,
  },
  identifyCard: {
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
  identifyTopSection: {
    alignItems: "center",
    width: "100%",
  },
  charImage: {
    width: 96,
    height: 96,
    marginBottom: 6,
  },
  charTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0f172a",
    marginBottom: 4,
  },
  charInfo: {
    fontSize: 14,
    fontWeight: "700",
    color: "#334155",
    textAlign: "center",
    lineHeight: 19,
    marginBottom: 4,
  },
  touchHint: {
    fontSize: 11,
    fontWeight: "800",
    color: "#64748b",
  },
  identifyDivider: {
    width: "90%",
    height: 1.5,
    backgroundColor: "#e2e8f0",
    marginVertical: 10,
  },
  identifyExamplesContainer: {
    width: "100%",
    alignItems: "center",
  },
  identifyExamplesLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: "#94a3b8",
    marginBottom: 8,
  },
  identifyExamplesRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    width: "100%",
  },
  exampleShapeItemBtn: {
    alignItems: "center",
    width: 76,
  },
  exampleShapeImgWrapper: {
    width: 58,
    height: 58,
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
  exampleShapeImg: {
    width: 44,
    height: 44,
  },
  exampleShapeNameText: {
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
    marginTop: 10,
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
  navBtnText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#fff",
  },
  diceGameContainer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  diceHeaderCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#06b6d4",
    marginBottom: 8,
    gap: 12,
    width: width * 0.86,
    elevation: 3,
  },
  diceButtonWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  diceCube: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#f8fafc",
    borderWidth: 2,
    borderColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  diceInstructionBox: {
    flex: 1,
    justifyContent: "center",
  },
  diceInstructionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#0f172a",
  },
  diceInstructionSub: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748b",
  },
  tablePaper: {
    width: width * 0.86,
    backgroundColor: "#ffffff",
    borderRadius: 22,
    borderWidth: 2.5,
    borderColor: "#cbd5e1",
    padding: 8,
    alignItems: "center",
    elevation: 4,
  },
  gridTableContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 6,
    width: "100%",
  },
  gridCell: {
    borderRadius: 12,
    backgroundColor: "#f8fafc",
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },
  matchSlotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    width: width * 0.92,
    minHeight: 115,
  },
  matchSlotTarget: {
    width: (width - 70) / 3,
    height: 98,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    borderWidth: 2,
    borderColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
    padding: 6,
  },
  matchSlotTargetSuccess: {
    borderColor: "#10b981",
    backgroundColor: "rgba(16, 185, 129, 0.15)",
    transform: [{ scale: 1.05 }],
  },
  matchSlotImg: {
    width: "88%",
    height: "88%",
  },
  matchBlocksArea: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    width: width * 0.9,
    minHeight: 115,
    zIndex: 50,
  },
  draggableBlockWrapper: {
    width: 68,
    height: 68,
    alignItems: "center",
    justifyContent: "center",
  },
  draggableBlockImg: {
    width: 62,
    height: 62,
  },
  traceCanvas: {
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    borderRadius: 30,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    position: "relative",
  },
  traceImage: {
    width: "80%",
    height: "80%",
  },
  traceRewardPop: {
    transform: [{ scale: 1.15 }],
  },
  traceGuidePoint: {
    position: "absolute",
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#fef3c7",
    borderWidth: 2,
    borderColor: "#f59e0b",
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    zIndex: 99,
  },
  traceProgressBar: {
    position: "absolute",
    bottom: 12,
    width: "80%",
    height: 10,
    backgroundColor: "#e2e8f0",
    borderRadius: 6,
    overflow: "hidden",
  },
  traceProgressFill: {
    height: "100%",
    backgroundColor: "#10b981",
  },
  traceHint: {
    fontSize: 13,
    fontWeight: "800",
    color: "#64748b",
  },
  optionsGrid: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    width: "100%",
    justifyContent: "center",
  },
  exploreCard: {
    width: (width - 60) / 3,
    height: 135,
    borderRadius: 24,
    backgroundColor: "#ffffff",
    borderWidth: 2.5,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 6,
    elevation: 4,
  },
  exploreCardImgWrapper: {
    width: 72,
    height: 72,
    alignItems: "center",
    justifyContent: "center",
  },
  exploreCardWrong: {
    borderColor: "#ef4444",
    backgroundColor: "#fee2e2",
  },
  exploreCardCorrect: {
    borderColor: "#10b981",
    backgroundColor: "#dcfce7",
    elevation: 8,
    shadowColor: "#10b981",
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    transform: [{ scale: 1.04 }],
  },
  exploreImage: {
    width: "100%",
    height: "100%",
  },
  exploreName: {
    fontSize: 13,
    fontWeight: "800",
    color: "#1e293b",
    textAlign: "center",
  },
  exploreNameCorrect: {
    color: "#047857",
    fontWeight: "900",
  },
  detectorContainer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  detectorCenterCard: {
    width: width * 0.86,
    height: 195,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 24,
    borderWidth: 3,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
    elevation: 4,
    position: "relative",
  },
  detectorCenterImg: {
    width: "82%",
    height: "82%",
  },
  blueprintTint: {
    opacity: 0.65,
  },
  detectorDoneBadge: {
    position: "absolute",
    bottom: -12,
    backgroundColor: "#10b981",
    paddingHorizontal: 16,
    paddingVertical: 5,
    borderRadius: 14,
    elevation: 4,
  },
  detectorDoneText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "900",
  },
  detectorPoolContainer: {
    width: width * 0.92,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    padding: 12,
    alignItems: "center",
  },
  poolTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#64748b",
    marginBottom: 8,
  },
  detectorPoolGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
  },
  detectorPoolItem: {
    width: 62,
    height: 62,
    backgroundColor: "#f8fafc",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  detectorPoolItemFound: {
    borderColor: "#10b981",
    backgroundColor: "#dcfce7",
  },
  detectorPoolItemWrong: {
    borderColor: "#ef4444",
    backgroundColor: "#fee2e2",
  },
  detectorPoolItemImg: {
    width: "75%",
    height: "75%",
  },
  poolCheckmarkBadge: {
    position: "absolute",
    top: -6,
    right: -6,
    backgroundColor: "#10b981",
    borderRadius: 12,
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  poolWrongBadge: {
    position: "absolute",
    top: -6,
    right: -6,
    backgroundColor: "#ef4444",
    borderRadius: 12,
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#fff",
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
    marginTop: 6,
    elevation: 2,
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

export default ShapeLearnScreen;