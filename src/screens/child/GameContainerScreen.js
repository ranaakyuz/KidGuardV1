// src/screens/child/GameContainerScreen.js
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Speech from "expo-speech";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  ImageBackground,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// 🎯 Doğru Yol: src/services/SoundManager
import SoundManager from "../../services/SoundManager";

const GameContainerScreen = ({
  navigation,
  route,
  title,
  score,
  children,
  backgroundImage,
}) => {
  const initialSeconds = route?.params?.remainingSeconds ?? null;
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const secondsLeftRef = useRef(initialSeconds);
  const timerRef = useRef(null);
  const navigatedRef = useRef(false);

  // 🔊 5 Dakika Uyarısı Bayrağı
  const hasSpoken5MinWarning = useRef(false);

  // ✨ Süre Rozeti Yanıp Sönme (Pulse) Animasyonu
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    secondsLeftRef.current = secondsLeft;
  }, [secondsLeft]);

  // Son 30 saniyede yanıp sönme animasyonu
  useEffect(() => {
    if (secondsLeft !== null && secondsLeft <= 30 && secondsLeft > 0) {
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
  }, [secondsLeft <= 30 && secondsLeft > 0]);

  // Ekrandan çıkıldığında sayacı ve Speech'i durdur (Tik-tak sesi lobide devam etsin diye kesilmez)
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      Speech.stop();
    };
  }, []);

  // ⏳ SÜRE SAYACI & OYUN İÇİ SES YÖNETİMİ
  useEffect(() => {
    if (initialSeconds === null) return;

    timerRef.current = setInterval(() => {
      const currentSec = secondsLeftRef.current;

      // 🔊 1. SON 5 DAKİKA KALA TTS UYARISI (300. Saniye)
      if (
        currentSec !== null &&
        currentSec === 300 &&
        !hasSpoken5MinWarning.current
      ) {
        hasSpoken5MinWarning.current = true;
        Speech.speak("Son beş dakikan kaldı, süremiz azalıyor!", {
          language: "tr-TR",
          pitch: 1.25,
          rate: 1.15,
        });
      }

      // 🔊 2. 20 SANİYE KALA TEK SEFER ÇAL (0'a kadar kesintisiz çalar)
      if (currentSec === 20) {
        SoundManager?.playSound?.("ticking");
      }

      // 🛑 SÜRE BİTTİĞİNDE UYKU MODUNA GEÇİŞ
      setSecondsLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }

          // 🛑 Süre bittiğinde sesi kesin olarak durdur
          SoundManager?.stopSound?.("ticking");

          if (!navigatedRef.current) {
            navigatedRef.current = true;
            navigation.navigate("SleepMode", {
              lockMode: route?.params?.lockMode || "math",
              kidId: route?.params?.kidId,
              isTimeExpired: true,
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [initialSeconds, navigation, route]);

  // Geri tuşuna basıldığında lobiye geçerken sesi kesmiyoruz; lobi kaldığı yerden devam ettirsin
  const handleGoBack = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    Speech.stop();
    navigation.goBack();
  };

  const formatTime = (secs) => {
    if (secs === null) return "--:--";
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const isLowTime = secondsLeft !== null && secondsLeft < 300;

  const content = (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.headerContainer}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleGoBack}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons name="arrow-left" size={26} color="#1e293b" />
        </TouchableOpacity>

        <View style={styles.centerGroup}>
          <Text style={styles.headerTitle} numberOfLines={2}>
            {title}
          </Text>

          <View style={styles.badgesRow}>
            {secondsLeft !== null && (
              <Animated.View
                style={[
                  styles.badge,
                  styles.timeBadge,
                  isLowTime && styles.timeBadgeDanger,
                  secondsLeft <= 30 && { opacity: pulseAnim },
                ]}
              >
                <MaterialCommunityIcons
                  name={isLowTime ? "timer-alert-outline" : "clock-outline"}
                  size={16}
                  color={isLowTime ? "#ef4444" : "#4648d4"}
                />
                <Text
                  style={[
                    styles.badgeText,
                    styles.timeText,
                    isLowTime && styles.timeTextDanger,
                  ]}
                >
                  {formatTime(secondsLeft)}
                </Text>
              </Animated.View>
            )}

            <View style={[styles.badge, styles.scoreBadge]}>
              <MaterialCommunityIcons name="star" size={17} color="#f59e0b" />
              <Text style={[styles.badgeText, styles.scoreText]}>
                {score ?? 0} Puan
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.gameBody}>{children}</View>
    </SafeAreaView>
  );

  return (
    <View style={styles.root}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />

      {backgroundImage ? (
        <ImageBackground
          source={backgroundImage}
          style={styles.fullBackground}
          resizeMode="cover"
        >
          {content}
        </ImageBackground>
      ) : (
        <View style={[styles.fullBackground, styles.defaultBackground]}>
          {content}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#000000",
  },
  fullBackground: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  defaultBackground: {
    backgroundColor: "#f8fafc",
  },
  safeArea: {
    flex: 1,
    backgroundColor: "transparent",
  },
  headerContainer: {
    width: "100%",
    paddingTop: 6,
    paddingBottom: 8,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  backButton: {
    position: "absolute",
    left: 16,
    top: 6,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 6,
    zIndex: 10,
  },
  centerGroup: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 64,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#1e293b",
    letterSpacing: -0.3,
    textAlign: "center",
    lineHeight: 26,
    textShadowColor: "rgba(255, 255, 255, 0.8)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  badgesRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 6,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: "900",
  },
  timeBadge: {
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
  },
  timeBadgeDanger: {
    borderColor: "#fca5a5",
    backgroundColor: "#fef2f2",
  },
  timeText: {
    color: "#4648d4",
  },
  timeTextDanger: {
    color: "#ef4444",
  },
  scoreBadge: {
    borderWidth: 1.5,
    borderColor: "#fde68a",
  },
  scoreText: {
    color: "#b45309",
  },
  gameBody: {
    flex: 1,
  },
});

export default GameContainerScreen;
