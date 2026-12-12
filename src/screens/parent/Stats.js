import { MaterialCommunityIcons } from "@expo/vector-icons";
import { collection, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Circle,
  Line,
  Polygon,
  Svg,
  Text as SvgText,
  TSpan,
} from "react-native-svg";
import { getChildPedagogicalAnalysis } from "../../api/aiService";
import { auth, db } from "../../api/firebaseConfig";
import { AVATAR_MAP, getAvatarSource } from "../../constants/avatar";
import { useTheme } from "../../context/ThemeContext";
import { styles } from "./Stats.style";

// 🎯 Liderlik, Rozet Bileşenleri ve Rozet Motoru
import LeaderboardCard from "../../components/LeaderboardCard";
import BadgesGrid from "../../components/BadgesGrid";
import { checkAndAwardBadges } from "../../api/badgeService";

const GAME_DETAILS = {
  // --- GÖRSEL DİKKAT ---
  shadow_match: {
    name: "Gölge Eşleştirme",
    category: "GÖRSEL DİKKAT",
    tag: "DİKKAT +12",
    icon: require("../../../assets/games/shadow_match/icon.png"),
    tagColor: "#17cd8d",
    tagBg: "#defbeb",
  },
  memory_game: {
    name: "Hafıza Kartları",
    category: "GÖRSEL DİKKAT",
    tag: "HAFIZA +10",
    icon: require("../../../assets/games/memory_game/ui/icon_main.png"),
    tagColor: "#17cd8d",
    tagBg: "#defbeb",
  },
  shape_learn: {
    name: "Şekilleri Öğreniyorum",
    category: "GÖRSEL DİKKAT",
    tag: "GEOMETRİ +10",
    icon: require("../../../assets/games/shape_learn/ui/icon_main.png"),
    tagColor: "#17cd8d",
    tagBg: "#defbeb",
  },

  // --- MANTIK & KODLAMA ---
  block_coding: {
    name: "Blok Kodlama",
    category: "MANTIK",
    tag: "KODLAMA +15",
    icon: require("../../../assets/games/block_coding/icons/main_badge.png"),
    tagColor: "#4a45f2",
    tagBg: "#eff6ff",
  },
  scale_balance: {
    name: "Dengeleme",
    category: "MANTIK",
    tag: "DENGE +10",
    icon: require("../../../assets/games/scale_balance/ui/badge_main.png"),
    tagColor: "#4a45f2",
    tagBg: "#eff6ff",
  },
  pattern_game: {
    name: "Sıradaki Nesne Ne?",
    category: "MANTIK",
    tag: "ÖRÜNTÜ +10",
    icon: require("../../../assets/games/pattern_game/ui/icon_main.png"),
    tagColor: "#4a45f2",
    tagBg: "#eff6ff",
  },
  math_village: {
    name: "Matematik Köyü",
    category: "MANTIK",
    tag: "MATEMATİK +12",
    icon: require("../../../assets/games/math_village/ui/badge_main.png"),
    tagColor: "#4a45f2",
    tagBg: "#eff6ff",
  },

  // --- ERKEN ÖĞRENME ---
  number_learn: {
    name: "Sayıları Öğreniyorum",
    category: "ERKEN ÖĞRENME",
    tag: "SAYILAR +10",
    icon: require("../../../assets/games/number_learn/ui/icon_main.png"),
    tagColor: "#f53a0b",
    tagBg: "#fce9e8",
  },
  color_world: {
    name: "Renklerin Dünyası",
    category: "ERKEN ÖĞRENME",
    tag: "RENKLER +10",
    icon: require("../../../assets/games/color_world/icons/icon_main.png"),
    tagColor: "#f53a0b",
    tagBg: "#fce9e8",
  },
  opposites: {
    name: "Zıt Kavramlar",
    category: "ERKEN ÖĞRENME",
    tag: "KAVRAM +10",
    icon: require("../../../assets/games/opposites/ui/icon_main_badge.png"),
    tagColor: "#f53a0b",
    tagBg: "#fce9e8",
  },

  // --- DOĞA & ÇEVRE ---
  animal_feed: {
    name: "Hayvanlar Alemi",
    category: "DOĞA & YAŞAM",
    tag: "HAYVANLAR +10",
    icon: require("../../../assets/games/animal_feed/ui/main_icon.png"),
    tagColor: "#06770a",
    tagBg: "#ecfdf5",
  },
  waste_sorting: {
    name: "Atık Sınıflandırma",
    category: "DOĞA & YAŞAM",
    tag: "GERİ DÖNÜŞÜM +10",
    icon: require("../../../assets/games/waste_sorting/ui/icon_main.png"),
    tagColor: "#06770a",
    tagBg: "#ecfdf5",
  },
  seasons: {
    name: "Mevsimler",
    category: "DOĞA & YAŞAM",
    tag: "MEVSİMLER +10",
    icon: require("../../../assets/games/seasons/ui/icon_main.jpeg"),
    tagColor: "#06770a",
    tagBg: "#ecfdf5",
  },

  // --- SOSYAL & DUYGU ---
  emotion_face: {
    name: "Duygularımız",
    category: "SOSYAL & DUYGU",
    tag: "EMPATİ +10",
    icon: require("../../../assets/games/emotion_face/ui/badge_main.png"),
    tagColor: "#922994",
    tagBg: "#fadaf9",
  },
  community_helpers: {
    name: "Topluluk Yardımcıları",
    category: "SOSYAL & DUYGU",
    tag: "MESLEKLER +10",
    icon: require("../../../assets/games/community_helpers/icon_badge.png"),
    tagColor: "#922994",
    tagBg: "#fadaf9",
  },
};

const StatsScreen = ({ navigation }) => {
  const { colors, isDark } = useTheme();

  const [kids, setKids] = useState([]);
  const [selectedKid, setSelectedKid] = useState(null);
  const [loading, setLoading] = useState(true);

  const [aiInsight, setAiInsight] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      setLoading(false);
      return;
    }

    const kidsCollectionRef = collection(db, "users", currentUser.uid, "kids");
    const unsubscribe = onSnapshot(
      kidsCollectionRef,
      (snapshot) => {
        const fetchedKids = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));

        setKids(fetchedKids);

        if (fetchedKids.length > 0) {
          setSelectedKid((prev) => {
            const match = fetchedKids.find((k) => k.id === prev?.id);
            return match || fetchedKids[0];
          });

          // Mevcut puanı olan tüm çocukların rozetlerini geriye dönük tara ve aktif et
          fetchedKids.forEach((kid) => {
            checkAndAwardBadges(kid.id);
          });
        } else {
          setSelectedKid(null);
        }
        setLoading(false);
      },
      (error) => {
        console.log("Stats veri çekme hatası:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const dayLabels = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
  const now = new Date();
  const dailyQuota = Number(selectedKid?.dailyLimitMinutes) || 60;
  const dailyHistory = selectedKid?.dailyHistory || {};

  const curYear = now.getFullYear();
  const curMonth = String(now.getMonth() + 1).padStart(2, "0");
  const curDateNum = String(now.getDate()).padStart(2, "0");
  const todayKey = `${curYear}-${curMonth}-${curDateNum}`;

  const currentDayIndex = (now.getDay() + 6) % 7;
  const mondayDate = new Date(now);
  mondayDate.setDate(now.getDate() - currentDayIndex);

  const currentWeekDays = dayLabels.map((label, index) => {
    const d = new Date(mondayDate);
    d.setDate(mondayDate.getDate() + index);

    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dayNum = String(d.getDate()).padStart(2, "0");
    const dateKey = `${y}-${m}-${dayNum}`;

    return {
      dateKey,
      dayLabel: label,
      isToday: dateKey === todayKey,
      isFutureDay: index > currentDayIndex,
    };
  });

  const usedToday =
    selectedKid?.lastPlayedDate === todayKey
      ? Number(dailyHistory[todayKey] ?? selectedKid?.usedMinutesToday) || 0
      : Number(dailyHistory[todayKey]) || 0;

  const barHeights = currentWeekDays.map((item) => {
    if (item.isFutureDay) return 4;
    const minutes =
      Number(dailyHistory[item.dateKey]) || (item.isToday ? usedToday : 0);

    if (minutes <= 0) return 4;
    return Math.min(8 + Math.round((minutes / dailyQuota) * 92), 100);
  });

  // 🎯 6 Eksenli Pedagojik Beceri Hesaplama (Eşit Taban + Oyun Kazanımları)
  const rawSkills = selectedKid?.skills || {};
  const kidInterests = selectedKid?.interests || [];

  const getBaseValue = (type) => {
    // 1. Tüm çocuklar için eşit başlangıç tabanı
    let base = 15;

    // 2. İlgi alanı seçilmişse yalnızca küçük (+5) bir başlangıç eğilimi ekle
    if (type === "logic" && kidInterests.includes("Math")) base += 5;
    if (type === "creativity" && kidInterests.includes("Art")) base += 5;
    if (type === "reflexes" && kidInterests.includes("Space")) base += 5;
    if (type === "language" && kidInterests.includes("Story")) base += 5;
    if (type === "social" && kidInterests.includes("Nature")) base += 5;

    // 3. Oyun seanslarından kazanılan gerçek beceri puanını ekle (0–100 aralığında sınırla)
    const earnedSkill = Number(rawSkills[type]) || 0;
    return Math.min(100, base + earnedSkill);
  };

  const calcScore = (rawVal) => {
    const clamped = Math.max(0, Math.min(100, rawVal));
    return 0.25 + (clamped / 100) * 0.75;
  };

  const scoreLogic = calcScore(getBaseValue("logic"));
  const scoreCreativity = calcScore(getBaseValue("creativity"));
  const scoreReflexes = calcScore(getBaseValue("reflexes"));
  const scoreLanguage = calcScore(getBaseValue("language"));
  const scoreSocial = calcScore(getBaseValue("social"));
  const scoreProblemSolving = calcScore(getBaseValue("problemSolving"));

  const currentRadarScores = {
    logic: getBaseValue("logic"),
    creativity: getBaseValue("creativity"),
    reflexes: getBaseValue("reflexes"),
    language: getBaseValue("language"),
    social: getBaseValue("social"),
    problemSolving: getBaseValue("problemSolving"),
  };

  const skills = [
    { label: "Mantık", score: scoreLogic, angle: -Math.PI / 2 },
    { label: "Yaratıcılık", score: scoreCreativity, angle: -Math.PI / 6 },
    { label: "Refleks", score: scoreReflexes, angle: Math.PI / 6 },
    { label: "Dil", score: scoreLanguage, angle: Math.PI / 2 },
    { label: "Sosyal", score: scoreSocial, angle: (5 * Math.PI) / 6 },
    {
      label: "Problem Çözme",
      score: scoreProblemSolving,
      angle: (-5 * Math.PI) / 6,
    },
  ];

  const centerX = 125;
  const centerY = 105;
  const maxR = 60;

  const polygonPointsArray = skills.map((s) => {
    const r = maxR * s.score;
    const x = centerX + r * Math.cos(s.angle);
    const y = centerY + r * Math.sin(s.angle);
    return { x, y };
  });

  const polygonPointsStr = polygonPointsArray
    .map((p) => `${p.x},${p.y}`)
    .join(" ");

  const gridLevels = [0.55, 0.95];

  useEffect(() => {
    if (!selectedKid) return;

    let isMounted = true;
    setLoadingAi(true);

    getChildPedagogicalAnalysis({
      name: selectedKid.name,
      age: selectedKid.age,
      usedMinutes: usedToday,
      dailyQuota: dailyQuota,
      radarScores: currentRadarScores,
      interests: selectedKid.interests,
      allowedModes: selectedKid.allowedModes,
    })
      .then((insightText) => {
        if (isMounted) {
          setAiInsight(insightText);
          setLoadingAi(false);
        }
      })
      .catch((error) => {
        console.log("Pedagojik analiz yükleme hatası:", error);
        if (isMounted) setLoadingAi(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedKid?.id, usedToday, selectedKid?.allowedModes, JSON.stringify(currentRadarScores)]);

  const activeGames = (selectedKid?.allowedModes || [])
    .map((modeId) => ({ id: modeId, ...GAME_DETAILS[modeId] }))
    .filter((g) => !!g.name);

  if (loading) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          { backgroundColor: colors.background, justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colors.statusBar} backgroundColor={colors.background} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Gelişim Analizleri</Text>
        <MaterialCommunityIcons name="shield-check" size={24} color={colors.primary} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { backgroundColor: colors.background }]}
      >
        {/* 1. Çocuk Seçici */}
        {kids.length === 0 ? (
          <View
            style={{
              backgroundColor: colors.surface,
              padding: 16,
              borderRadius: 16,
              alignItems: "center",
              marginBottom: 20,
              borderWidth: 1,
              borderColor: colors.cardBorder,
            }}
          >
            <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
              Kayıtlı çocuk profili bulunamadı.
            </Text>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.childSelectorScroll}
            contentContainerStyle={{ gap: 10, paddingHorizontal: 2 }}
          >
            {kids.map((kid) => {
              const isSelected = selectedKid?.id === kid.id;
              const avatarConfig =
                AVATAR_MAP[kid.avatar] || AVATAR_MAP["lion"];

              return (
                <TouchableOpacity
                  key={kid.id}
                  onPress={() => setSelectedKid(kid)}
                  style={[
                    styles.childCard,
                    {
                      backgroundColor: isSelected
                        ? (isDark ? "#1e1e2d" : "#eff4ff")
                        : colors.surface,
                      borderColor: isSelected ? colors.primary : colors.cardBorder,
                      borderWidth: isSelected ? 2 : 1,
                      minWidth: 120,
                    },
                  ]}
                >
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: isDark ? "#27273a" : (avatarConfig?.bg || "#eff4ff"),
                      overflow: "hidden",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Image
                      source={getAvatarSource(kid.avatar)}
                      style={{ width: "100%", height: "100%" }}
                      resizeMode="cover"
                    />
                  </View>
                  <View>
                    <Text
                      style={{
                        fontWeight: "700",
                        color: isSelected ? colors.textPrimary : colors.textSecondary,
                        fontSize: 13,
                      }}
                    >
                      {kid.name}, {kid.age || 5} Yaş
                    </Text>
                    {isSelected && (
                      <Text
                        style={{
                          fontSize: 9,
                          color: colors.primary,
                          fontWeight: "800",
                        }}
                      >
                        GÖRÜNTÜLENİYOR
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        {selectedKid && (
          <>
            {/* 2. Süre Analizi Kartı */}
            <View
              style={[
                styles.analyticsCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.cardBorder,
                  borderWidth: 1,
                },
              ]}
            >
              <View style={styles.graphHeader}>
                <View>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: "700",
                      color: colors.textPrimary,
                    }}
                  >
                    Oyun Süresi
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                    Haftalık ekran süresi takibi
                  </Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: "800",
                      color: colors.primary,
                    }}
                  >
                    {usedToday} dk
                  </Text>
                  <Text style={{ fontSize: 11, color: colors.textSecondary }}>
                    / {dailyQuota} dk
                  </Text>
                </View>
              </View>

              {/* Çubuk Grafiği */}
              <View style={styles.barContainer}>
                {currentWeekDays.map((item, index) => (
                  <View key={item.dateKey} style={styles.barColumn}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: barHeights[index],
                          backgroundColor: item.isToday
                            ? colors.primary
                            : item.isFutureDay
                            ? (isDark ? "#1e1e24" : "#f1f5f9")
                            : (isDark ? "#2e2e38" : "#cbd5e1"),
                        },
                      ]}
                    />
                    <Text
                      style={{
                        fontSize: 10,
                        color: item.isToday
                          ? colors.primary
                          : item.isFutureDay
                          ? (isDark ? "#3f3f46" : "#cbd5e1")
                          : colors.textMuted,
                        fontWeight: item.isToday ? "800" : "600",
                      }}
                    >
                      {item.dayLabel}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* 3. AI Öğrenme Profili (Radar Grafiği + YZ Pedagojik Analizi) */}
            <View
              style={[
                styles.analyticsCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.cardBorder,
                  borderWidth: 1,
                  marginBottom: 16,
                  paddingVertical: 16,
                },
              ]}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 6,
                }}
              >
                <Text
                  style={{ fontSize: 17, fontWeight: "700", color: colors.textPrimary }}
                >
                  YZ Öğrenme Profili
                </Text>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
                >
                  <MaterialCommunityIcons
                    name="auto-fix"
                    size={16}
                    color={colors.primary}
                  />
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "700",
                      color: colors.primary,
                    }}
                  >
                    Dinamik Yetenek
                  </Text>
                </View>
              </View>

              {/* 6 Eksenli SVG Radar Alanı */}
              <View
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  width: "100%",
                  marginVertical: 4,
                }}
              >
                <Svg width="270" height="225" viewBox="0 0 245 210">
                  {gridLevels.map((lvl, lIdx) => {
                    const gridPts = skills
                      .map((s) => {
                        const r = maxR * lvl;
                        return `${centerX + r * Math.cos(s.angle)},${centerY + r * Math.sin(s.angle)}`;
                      })
                      .join(" ");
                    return (
                      <Polygon
                        key={lIdx}
                        points={gridPts}
                        fill="none"
                        stroke={isDark ? "#27273a" : "#e2e8f0"}
                        strokeWidth="1"
                        strokeDasharray={lIdx === 0 ? "3,3" : "0"}
                      />
                    );
                  })}

                  {skills.map((s, idx) => {
                    const endX = centerX + maxR * Math.cos(s.angle);
                    const endY = centerY + maxR * Math.sin(s.angle);
                    return (
                      <Line
                        key={idx}
                        x1={centerX}
                        y1={centerY}
                        x2={endX}
                        y2={endY}
                        stroke={isDark ? "#27273a" : "#e2e8f0"}
                        strokeWidth="1"
                      />
                    );
                  })}

                  <Polygon
                    points={polygonPointsStr}
                    fill={isDark ? "rgba(99, 102, 241, 0.28)" : "rgba(70, 72, 212, 0.22)"}
                    stroke={colors.primary}
                    strokeWidth="2.5"
                  />

                  {polygonPointsArray.map((p, pIdx) => (
                    <Circle
                      key={pIdx}
                      cx={p.x}
                      cy={p.y}
                      r="4.5"
                      fill={colors.primary}
                      stroke={colors.surface}
                      strokeWidth="1.5"
                    />
                  ))}

                  {skills.map((s, tIdx) => {
                    const labelDist = maxR + 18;
                    const lx = centerX + labelDist * Math.cos(s.angle);
                    const ly = centerY + labelDist * Math.sin(s.angle);
                    const textAnchor =
                      Math.abs(Math.cos(s.angle)) < 0.2
                        ? "middle"
                        : Math.cos(s.angle) > 0
                        ? "start"
                        : "end";

                    if (s.label === "Problem Çözme") {
                      return (
                        <SvgText
                          key={tIdx}
                          x={lx}
                          y={ly - 2}
                          fontSize="9"
                          fontWeight="700"
                          fill={colors.textSecondary}
                          textAnchor={textAnchor}
                        >
                          Problem
                          <TSpan
                            x={lx}
                            y={ly + 9}
                            fontSize="9"
                            fontWeight="700"
                            fill={colors.textSecondary}
                            textAnchor={textAnchor}
                          >
                            Çözme
                          </TSpan>
                        </SvgText>
                      );
                    }

                    return (
                      <SvgText
                        key={tIdx}
                        x={lx}
                        y={ly + 4}
                        fontSize="9"
                        fontWeight="700"
                        fill={colors.textSecondary}
                        textAnchor={textAnchor}
                      >
                        {s.label}
                      </SvgText>
                    );
                  })}
                </Svg>
              </View>

              {/* Akıllı AI Pedagojik Analiz Alanı */}
              <View
                style={{
                  backgroundColor: colors.surfaceVariant,
                  borderRadius: 12,
                  padding: 12,
                  marginTop: 6,
                  borderWidth: 1,
                  borderColor: colors.cardBorder,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 6,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <MaterialCommunityIcons
                      name="robot"
                      size={18}
                      color={colors.primary}
                    />
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "700",
                        color: colors.textPrimary,
                      }}
                    >
                      YZ Pedagojik Değerlendirme ({selectedKid.name})
                    </Text>
                  </View>
                  {loadingAi && (
                    <ActivityIndicator size="small" color={colors.primary} />
                  )}
                </View>

                <Text
                  style={{ fontSize: 12, color: colors.textSecondary, lineHeight: 18 }}
                >
                  {loadingAi
                    ? "Yapay zekâ gelişim profilini analiz ediyor..."
                    : aiInsight ||
                      `${selectedKid.name} için analiz hazırlanıyor.`}
                </Text>
              </View>
            </View>

            {/* 🏆 4. LİDERLİK TABLOSU */}
            {kids.length > 0 && <LeaderboardCard kids={kids} />}

            {/* 🌟 5. KAZANILABİLİR ROZETLER VİTRİNİ */}
            <BadgesGrid unlockedBadges={selectedKid.unlockedBadges || []} />

            {/* 6. Aktif İçerikler Listesi */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
                marginTop: 8,
              }}
            >
              <Text
                style={{ fontSize: 17, fontWeight: "700", color: colors.textPrimary }}
              >
                Aktif İçerikler
              </Text>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate("GameSelection", {
                    kidId: selectedKid.id,
                  })
                }
              >
                <Text
                  style={{ color: colors.primary, fontWeight: "700", fontSize: 12 }}
                >
                  Oyunları Düzenle
                </Text>
              </TouchableOpacity>
            </View>

            {activeGames.length === 0 ? (
              <View
                style={{
                  backgroundColor: colors.surface,
                  padding: 14,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: colors.cardBorder,
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                  {selectedKid.name} için aktif oyun bulunmuyor.
                </Text>
              </View>
            ) : (
              activeGames.map((game) => (
                <View
                  key={game.id}
                  style={[
                    styles.gameItem,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.cardBorder,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <Image
                      source={game.icon}
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 10,
                      }}
                      resizeMode="cover"
                    />
                    <View>
                      <Text
                        style={{
                          fontWeight: "700",
                          color: colors.textPrimary,
                          fontSize: 14,
                        }}
                      >
                        {game.name}
                      </Text>
                    </View>
                  </View>
                  <View
                    style={[
                      styles.tag,
                      {
                        backgroundColor: isDark
                          ? "rgba(255, 255, 255, 0.08)"
                          : game.tagBg,
                      },
                    ]}
                  >
                    <Text style={[styles.tagText, { color: game.tagColor }]}>
                      {game.category}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>

      {/* Alt Gezinme Çubuğu */}
      <View
        style={[
          styles.bottomNav,
          {
            backgroundColor: colors.tabBarBg,
            borderColor: colors.tabBarBorder,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate("Dashboard")}
        >
          <MaterialCommunityIcons name="home" size={24} color={colors.textMuted} />
          <Text style={{ fontSize: 10, color: colors.textMuted }}>Ana Sayfa</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.navItem,
            styles.navItemActive,
            { backgroundColor: colors.primaryLight, borderRadius: 16 },
          ]}
        >
          <MaterialCommunityIcons name="chart-bar" size={24} color={colors.primary} />
          <Text style={{ fontSize: 10, color: colors.primary, fontWeight: "700" }}>
            İstatistikler
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate("Settings")}
        >
          <MaterialCommunityIcons name="cog" size={24} color={colors.textMuted} />
          <Text style={{ fontSize: 10, color: colors.textMuted }}>Ayarlar</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default StatsScreen;