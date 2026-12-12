import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  LayoutAnimation,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  UIManager,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../api/firebaseConfig";
import { useTheme } from "../../context/ThemeContext";
import { styles } from "./PersonalInfo.style";

// 🎯 3D Avatarlar ve Ortak Sabitler
import {
  AVAILABLE_AVATARS,
  AVAILABLE_INTERESTS,
  AVATAR_MAP,
  getAvatarSource,
} from "../../constants/avatar";

// 🎯 Rozet Kataloğu ve Rozet Eşitleme Motoru
import { BADGES_CATALOG, BADGE_IMAGES } from "../../constants/badges";
import { checkAndAwardBadges } from "../../api/badgeService";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const DAILY_LIMIT_OPTIONS = [30, 45, 60, 90, 120];

const ChildInfoScreen = ({ navigation, route }) => {
  const { colors, isDark } = useTheme();

  const [kids, setKids] = useState([]);
  const [selectedKid, setSelectedKid] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Düzenleme State'leri
  const [nameInput, setNameInput] = useState("");
  const [selectedAge, setSelectedAge] = useState(5);
  const [selectedAvatar, setSelectedAvatar] = useState(
    route.params?.initialAvatar || "lion",
  );
  const [selectedInterests, setSelectedInterests] = useState(["Gaming"]);
  const [selectedDailyLimit, setSelectedDailyLimit] = useState(60);

  // Akordiyon Bölümleri
  const [isAvatarOpen, setIsAvatarOpen] = useState(false);
  const [isAgeOpen, setIsAgeOpen] = useState(false);
  const [isUsernameOpen, setIsUsernameOpen] = useState(false);
  const [isInterestsOpen, setIsInterestsOpen] = useState(false);
  const [isDailyLimitOpen, setIsDailyLimitOpen] = useState(false);

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    const unsubscribe = onSnapshot(
      collection(db, "users", currentUser.uid, "kids"),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setKids(list);

        if (list.length > 0) {
          const target = list.find((k) => k.id === (route.params?.kidId || selectedKid?.id)) || list[0];
          setSelectedKid(target);

          // 🎯 Açılışta çocuğun mevcut puanına göre rozetleri geriye dönük eşitle
          if (target?.id) {
            checkAndAwardBadges(target.id);
          }
        } else {
          setSelectedKid(null);
        }
        setLoading(false);
      },
      (error) => {
        console.log("Veri çekme hatası:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [route.params?.kidId]);

  useEffect(() => {
    if (selectedKid) {
      setNameInput(selectedKid.name || "");
      setSelectedAge(selectedKid.age || 5);
      setSelectedAvatar(selectedKid.avatar || "lion");
      setSelectedInterests(selectedKid.interests || ["Gaming"]);
      setSelectedDailyLimit(selectedKid.dailyLimitMinutes || 60);

      // Seçili çocuk her değiştiğinde rozetlerini anında garantiye al
      if (selectedKid.id) {
        checkAndAwardBadges(selectedKid.id);
      }
    }
  }, [selectedKid?.id]);

  const toggleSection = (section) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsAvatarOpen(section === "avatar" ? !isAvatarOpen : false);
    setIsAgeOpen(section === "age" ? !isAgeOpen : false);
    setIsUsernameOpen(section === "username" ? !isUsernameOpen : false);
    setIsInterestsOpen(section === "interests" ? !isInterestsOpen : false);
    setIsDailyLimitOpen(section === "dailyLimit" ? !isDailyLimitOpen : false);
  };

  const toggleInterest = (interestId) => {
    if (selectedInterests.includes(interestId)) {
      setSelectedInterests(
        selectedInterests.filter((item) => item !== interestId),
      );
    } else {
      setSelectedInterests([...selectedInterests, interestId]);
    }
  };

  const handleUpdateKid = async (fieldsToUpdate, successMessage) => {
    if (!selectedKid) return;
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    setActionLoading(true);
    try {
      const kidDocRef = doc(
        db,
        "users",
        currentUser.uid,
        "kids",
        selectedKid.id,
      );
      await updateDoc(kidDocRef, fieldsToUpdate);
      setActionLoading(false);
      Alert.alert(
        "Başarılı",
        successMessage || "Çocuk profili başarıyla güncellendi.",
      );
    } catch (error) {
      setActionLoading(false);
      console.log("Güncelleme hatası:", error);
      Alert.alert(
        "Hata",
        "Profil güncellenirken bir sorun oluştu: " + error.message,
      );
    }
  };

  const handleDeleteKid = () => {
    if (!selectedKid) return;
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    Alert.alert(
      "Profili Sil",
      `${selectedKid.name} adlı profili silmek istediğinize emin misiniz? Tüm oyun geçmişi ve ayarlar kalıcı olarak kaldırılacaktır.`,
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            setActionLoading(true);
            try {
              const kidDocRef = doc(
                db,
                "users",
                currentUser.uid,
                "kids",
                selectedKid.id,
              );
              await deleteDoc(kidDocRef);
              setActionLoading(false);
              Alert.alert("Silindi", `${selectedKid.name} profili silindi.`);
              if (kids.length <= 1) {
                navigation.navigate("Dashboard");
              }
            } catch (error) {
              setActionLoading(false);
              console.log("Silme hatası:", error);
              Alert.alert("Hata", "Çocuk profili silinemedi: " + error.message);
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          {
            backgroundColor: colors.background,
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  const currentHeroAvatar =
    AVATAR_MAP[selectedAvatar] || AVATAR_MAP["lion"] || AVAILABLE_AVATARS[0];

  const kidBadges = Array.isArray(selectedKid?.unlockedBadges)
    ? selectedKid.unlockedBadges
    : [];

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <StatusBar
        barStyle={colors.statusBar}
        backgroundColor={colors.background}
      />

      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.background,
            borderBottomColor: colors.cardBorder,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ zIndex: 10 }}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={28}
            color={colors.primary}
          />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          Çocuk Bilgileri
        </Text>
        <MaterialCommunityIcons
          name="shield-check"
          size={24}
          color={colors.primary}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { backgroundColor: colors.background },
        ]}
      >
        {/* Çocuk Seçici */}
        <View style={{ paddingHorizontal: 4, marginBottom: 15 }}>
          <Text
            style={{
              fontSize: 14,
              fontWeight: "700",
              color: colors.textSecondary,
              marginBottom: 10,
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            Düzenlenecek Çocuğu Seçin
          </Text>

          {kids.length === 0 ? (
            <View
              style={{
                backgroundColor: colors.surface,
                padding: 16,
                borderRadius: 16,
                alignItems: "center",
                borderWidth: 1,
                borderColor: colors.cardBorder,
              }}
            >
              <Text style={{ color: colors.textSecondary }}>
                Kayıtlı çocuk profili bulunamadı.
              </Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                gap: 12,
                paddingHorizontal: 4,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              {kids.map((kid) => {
                const isSelected = selectedKid?.id === kid.id;
                const kidAvatarData =
                  AVATAR_MAP[kid.avatar] ||
                  AVATAR_MAP["lion"] ||
                  AVAILABLE_AVATARS[0];

                return (
                  <TouchableOpacity
                    key={kid.id}
                    onPress={() => {
                      LayoutAnimation.configureNext(
                        LayoutAnimation.Presets.easeInEaseOut,
                      );
                      setSelectedKid(kid);
                    }}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                      paddingVertical: 10,
                      paddingLeft: 10,
                      paddingRight: 16,
                      borderRadius: 16,
                      backgroundColor: isSelected
                        ? isDark
                          ? "#1e1e2d"
                          : "#eff4ff"
                        : colors.surface,
                      borderWidth: 2,
                      borderColor: isSelected
                        ? colors.primary
                        : colors.cardBorder,
                      minWidth: 145,
                      flexShrink: 0,
                    }}
                    activeOpacity={0.8}
                  >
                    <View
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 19,
                        backgroundColor: isDark
                          ? "#27273a"
                          : kidAvatarData?.bg || "#f1f5f9",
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
                        style={{ fontWeight: "700", color: colors.textPrimary }}
                      >
                        {kid.name}
                      </Text>
                      <Text
                        style={{
                          fontSize: 11,
                          color: isSelected
                            ? colors.primary
                            : colors.textSecondary,
                        }}
                      >
                        {isSelected ? "Seçildi" : `${kid.age} Yaşında`}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </View>

        {selectedKid && (
          <>
            {/* Hero Alanı */}
            <View style={styles.hero}>
              <View style={{ position: "relative", alignSelf: "center" }}>
                <View
                  style={[
                    styles.avatarWrapper,
                    {
                      width: 96,
                      height: 96,
                      borderRadius: 48,
                      backgroundColor: isDark
                        ? "#1e1e2d"
                        : currentHeroAvatar?.bg || "#eff4ff",
                      justifyContent: "center",
                      alignItems: "center",
                      borderWidth: 3,
                      borderColor:
                        currentHeroAvatar?.borderColor || colors.primary,
                      overflow: "hidden",
                    },
                  ]}
                >
                  <Image
                    source={getAvatarSource(selectedAvatar)}
                    style={{ width: "100%", height: "100%" }}
                    resizeMode="cover"
                  />
                </View>

                {/* Kalem Rozeti */}
                <TouchableOpacity
                  onPress={() => toggleSection("avatar")}
                  activeOpacity={0.8}
                  style={{
                    position: "absolute",
                    bottom: 2,
                    right: -4,
                    backgroundColor: colors.primary,
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    justifyContent: "center",
                    alignItems: "center",
                    borderWidth: 2.5,
                    borderColor: colors.surface,
                    elevation: 3,
                  }}
                >
                  <MaterialCommunityIcons
                    name="pencil"
                    size={15}
                    color="#fff"
                  />
                </TouchableOpacity>
              </View>

              <Text
                style={{
                  fontSize: 22,
                  fontWeight: "700",
                  color: colors.textPrimary,
                  marginTop: 12,
                  textAlign: "center",
                }}
              >
                Bilgilerini Güncelle ({selectedKid.name})
              </Text>
              <Text
                style={{
                  color: colors.textSecondary,
                  marginTop: 4,
                  textAlign: "center",
                }}
              >
                Koruyucu kalkanınızı güncel tutun
              </Text>
            </View>

            {/* 🌟 KAZANILAN ROZETLER VİTRİNİ */}
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 20,
                padding: 16,
                marginVertical: 12,
                borderWidth: 1,
                borderColor: colors.cardBorder,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 12,
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <MaterialCommunityIcons name="trophy-variant" size={24} color="#f59e0b" />
                  <Text style={{ fontSize: 16, fontWeight: "800", color: colors.textPrimary }}>
                    Kazanılan Rozetler
                  </Text>
                </View>
                <View
                  style={{
                    backgroundColor: isDark ? "#26231a" : "#fef3c7",
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 12,
                  }}
                >
                  <Text style={{ color: "#d97706", fontWeight: "800", fontSize: 12 }}>
                    {kidBadges.length} / {Object.keys(BADGES_CATALOG).length}
                  </Text>
                </View>
              </View>

              {kidBadges.length === 0 ? (
                <View
                  style={{
                    backgroundColor: colors.surfaceVariant,
                    padding: 14,
                    borderRadius: 14,
                    alignItems: "center",
                  }}
                >
                  <Text style={{ fontSize: 13, color: colors.textSecondary, textAlign: "center" }}>
                    {selectedKid.name} henüz rozet kazanmadı. Oyun oynayarak ilk yıldızını alabilir!
                  </Text>
                </View>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 12, paddingVertical: 4 }}
                >
                  {kidBadges.map((badgeId) => {
                    const badge = BADGES_CATALOG[badgeId];
                    if (!badge) return null;
                    return (
                      <View
                        key={badgeId}
                        style={{
                          alignItems: "center",
                          backgroundColor: isDark ? "#1a1a24" : "#f8fafc",
                          padding: 12,
                          borderRadius: 16,
                          borderWidth: 1,
                          borderColor: colors.cardBorder,
                          width: 105,
                        }}
                      >
                        <Image
                          source={BADGE_IMAGES[badgeId]}
                          style={{ width: 48, height: 48, marginBottom: 8 }}
                          resizeMode="contain"
                        />
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: "800",
                            color: colors.textPrimary,
                            textAlign: "center",
                          }}
                          numberOfLines={1}
                        >
                          {badge.title}
                        </Text>
                        <Text
                          style={{
                            fontSize: 9,
                            color: colors.primary,
                            fontWeight: "700",
                            marginTop: 3,
                          }}
                        >
                          KAZANILDI
                        </Text>
                      </View>
                    );
                  })}
                </ScrollView>
              )}
            </View>

            {/* Avatar Değiştir Bölümü */}
            <View
              style={[
                styles.sectionCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.cardBorder,
                  borderWidth: 1,
                },
              ]}
            >
              <TouchableOpacity
                style={styles.cardHeader}
                onPress={() => toggleSection("avatar")}
                activeOpacity={0.7}
              >
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View
                    style={[
                      styles.iconBox,
                      {
                        backgroundColor: isDark
                          ? "rgba(217, 119, 6, 0.15)"
                          : "#fef3c7",
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="face-recognition"
                      size={24}
                      color="#d97706"
                    />
                  </View>
                  <Text
                    style={{
                      fontWeight: "600",
                      fontSize: 16,
                      color: colors.textPrimary,
                    }}
                  >
                    Avatarı Değiştir
                  </Text>
                </View>
                <MaterialCommunityIcons
                  name={isAvatarOpen ? "chevron-up" : "chevron-down"}
                  size={24}
                  color={isAvatarOpen ? "#d97706" : colors.textSecondary}
                />
              </TouchableOpacity>

              {isAvatarOpen && (
                <View style={{ marginTop: 20 }}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    Avatar Seçin
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      flexWrap: "wrap",
                      gap: 12,
                      marginVertical: 10,
                      justifyContent: "center",
                    }}
                  >
                    {AVAILABLE_AVATARS.map((item) => {
                      const isSelected = selectedAvatar === item.id;
                      return (
                        <TouchableOpacity
                          key={item.id}
                          onPress={() => setSelectedAvatar(item.id)}
                          style={{
                            width: 60,
                            height: 60,
                            borderRadius: 30,
                            backgroundColor: isSelected
                              ? isDark
                                ? "#27273a"
                                : item.bg || "#e0e7ff"
                              : isDark
                              ? "#1a1a24"
                              : "#f1f5f9",
                            justifyContent: "center",
                            alignItems: "center",
                            borderWidth: isSelected ? 2.5 : 1,
                            borderColor: isSelected
                              ? item.borderColor || colors.primary
                              : colors.cardBorder,
                            overflow: "hidden",
                          }}
                        >
                          <Image
                            source={item.image}
                            style={{ width: "100%", height: "100%" }}
                            resizeMode="cover"
                          />
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.saveMiniButton,
                      { backgroundColor: "#d97706" },
                    ]}
                    onPress={() =>
                      handleUpdateKid(
                        { avatar: selectedAvatar },
                        "Avatar başarıyla güncellendi!",
                      )
                    }
                    disabled={actionLoading}
                  >
                    <Text style={{ color: "#fff", fontWeight: "700" }}>
                      Avatarı Kaydet
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Yaş Güncelle Bölümü */}
            <View
              style={[
                styles.sectionCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.cardBorder,
                  borderWidth: 1,
                },
              ]}
            >
              <TouchableOpacity
                style={styles.cardHeader}
                onPress={() => toggleSection("age")}
                activeOpacity={0.7}
              >
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View
                    style={[
                      styles.iconBox,
                      {
                        backgroundColor: isDark
                          ? "rgba(21, 128, 61, 0.15)"
                          : "#dcfce7",
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="cake-variant"
                      size={24}
                      color="#15803d"
                    />
                  </View>
                  <Text
                    style={{
                      fontWeight: "600",
                      fontSize: 16,
                      color: colors.textPrimary,
                    }}
                  >
                    Yaşı Güncelle
                  </Text>
                </View>
                <MaterialCommunityIcons
                  name={isAgeOpen ? "chevron-up" : "chevron-down"}
                  size={24}
                  color={isAgeOpen ? "#15803d" : colors.textSecondary}
                />
              </TouchableOpacity>

              {isAgeOpen && (
                <View style={{ marginTop: 20 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={[styles.label, { color: colors.textSecondary }]}
                    >
                      Hedef Yaş Seviyesi
                    </Text>
                    <Text
                      style={{
                        fontSize: 18,
                        fontWeight: "800",
                        color: "#15803d",
                      }}
                    >
                      {selectedAge} Yaşında
                    </Text>
                  </View>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      backgroundColor: colors.surfaceVariant,
                      padding: 8,
                      borderRadius: 16,
                      marginVertical: 15,
                      borderWidth: 1,
                      borderColor: colors.cardBorder,
                    }}
                  >
                    {[3, 4, 5, 6, 7, 8].map((age) => (
                      <TouchableOpacity
                        key={age}
                        onPress={() => setSelectedAge(age)}
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 20,
                          backgroundColor:
                            selectedAge === age ? "#15803d" : "transparent",
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <Text
                          style={{
                            color:
                              selectedAge === age ? "#fff" : colors.textPrimary,
                            fontWeight: "700",
                          }}
                        >
                          {age}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.saveMiniButton,
                      { backgroundColor: "#15803d" },
                    ]}
                    onPress={() =>
                      handleUpdateKid(
                        { age: selectedAge },
                        "Yaş seviyesi başarıyla güncellendi!",
                      )
                    }
                    disabled={actionLoading}
                  >
                    <Text style={{ color: "#fff", fontWeight: "700" }}>
                      Yaş Seviyesini Kaydet
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* İsim Değiştir Bölümü */}
            <View
              style={[
                styles.sectionCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.cardBorder,
                  borderWidth: 1,
                },
              ]}
            >
              <TouchableOpacity
                style={styles.cardHeader}
                onPress={() => toggleSection("username")}
                activeOpacity={0.7}
              >
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View
                    style={[
                      styles.iconBox,
                      { backgroundColor: colors.primaryLight },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="badge-account-outline"
                      size={24}
                      color={colors.primary}
                    />
                  </View>
                  <Text
                    style={{
                      fontWeight: "600",
                      fontSize: 16,
                      color: colors.textPrimary,
                    }}
                  >
                    İsmi Değiştir
                  </Text>
                </View>
                <MaterialCommunityIcons
                  name={isUsernameOpen ? "chevron-up" : "chevron-down"}
                  size={24}
                  color={isUsernameOpen ? colors.primary : colors.textSecondary}
                />
              </TouchableOpacity>

              {isUsernameOpen && (
                <View style={{ marginTop: 20 }}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    Çocuğun Adı
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: colors.surfaceVariant,
                        borderColor: colors.cardBorder,
                        color: colors.textPrimary,
                      },
                    ]}
                    value={nameInput}
                    onChangeText={setNameInput}
                    placeholder="Çocuğun adını girin"
                    placeholderTextColor={colors.textMuted}
                    keyboardAppearance={isDark ? "dark" : "light"}
                  />

                  <TouchableOpacity
                    style={[
                      styles.saveMiniButton,
                      { backgroundColor: colors.primary },
                    ]}
                    onPress={() => {
                      if (!nameInput.trim()) {
                        Alert.alert("Uyarı", "Çocuk adı boş bırakılamaz.");
                        return;
                      }
                      handleUpdateKid(
                        { name: nameInput.trim() },
                        "Çocuk adı başarıyla güncellendi!",
                      );
                    }}
                    disabled={actionLoading}
                  >
                    <Text style={{ color: "#fff", fontWeight: "700" }}>
                      Değişiklikleri Kaydet
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* İlgi Alanlarını Güncelle Bölümü */}
            <View
              style={[
                styles.sectionCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.cardBorder,
                  borderWidth: 1,
                },
              ]}
            >
              <TouchableOpacity
                style={styles.cardHeader}
                onPress={() => toggleSection("interests")}
                activeOpacity={0.7}
              >
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View
                    style={[
                      styles.iconBox,
                      {
                        backgroundColor: isDark
                          ? "rgba(219, 39, 119, 0.15)"
                          : "#fce7f3",
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="star-outline"
                      size={24}
                      color="#db2777"
                    />
                  </View>
                  <Text
                    style={{
                      fontWeight: "600",
                      fontSize: 16,
                      color: colors.textPrimary,
                    }}
                  >
                    İlgi Alanlarını Güncelle
                  </Text>
                </View>
                <MaterialCommunityIcons
                  name={isInterestsOpen ? "chevron-up" : "chevron-down"}
                  size={24}
                  color={isInterestsOpen ? "#db2777" : colors.textSecondary}
                />
              </TouchableOpacity>

              {isInterestsOpen && (
                <View style={{ marginTop: 20 }}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    İlgi Alanlarını Seçin (Birden Fazla)
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      flexWrap: "wrap",
                      gap: 10,
                      marginVertical: 12,
                    }}
                  >
                    {AVAILABLE_INTERESTS.map((interest) => {
                      const isSelected = selectedInterests.includes(
                        interest.id,
                      );
                      return (
                        <TouchableOpacity
                          key={interest.id}
                          onPress={() => toggleInterest(interest.id)}
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 8,
                            paddingHorizontal: 14,
                            paddingVertical: 10,
                            borderRadius: 20,
                            backgroundColor: isSelected
                              ? isDark
                                ? "#262640"
                                : "#eff4ff"
                              : isDark
                              ? "#181822"
                              : "#f8fafc",
                            borderWidth: 1.5,
                            borderColor: isSelected
                              ? colors.primary
                              : colors.cardBorder,
                          }}
                        >
                          <MaterialCommunityIcons
                            name={interest.icon}
                            size={18}
                            color={
                              isSelected ? colors.primary : colors.textSecondary
                            }
                          />
                          <Text
                            style={{
                              fontSize: 13,
                              fontWeight: isSelected ? "700" : "500",
                              color: isSelected
                                ? colors.primary
                                : colors.textPrimary,
                            }}
                          >
                            {interest.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.saveMiniButton,
                      { backgroundColor: "#db2777" },
                    ]}
                    onPress={() => {
                      if (selectedInterests.length === 0) {
                        Alert.alert(
                          "Uyarı",
                          "Lütfen kaydetmeden önce en az bir ilgi alanı seçin.",
                        );
                        return;
                      }
                      handleUpdateKid(
                        { interests: selectedInterests },
                        "İlgi alanları başarıyla güncellendi!",
                      );
                    }}
                    disabled={actionLoading}
                  >
                    <Text style={{ color: "#fff", fontWeight: "700" }}>
                      İlgi Alanlarını Kaydet
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Günlük Ekran Süresi Limiti Bölümü */}
            <View
              style={[
                styles.sectionCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.cardBorder,
                  borderWidth: 1,
                },
              ]}
            >
              <TouchableOpacity
                style={styles.cardHeader}
                onPress={() => toggleSection("dailyLimit")}
                activeOpacity={0.7}
              >
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View
                    style={[
                      styles.iconBox,
                      { backgroundColor: colors.primaryLight },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="clock-time-four-outline"
                      size={24}
                      color={colors.primary}
                    />
                  </View>
                  <Text
                    style={{
                      fontWeight: "600",
                      fontSize: 16,
                      color: colors.textPrimary,
                    }}
                  >
                    Günlük Ekran Süresi Limiti
                  </Text>
                </View>
                <MaterialCommunityIcons
                  name={isDailyLimitOpen ? "chevron-up" : "chevron-down"}
                  size={24}
                  color={
                    isDailyLimitOpen ? colors.primary : colors.textSecondary
                  }
                />
              </TouchableOpacity>

              {isDailyLimitOpen && (
                <View style={{ marginTop: 20 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={[styles.label, { color: colors.textSecondary }]}
                    >
                      İzin Verilen Günlük Toplam
                    </Text>
                    <Text
                      style={{
                        fontSize: 18,
                        fontWeight: "800",
                        color: colors.primary,
                      }}
                    >
                      {selectedDailyLimit} Dakika
                    </Text>
                  </View>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      backgroundColor: colors.surfaceVariant,
                      padding: 8,
                      borderRadius: 16,
                      marginVertical: 15,
                      borderWidth: 1,
                      borderColor: colors.cardBorder,
                    }}
                  >
                    {DAILY_LIMIT_OPTIONS.map((limit) => (
                      <TouchableOpacity
                        key={limit}
                        onPress={() => setSelectedDailyLimit(limit)}
                        style={{
                          paddingHorizontal: 12,
                          height: 38,
                          borderRadius: 12,
                          backgroundColor:
                            selectedDailyLimit === limit
                              ? colors.primary
                              : "transparent",
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <Text
                          style={{
                            color:
                              selectedDailyLimit === limit
                                ? "#fff"
                                : colors.textPrimary,
                            fontWeight: "700",
                            fontSize: 13,
                          }}
                        >
                          {limit} dk
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.saveMiniButton,
                      { backgroundColor: colors.primary },
                    ]}
                    onPress={() =>
                      handleUpdateKid(
                        { dailyLimitMinutes: selectedDailyLimit },
                        "Günlük süre limiti başarıyla güncellendi!",
                      )
                    }
                    disabled={actionLoading}
                  >
                    <Text style={{ color: "#fff", fontWeight: "700" }}>
                      Günlük Limiti Kaydet
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* PROFİLİ SİL BUTONU */}
            <View style={{ marginTop: 24 }}>
              <TouchableOpacity
                style={{
                  backgroundColor: isDark
                    ? "rgba(239, 68, 68, 0.15)"
                    : "#fee2e2",
                  borderWidth: 1,
                  borderColor: colors.danger,
                  borderRadius: 16,
                  paddingVertical: 14,
                  alignItems: "center",
                  flexDirection: "row",
                  justifyContent: "center",
                  gap: 8,
                }}
                onPress={handleDeleteKid}
                disabled={actionLoading}
              >
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={22}
                  color={colors.danger}
                />
                <Text
                  style={{
                    color: colors.danger,
                    fontSize: 16,
                    fontWeight: "700",
                  }}
                >
                  Profilini Sil ({selectedKid.name})
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* Tamam Butonu */}
        <View style={{ marginTop: 20, marginBottom: 40 }}>
          <TouchableOpacity
            style={[styles.doneButton, { backgroundColor: colors.primary }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700" }}>
              Tamam
            </Text>
            <MaterialCommunityIcons
              name="check-circle-outline"
              size={22}
              color="#fff"
            />
          </TouchableOpacity>
        </View>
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
          <MaterialCommunityIcons
            name="home"
            size={24}
            color={colors.textMuted}
          />
          <Text style={{ fontSize: 11, color: colors.textMuted }}>
            Ana Sayfa
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate("Stats")}
        >
          <MaterialCommunityIcons
            name="chart-bar"
            size={24}
            color={colors.textMuted}
          />
          <Text style={{ fontSize: 11, color: colors.textMuted }}>
            İstatistikler
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.navItem,
            styles.navItemActive,
            { backgroundColor: colors.primaryLight },
          ]}
        >
          <MaterialCommunityIcons name="cog" size={24} color={colors.primary} />
          <Text
            style={{ fontSize: 11, color: colors.primary, fontWeight: "700" }}
          >
            Ayarlar
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ChildInfoScreen;