import React, { useState, useEffect } from "react";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
  StatusBar,
  Platform,
  Image,
  KeyboardAvoidingView,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { styles } from "./LoginScreen.style";

// 🎯 Firebase Config & Auth Fonksiyonları
import { auth, db } from "../../api/firebaseConfig";
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
  GoogleAuthProvider,
  signInWithCredential,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { useTheme } from "../../context/ThemeContext";

// 🎯 Google Sign-In Kütüphanesi
import { GoogleSignin } from "@react-native-google-signin/google-signin";

const GOOGLE_WEB_CLIENT_ID =
  "546259582563-qjhr64kpemj0vjih3upl1fi8ljlosjc9.apps.googleusercontent.com";

const LoginScreen = ({ navigation }) => {
  const { colors, isDark } = useTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    try {
      GoogleSignin.configure({
        webClientId: GOOGLE_WEB_CLIENT_ID,
        offlineAccess: false,
      });
    } catch (e) {
      console.log("GoogleSignin configure hatası:", e);
    }
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert(
        "Eksik Bilgi",
        "Lütfen e-posta adresinizi ve şifrenizi eksiksiz doldurun."
      );
      return;
    }

    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const user = userCredential.user;

      if (!user.emailVerified) {
        await sendEmailVerification(user);
        await signOut(auth);
        setLoading(false);
        Alert.alert(
          "E-posta Onaylanmamış",
          `${email.trim()} adresine doğrulama bağlantısı gönderildi. Lütfen e-posta kutunuzu kontrol edip adresinizi onayladıktan sonra giriş yapın.`
        );
        return;
      }

      setLoading(false);
      navigation.replace("Dashboard");
    } catch (error) {
      setLoading(false);
      console.log("Giriş Hatası:", error.code, error.message);

      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/user-not-found" ||
        error.code === "auth/wrong-password"
      ) {
        Alert.alert(
          "Giriş Başarısız",
          "E-posta veya şifre hatalı. Lütfen bilgilerinizi kontrol edin."
        );
      } else if (error.code === "auth/invalid-email") {
        Alert.alert("Giriş Başarısız", "Geçersiz bir e-posta adresi girdiniz.");
      } else if (error.code === "auth/network-request-failed") {
        Alert.alert(
          "Bağlantı Hatası",
          "İnternet bağlantınızı kontrol edip tekrar deneyin."
        );
      } else {
        Alert.alert("Sistem Hatası", "Giriş yapılırken beklenmedik bir hata oluştu.");
      }
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const signInResult = await GoogleSignin.signIn();

      const idToken = signInResult.data?.idToken || signInResult.idToken;

      if (!idToken) {
        throw new Error("Google idToken alınamadı.");
      }

      const googleCredential = GoogleAuthProvider.credential(idToken);
      const userCredential = await signInWithCredential(auth, googleCredential);
      const user = userCredential.user;

      const userDocRef = doc(db, "users", user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (!userDocSnap.exists()) {
        await setDoc(userDocRef, {
          fullName: user.displayName || "Guardian",
          email: user.email,
          parentAvatar: "guardian-shield",
          createdAt: serverTimestamp(),
        });
      }

      setGoogleLoading(false);
      navigation.replace("Dashboard");
    } catch (error) {
      setGoogleLoading(false);
      console.log("Google Giriş Hatası:", error);
      if (error.code === "SIGN_IN_CANCELLED") {
      } else if (error.code === "IN_PROGRESS") {
      } else if (error.code === "PLAY_SERVICES_NOT_AVAILABLE") {
        Alert.alert("Hata", "Google Play Hizmetleri cihazınızda güncel değil.");
      } else {
        Alert.alert("Google Giriş Hatası", "Google ile giriş yapılırken bir sorun oluştu.");
      }
    }
  };

  const handleAppleSignInAlert = () => {
    Alert.alert(
      "Apple ile Giriş",
      "Apple ile Giriş özelliği kurumsal Apple Geliştirici Hesabı entegrasyonu ve onay sürecindedir. Lütfen e-posta veya Google ile giriş yapınız.",
      [{ text: "Anladım", style: "default" }]
    );
  };

  const handleDirectPasswordReset = async () => {
    const targetEmail = email.trim();

    if (!targetEmail) {
      Alert.alert(
        "Eksik Bilgi",
        "Lütfen önce e-posta alanına kayıtlı adresinizi yazın."
      );
      return;
    }

    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, targetEmail);
      setResetLoading(false);
      Alert.alert(
        "Bağlantı Gönderildi",
        `${targetEmail} adresine şifre sıfırlama bağlantısı iletildi.`
      );
    } catch (error) {
      setResetLoading(false);
      console.log("Şifre sıfırlama hatası:", error.code, error.message);

      if (error.code === "auth/invalid-email") {
        Alert.alert("Hata", "Lütfen geçerli formatta bir e-posta adresi girin.");
      } else {
        Alert.alert(
          "Bağlantı Gönderildi",
          `${targetEmail} adresine kayıtlı bir hesap varsa bağlantı iletilecektir.`
        );
      }
    }
  };

  const isEmailEntered = email.trim().length > 3;
  const isAnyLoading = loading || resetLoading || googleLoading;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#16194f" />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bounces={true}
        >
          {/* 1. ÜST KAVİSLİ BAŞLIK (Orijinal Boyutunda, Scroll İçinde) */}
          <View style={styles.headerCard}>
            <View style={styles.headerContent}>
              <View style={styles.brandInfo}>
                <Text style={styles.brandTitle}>KidGuard</Text>
                <Text style={styles.brandSlogan}>
                  Güvenli Ekran,{"\n"}Neşeli Oyun.
                </Text>
              </View>

              <Image
                source={require("../../../assets/icon.png")}
                style={styles.mascotImage}
                resizeMode="contain"
              />
            </View>
          </View>

          {/* 2. FORM ALANI */}
          <View style={styles.formContainer}>
            <Text style={styles.welcomeTitle}>Tekrar Hoş Geldiniz</Text>
            <Text style={styles.welcomeSub}>
              Ebeveyn paneline erişmek için giriş yapın
            </Text>

            {/* Email Input */}
            <View style={styles.inputWrapper}>
              <MaterialCommunityIcons
                name="email-outline"
                size={20}
                color="#94A3B8"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="E-posta"
                placeholderTextColor="#94A3B8"
                keyboardAppearance={isDark ? "dark" : "light"}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!isAnyLoading}
              />
            </View>

            {/* Password Input */}
            <View style={styles.inputWrapper}>
              <MaterialCommunityIcons
                name="lock-outline"
                size={20}
                color="#94A3B8"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Şifre"
                placeholderTextColor="#94A3B8"
                keyboardAppearance={isDark ? "dark" : "light"}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                editable={!isAnyLoading}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
                disabled={isAnyLoading}
              >
                <MaterialCommunityIcons
                  name={showPassword ? "eye-outline" : "eye-off-outline"}
                  size={20}
                  color="#94A3B8"
                />
              </TouchableOpacity>
            </View>

            {/* Forgot Password */}
            <View style={styles.forgotRow}>
              <TouchableOpacity
                onPress={handleDirectPasswordReset}
                disabled={isAnyLoading}
              >
                {resetLoading ? (
                  <ActivityIndicator size="small" color="#17184d" />
                ) : (
                  <Text
                    style={[
                      styles.forgotText,
                      {
                        color: isEmailEntered ? "#17184d" : "#94A3B8",
                        fontWeight: isEmailEntered ? "700" : "500",
                      },
                    ]}
                  >
                    Şifremi Unuttum?
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={[styles.loginButton, isAnyLoading && { opacity: 0.7 }]}
              onPress={handleLogin}
              disabled={isAnyLoading}
              activeOpacity={0.88}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.loginButtonText}>Giriş Yap</Text>
              )}
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>veya şununla devam et</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Social Logins */}
            <View style={styles.socialGrid}>
              <TouchableOpacity
                style={styles.socialButton}
                disabled={isAnyLoading}
                onPress={handleGoogleSignIn}
              >
                {googleLoading ? (
                  <ActivityIndicator size="small" color="#DB4437" />
                ) : (
                  <>
                    <MaterialCommunityIcons name="google" size={20} color="#DB4437" />
                    <Text style={styles.socialText}>Google</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.socialButton}
                disabled={isAnyLoading}
                onPress={handleAppleSignInAlert}
              >
                <MaterialCommunityIcons name="apple" size={20} color="#0F172A" />
                <Text style={styles.socialText}>Apple</Text>
              </TouchableOpacity>
            </View>

            {/* Sign Up Link */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Hesabınız yok mu? </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate("SignUp")}
                disabled={isAnyLoading}
              >
                <Text style={styles.signUpLink}>Kayıt Olun</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default LoginScreen;