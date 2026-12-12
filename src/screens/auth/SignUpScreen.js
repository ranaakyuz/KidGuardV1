import React, { useState, useRef } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { styles } from "./SignUpScreen.style";

// 🎯 Firebase Bağlantıları
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signOut,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../../api/firebaseConfig";
import { useTheme } from "../../context/ThemeContext";

const SignUpScreen = ({ navigation }) => {
  const { isDark } = useTheme();
  const scrollViewRef = useRef(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert("Eksik Bilgi", "Lütfen tüm alanları doldurun.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Zayıf Şifre", "Şifreniz en az 6 karakter olmalıdır.");
      return;
    }

    setLoading(true);

    try {
      // 1. Firebase Auth kullanıcısını oluştur
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const user = userCredential.user;

      // 2. Oturum henüz açıkken Firestore users belgesini yaz
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        fullName: name.trim(),
        email: email.trim().toLowerCase(),
        theme: isDark ? "dark" : "light",
        createdAt: new Date().toISOString(),
      });

      // 3. E-posta doğrulama bağlantısını gönder
      await sendEmailVerification(user);

      // 4. Doğrulama tamamlanmadan panele girilmemesi için oturumu kapat
      if (auth.currentUser) {
        await signOut(auth);
      }

      setLoading(false);
      Alert.alert(
        "Doğrulama Bağlantısı Gönderildi",
        `Kaydınız oluşturuldu!\n\n${email.trim()} adresine bir onay bağlantısı gönderdik. E-posta kutunuzdaki (gerekirse Spam/Gereksiz klasöründeki) bağlantıya tıklayıp hesabınızı onayladıktan sonra giriş yapabilirsiniz.`,
        [
          {
            text: "Giriş Ekranına Git",
            onPress: () => navigation.replace("Login"),
          },
        ]
      );
    } catch (error) {
      setLoading(false);
      console.log("Kayıt Hatası:", error.code, error.message);

      if (error.code === "auth/email-already-in-use") {
        Alert.alert("Kayıt Hatası", "Bu e-posta adresi zaten kullanımda.");
      } else if (error.code === "auth/invalid-email") {
        Alert.alert("Kayıt Hatası", "Geçersiz bir e-posta adresi girdiniz.");
      } else {
        Alert.alert(
          "Kayıt Hatası",
          "Hesap oluşturulurken bir sorun çıktı. Lütfen internet bağlantınızı kontrol edip tekrar deneyin."
        );
      }
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4648D4" />

      {/* 1. ÜST KAVİSLİ BAŞLIK BÖLÜMÜ */}
      <View style={styles.headerCard}>
        <View style={styles.headerContent}>
          <View style={styles.brandInfo}>
            <Text style={styles.brandTitle}>KidGuard</Text>
            <Text style={styles.brandSlogan}>
              Güvenli Dünyaya{"\n"}Adım Atın.
            </Text>
          </View>

          <Image
            source={require("../../../assets/icon.png")}
            style={styles.mascotImage}
            resizeMode="contain"
          />
        </View>
      </View>

      {/* 2. ALT FORM BÖLÜMÜ */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.keyboardContainer}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.formContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.welcomeTitle}>Hesap Oluşturun</Text>
          <Text style={styles.welcomeSub}>
            Ailenizin dijital güvenliğini başlatın
          </Text>

          {/* Ad Soyad Girişi */}
          <View style={styles.inputWrapper}>
            <MaterialCommunityIcons
              name="account-outline"
              size={20}
              color="#94A3B8"
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="Ad Soyad"
              placeholderTextColor="#94A3B8"
              keyboardAppearance={isDark ? "dark" : "light"}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              editable={!loading}
            />
          </View>

          {/* E-posta Girişi */}
          <View style={styles.inputWrapper}>
            <MaterialCommunityIcons
              name="email-outline"
              size={20}
              color="#94A3B8"
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="E-posta adresi"
              placeholderTextColor="#94A3B8"
              keyboardAppearance={isDark ? "dark" : "light"}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!loading}
            />
          </View>

          {/* Şifre Girişi */}
          <View style={styles.inputWrapper}>
            <MaterialCommunityIcons
              name="lock-outline"
              size={20}
              color="#94A3B8"
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="Şifre (en az 6 karakter)"
              placeholderTextColor="#94A3B8"
              keyboardAppearance={isDark ? "dark" : "light"}
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              editable={!loading}
              onFocus={() => {
                setTimeout(() => {
                  scrollViewRef.current?.scrollTo({ y: 140, animated: true });
                }, 150);
              }}
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() => setShowPassword(!showPassword)}
              disabled={loading}
            >
              <MaterialCommunityIcons
                name={showPassword ? "eye-outline" : "eye-off-outline"}
                size={20}
                color="#94A3B8"
              />
            </TouchableOpacity>
          </View>

          {/* Kayıt Ol Butonu */}
          <TouchableOpacity
            style={[styles.primaryButton, loading && { opacity: 0.7 }]}
            onPress={handleSignUp}
            disabled={loading}
            activeOpacity={0.88}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText}>Kayıt Ol</Text>
            )}
          </TouchableOpacity>

          {/* Giriş Yap Yönlendirmesi */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Zaten bir hesabınız var mı? </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate("Login")}
              disabled={loading}
            >
              <Text style={styles.loginLink}>Giriş Yap</Text>
            </TouchableOpacity>
          </View>

          {/* Güvenlik Rozeti */}
          <View style={styles.badge}>
            <MaterialCommunityIcons name="shield-check" size={16} color="#4648D4" />
            <Text style={styles.badgeText}>GÜVENLİ VERİ ŞİFRELEME</Text>
          </View>

          {/* Yasal Bağlantılar */}
          <View style={styles.legalLinks}>
            <TouchableOpacity
              onPress={() =>
                Alert.alert("Gizlilik Politikası", "Gizlilik politikası sayfası hazırlanıyor.")
              }
            >
              <Text style={styles.legalText}>GİZLİLİK POLİTİKASI</Text>
            </TouchableOpacity>
            <Text style={styles.dot}>•</Text>
            <TouchableOpacity
              onPress={() =>
                Alert.alert("Kullanım Şartları", "Kullanım şartları sayfası hazırlanıyor.")
              }
            >
              <Text style={styles.legalText}>KULLANIM ŞARTLARI</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default SignUpScreen;