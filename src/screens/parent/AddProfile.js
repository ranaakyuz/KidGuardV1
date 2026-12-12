import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { styles } from "./AddProfile.style";

// Firestore ve Auth Bağlantıları
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../api/firebaseConfig";

// 🎯 Tema Hook'u
import { useTheme } from "../../context/ThemeContext";

// 🎯 Gemini AI Servisi
import { getKidGuardAISuggestions } from "../../api/aiService";

// 🎯 Genişletilmiş 3D Çocuk Avatar Kütüphanesi
export const AVAILABLE_AVATARS = [
  {
    id: "lion",
    label: "Aslan",
    image: require("../../../assets/avatars/lion.png"),
    bg: "#FFF7ED",
    borderColor: "#F97316",
  },
  {
    id: "panda",
    label: "Panda",
    image: require("../../../assets/avatars/panda.png"),
    bg: "#F0FDF4",
    borderColor: "#10B981",
  },
  {
    id: "rabbit",
    label: "Tavşan",
    image: require("../../../assets/avatars/rabbit.png"),
    bg: "#FAF5FF",
    borderColor: "#A855F7",
  },
  {
    id: "fox",
    label: "Tilki",
    image: require("../../../assets/avatars/fox.png"),
    bg: "#F0FDFA",
    borderColor: "#14B8A6",
  },
  {
    id: "dino",
    label: "Dinozor",
    image: require("../../../assets/avatars/dino.png"),
    bg: "#FEFCE8",
    borderColor: "#EAB308",
  },
  {
    id: "bear",
    label: "Ayıcık",
    image: require("../../../assets/avatars/bear.png"),
    bg: "#F0F9FF",
    borderColor: "#0284C7",
  },
  {
    id: "robot",
    label: "Robot",
    image: require("../../../assets/avatars/robot.png"),
    bg: "#ECFEFF",
    borderColor: "#06B6D4",
  },
  {
    id: "unicorn",
    label: "Uçak",
    image: require("../../../assets/avatars/plane.png"),
    bg: "#fefdd4",
    borderColor: "#f9f357",
  },
  {
    id: "car",
    label: "Araba",
    image: require("../../../assets/avatars/car.png"),
    bg: "#EFF6FF",
    borderColor: "#3B82F6",
  },
  {
    id: "rocket",
    label: "Roket",
    image: require("../../../assets/avatars/rocket.png"),
    bg: "#F5F3FF",
    borderColor: "#8B5CF6",
  },
];

export const getAvatarSource = (avatarId) => {
  const found = AVAILABLE_AVATARS.find((a) => a.id === avatarId);
  return found ? found.image : require("../../../assets/avatars/lion.png");
};

// 🎯 Genişletilmiş Pedagojik İlgi Alanları
export const AVAILABLE_INTERESTS = [
  { id: "Gaming", icon: "controller-classic", label: "Oyun & Eğlence" },
  { id: "Math", icon: "calculator-variant", label: "Matematik & Mantık" },
  { id: "Space", icon: "telescope", label: "Uzay & Evren" },
  { id: "Coding", icon: "code-tags", label: "Kodlama & Robotik" },
  { id: "Art", icon: "palette", label: "Resim & Sanat" },
  { id: "Music", icon: "music", label: "Müzik & Ritim" },
  { id: "Nature", icon: "leaf", label: "Doğa & Hayvanlar" },
  { id: "Science", icon: "flask", label: "Bilim & Deney" },
  { id: "Sports", icon: "soccer", label: "Spor & Hareket" },
  { id: "Story", icon: "book-open-page-variant", label: "Masal & Dil" },
];

const AddProfileScreen = ({ navigation }) => {
  const { colors, isDark } = useTheme();

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("lion");
  // 🎯 Varsayılan olarak hiçbiri seçili gelmez:
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🎯 AI State'leri
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [assignedModes, setAssignedModes] = useState(["math_arena"]);
  const [isAiApplied, setIsAiApplied] = useState(false);

  // Anlık seçili avatar nesnesi
  const activeAvatarObj =
    AVAILABLE_AVATARS.find((a) => a.id === selectedAvatar) ||
    AVAILABLE_AVATARS[0];

  // 🎯 İLGİ ALANI SEÇİLDİĞİ AN ÇALIŞAN FONKSİYON:
  const toggleInterest = async (interestId) => {
    let updatedInterests;
    if (selectedInterests.includes(interestId)) {
      updatedInterests = selectedInterests.filter((item) => item !== interestId);
    } else {
      updatedInterests = [...selectedInterests, interestId];
    }
    setSelectedInterests(updatedInterests);

    const parsedAge = parseInt(age.trim(), 10);

    // Eğer henüz yaş girilmediyse kullanıcıya bilgi ver
    if (!parsedAge || isNaN(parsedAge) || parsedAge < 2 || parsedAge > 16) {
      if (updatedInterests.length > 0) {
        Alert.alert(
          "Yaş Bilgisi Gerekli",
          "Yapay zekanın en doğru pedagojik oyunları önerebilmesi için lütfen önce çocuğun yaşını girin."
        );
      }
      setAiSuggestion(null);
      return;
    }

    // Seçili ilgi alanı kalmadıysa öneriyi temizle
    if (updatedInterests.length === 0) {
      setAiSuggestion(null);
      setIsAiApplied(false);
      return;
    }

    // 🎯 Sadece ilgi alanına tıklandığı an tek bir AI isteği gönder:
    try {
      setAiLoading(true);
      const result = await getKidGuardAISuggestions(
        name,
        parsedAge,
        updatedInterests
      );
      if (result) {
        setAiSuggestion(result);
        setIsAiApplied(false);
      }
    } catch (error) {
      console.log("AI Öneri Tetikleme Hatası:", error);
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyAiGames = () => {
    if (!aiSuggestion?.selectedGameIds) return;
    setAssignedModes(aiSuggestion.selectedGameIds);
    setIsAiApplied(true);
  };

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      Alert.alert("Eksik Bilgi", "Lütfen çocuğun adını girin.");
      return;
    }

    const parsedAge = parseInt(age.trim(), 10);
    if (!age.trim() || isNaN(parsedAge) || parsedAge < 2 || parsedAge > 16) {
      Alert.alert(
        "Geçersiz Yaş",
        "Lütfen 2 ile 16 arasında geçerli bir yaş girin."
      );
      return;
    }

    const currentUser = auth.currentUser;
    if (!currentUser) {
      Alert.alert(
        "Oturum Hatası",
        "Oturum bilgisi bulunamadı. Lütfen tekrar giriş yapın."
      );
      return;
    }

    setLoading(true);

    try {
      const kidsCollectionRef = collection(
        db,
        "users",
        currentUser.uid,
        "kids"
      );

      const aiModesToPersist =
        aiSuggestion?.selectedGameIds && aiSuggestion.selectedGameIds.length > 0
          ? aiSuggestion.selectedGameIds
          : assignedModes && assignedModes.length > 0
          ? assignedModes
          : ["math_arena", "memory_cards"];

      await addDoc(kidsCollectionRef, {
        name: name.trim(),
        age: parsedAge,
        avatar: selectedAvatar,
        interests: selectedInterests,
        dailyLimitMinutes: 60,
        usedMinutesToday: 0,
        sessionLimitMinutes: 0,
        allowedModes: assignedModes,
        aiSuggestedModes: aiModesToPersist,
        createdAt: serverTimestamp(),
      });

      setLoading(false);
      Alert.alert("Başarılı", `${name.trim()} profili başarıyla oluşturuldu!`, [
        { text: "Tamam", onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      setLoading(false);
      console.log("Profil Kaydetme Hatası:", error);
      Alert.alert(
        "Hata",
        "Profil kaydedilirken bir hata oluştu: " + error.message
      );
    }
  };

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
          disabled={loading}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={colors.primary}
          />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          Çocuk Profili Ekle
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
          { backgroundColor: colors.background, paddingBottom: 40 },
        ]}
      >
        {/* Canlı Önizleme */}
        <View style={styles.photoSection}>
          <View
            style={[
              styles.previewBadgeWrapper,
              {
                width: 110,
                height: 110,
                borderRadius: 55,
                backgroundColor: isDark ? "#1a1a2e" : activeAvatarObj.bg,
                borderColor: activeAvatarObj.borderColor || colors.primary,
                borderWidth: 3,
                shadowColor: activeAvatarObj.borderColor || colors.primary,
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              },
            ]}
          >
            <Image
              source={activeAvatarObj.image}
              style={{ width: "100%", height: "100%" }}
              resizeMode="cover"
            />
          </View>

          <Text
            style={[
              styles.avatarSubLabel,
              { color: colors.textSecondary, marginTop: 10 },
            ]}
          >
            Seçili Avatar: {activeAvatarObj.label}
          </Text>

          {/* Yatay Avatar Seçici */}
          <Text
            style={[
              styles.labelCaps,
              { color: colors.textSecondary, marginTop: 18 },
            ]}
          >
            BİR AVATAR SEÇİN
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[
              styles.avatarScrollContainer,
              { paddingVertical: 6 },
            ]}
          >
            {AVAILABLE_AVATARS.map((item) => {
              const isSelected = selectedAvatar === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => setSelectedAvatar(item.id)}
                  style={[
                    styles.avatarBox,
                    {
                      width: 85,
                      height: 100,
                      borderRadius: 20,
                      backgroundColor: isSelected
                        ? isDark
                          ? "rgba(99, 102, 241, 0.25)"
                          : item.bg
                        : isDark
                        ? "#181824"
                        : colors.surface,
                      borderColor: isSelected
                        ? item.borderColor || colors.primary
                        : colors.cardBorder,
                      borderWidth: isSelected ? 2.5 : 1,
                      alignItems: "center",
                      justifyContent: "center",
                      marginRight: 5,
                      padding: 6,
                    },
                  ]}
                  disabled={loading}
                >
                  <Image
                    source={item.image}
                    style={{ width: 60, height: 60, borderRadius: 31 }}
                    resizeMode="cover"
                  />
                  <Text
                    numberOfLines={1}
                    style={{
                      fontSize: 11,
                      fontWeight: isSelected ? "700" : "500",
                      color: isSelected ? colors.textPrimary : colors.textMuted,
                      marginTop: 6,
                    }}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Form Alanı */}
        <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
          ÇOCUĞUN ADI
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: isDark ? "rgba(255, 255, 255, 0.05)" : "#eff4ff",
              borderColor: colors.cardBorder,
              borderWidth: 1,
              color: colors.textPrimary,
            },
          ]}
          value={name}
          onChangeText={setName}
          placeholder="Örn: Can, Elif, Ali"
          placeholderTextColor={colors.textMuted}
          keyboardAppearance={isDark ? "dark" : "light"}
          editable={!loading}
        />

        <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
          YAŞ
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: isDark ? "rgba(255, 255, 255, 0.05)" : "#eff4ff",
              borderColor: colors.cardBorder,
              borderWidth: 1,
              color: colors.textPrimary,
            },
          ]}
          value={age}
          onChangeText={setAge}
          keyboardType="numeric"
          placeholder="Örn: 5"
          placeholderTextColor={colors.textMuted}
          keyboardAppearance={isDark ? "dark" : "light"}
          editable={!loading}
        />

        {/* Pedagojik İlgi Alanları */}
        <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
          İLGİ ALANLARI (BİRDEN FAZLA SEÇEBİLİRSİNİZ)
        </Text>
        <View style={styles.chipContainer}>
          {AVAILABLE_INTERESTS.map((interest) => {
            const isSelected = selectedInterests.includes(interest.id);
            return (
              <TouchableOpacity
                key={interest.id}
                onPress={() => toggleInterest(interest.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: isSelected
                      ? isDark
                        ? "rgba(99, 102, 241, 0.2)"
                        : "#eff4ff"
                      : isDark
                      ? "#14141e"
                      : colors.surface,
                    borderColor: isSelected
                      ? colors.primary
                      : colors.cardBorder,
                    borderWidth: 1,
                  },
                ]}
                disabled={loading || aiLoading}
              >
                <MaterialCommunityIcons
                  name={interest.icon}
                  size={18}
                  color={isSelected ? colors.primary : colors.textSecondary}
                />
                <Text
                  style={{
                    color: isSelected ? colors.primary : colors.textPrimary,
                    fontWeight: isSelected ? "700" : "500",
                    fontSize: 13,
                    marginLeft: 6,
                  }}
                >
                  {interest.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Yapay Zeka Akıllı Önerileri */}
        <View
          style={[
            styles.aiBox,
            {
              backgroundColor: isDark ? "#14141e" : "#f0f4ff",
              borderColor: isDark ? "#2e2e48" : "#dbeafe",
              borderWidth: 1,
            },
          ]}
        >
          <View style={styles.aiHeader}>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              <MaterialCommunityIcons
                name="robot-excited-outline"
                size={22}
                color={colors.primary}
              />
              <Text style={[styles.aiTitle, { color: colors.primary }]}>
                Pedagojik Yapay Zeka Danışmanı
              </Text>
            </View>
            {aiLoading && (
              <ActivityIndicator size="small" color={colors.primary} />
            )}
          </View>

          {aiSuggestion ? (
            <View style={{ marginTop: 6 }}>
              <Text
                style={{
                  fontSize: 13,
                  color: colors.textSecondary,
                  lineHeight: 18,
                  marginBottom: 8,
                }}
              >
                {aiSuggestion.pedagogicalAdvice}
              </Text>

              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 6,
                  marginBottom: 10,
                }}
              >
                {aiSuggestion.selectedGameNames?.map((gameName, idx) => (
                  <View
                    key={idx}
                    style={{
                      backgroundColor: isDark ? "#1e1e30" : "#eff4ff",
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      borderRadius: 6,
                      borderWidth: 1,
                      borderColor: isDark ? "#37375a" : "#dbeafe",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "700",
                        color: colors.primary,
                      }}
                    >
                      🎮 {gameName}
                    </Text>
                  </View>
                ))}
              </View>

              <TouchableOpacity
                onPress={handleApplyAiGames}
                activeOpacity={0.7}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  alignSelf: "flex-start",
                  paddingVertical: 6,
                  paddingHorizontal: 12,
                  borderRadius: 8,
                  backgroundColor: isAiApplied
                    ? isDark
                      ? "rgba(34, 197, 94, 0.2)"
                      : "#dcfce7"
                    : isDark
                    ? "#222232"
                    : "#f1f5f9",
                  borderWidth: 1,
                  borderColor: isAiApplied ? "#22c55e" : colors.cardBorder,
                }}
              >
                <MaterialCommunityIcons
                  name={isAiApplied ? "check-circle" : "plus-circle-outline"}
                  size={16}
                  color={isAiApplied ? "#22c55e" : colors.primary}
                />
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "600",
                    color: isAiApplied ? "#22c55e" : colors.primary,
                  }}
                >
                  {isAiApplied
                    ? "Oyunlar Çocuğa Atandı"
                    : "Önerilen Oyunları Ata"}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={[styles.aiText, { color: colors.textMuted }]}>
              {aiLoading
                ? "Yapay zekâ pedagojik oyun önerilerini hazırlıyor..."
                : "Pedagojik oyun önerileri almak için önce çocuğun yaşını girin ve yukarıdan en az bir ilgi alanına dokunun."}
            </Text>
          )}
        </View>

        {/* Veri Güvenliği Bilgilendirmesi */}
        <View
          style={{
            flexDirection: "row",
            gap: 12,
            opacity: 0.8,
            paddingHorizontal: 6,
            marginVertical: 12,
            alignItems: "center",
          }}
        >
          <MaterialCommunityIcons
            name="security"
            size={20}
            color={colors.primary}
          />
          <Text style={{ fontSize: 12, flex: 1, color: colors.textSecondary }}>
            Profil bilgileri şifrelenir ve yalnızca yetkili ebeveynler
            tarafından görüntülenebilir.
          </Text>
        </View>

        {/* Kaydet Butonu */}
        <View style={{ marginTop: 12, width: "100%" }}>
          <TouchableOpacity
            style={[
              styles.saveButton,
              { backgroundColor: colors.primary },
              loading && { opacity: 0.7 },
            ]}
            onPress={handleSaveProfile}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>Profili Kaydet</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AddProfileScreen;