// src/screens/splash/SplashScreen.js
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { auth } from "../../api/firebaseConfig";

const { width } = Dimensions.get("window");

export default function SplashScreen({ navigation, route }) {
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  // App.js'ten garanti gelen oturum durumları
  const { isAuthenticated, hasSeenOnboarding: paramSeen } = route.params || {};

  useEffect(() => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 850,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(async () => {
      try {
        let seen = paramSeen;
        if (seen === undefined) {
          const storedSeen = await AsyncStorage.getItem("hasSeenOnboarding");
          seen = storedSeen === "true";
        }

        // Kullanıcı giriş yapmış mı kontrolü (Parametre veya Firebase auth kontrolü)
        const isUserLoggedIn = Boolean(isAuthenticated || auth.currentUser);

        if (!seen) {
          navigation.replace("Onboarding");
        } else if (isUserLoggedIn) {
          navigation.replace("Dashboard");
        } else {
          navigation.replace("Login");
        }
      } catch (e) {
        navigation.replace("Onboarding");
      }
    }, 2400);

    return () => clearTimeout(timer);
  }, [navigation, isAuthenticated, paramSeen]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F3F5F9" />

      <Animated.View
        style={[
          styles.content,
          {
            opacity: opacityAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* 1. Doğal Logo */}
        <Animated.Image
          source={require("../../../assets/icon.png")}
          style={styles.logo}
          resizeMode="contain"
        />

        {/* 2. 3D Puf / Balon "KidGuard" Yazı Görseli */}
        <Animated.Image
          source={require("../../../assets/logo.png")}
          style={styles.titleImage}
          resizeMode="contain"
        />

        {/* 3. Yumuşak Slogan Rozeti */}
        <View style={styles.badge}>
          <Text style={styles.slogan}>Güvenli Ekran, Neşeli Oyun</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#17184d",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: width * 0.46,
    height: width * 0.46,
    borderRadius: 36,
    marginBottom: 20,
    shadowColor: "#4648D4",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
  },
  titleImage: {
    width: width * 0.65,
    height: 72,
    marginBottom: 14,
  },
  badge: {
    backgroundColor: "#E0E7FF",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 24,
  },
  slogan: {
    fontSize: 13,
    fontWeight: "700",
    color: "#17184d",
    letterSpacing: 0.4,
    fontFamily: Platform.select({
      ios: "System",
      android: "sans-serif-rounded",
      default: "System",
    }),
  },
});