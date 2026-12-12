// src/screens/child/SecurityOverlay.js
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as NavigationBar from "expo-navigation-bar";
import { doc, getDoc, increment, updateDoc } from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  BackHandler,
  PanResponder,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../api/firebaseConfig";
import { PARENT_AVATAR_MAP } from "../../constants/avatar";
import { useTheme } from "../../context/ThemeContext";
import { unlockKiosk } from "../../utils/kioskManager";
import { styles } from "./SecurityOverlay.style";

const formatDateStr = (d) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const SecurityOverlay = ({ navigation, route }) => {
  const { colors, isDark } = useTheme();

  const kidId = route.params?.kidId;
  const initialType = route.params?.type || route.params?.lockMode || "math";
  const initialPin = route.params?.pinCode
    ? String(route.params.pinCode).padStart(4, "0")
    : "1234";
  const initialPattern = route.params?.patternPath || [1, 2, 3, 4];
  const isTimeUp = Boolean(route.params?.isTimeExpired);

  // 🎯 GameArena'dan aktarılan kalan saniye
  const remainingSeconds = route.params?.remainingSeconds ?? null;

  const [type, setType] = useState(initialType);
  const [expectedPin, setExpectedPin] = useState(initialPin);
  const [expectedPattern, setExpectedPattern] = useState(initialPattern);

  const [parentAvatarKey, setParentAvatarKey] = useState("guardian-shield");

  const [input, setInput] = useState("");
  const [activePattern, setActivePattern] = useState([]);
  const isUnlockingRef = useRef(false);

  const [scrollEnabled, setScrollEnabled] = useState(true);
  const gridContainerRef = useRef(null);
  const gridBounds = useRef({ x: 0, y: 0, width: 0, height: 0 });

  useEffect(() => {
    const fetchSecurityData = async () => {
      const user = auth.currentUser;
      if (!user) return;

      try {
        const userDocSnap = await getDoc(doc(db, "users", user.uid));
        if (userDocSnap.exists()) {
          const userData = userDocSnap.data();
          if (userData.parentAvatar) {
            setParentAvatarKey(userData.parentAvatar);
          }
        }

        if (kidId) {
          const kidDocSnap = await getDoc(
            doc(db, "users", user.uid, "kids", kidId),
          );
          if (kidDocSnap.exists()) {
            const data = kidDocSnap.data();
            if (data.lockMode) setType(data.lockMode);
            if (data.pinCode !== undefined && data.pinCode !== null) {
              setExpectedPin(String(data.pinCode).padStart(4, "0"));
            }
            if (Array.isArray(data.patternPath)) {
              setExpectedPattern(data.patternPath);
            }
          }
        }
      } catch (e) {
        console.log("Güvenlik verileri çekilemedi:", e);
      }
    };

    fetchSecurityData();
  }, [kidId]);

  const [mathProblem, setMathProblem] = useState({
    num1: 14,
    num2: 9,
    answer: "23",
  });

  useEffect(() => {
    if (type === "math") {
      const n1 = Math.floor(Math.random() * 12) + 11;
      const n2 = Math.floor(Math.random() * 8) + 6;
      setMathProblem({
        num1: n1,
        num2: n2,
        answer: String(n1 + n2),
      });
    }
  }, [type]);

  useEffect(() => {
    const backAction = () => {
      if (!isTimeUp) {
        navigation.goBack();
        return true;
      }
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction,
    );
    return () => backHandler.remove();
  }, [isTimeUp, navigation]);

  const updateGridBounds = () => {
    if (gridContainerRef.current) {
      gridContainerRef.current.measureInWindow((x, y, width, height) => {
        if (width && height) {
          gridBounds.current = { x, y, width, height };
        }
      });
    }
  };

  const handleTouchCoordinate = (touchX, touchY) => {
    const { x, y, width, height } = gridBounds.current;
    if (!width || !height) return;

    const localX = touchX - x;
    const localY = touchY - y;

    if (localX < 0 || localX > width || localY < 0 || localY > height) return;

    const colWidth = width / 3;
    const rowHeight = height / 3;

    const col = Math.floor(localX / colWidth);
    const row = Math.floor(localY / rowHeight);

    if (col >= 0 && col < 3 && row >= 0 && row < 3) {
      const dotId = row * 3 + col + 1;
      setActivePattern((prev) =>
        prev.includes(dotId) ? prev : [...prev, dotId],
      );
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        setScrollEnabled(false);
        updateGridBounds();
        handleTouchCoordinate(evt.nativeEvent.pageX, evt.nativeEvent.pageY);
      },
      onPanResponderMove: (evt) => {
        handleTouchCoordinate(evt.nativeEvent.pageX, evt.nativeEvent.pageY);
      },
      onPanResponderRelease: () => {
        setScrollEnabled(true);
      },
      onPanResponderTerminate: () => {
        setScrollEnabled(true);
      },
    }),
  ).current;

  const handlePress = (num) => {
    const targetLength =
      type === "math" ? String(mathProblem.answer).length : 4;
    if (input.length < targetLength) {
      setInput((prev) => prev + String(num));
    }
  };

  // 🎯 SÜREYİ VE KİOSK KİLİDİNİ ÇÖZÜP DASHBOARD'A GÜVENLİ DÖNÜŞ
  const backToDashboard = async () => {
    if (isUnlockingRef.current) return;
    isUnlockingRef.current = true;

    try {
      StatusBar.setHidden(false, "none");
      if (Platform.OS === "android") {
        NavigationBar.setVisibilityAsync("visible").catch(() => {});
      }

      // 1. Kiosk kilidini kaldır
      await unlockKiosk();

      // 2. Kalan süreyi ve harcanan süreyi Firestore'a kesin olarak işle
      const currentUser = auth.currentUser;
      if (currentUser && kidId && remainingSeconds !== null) {
        const kidDocRef = doc(db, "users", currentUser.uid, "kids", kidId);
        const kidSnap = await getDoc(kidDocRef);

        if (kidSnap.exists()) {
          const kidData = kidSnap.data();
          const todayStr = formatDateStr(new Date());

          const currentSessionMinutes = kidData.sessionLimitMinutes ?? 15;
          const leftMins = Math.max(0, Math.floor(remainingSeconds / 60));
          const elapsedMins = Math.max(0, currentSessionMinutes - leftMins);

          if (elapsedMins > 0) {
            const isSameDay = kidData.lastPlayedDate === todayStr;

            if (isSameDay) {
              await updateDoc(kidDocRef, {
                usedMinutesToday: increment(elapsedMins),
                [`dailyHistory.${todayStr}`]: increment(elapsedMins),
                sessionLimitMinutes: leftMins,
                lastPlayedDate: todayStr,
              });
            } else {
              await updateDoc(kidDocRef, {
                usedMinutesToday: elapsedMins,
                [`dailyHistory.${todayStr}`]: increment(elapsedMins),
                sessionLimitMinutes: leftMins,
                lastPlayedDate: todayStr,
              });
            }
          }
        }
      }

      // 3. Dashboard'a güvenli geçiş
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: "Dashboard", params: { isParentAuthSuccess: true, unlockedAlert: true } }],
        }),
      );
    } catch (error) {
      console.log("Dashboard yönlendirme hatası:", error);
      navigation.navigate("Dashboard", {
        isParentAuthSuccess: true,
        unlockedAlert: true,
      });
    }
  };

  const handleReturnToGame = () => {
    if (!isTimeUp) {
      navigation.goBack();
    }
  };

  useEffect(() => {
    if (isUnlockingRef.current) return;

    if (type === "pin" && input.length === 4) {
      const formattedExpected = String(expectedPin).trim().padStart(4, "0");
      const formattedInput = input.trim();

      if (formattedInput === formattedExpected) {
        backToDashboard();
      } else {
        Alert.alert("Hata", "Yanlış PIN!", [
          { text: "Tamam", onPress: () => setInput("") },
        ]);
      }
    }

    const expectedAnswer = String(mathProblem.answer).trim();
    if (type === "math" && input.length >= expectedAnswer.length) {
      if (input.trim() === expectedAnswer) {
        backToDashboard();
      } else {
        Alert.alert("Hata", "Yanlış Cevap!", [
          { text: "Tamam", onPress: () => setInput("") },
        ]);
      }
    }
  }, [input, type, mathProblem, expectedPin]);

  useEffect(() => {
    if (isUnlockingRef.current || type !== "pattern") return;

    if (activePattern.length > 0 && scrollEnabled) {
      const isMatch =
        activePattern.length === expectedPattern.length &&
        activePattern.every((val, index) => val === expectedPattern[index]);

      if (isMatch) {
        const timer = setTimeout(() => backToDashboard(), 200);
        return () => clearTimeout(timer);
      } else if (activePattern.length >= 4) {
        Alert.alert("Hata", "Çizilen desen eşleşmedi!", [
          { text: "Tekrar Dene", onPress: () => setActivePattern([]) },
        ]);
      } else {
        setActivePattern([]);
      }
    }
  }, [activePattern, scrollEnabled, type, expectedPattern]);

  const rawParentAvatar =
    PARENT_AVATAR_MAP?.[parentAvatarKey] ||
    PARENT_AVATAR_MAP?.["guardian-shield"] ||
    Object.values(PARENT_AVATAR_MAP || {})[0] ||
    {};

  const activeParentAvatar = {
    icon: rawParentAvatar.icon || "shield-account",
    color: rawParentAvatar.color || colors.primary || "#4648d4",
    bg: rawParentAvatar.bg || (isDark ? "#1e1e2d" : "#eff4ff"),
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <StatusBar
        barStyle={colors.statusBar}
        backgroundColor={colors.background}
      />
      <View
        style={[
          styles.blurOverlay,
          {
            backgroundColor: isDark
              ? "rgba(0,0,0,0.85)"
              : "rgba(255,255,255,0.7)",
          },
        ]}
      />

      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        bounces={false}
        scrollEnabled={scrollEnabled}
      >
        <View style={styles.header}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
              KidGuard
            </Text>
            <MaterialCommunityIcons
              name="shield-check"
              size={24}
              color={colors.primary}
            />
          </View>
        </View>

        <View style={styles.main}>
          <View
            style={[
              styles.robotContainer,
              {
                width: 90,
                height: 90,
                borderRadius: 45,
                borderWidth: 3,
                borderColor: activeParentAvatar.color,
                backgroundColor: isDark ? "#1e1e2d" : activeParentAvatar.bg,
                justifyContent: "center",
                alignItems: "center",
              },
            ]}
          >
            <MaterialCommunityIcons
              name={activeParentAvatar.icon}
              size={50}
              color={activeParentAvatar.color}
            />
          </View>

          <Text style={[styles.title, { color: colors.textPrimary }]}>
            Ebeveyn Doğrulaması
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Uygulamadan çıkmak için kilidi tamamlayın.
          </Text>

          <View
            style={[
              styles.glassCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.cardBorder,
                borderWidth: 1,
              },
            ]}
          >
            {type === "math" ? (
              <View style={{ width: "100%", alignItems: "center" }}>
                <View
                  style={[
                    styles.mathBox,
                    {
                      flexDirection: "row",
                      justifyContent: "center",
                      alignItems: "center",
                      paddingHorizontal: 16,
                      minWidth: "85%",
                      backgroundColor: isDark ? "#1a1a28" : "#eff4ff",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.mathText,
                      {
                        fontSize: 22,
                        textAlign: "center",
                        color: colors.textPrimary,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {mathProblem.num1} + {mathProblem.num2} = ?
                  </Text>
                </View>
                <View
                  style={{
                    backgroundColor: colors.surfaceVariant,
                    paddingHorizontal: 30,
                    paddingVertical: 10,
                    borderRadius: 15,
                    borderWidth: 1,
                    borderColor: colors.cardBorder,
                    minWidth: 100,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 24,
                      fontWeight: "800",
                      color: colors.primary,
                    }}
                  >
                    {input || "--"}
                  </Text>
                </View>
              </View>
            ) : type === "pin" ? (
              <View style={styles.pinSlots}>
                {[0, 1, 2, 3].map((i) => (
                  <View
                    key={i}
                    style={[
                      styles.pinSlot,
                      {
                        borderColor: colors.cardBorder,
                        backgroundColor: colors.surfaceVariant,
                      },
                      input.length > i && [
                        styles.pinSlotFilled,
                        {
                          backgroundColor: colors.primary,
                          borderColor: colors.primary,
                        },
                      ],
                      input.length === i && {
                        borderColor: colors.primary,
                        borderWidth: 2,
                      },
                    ]}
                  />
                ))}
              </View>
            ) : (
              <View
                ref={gridContainerRef}
                onLayout={updateGridBounds}
                style={styles.patternGrid}
                {...panResponder.panHandlers}
              >
                {[
                  [1, 2, 3],
                  [4, 5, 6],
                  [7, 8, 9],
                ].map((row, rIdx) => (
                  <View key={rIdx} style={styles.row}>
                    {row.map((id) => (
                      <View key={id} style={styles.dotWrapper}>
                        <View
                          style={[
                            styles.patternDot,
                            { backgroundColor: isDark ? "#334155" : "#cbd5e1" },
                            activePattern.includes(id) && [
                              styles.patternDotActive,
                              {
                                backgroundColor: colors.primary,
                                borderColor: colors.primaryLight,
                              },
                            ],
                          ]}
                        />
                      </View>
                    ))}
                  </View>
                ))}
              </View>
            )}
          </View>

          {(type === "math" || type === "pin") && (
            <View style={styles.keypad}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, "empty", 0, "delete"].map(
                (key, index) => {
                  if (key === "empty") {
                    return (
                      <View
                        key={index}
                        style={[
                          styles.key,
                          {
                            backgroundColor: "transparent",
                            elevation: 0,
                            shadowOpacity: 0,
                          },
                        ]}
                      />
                    );
                  }

                  if (key === "delete") {
                    return (
                      <TouchableOpacity
                        key={index}
                        activeOpacity={0.7}
                        style={[
                          styles.key,
                          {
                            backgroundColor: "transparent",
                            elevation: 0,
                            shadowOpacity: 0,
                          },
                        ]}
                        onPress={() => setInput((prev) => prev.slice(0, -1))}
                      >
                        <MaterialCommunityIcons
                          name="backspace-outline"
                          size={28}
                          color={colors.textSecondary}
                        />
                      </TouchableOpacity>
                    );
                  }

                  return (
                    <TouchableOpacity
                      key={index}
                      activeOpacity={0.7}
                      style={[
                        styles.key,
                        {
                          backgroundColor: colors.surface,
                          borderColor: colors.cardBorder,
                          borderWidth: 1,
                        },
                      ]}
                      onPress={() => handlePress(key)}
                    >
                      <Text
                        style={[styles.keyText, { color: colors.textPrimary }]}
                      >
                        {key}
                      </Text>
                    </TouchableOpacity>
                  );
                },
              )}
            </View>
          )}

          <View style={styles.statusActionArea}>
            <View style={styles.statusControl}>
              <TouchableOpacity
                onPress={handleReturnToGame}
                disabled={isTimeUp}
                style={[
                  styles.statusButton,
                  {
                    backgroundColor: isTimeUp
                      ? isDark
                        ? "#27272a"
                        : "#cbd5e1"
                      : "#4CAF50",
                    opacity: isTimeUp ? 0.6 : 1,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name="play"
                  size={30}
                  color={isTimeUp ? colors.textMuted : "#fff"}
                />
              </TouchableOpacity>
              <Text
                style={[
                  styles.statusLabel,
                  { color: isTimeUp ? colors.textMuted : "#4CAF50" },
                ]}
              >
                Devam Et
              </Text>
            </View>

            <View style={styles.statusControl}>
              <View
                style={[
                  styles.statusButton,
                  {
                    backgroundColor: isTimeUp
                      ? colors.danger
                      : isDark
                        ? "#27272a"
                        : "#e2e8f0",
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name={isTimeUp ? "timer-off" : "timer-outline"}
                  size={30}
                  color={isTimeUp ? "#ffffff" : colors.textMuted}
                />
              </View>
              <Text
                style={[
                  styles.statusLabel,
                  {
                    color: isTimeUp ? colors.danger : colors.textMuted,
                    fontWeight: isTimeUp ? "700" : "500",
                  },
                ]}
              >
                {isTimeUp ? "Süre Doldu" : "Vaktin Var"}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SecurityOverlay;