import React, { useEffect, useState, useRef } from "react";
import {
  Alert,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Circle, Svg } from "react-native-svg";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { auth, db } from "../../api/firebaseConfig";
import { useTheme } from "../../context/ThemeContext";
import { styles } from "./GameRules.style";

const PRESET_TIMES = [15, 30, 45, 60];

const GameRulesScreen = ({ navigation, route }) => {
  const { colors, isDark } = useTheme();
  const { kidId } = route.params || {};
  const insets = useSafeAreaInsets();

  const [selectedMinutes, setSelectedMinutes] = useState(15);
  const [dailyLimit, setDailyLimit] = useState(60);
  const [usedMinutesToday, setUsedMinutesToday] = useState(0);
  const [allowedModesCount, setAllowedModesCount] = useState(0);

  // Sonsuz re-render döngüsünü kesmek için kilit
  const isUpdatingRef = useRef(false);

  const remainingDailyMinutes = Math.max(dailyLimit - usedMinutesToday, 0);

  const syncSessionTimeToFirestore = async (mins) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !kidId) return;

    try {
      isUpdatingRef.current = true;
      const kidDocRef = doc(db, "users", currentUser.uid, "kids", kidId);
      await updateDoc(kidDocRef, { sessionLimitMinutes: mins });
    } catch (error) {
      console.log("Oturum süresi güncellenirken hata:", error);
    } finally {
      setTimeout(() => {
        isUpdatingRef.current = false;
      }, 500);
    }
  };

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser || !kidId) return;

    const kidDocRef = doc(db, "users", currentUser.uid, "kids", kidId);
    const unsubscribe = onSnapshot(kidDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const limit = data.dailyLimitMinutes ?? 60;
        const used = data.usedMinutesToday ?? 0;
        const currentRemaining = Math.max(limit - used, 0);

        setDailyLimit(limit);
        setUsedMinutesToday(used);

        const initialSession =
          data.sessionLimitMinutes ??
          (currentRemaining >= 15 ? 15 : currentRemaining);
        const validSession =
          currentRemaining > 0 ? Math.min(initialSession, currentRemaining) : 0;

        setSelectedMinutes(validSession);

        if (Array.isArray(data.allowedModes)) {
          setAllowedModesCount(data.allowedModes.length);
        }
      }
    });

    return () => unsubscribe();
  }, [kidId]);

  const handleAdjustTime = (step) => {
    if (remainingDailyMinutes <= 0 && step > 0) {
      Alert.alert(
        "Kota Doldu",
        "Çocuğunuz bugünkü toplam ekran süresi kotasını doldurmuştur."
      );
      return;
    }

    const maxAllowed = remainingDailyMinutes;
    const nextVal = Math.min(Math.max(selectedMinutes + step, 0), maxAllowed);

    if (selectedMinutes + step > maxAllowed && step > 0) {
      Alert.alert(
        "Günlük Limit Sınırı",
        `Bu oturum için en fazla kalan günlük süre (${maxAllowed} dk) seçilebilir.`
      );
    }

    setSelectedMinutes(nextVal);
    syncSessionTimeToFirestore(nextVal);
  };

  const handleSelectPreset = (mins) => {
    if (mins > remainingDailyMinutes) {
      Alert.alert(
        "Günlük Limit Aşımı",
        `Kalan günlük süre ${remainingDailyMinutes} dakikadır. Bu süreden daha uzun bir oturum başlatamazsınız.`
      );
      return;
    }
    setSelectedMinutes(mins);
    syncSessionTimeToFirestore(mins);
  };

  const CIRCLE_CIRCUMFERENCE = 628;
  const maxDisplayTime = Math.max(remainingDailyMinutes, 60);
  const strokeDashoffset =
    CIRCLE_CIRCUMFERENCE -
    (CIRCLE_CIRCUMFERENCE * Math.min(selectedMinutes, maxDisplayTime)) /
      maxDisplayTime;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["top", "bottom"]}
    >
      <StatusBar
        barStyle={colors.statusBar}
        backgroundColor={colors.background}
      />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={colors.primary}
          />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          Oturum Zamanlayıcı
        </Text>
        <MaterialCommunityIcons
          name="shield-check"
          size={24}
          color={colors.primary}
        />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.main,
          {
            backgroundColor: colors.background,
            paddingBottom: Math.max(insets.bottom, 20) + 70,
          },
        ]}
      >
        {/* Başlık ve Açıklama */}
        <View style={styles.welcomeSection}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            Oyun Süresini Belirleyin
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Bu oturum için geçerli olacak süreyi seçin
          </Text>
        </View>

        {/* Kalan Günlük Kota Kartı */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor:
              remainingDailyMinutes > 0
                ? isDark
                  ? "#141424"
                  : "#eff4ff"
                : isDark
                ? "rgba(239, 68, 68, 0.15)"
                : "#fee2e2",
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 16,
            marginBottom: 16,
            borderWidth: 1,
            borderColor:
              remainingDailyMinutes > 0
                ? isDark
                  ? "#2e2e48"
                  : "#dbeafe"
                : isDark
                ? "rgba(239, 68, 68, 0.4)"
                : "#fecaca",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <MaterialCommunityIcons
              name={
                remainingDailyMinutes > 0
                  ? "clock-check-outline"
                  : "clock-alert-outline"
              }
              size={20}
              color={remainingDailyMinutes > 0 ? colors.primary : colors.danger}
            />
            <Text
              style={{
                fontSize: 13,
                fontWeight: "600",
                color:
                  remainingDailyMinutes > 0
                    ? colors.textPrimary
                    : colors.danger,
              }}
            >
              Kalan Günlük Limit
            </Text>
          </View>
          <Text
            style={{
              fontSize: 14,
              fontWeight: "800",
              color: remainingDailyMinutes > 0 ? colors.primary : colors.danger,
            }}
          >
            {remainingDailyMinutes} dk / {dailyLimit} dk
          </Text>
        </View>

        {/* Dairesel Süre Seçici */}
        <View style={{ alignItems: "center", justifyContent: "center" }}>
          <View style={styles.sliderContainer}>
            <Svg width="240" height="240" viewBox="0 0 220 220">
              <Circle
                cx="110"
                cy="110"
                r="100"
                stroke={isDark ? "#1e1e2d" : "#eff4ff"}
                strokeWidth="12"
                fill="none"
              />
              <Circle
                cx="110"
                cy="110"
                r="100"
                stroke={
                  remainingDailyMinutes > 0 ? colors.primary : colors.danger
                }
                strokeWidth="16"
                strokeDasharray={CIRCLE_CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="none"
                transform="rotate(-90 110 110)"
              />
            </Svg>

            <View
              style={[
                styles.glassCircle,
                {
                  position: "absolute",
                  backgroundColor: isDark
                    ? "rgba(18, 18, 18, 0.95)"
                    : "rgba(255, 255, 255, 0.9)",
                  borderColor: colors.cardBorder,
                  borderWidth: 1,
                },
              ]}
            >
              <Text style={[styles.timeText, { color: colors.textPrimary }]}>
                {selectedMinutes}
              </Text>
              <Text style={[styles.timeUnit, { color: colors.textSecondary }]}>
                DAKİKA
              </Text>
            </View>
          </View>

          {/* ±1 dk İnce Ayar Butonları */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              marginTop: -6,
              marginBottom: 14,
              backgroundColor: colors.surface,
              paddingVertical: 4,
              paddingHorizontal: 12,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: colors.cardBorder,
            }}
          >
            <TouchableOpacity
              onPress={() => handleAdjustTime(-1)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={{
                backgroundColor: colors.primaryLight,
                width: 30,
                height: 30,
                borderRadius: 15,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <MaterialCommunityIcons
                name="minus"
                size={18}
                color={colors.primary}
              />
            </TouchableOpacity>

            <Text
              style={{ fontSize: 12, fontWeight: "700", color: colors.primary }}
            >
              ±1 dk
            </Text>

            <TouchableOpacity
              onPress={() => handleAdjustTime(1)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={{
                backgroundColor: colors.primaryLight,
                width: 30,
                height: 30,
                borderRadius: 15,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <MaterialCommunityIcons
                name="plus"
                size={18}
                color={colors.primary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Hazır Süre Butonları */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            gap: 8,
            marginBottom: 20,
          }}
        >
          {PRESET_TIMES.map((mins) => {
            const isActive = selectedMinutes === mins;
            const isExceeded = mins > remainingDailyMinutes;

            return (
              <TouchableOpacity
                key={mins}
                onPress={() => handleSelectPreset(mins)}
                disabled={isExceeded}
                style={[
                  styles.presetBadge,
                  {
                    paddingVertical: 6,
                    paddingHorizontal: 14,
                    minWidth: 54,
                    borderRadius: 20,
                    opacity: isExceeded ? 0.35 : 1,
                    backgroundColor: isExceeded
                      ? isDark
                        ? "#1a1a24"
                        : "#f1f5f9"
                      : isActive
                      ? colors.primary
                      : colors.surface,
                    borderColor: isActive ? colors.primary : colors.cardBorder,
                    borderWidth: 1,
                  },
                ]}
              >
                <Text
                  style={[
                    { fontSize: 13, fontWeight: "700" },
                    { color: isActive ? "#ffffff" : colors.textSecondary },
                  ]}
                >
                  {mins} dk
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* İzin Verilen Oyunları Seç Kartı */}
        <TouchableOpacity
          style={[
            styles.gameSelectCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.cardBorder,
              borderWidth: 1,
              marginTop: 6,
              marginBottom: 16,
            },
          ]}
          onPress={() => navigation.navigate("GameSelection", { kidId })}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View
              style={[
                styles.gameIconBox,
                { backgroundColor: isDark ? "#261b36" : "#f3e8ff" },
              ]}
            >
              <MaterialCommunityIcons
                name="controller-classic"
                size={28}
                color="#a855f7"
              />
            </View>
            <View>
              <Text
                style={{
                  fontWeight: "600",
                  fontSize: 16,
                  color: colors.textPrimary,
                }}
              >
                İzin Verilen Oyunları Seç
              </Text>
              <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                {allowedModesCount > 0
                  ? `${allowedModesCount} oyun etkinleştirildi`
                  : "Kısıtlamaları yönetin"}
              </Text>
            </View>
          </View>
          <MaterialCommunityIcons
            name="chevron-right"
            size={24}
            color={colors.textMuted}
          />
        </TouchableOpacity>

        {/* Ebeveyn Denetimi Rozeti */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 5,
            marginTop: 8,
            marginBottom: 20,
            opacity: 0.6,
          }}
        >
          <MaterialCommunityIcons
            name="lock"
            size={16}
            color={colors.textSecondary}
          />
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: colors.textSecondary,
            }}
          >
            EBEVEYN DENETİMİ AKTİF
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default GameRulesScreen;