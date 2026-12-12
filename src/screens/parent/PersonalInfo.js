import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  LayoutAnimation,
  Modal,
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

// 🎯 3D Ebeveyn Avatar Sözlüğü & Yardımcıları
import {
  AVAILABLE_PARENT_AVATARS,
  getParentAvatarSource,
  PARENT_AVATAR_MAP,
} from "../../constants/avatar";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const PersonalInfoScreen = ({ navigation, route }) => {
  const { colors, isDark } = useTheme();

  const [currentUsername, setCurrentUsername] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [selectedParentAvatar, setSelectedParentAvatar] = useState(
    route.params?.initialParentAvatar || "shield",
  );

  // Şifre State'leri
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // UI & Akordiyon Durumları
  const [isUsernameOpen, setIsUsernameOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  // 🎯 Kullanıcı Bilgilerini Firestore'dan Çekme
  useEffect(() => {
    const fetchUserData = async () => {
      const user = auth.currentUser;
      if (!user) return;

      try {
        const userDocRef = doc(db, "users", user.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
          const data = userDocSnap.data();
          setCurrentUsername(data.fullName || user.displayName || "Ebeveyn");
          if (data.parentAvatar) setSelectedParentAvatar(data.parentAvatar);
        } else {
          setCurrentUsername(user.displayName || "Ebeveyn");
        }
      } catch (error) {
        console.log("Kullanıcı verisi okunamadı:", error);
      }
    };

    fetchUserData();
  }, []);

  const toggleSection = (section) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (section === "username") {
      setIsUsernameOpen(!isUsernameOpen);
      if (!isUsernameOpen) setIsPasswordOpen(false);
    }
    if (section === "password") {
      setIsPasswordOpen(!isPasswordOpen);
      if (!isPasswordOpen) setIsUsernameOpen(false);
    }
  };

  // 🎯 Kullanıcı Adını Kaydetme
  const handleSaveUsername = async () => {
    if (!newUsername.trim()) {
      Alert.alert("Uyarı", "Lütfen geçerli bir isim girin.");
      return;
    }

    const user = auth.currentUser;
    if (!user) return;

    setLoading(true);
    try {
      await updateProfile(user, { displayName: newUsername.trim() });
      await updateDoc(doc(db, "users", user.uid), {
        fullName: newUsername.trim(),
      });

      setCurrentUsername(newUsername.trim());
      setNewUsername("");
      setIsUsernameOpen(false);
      Alert.alert("Başarılı", "Kullanıcı adınız başarıyla güncellendi.");
    } catch (error) {
      console.log("İsim güncelleme hatası:", error);
      Alert.alert("Hata", "Kullanıcı adı güncellenirken bir sorun oluştu.");
    } finally {
      setLoading(false);
    }
  };

  // 🎯 Şifreyi Güvenli Güncelleme
  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword) {
      Alert.alert("Uyarı", "Lütfen mevcut ve yeni şifrenizi eksiksiz girin.");
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert("Uyarı", "Yeni şifreniz en az 6 karakter olmalıdır.");
      return;
    }

    const user = auth.currentUser;
    if (!user || !user.email) return;

    setLoading(true);
    try {
      const credential = EmailAuthProvider.credential(
        user.email,
        currentPassword,
      );
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);

      setCurrentPassword("");
      setNewPassword("");
      setIsPasswordOpen(false);
      Alert.alert("Başarılı", "Şifreniz başarıyla değiştirildi.");
    } catch (error) {
      console.log("Şifre güncelleme hatası:", error);
      if (
        error.code === "auth/wrong-password" ||
        error.code === "auth/invalid-credential"
      ) {
        Alert.alert("Hata", "Mevcut şifrenizi hatalı girdiniz.");
      } else {
        Alert.alert("Hata", "Şifre güncellenemedi. Lütfen tekrar deneyin.");
      }
    } finally {
      setLoading(false);
    }
  };

  // 🎯 Ebeveyn Avatarı Değiştirme
  const handleSelectAvatar = async (avatarId) => {
    setSelectedParentAvatar(avatarId);
    setAvatarModalVisible(false);

    const user = auth.currentUser;
    if (!user) return;

    try {
      await updateDoc(doc(db, "users", user.uid), { parentAvatar: avatarId });
    } catch (error) {
      console.log("Ebeveyn avatarı kaydetme hatası:", error);
    }
  };

  const activeParentObj =
    PARENT_AVATAR_MAP[selectedParentAvatar] ||
    PARENT_AVATAR_MAP["shield"] ||
    AVAILABLE_PARENT_AVATARS[0];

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
          Kişisel Bilgiler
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
        {/* Hero & 3D Ebeveyn Avatar Alanı */}
        <View style={styles.hero}>
          <View style={{ position: "relative", alignSelf: "center" }}>
            <View
              style={[
                styles.avatarWrapper,
                {
                  width: 104,
                  height: 104,
                  borderRadius: 52,
                  borderWidth: 3,
                  borderColor: activeParentObj.borderColor || colors.primary,
                  backgroundColor: isDark ? "#1e1e2d" : (activeParentObj.bg || "#eff4ff"),
                  justifyContent: "center",
                  alignItems: "center",
                  overflow: "hidden",
                },
              ]}
            >
              <Image
                source={getParentAvatarSource(selectedParentAvatar)}
                style={{ width: "100%", height: "100%" }}
                resizeMode="cover"
              />
            </View>

            {/* Düzenleme Rozeti */}
            <TouchableOpacity
              style={[
                styles.editIconBadge,
                {
                  backgroundColor: colors.primary,
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  bottom: 2,
                  right: -4,
                  borderWidth: 2.5,
                  borderColor: colors.surface,
                },
              ]}
              onPress={() => setAvatarModalVisible(true)}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons name="pencil" size={16} color="#fff" />
            </TouchableOpacity>
          </View>

          <Text
            style={{
              fontSize: 22,
              fontWeight: "700",
              color: colors.textPrimary,
              marginTop: 12,
            }}
          >
            {currentUsername || "Ebeveyn"}
          </Text>
          <Text style={{ color: colors.textSecondary, marginTop: 4 }}>
            Rol: {activeParentObj.label}
          </Text>
        </View>

        {/* 1. Kullanıcı Adı Değiştir Bölümü */}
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
                Kullanıcı Adını Değiştir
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
                Mevcut Kullanıcı Adı
              </Text>
              <View
                style={{
                  backgroundColor: colors.surfaceVariant,
                  padding: 12,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: colors.cardBorder,
                }}
              >
                <Text style={{ color: colors.textPrimary, fontWeight: "600" }}>
                  {currentUsername || "Ebeveyn"}
                </Text>
              </View>

              <Text
                style={[
                  styles.label,
                  { color: colors.textSecondary, marginTop: 12 },
                ]}
              >
                Yeni Kullanıcı Adı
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
                placeholder="Yeni kullanıcı adını girin"
                placeholderTextColor={colors.textMuted}
                keyboardAppearance={isDark ? "dark" : "light"}
                value={newUsername}
                onChangeText={setNewUsername}
              />

              <TouchableOpacity
                style={[
                  styles.saveMiniButton,
                  { backgroundColor: colors.primary },
                ]}
                onPress={handleSaveUsername}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={{ color: "#fff", fontWeight: "700" }}>
                    Değişiklikleri Kaydet
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* 2. Şifre Değiştir Bölümü */}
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
            onPress={() => toggleSection("password")}
            activeOpacity={0.7}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View
                style={[
                  styles.iconBox,
                  {
                    backgroundColor: isDark
                      ? "rgba(168, 85, 247, 0.15)"
                      : "#f0dbff",
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name="lock-reset"
                  size={24}
                  color="#a855f7"
                />
              </View>
              <Text
                style={{
                  fontWeight: "600",
                  fontSize: 16,
                  color: colors.textPrimary,
                }}
              >
                Şifre Değiştir
              </Text>
            </View>
            <MaterialCommunityIcons
              name={isPasswordOpen ? "chevron-up" : "chevron-down"}
              size={24}
              color={isPasswordOpen ? "#a855f7" : colors.textSecondary}
            />
          </TouchableOpacity>

          {isPasswordOpen && (
            <View style={{ marginTop: 20 }}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Mevcut Şifre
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
                secureTextEntry
                placeholder="••••••••"
                placeholderTextColor={colors.textMuted}
                keyboardAppearance={isDark ? "dark" : "light"}
                value={currentPassword}
                onChangeText={setCurrentPassword}
              />

              <Text
                style={[
                  styles.label,
                  { color: colors.textSecondary, marginTop: 12 },
                ]}
              >
                Yeni Şifre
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
                secureTextEntry
                placeholder="Yeni şifrenizi girin (en az 6 karakter)"
                placeholderTextColor={colors.textMuted}
                keyboardAppearance={isDark ? "dark" : "light"}
                value={newPassword}
                onChangeText={setNewPassword}
              />

              <TouchableOpacity
                style={[styles.saveMiniButton, { backgroundColor: "#a855f7" }]}
                onPress={handleUpdatePassword}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={{ color: "#fff", fontWeight: "700" }}>
                    Şifreyi Güncelle
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>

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

      {/* 🎯 3D Ebeveyn Avatar Seçim Modalı */}
      <Modal visible={avatarModalVisible} transparent animationType="fade">
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.7)",
            justifyContent: "center",
            alignItems: "center",
            padding: 20,
          }}
        >
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 24,
              padding: 22,
              width: "92%",
              alignItems: "center",
              borderWidth: 1,
              borderColor: colors.cardBorder,
              maxHeight: "80%",
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "800",
                marginBottom: 6,
                color: colors.textPrimary,
              }}
            >
              Ebeveyn Avatarı Seçin
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: colors.textSecondary,
                marginBottom: 18,
                textAlign: "center",
              }}
            >
              Bu avatar kilit açma ekranlarında koruyucu simgeniz olarak gösterilir.
            </Text>

            <ScrollView
              contentContainerStyle={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 14,
                justifyContent: "center",
              }}
            >
              {AVAILABLE_PARENT_AVATARS.map((item) => {
                const isSelected = selectedParentAvatar === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => handleSelectAvatar(item.id)}
                    style={{
                      width: 80,
                      height: 95,
                      borderRadius: 18,
                      backgroundColor: isSelected
                        ? isDark
                          ? "rgba(99, 102, 241, 0.25)"
                          : "#eff4ff"
                        : isDark
                          ? "#1c1c28"
                          : item.bg,
                      justifyContent: "center",
                      alignItems: "center",
                      borderWidth: isSelected ? 2.5 : 1,
                      borderColor: isSelected
                        ? (item.borderColor || colors.primary)
                        : colors.cardBorder,
                      padding: 6,
                    }}
                  >
                    <View
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: 27,
                        overflow: "hidden",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Image
                        source={item.image}
                        style={{ width: "100%", height: "100%" }}
                        resizeMode="cover"
                      />
                    </View>
                    <Text
                      numberOfLines={1}
                      style={{
                        fontSize: 11,
                        fontWeight: isSelected ? "700" : "500",
                        color: isSelected
                          ? colors.textPrimary
                          : colors.textMuted,
                        marginTop: 6,
                      }}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TouchableOpacity
              style={{
                marginTop: 20,
                paddingVertical: 10,
                paddingHorizontal: 24,
                borderRadius: 12,
                backgroundColor: colors.surfaceVariant,
              }}
              onPress={() => setAvatarModalVisible(false)}
            >
              <Text style={{ color: colors.textPrimary, fontWeight: "700" }}>
                Kapat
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
          <Text style={{ fontSize: 11, color: colors.textMuted }}>Ana Sayfa</Text>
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
          <Text style={{ fontSize: 11, color: colors.textMuted }}>İstatistikler</Text>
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

export default PersonalInfoScreen;