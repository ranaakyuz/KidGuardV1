import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db, logoutParent } from "../../api/firebaseConfig";
import { AVATAR_MAP, getAvatarSource } from "../../constants/avatar";
import { useTheme } from "../../context/ThemeContext";
import { openSecuritySettings } from "../../utils/kioskManager";
import { styles } from "./Dashboard.style";

// 🎯 KidGuard Oyun Kataloğu Sözlüğü (Dashboard kartları için)
const GAME_CATALOG = {
  // --- GÖRSEL DİKKAT ---
  shadow_match: {
    id: "shadow_match",
    name: "Gölge Eşleştirme",
    category: "GÖRSEL DİKKAT",
    color: "#17cd8d",
    icon: require("../../../assets/games/shadow_match/icon.png"),
    img: require("../../../assets/games/shadow_match/icon.png"),
  },
  memory_game: {
    id: "memory_game",
    name: "Hafıza Kartları",
    category: "GÖRSEL DİKKAT",
    color: "#17cd8d",
    icon: require("../../../assets/games/memory_game/ui/icon_main.png"),
    img: require("../../../assets/games/memory_game/ui/icon_main.png"),
  },
  shape_learn: {
    id: "shape_learn",
    name: "Şekilleri Öğreniyorum",
    category: "GÖRSEL DİKKAT",
    color: "#17cd8d",
    icon: require("../../../assets/games/shape_learn/ui/icon_main.png"),
    img: require("../../../assets/games/shape_learn/ui/icon_main.png"),
  },

  // --- MANTIK & KODLAMA ---
  block_coding: {
    id: "block_coding",
    name: "Blok Kodlama",
    category: "MANTIK",
    color: "#4a45f2",
    icon: require("../../../assets/games/block_coding/icons/main_badge.png"),
    img: require("../../../assets/games/block_coding/icons/main_badge.png"),
  },
  scale_balance: {
    id: "scale_balance",
    name: "Dengeleme",
    category: "MANTIK",
    color: "#4a45f2",
    icon: require("../../../assets/games/scale_balance/ui/badge_main.png"),
    img: require("../../../assets/games/scale_balance/ui/badge_main.png"),
  },
  pattern_game: {
    id: "pattern_game",
    name: "Sıradaki Nesne Ne?",
    category: "MANTIK",
    color: "#4a45f2",
    icon: require("../../../assets/games/pattern_game/ui/icon_main.png"),
    img: require("../../../assets/games/pattern_game/ui/icon_main.png"),
  },
  math_village: {
    id: "math_village",
    name: "Matematik Köyü",
    category: "MANTIK",
    color: "#4a45f2",
    icon: require("../../../assets/games/math_village/ui/badge_main.png"),
    img: require("../../../assets/games/math_village/ui/badge_main.png"),
  },

  // --- ERKEN ÖĞRENME ---
  number_learn: {
    id: "number_learn",
    name: "Sayıları Öğreniyorum",
    category: "ERKEN ÖĞRENME",
    color: "#f53a0b",
    icon: require("../../../assets/games/number_learn/ui/icon_main.png"),
    img: require("../../../assets/games/number_learn/ui/icon_main.png"),
  },
  color_world: {
    id: "color_world",
    name: "Renklerin Dünyası",
    category: "ERKEN ÖĞRENME",
    color: "#f53a0b",
    icon: require("../../../assets/games/color_world/icons/icon_main.png"),
    img: require("../../../assets/games/color_world/icons/icon_main.png"),
  },
  opposites: {
    id: "opposites",
    name: "Zıt Kavramlar",
    category: "ERKEN ÖĞRENME",
    color: "#f53a0b",
    icon: require("../../../assets/games/opposites/ui/icon_main_badge.png"),
    img: require("../../../assets/games/opposites/ui/icon_main_badge.png"),
  },

  // --- DOĞA & ÇEVRE ---
  animal_feed: {
    id: "animal_feed",
    name: "Hayvanlar Alemi",
    category: "DOĞA & YAŞAM",
    color: "#06770a",
    icon: require("../../../assets/games/animal_feed/ui/main_icon.png"),
    img: require("../../../assets/games/animal_feed/ui/main_icon.png"),
  },
  waste_sorting: {
    id: "waste_sorting",
    name: "Atık Sınıflandırma",
    category: "DOĞA & YAŞAM",
    color: "#06770a",
    icon: require("../../../assets/games/waste_sorting/ui/icon_main.png"),
    img: require("../../../assets/games/waste_sorting/ui/icon_main.png"),
  },
  seasons: {
    id: "seasons",
    name: "Mevsimler",
    category: "DOĞA & YAŞAM",
    color: "#06770a",
    icon: require("../../../assets/games/seasons/ui/icon_main.jpeg"),
    img: require("../../../assets/games/seasons/ui/icon_main.jpeg"),
  },

  // --- SOSYAL & DUYGU ---
  emotion_face: {
    id: "emotion_face",
    name: "Duygularımız",
    category: "SOSYAL & DUYGU",
    color: "#922994",
    icon: require("../../../assets/games/emotion_face/ui/badge_main.png"),
    img: require("../../../assets/games/emotion_face/ui/icon_main.jpeg"),
  },
  community_helpers: {
    id: "community_helpers",
    name: "Topluluk Yardımcıları",
    category: "SOSYAL & DUYGU",
    color: "#922994",
    icon: require("../../../assets/games/community_helpers/icon_badge.png"),
    img: require("../../../assets/games/community_helpers/icon_badge.png"),
  },
};


const DashboardScreen = ({ navigation, route }) => {
  const { colors, isDark } = useTheme();

  const getInitialName = () => {
    const current = auth.currentUser;
    if (current?.displayName) {
      return current.displayName.split(" ")[0];
    }
    return "";
  };

  const [parentName, setParentName] = useState(getInitialName);
  const [kids, setKids] = useState([]);
  const [selectedKidId, setSelectedKidId] = useState(null);
  const [loadingKids, setLoadingKids] = useState(true);
  const [bannerVisible, setBannerVisible] = useState(false);

  // 📌 Ekran Sabitleme Flash Kart State'leri
  const [showPinningModal, setShowPinningModal] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const PINNING_CARDS = [
    {
      icon: "shield-alert-outline",
      title: "1. Adım: Güvenlik İzni",
      desc: "Çocuğunuzun uygulamadan çıkmaması veya diğer uygulamaları açmaması için telefonunuzun 'Ekran Sabitleme' özelliğinin açık olması gerekir.",
      action: "settings",
    },
    {
      icon: "gesture-swipe-up",
      title: "2. Adım: Son Uygulamalar",
      desc: "Oyun moduna geçtiğinizde ekranı alttan yukarı kaydırıp veya kare tuşuna basıp KidGuard simgesine dokunun.",
    },
    {
      icon: "pin",
      title: "3. Adım: Sabitle'yi Seçin",
      desc: "Açılan menüden 'Uygulamayı Sabitle' seçeneğini seçin. Artık çocuğunuz güvenli alanda oynayabilir!",
    },
  ];

  // Yerel gün formatı (YYYY-MM-DD)
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const todayStr = `${year}-${month}-${day}`;

  // Seçili profil
  const selectedKid =
    kids.find((k) => k.id === selectedKidId) || kids[0] || null;

  // Kilit açma dönüşünde bildirim tetikleme kontrolü
  useEffect(() => {
    if (route.params?.unlockedAlert) {
      setBannerVisible(true);
      const timer = setTimeout(() => {
        setBannerVisible(false);
        navigation.setParams({ unlockedAlert: false });
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [route.params?.unlockedAlert]);

  // Ebeveyn Adı Senkronizasyonu
  useEffect(() => {
    const fetchParentName = async () => {
      try {
        const currentUser = auth.currentUser;
        if (currentUser) {
          const userDocRef = doc(db, "users", currentUser.uid);
          const userDocSnap = await getDoc(userDocRef);

          if (userDocSnap.exists()) {
            const userData = userDocSnap.data();
            if (userData.fullName) {
              setParentName(userData.fullName.split(" ")[0]);
            }
          }
        }
      } catch (error) {
        console.log("Kullanıcı adı hatası:", error);
      }
    };

    fetchParentName();
  }, []);

  // Çocuk Profillerini Gerçek Zamanlı Dinleme
  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    const kidsCollectionRef = collection(db, "users", currentUser.uid, "kids");

    const unsubscribe = onSnapshot(
      kidsCollectionRef,
      (snapshot) => {
        const fetchedKids = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));

        setKids(fetchedKids);

        setSelectedKidId((prevId) => {
          if (prevId && fetchedKids.some((k) => k.id === prevId)) {
            return prevId;
          }
          return fetchedKids.length > 0 ? fetchedKids[0].id : null;
        });

        setLoadingKids(false);
      },
      (error) => {
        console.log("Çocuklar dinlenirken hata:", error);
        setLoadingKids(false);
      },
    );

    return () => unsubscribe();
  }, []);

  // Gün Değişimi Kontrolü
  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser || !selectedKid) return;

    const isSameDay = selectedKid.lastPlayedDate === todayStr;
    const hasOldUsedTime = Number(selectedKid.usedMinutesToday) > 0;
    const hasOldSession = Number(selectedKid.sessionLimitMinutes) > 0;

    if (!isSameDay && (hasOldUsedTime || hasOldSession)) {
      const kidDocRef = doc(
        db,
        "users",
        currentUser.uid,
        "kids",
        selectedKid.id,
      );
      updateDoc(kidDocRef, {
        usedMinutesToday: 0,
        sessionLimitMinutes: 0,
        lastPlayedDate: todayStr,
      }).catch((err) =>
        console.log("Otomatik gün/oturum sıfırlama hatası:", err),
      );
    }
  }, [selectedKid?.id, todayStr]);

  // Oturumu Kapatma (Web'de window.confirm, mobilde Alert.alert çalışır)
  const handleLogout = () => {
    if (Platform.OS === "web") {
      const confirmLogout = window.confirm(
        "Hesabınızdan çıkış yapmak istediğinize emin misiniz?",
      );
      if (confirmLogout) {
        logoutParent(navigation);
      }
      return;
    }

    Alert.alert(
      "Oturumu Kapat",
      "Hesabınızdan çıkış yapmak istediğinize emin misiniz?",
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Evet, Çık",
          style: "destructive",
          onPress: async () => {
            await logoutParent(navigation);
          },
        },
      ],
    );
  };

  // Süre Hesaplamaları
  const isPlayedToday = selectedKid?.lastPlayedDate === todayStr;
  const usedMins = isPlayedToday
    ? Number(selectedKid?.usedMinutesToday) || 0
    : 0;
  const dailyLimitMins = Number(selectedKid?.dailyLimitMinutes) || 60;
  const remainingMins = Math.max(dailyLimitMins - usedMins, 0);

  const sessionMins = Number(selectedKid?.sessionLimitMinutes) || 0;

  const progressPercent = Math.min(
    Math.round((usedMins / dailyLimitMins) * 100),
    100,
  );

  // 🎯 1. Adım: Çocuk Modunu Başlat butonuna basılınca Flash Kartları Aç
  const handleConfirmStartArena = () => {
    if (!selectedKid) {
      Alert.alert("Uyarı", "Lütfen önce bir çocuk profili seçin veya ekleyin.");
      return;
    }

    const sessionLimit = Number(selectedKid.sessionLimitMinutes);
    if (!sessionLimit || sessionLimit <= 0) {
      Alert.alert(
        "Oyun Kuralları Gerekli",
        "Lütfen oyun oynayabilmek için önce ebeveyn panelinden oyun kurallarını (süre sınırı) belirleyin.",
      );
      return;
    }

    setCurrentStep(0);
    setShowPinningModal(true);
  };

  // 🎯 2. Adım: Flash Kartlar tamamlandığında veya atlandığında GameArena'ya geç
  const handleProceedToGameArena = () => {
    setShowPinningModal(false);

    const kidPin =
      selectedKid.pinCode !== undefined && selectedKid.pinCode !== null
        ? String(selectedKid.pinCode).padStart(4, "0")
        : "1234";

    const safeDailyLimit = Math.max(
      Number(selectedKid.dailyLimitMinutes) || 0,
      60,
    );

    navigation.navigate("GameArena", {
      kidId: selectedKid.id,
      kidName: selectedKid.name,
      lockMode: selectedKid.lockMode || "math",
      pinCode: kidPin,
      patternPath: selectedKid.patternPath || [1, 2, 3, 4],
      sessionLimitMinutes: Number(selectedKid.sessionLimitMinutes),
      dailyLimitMinutes: safeDailyLimit,
      usedMinutesToday: Number(selectedKid.usedMinutesToday) || 0,
      allowedModes: selectedKid.allowedModes || [],
    });
  };

  const allowedGameIds = Array.isArray(selectedKid?.allowedModes)
    ? selectedKid.allowedModes
    : [];
  const activePlayableGames = allowedGameIds
    .map((id) => ({ id, ...GAME_CATALOG[id] }))
    .filter((game) => !!game.name);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <StatusBar
        barStyle={colors.statusBar}
        backgroundColor={colors.background}
      />

      {/* Kilit Açıldı Bildirimi */}
      {bannerVisible && (
        <View
          style={{
            position: "absolute",
            top: 50,
            left: 20,
            right: 20,
            zIndex: 999,
            backgroundColor: isDark ? "#14532d" : "#dcfce7",
            borderColor: isDark ? "#22c55e" : "#86efac",
            borderWidth: 1,
            padding: 12,
            borderRadius: 16,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            shadowColor: "#000",
            shadowOpacity: 0.15,
            shadowRadius: 10,
            elevation: 8,
          }}
        >
          <MaterialCommunityIcons
            name="shield-lock-open-outline"
            size={24}
            color="#16a34a"
          />
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: "800",
                color: isDark ? "#86efac" : "#166534",
              }}
            >
              Kilit Doğrulandı
            </Text>
            <Text
              style={{ fontSize: 11, color: isDark ? "#bbf7d0" : "#15803d" }}
            >
              Ekran sabitlemesini güvenle sonlandırabilirsiniz.
            </Text>
          </View>
          <TouchableOpacity onPress={() => setBannerVisible(false)}>
            <MaterialCommunityIcons name="close" size={18} color="#16a34a" />
          </TouchableOpacity>
        </View>
      )}

      {/* TopAppBar */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.background,
            borderBottomColor: colors.cardBorder,
          },
        ]}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <MaterialCommunityIcons
            name="shield-check"
            size={24}
            color={colors.primary}
          />
          <Text style={[styles.logoText, { color: colors.textPrimary }]}>
            KidGuard
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleLogout}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={{ cursor: "pointer", zIndex: 10 }}
        >
          <MaterialCommunityIcons
            name="logout"
            size={22}
            color={colors.textSecondary}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={[styles.main, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Karşılama */}
        <View style={styles.greetingSection}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {parentName ? `Merhaba, ${parentName}!` : "Merhaba!"}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Dijital çocuk alanınız güvende ve kontrolünüz altında.
          </Text>
        </View>

        {/* Çocuk Profilleri Başlık */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Çocuklarınız
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate("AddProfile")}>
            <Text style={[styles.addText, { color: colors.primary }]}>
              + Profil Ekle
            </Text>
          </TouchableOpacity>
        </View>

        {/* Çocuk Kartları */}
        {loadingKids ? (
          <View style={{ paddingVertical: 20, alignItems: "center" }}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : kids.length === 0 ? (
          <View
            style={{
              backgroundColor: colors.surface,
              padding: 16,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.cardBorder,
              marginBottom: 20,
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color: colors.textSecondary,
                fontSize: 13,
                marginBottom: 8,
              }}
            >
              Henüz kayıtlı çocuk profili bulunamadı.
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate("AddProfile")}
              style={{
                backgroundColor: colors.primaryLight,
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 8,
              }}
            >
              <Text
                style={{
                  color: colors.primary,
                  fontWeight: "600",
                  fontSize: 12,
                }}
              >
                + İlk Çocuğunuzu Ekleyin
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 2,
              gap: 10,
              flexDirection: "row",
              alignItems: "center",
            }}
            style={{ marginBottom: 14 }}
          >
            {kids.map((kid) => {
              const isSelected = selectedKid?.id === kid.id;
              const avatarConfig = AVATAR_MAP[kid.avatar] || AVATAR_MAP["lion"];

              return (
                <TouchableOpacity
                  key={kid.id}
                  onPress={() => setSelectedKidId(kid.id)}
                  activeOpacity={0.8}
                  style={[
                    styles.profileCard,
                    {
                      backgroundColor: isSelected
                        ? isDark
                          ? "#181824"
                          : "#eff4ff"
                        : colors.surface,
                      borderColor: isSelected
                        ? colors.primary
                        : colors.cardBorder,
                      borderWidth: isSelected ? 2 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.avatarContainer,
                      {
                        backgroundColor: isDark
                          ? "#222234"
                          : avatarConfig?.bg || "#eff4ff",
                        overflow: "hidden",
                        alignItems: "center",
                        justifyContent: "center",
                      },
                    ]}
                  >
                    <Image
                      source={getAvatarSource(kid.avatar)}
                      style={{
                        width: "100%",
                        height: "100%",
                        opacity: isSelected ? 1 : 0.85,
                      }}
                      resizeMode="cover"
                    />
                  </View>
                  <Text
                    numberOfLines={1}
                    style={{
                      fontWeight: isSelected ? "700" : "600",
                      fontSize: 13,
                      color: isSelected
                        ? colors.textPrimary
                        : colors.textSecondary,
                    }}
                  >
                    {kid.name}
                  </Text>
                  {isSelected && (
                    <View
                      style={[
                        styles.activeDot,
                        { backgroundColor: colors.primary },
                      ]}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        {/* İlerleme ve Süre Alanı */}
        {selectedKid ? (
          <View
            style={[
              styles.progressCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.cardBorder,
              },
            ]}
          >
            <View style={styles.progressHeader}>
              <View>
                <Text
                  style={{
                    fontWeight: "800",
                    fontSize: 16,
                    color: colors.textPrimary,
                    letterSpacing: -0.2,
                  }}
                >
                  Bugünkü Oyun Süresi
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    color: colors.textSecondary,
                    marginTop: 2,
                  }}
                >
                  {selectedKid.name} için günlük süre limiti
                </Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text>
                  <Text
                    style={{
                      color: colors.primary,
                      fontWeight: "900",
                      fontSize: 22,
                    }}
                  >
                    {usedMins}
                  </Text>
                  <Text
                    style={{
                      color: colors.textSecondary,
                      fontWeight: "700",
                      fontSize: 14,
                    }}
                  >
                    {" "}
                    / {dailyLimitMins} dk
                  </Text>
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.progressBarBg,
                { backgroundColor: isDark ? "#1f1f2e" : "#e2e8f0" },
              ]}
            >
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${progressPercent}%`,
                    backgroundColor:
                      progressPercent >= 100 ? colors.danger : colors.primary,
                  },
                ]}
              />
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                marginBottom: 10,
              }}
            >
              <View
                style={{
                  flex: 1,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  backgroundColor: isDark
                    ? "rgba(99, 102, 241, 0.12)"
                    : "#eff4ff",
                  paddingVertical: 8,
                  paddingHorizontal: 10,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: isDark ? "rgba(99, 102, 241, 0.3)" : "#dbeafe",
                }}
              >
                <MaterialCommunityIcons
                  name="timer-sand"
                  size={15}
                  color={colors.primary}
                />
                <Text
                  style={{
                    fontSize: 11,
                    color: colors.textSecondary,
                    fontWeight: "600",
                  }}
                >
                  Oturum:
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "800",
                    color: sessionMins > 0 ? colors.primary : colors.textMuted,
                  }}
                >
                  {sessionMins} dk
                </Text>
              </View>

              <View
                style={{
                  flex: 1,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  backgroundColor:
                    remainingMins > 0
                      ? isDark
                        ? "rgba(34, 197, 94, 0.12)"
                        : "#f0fdf4"
                      : isDark
                        ? "rgba(239, 68, 68, 0.12)"
                        : "#fef2f2",
                  paddingVertical: 8,
                  paddingHorizontal: 10,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor:
                    remainingMins > 0
                      ? isDark
                        ? "rgba(34, 197, 94, 0.3)"
                        : "#bbf7d0"
                      : isDark
                        ? "rgba(239, 68, 68, 0.3)"
                        : "#fecaca",
                }}
              >
                <MaterialCommunityIcons
                  name={
                    remainingMins > 0
                      ? "clock-check-outline"
                      : "clock-alert-outline"
                  }
                  size={15}
                  color={remainingMins > 0 ? "#16a34a" : colors.danger}
                />
                <Text
                  style={{
                    fontSize: 11,
                    color: colors.textSecondary,
                    fontWeight: "600",
                  }}
                >
                  Kalan:
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "800",
                    color: remainingMins > 0 ? "#16a34a" : colors.danger,
                  }}
                >
                  {remainingMins} dk
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.activityRow,
                {
                  backgroundColor: colors.surfaceVariant,
                  borderColor: colors.cardBorder,
                },
              ]}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  backgroundColor: isDark
                    ? "rgba(99, 102, 241, 0.2)"
                    : "#e0e7ff",
                  borderRadius: 10,
                  justifyContent: "center",
                  alignItems: "center",
                  marginRight: 10,
                }}
              >
                <MaterialCommunityIcons
                  name="controller-classic"
                  size={20}
                  color={colors.primary}
                />
              </View>

              <View style={{ flex: 1 }}>
                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    gap: 6,
                    marginBottom: 3,
                  }}
                >
                  {selectedKid.interests && selectedKid.interests.length > 0 ? (
                    selectedKid.interests.map((interest, idx) => (
                      <View
                        key={idx}
                        style={{
                          backgroundColor: isDark
                            ? "rgba(99, 102, 241, 0.15)"
                            : "#eff4ff",
                          paddingHorizontal: 8,
                          paddingVertical: 2,
                          borderRadius: 6,
                          borderWidth: 1,
                          borderColor: isDark
                            ? "rgba(99, 102, 241, 0.3)"
                            : "#dbeafe",
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: "700",
                            color: colors.primary,
                          }}
                        >
                          {interest}
                        </Text>
                      </View>
                    ))
                  ) : (
                    <Text
                      style={{
                        fontWeight: "700",
                        fontSize: 12,
                        color: colors.textPrimary,
                      }}
                    >
                      Genel Oyun
                    </Text>
                  )}
                </View>

                <Text
                  style={{
                    fontSize: 11,
                    color: colors.textSecondary,
                    fontWeight: "500",
                  }}
                >
                  Bugün toplam{" "}
                  <Text style={{ fontWeight: "700", color: colors.primary }}>
                    {usedMins} dakika
                  </Text>{" "}
                  oynandı
                </Text>
              </View>
            </View>
          </View>
        ) : null}

        {/* İzin Verilen Oyunlar Bölümü */}
        {selectedKid && (
          <View style={{ marginVertical: 10 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 10,
                paddingHorizontal: 2,
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "700",
                  color: colors.textPrimary,
                }}
              >
                İzin Verilen Oyunlar ({activePlayableGames.length})
              </Text>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate("GameRules", { kidId: selectedKid.id })
                }
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "700",
                    color: colors.primary,
                  }}
                >
                  Kuralları Düzenle
                </Text>
              </TouchableOpacity>
            </View>

            {activePlayableGames.length === 0 ? (
              <View
                style={{
                  backgroundColor: colors.surface,
                  padding: 14,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: colors.cardBorder,
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                  {selectedKid.name} için henüz oyun etkinleştirilmedi.
                </Text>
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 10 }}
              >
                {activePlayableGames.map((game) => {
                  const imageSource =
                    typeof game.img === "string"
                      ? { uri: game.img }
                      : game.img ||
                        (typeof game.icon === "string"
                          ? { uri: game.icon }
                          : game.icon);

                  return (
                    <View
                      key={game.id}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        backgroundColor: colors.surface,
                        padding: 8,
                        borderRadius: 14,
                        borderWidth: 1,
                        borderColor: colors.cardBorder,
                        gap: 8,
                        minWidth: 145,
                      }}
                    >
                      <Image
                        source={imageSource}
                        style={{ width: 36, height: 36, borderRadius: 8 }}
                        resizeMode="cover"
                      />
                      <View>
                        <Text
                          style={{
                            fontSize: 13,
                            fontWeight: "700",
                            color: colors.textPrimary,
                          }}
                        >
                          {game.name}
                        </Text>
                        <Text
                          style={{
                            fontSize: 10,
                            fontWeight: "700",
                            color: game.color,
                          }}
                        >
                          {game.category}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            )}
          </View>
        )}

        {/* Aksiyon Butonları */}
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              {
                backgroundColor: colors.surface,
                borderColor: colors.cardBorder,
                borderWidth: 1,
                alignItems: "center",
              },
            ]}
            onPress={() => {
              if (!selectedKid) {
                Alert.alert("Uyarı", "Lütfen önce bir çocuk profili ekleyin.");
                return;
              }
              navigation.navigate("GameRules", {
                kidId: selectedKid.id,
                kidName: selectedKid.name,
              });
            }}
          >
            <View
              style={{
                backgroundColor: colors.primaryLight,
                padding: 12,
                borderRadius: 16,
                marginBottom: 8,
              }}
            >
              <MaterialCommunityIcons
                name="format-list-checks"
                size={28}
                color={colors.primary}
              />
            </View>
            <Text
              style={{
                fontSize: 12,
                fontWeight: "700",
                color: colors.textPrimary,
                textAlign: "center",
              }}
            >
              Oyun Kurallarını Belirle
            </Text>
          </TouchableOpacity>

          {/* 🎯 Çocuk Modunu Başlat Butonu (Modalı Tetikler) */}
          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.actionButtonPrimary,
              {
                backgroundColor: colors.primary,
                alignItems: "center",
              },
            ]}
            activeOpacity={0.8}
            onPress={handleConfirmStartArena}
          >
            <View
              style={{
                backgroundColor: "rgba(255,255,255,0.2)",
                padding: 12,
                borderRadius: 16,
                marginBottom: 8,
              }}
            >
              <MaterialCommunityIcons
                name="rocket-launch"
                size={28}
                color="#fff"
              />
            </View>
            <Text
              style={{
                fontSize: 12,
                fontWeight: "700",
                color: "#fff",
                textAlign: "center",
              }}
            >
              Çocuk Modunu Başlat
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* 📌 3 Adımlı Ekran Sabitleme Flash Kart Modalı */}
      <Modal visible={showPinningModal} transparent animationType="slide">
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.8)",
            justifyContent: "center",
            alignItems: "center",
            padding: 22,
          }}
        >
          <View
            style={{
              width: "100%",
              backgroundColor: colors.surface,
              borderRadius: 28,
              padding: 24,
              alignItems: "center",
              borderWidth: 1,
              borderColor: colors.cardBorder,
              elevation: 10,
            }}
          >
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 36,
                backgroundColor: colors.primaryLight,
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <MaterialCommunityIcons
                name={PINNING_CARDS[currentStep].icon}
                size={38}
                color={colors.primary}
              />
            </View>

            <Text
              style={{
                fontSize: 18,
                fontWeight: "900",
                color: colors.textPrimary,
                textAlign: "center",
                marginBottom: 8,
              }}
            >
              {PINNING_CARDS[currentStep].title}
            </Text>

            <Text
              style={{
                fontSize: 13,
                color: colors.textSecondary,
                textAlign: "center",
                lineHeight: 20,
                marginBottom: 20,
              }}
            >
              {PINNING_CARDS[currentStep].desc}
            </Text>

            {/* ⚙️ 1. Adımda Ayarlara Git Butonu */}
            {PINNING_CARDS[currentStep].action === "settings" && (
              <TouchableOpacity
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  backgroundColor: colors.surfaceVariant,
                  paddingVertical: 10,
                  paddingHorizontal: 16,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: colors.cardBorder,
                  marginBottom: 20,
                  width: "100%",
                }}
                onPress={openSecuritySettings}
              >
                <MaterialCommunityIcons
                  name="cog"
                  size={18}
                  color={colors.primary}
                />
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "700",
                    color: colors.primary,
                  }}
                >
                  Telefon Güvenlik Ayarlarına Git
                </Text>
              </TouchableOpacity>
            )}

            {/* İlerleme Noktaları (Dots) */}
            <View style={{ flexDirection: "row", gap: 6, marginBottom: 20 }}>
              {PINNING_CARDS.map((_, i) => (
                <View
                  key={i}
                  style={{
                    width: i === currentStep ? 22 : 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor:
                      i === currentStep ? colors.primary : colors.cardBorder,
                  }}
                />
              ))}
            </View>

            {/* İlerle / Başlat Butonu */}
            <TouchableOpacity
              style={{
                backgroundColor: colors.primary,
                paddingVertical: 14,
                borderRadius: 18,
                width: "100%",
                alignItems: "center",
                marginBottom: 10,
              }}
              onPress={() => {
                if (currentStep < PINNING_CARDS.length - 1) {
                  setCurrentStep((prev) => prev + 1);
                } else {
                  handleProceedToGameArena();
                }
              }}
            >
              <Text style={{ color: "#fff", fontSize: 15, fontWeight: "800" }}>
                {currentStep < PINNING_CARDS.length - 1
                  ? "Sonraki Adım"
                  : "Devam Et ve Başlat"}
              </Text>
            </TouchableOpacity>

            {/* Hızlı Başlat */}
            <TouchableOpacity
              onPress={handleProceedToGameArena}
              style={{ paddingVertical: 6 }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  color: colors.textMuted,
                }}
              >
                Rehberi Geç
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Alt Gezinme Çubuğu */}
      <View
        style={[
          styles.bottomNav,
          {
            backgroundColor: colors.tabBarBg,
            borderTopColor: colors.tabBarBorder,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.navItem,
            styles.navItemActive,
            { backgroundColor: colors.primaryLight },
          ]}
        >
          <MaterialCommunityIcons
            name="home"
            size={22}
            color={colors.primary}
          />
          <Text
            style={{ fontSize: 10, color: colors.primary, fontWeight: "700" }}
          >
            Ana Sayfa
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate("Stats")}
        >
          <MaterialCommunityIcons
            name="chart-bar"
            size={22}
            color={colors.textMuted}
          />
          <Text style={{ fontSize: 10, color: colors.textMuted }}>
            İstatistikler
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate("Settings")}
        >
          <MaterialCommunityIcons
            name="cog"
            size={22}
            color={colors.textMuted}
          />
          <Text style={{ fontSize: 10, color: colors.textMuted }}>Ayarlar</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default DashboardScreen;
