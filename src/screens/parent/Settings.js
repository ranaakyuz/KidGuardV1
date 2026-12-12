import React, { useState } from 'react';
import { 
  ScrollView, 
  Text, 
  TouchableOpacity, 
  View, 
  Alert,
  ActivityIndicator,
  StatusBar
} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { deleteUser } from 'firebase/auth';
import { doc, deleteDoc } from 'firebase/firestore'; 
import { auth, db } from "../../api/firebaseConfig";
import { useTheme } from "../../context/ThemeContext";
import { styles } from "./Settings.style";

const SettingsScreen = ({ navigation }) => {
  const { isDark, colors, toggleTheme } = useTheme();
  const [deleting, setDeleting] = useState(false);

  const handleDeleteAccount = () => {
    Alert.alert(
      "Hesabı Kalıcı Olarak Sil!",
      "Bu işlem geri alınamaz. Hesabınız, çocuk profilleriniz ve tüm verileriniz tamamen silinecektir. Onaylıyor musunuz?",
      [
        { text: "İptal", style: "cancel" },
        { 
          text: "Evet, Her Şeyi Sil", 
          style: "destructive",
          onPress: async () => {
            const user = auth.currentUser;
            if (!user) return;

            setDeleting(true);
            try {
              const userDocRef = doc(db, "users", user.uid);
              await deleteDoc(userDocRef);
              await deleteUser(user);

              Alert.alert("Başarılı", "Hesabınız ve tüm verileriniz kalıcı olarak silindi.", [
                {
                  text: "Tamam",
                  onPress: () => navigation.reset({
                    index: 0,
                    routes: [{ name: "SignUp" }],
                  })
                }
              ]);
            } catch (error) {
              console.log("Hesap silme hatası:", error);
              if (error.code === 'auth/requires-recent-login') {
                Alert.alert(
                  "Güvenlik Uyarısı",
                  "Hesabınızı silebilmek için yakın zamanda giriş yapmış olmanız gerekir. Lütfen çıkış yapıp tekrar giriş yaptıktan sonra tekrar deneyin."
                );
              } else {
                Alert.alert("Hata", "Hesap silinirken bir sorun oluştu.");
              }
            } finally {
              setDeleting(false);
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colors.statusBar} backgroundColor={colors.background} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.cardBorder }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Ayarlar</Text>
        <MaterialCommunityIcons name="shield-check" size={24} color={colors.primary} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { backgroundColor: colors.background }]}
      >
        {/* Hesap Bölümü */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>HESAP DETAYLARI</Text>
        
        {/* Kişisel Bilgileri Güncelle */}
        <View style={[styles.glassCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder, borderWidth: 1 }]}>
          <TouchableOpacity 
            style={styles.rowItem} 
            onPress={() => navigation.navigate("PersonalInfo")}
          >
            <View style={styles.iconLabelGroup}>
              <MaterialCommunityIcons name="account-cog-outline" size={24} color={colors.textSecondary} />
              <Text style={{ fontWeight: "600", color: colors.textPrimary }}>Kişisel Bilgileri Güncelle</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Çocuk Bilgilerini Güncelle */}
        <View style={[styles.glassCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder, borderWidth: 1, marginTop: 10 }]}>
          <TouchableOpacity 
            style={styles.rowItem} 
            onPress={() => navigation.navigate("ChildInfo")}
          >
            <View style={styles.iconLabelGroup}>
              <MaterialCommunityIcons name="account-child-outline" size={24} color={colors.textSecondary} />
              <Text style={{ fontWeight: "600", color: colors.textPrimary }}>Çocuk Bilgilerini Güncelle</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Görünüm Bölümü */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary, marginTop: 24 }]}>GÖRÜNÜM</Text>
        <View style={[styles.glassCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder, borderWidth: 1 }]}>
          <View style={styles.rowItem}>
            <View style={styles.iconLabelGroup}>
              <MaterialCommunityIcons name="palette-outline" size={24} color={colors.textSecondary} />
              <Text style={{ fontWeight: "600", color: colors.textPrimary }}>Tema</Text>
            </View>
            <View style={[styles.themeToggle, { backgroundColor: colors.surfaceVariant }]}>
              <TouchableOpacity 
                style={[
                  styles.themeOption, 
                  !isDark && { backgroundColor: colors.surface, elevation: 2 }
                ]} 
                onPress={() => toggleTheme('light')}
              >
                <Text style={{ fontSize: 11, fontWeight: "700", color: !isDark ? colors.primary : colors.textSecondary }}>Açık</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[
                  styles.themeOption, 
                  isDark && { backgroundColor: colors.cardBorder, elevation: 2 }
                ]} 
                onPress={() => toggleTheme('dark')}
              >
                <Text style={{ fontSize: 11, fontWeight: "700", color: isDark ? "#ffffff" : colors.textSecondary }}>Koyu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Ebeveyn Çıkış Kilidi Bölümü */}
        <View style={[styles.glassCard, styles.securityCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder, borderWidth: 1, marginTop: 20 }]}>
          <View style={{ flexDirection: "row", gap: 12, marginBottom: 15, alignItems: "center" }}>
            <View style={{ width: 40, height: 40, backgroundColor: colors.primary, borderRadius: 12, justifyContent: "center", alignItems: "center" }}>
              <MaterialCommunityIcons name="shield-lock" size={24} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.primary, fontWeight: "700", fontSize: 16 }}>Ebeveyn Çıkış Kilidi</Text>
              <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>
                Çocuk profiline özel çıkış doğrulamasını yapılandırın
              </Text>
            </View>
          </View>

          <Text style={{ color: colors.textSecondary, fontSize: 14, lineHeight: 20 }}>
            Çocuğunuzun uygulamadan çıkmasını engellemek için ona özel bir güvenlik doğrulaması belirleyin.
          </Text>

          <TouchableOpacity 
            style={[styles.lockOptionButton, { backgroundColor: colors.surfaceVariant, borderColor: colors.cardBorder }]} 
            onPress={() => navigation.navigate("ExitLock")}
          >
            <View>
              <Text style={{ fontWeight: "700", marginBottom: 8, color: colors.textPrimary }}>Kilit Tipini Ayarla veya Değiştir</Text>
              <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
                <MaterialCommunityIcons name="dots-grid" size={20} color={colors.primary} />
                <View style={{ width: 1, height: 20, backgroundColor: colors.cardBorder }} />
                <Text style={{ fontSize: 10, fontWeight: "900", color: colors.textSecondary }}>5 + 7 = ?</Text>
                <View style={{ width: 1, height: 20, backgroundColor: colors.cardBorder }} />
                <MaterialCommunityIcons name="numeric-4-box-outline" size={20} color={colors.textSecondary} />
              </View>
            </View>
            <MaterialCommunityIcons name="pencil-box-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Tehlikeli Bölge */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary, marginTop: 24 }]}>TEHLİKELİ BÖLGE</Text>
        <TouchableOpacity 
          style={[styles.deleteAccountCardButton, { backgroundColor: colors.surface, borderColor: colors.dangerLight, borderWidth: 1 }]} 
          onPress={handleDeleteAccount}
          disabled={deleting}
        >
          <View style={styles.iconLabelGroup}>
            {deleting ? (
              <ActivityIndicator size="small" color={colors.danger} />
            ) : (
              <MaterialCommunityIcons name="account-remove-outline" size={24} color={colors.danger} />
            )}
            <Text style={{ fontWeight: "700", color: colors.danger }}>
              {deleting ? "Hesap Siliniyor..." : "Hesabı Kalıcı Olarak Sil"}
            </Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color={colors.danger} />
        </TouchableOpacity>

        {/* Şifreleme Bilgisi */}
        <View style={{ alignItems: "center", marginTop: 20 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5, opacity: 0.6 }}>
            <MaterialCommunityIcons name="lock-outline" size={14} color={colors.textSecondary} />
            <Text style={{ fontSize: 11, fontWeight: "700", color: colors.textSecondary }}>UÇTAN UCA ŞİFRELENMİŞ VERİ</Text>
          </View>
          <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 5 }}>KidGuard</Text>
        </View>

        {/* Değişiklikleri Kaydet / Uygula Butonu */}
        <View style={styles.applyArea}>
          <TouchableOpacity style={[styles.applyButton, { backgroundColor: colors.primary }]} onPress={() => navigation.navigate("Dashboard")}>
            <Text style={{ color: "#fff", fontSize: 16, fontWeight: "700" }}>Değişiklikleri Uygula</Text>
            <MaterialCommunityIcons name="check-circle-outline" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Alt Gezinme Çubuğu */}
      <View style={[styles.bottomNav, { backgroundColor: colors.tabBarBg, borderColor: colors.tabBarBorder }]}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate("Dashboard")}>
          <MaterialCommunityIcons name="home" size={24} color={colors.textMuted} />
          <Text style={{ fontSize: 11, color: colors.textMuted }}>Ana Sayfa</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate("Stats")}>
          <MaterialCommunityIcons name="chart-bar" size={24} color={colors.textMuted} />
          <Text style={{ fontSize: 11, color: colors.textMuted }}>İstatistikler</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.navItem, styles.navItemActive, { backgroundColor: colors.primaryLight }]}>
          <MaterialCommunityIcons name="cog" size={24} color={colors.primary} />
          <Text style={{ fontSize: 11, color: colors.primary, fontWeight: "700" }}>Ayarlar</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default SettingsScreen;