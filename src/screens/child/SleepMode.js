import { MaterialCommunityIcons } from "@expo/vector-icons";
import { CommonActions, useFocusEffect } from "@react-navigation/native";
import * as NavigationBar from "expo-navigation-bar";
import { useCallback, useEffect, useRef } from "react";
import {
  Animated,
  AppState,
  BackHandler,
  Image,
  Platform,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { lockToKiosk } from "../../utils/kioskManager";
import { styles } from "./SleepMode.style";

// 🎯 Doğru Servis Yolu
import SoundManager from "../../services/SoundManager";

const SleepModeScreen = ({ navigation, route }) => {
  const selectedLock = route.params?.lockMode || "math";
  const kidId = route.params?.kidId;
  const pinCode = route.params?.pinCode;
  const patternPath = route.params?.patternPath;

  const floatAnim1 = useRef(new Animated.Value(0)).current;
  const floatAnim2 = useRef(new Animated.Value(0)).current;
  const floatAnim3 = useRef(new Animated.Value(0)).current;
  const appState = useRef(AppState.currentState);

  // 🔊 1. UYKU EKRANI AÇILINCA SESİ ÇAL & EKRANDAN ÇIKINCA SUSTUR
  useEffect(() => {
    SoundManager?.playSound?.("sleep_intro");

    return () => {
      SoundManager?.stopSound?.("sleep_intro");
    };
  }, []);

  // 🎯 KİOSK VE NAVİGASYON BARI ZORLAMA
  useFocusEffect(
    useCallback(() => {
      // 1. Kiosk kilidini zorla tetikle
      lockToKiosk();

      // 2. Üst ve alt barları zorla kapat
      StatusBar.setHidden(true, "none");

      const hideBars = async () => {
        if (Platform.OS === "android") {
          try {
            await NavigationBar.setVisibilityAsync("hidden");
            await NavigationBar.setBehaviorAsync("overlay-swipe");
          } catch (e) {
            console.log("NavBar gizleme hatası:", e);
          }
        }
      };

      hideBars();
      // Bazen Android Activity transition sırasında barları geri açar, 300ms sonra tekrar teyit et:
      const timer = setTimeout(hideBars, 300);

      // 3. Donanım geri tuşunu engelle
      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        () => true,
      );

      return () => {
        clearTimeout(timer);
        backHandler.remove();
      };
    }, []),
  );

  // 🎯 Sistem kilidi açıldığında Dashboard'a yönlendir (1. Senaryo)
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        // Arka plandan dönerken sesi durdur
        SoundManager?.stopSound?.("sleep_intro");

        StatusBar.setHidden(false, "none");
        if (Platform.OS === "android") {
          NavigationBar.setVisibilityAsync("visible").catch(() => {});
        }
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: "Dashboard" }],
          }),
        );
      }
      appState.current = nextAppState;
    });

    return () => subscription.remove();
  }, [navigation]);

  // 🎯 3. JEST VE NAVİGASYON KORUMASI (Ebeveyn Dashboard'a giderken veya reset atarken ASLA engelleme)
  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (e) => {
      const action = e.data.action;
      const targetName = action?.payload?.name;
      const actionType = action?.type;
      const isParent = action?.payload?.params?.isParentAuthSuccess;

      // 1. Ebeveyn doğrulaması, Yığın Sıfırlama (RESET) veya Dashboard geçişi varsa İZİN VER
      if (
        isParent ||
        targetName === "Dashboard" ||
        targetName === "SecurityOverlay" ||
        actionType === "RESET" ||
        action?.payload?.routes?.some((r) => r.name === "Dashboard")
      ) {
        // Çıkış aksiyonunda sesi kes
        SoundManager?.stopSound?.("sleep_intro");
        return; // Geçişe izin ver
      }

      // 2. Sadece çocuğun geriye kaydırma / yetkisiz çıkışlarını engelle
      e.preventDefault();
    });

    return unsubscribe;
  }, [navigation]);

  // Animasyon
  useEffect(() => {
    const createAnimation = (anim, delay) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(anim, {
              toValue: 1,
              duration: 4000,
              useNativeDriver: true,
            }),
          ]),
        ]),
      );
    };

    createAnimation(floatAnim1, 0).start();
    createAnimation(floatAnim2, 1000).start();
    createAnimation(floatAnim3, 2000).start();
  }, [floatAnim1, floatAnim2, floatAnim3]);

  const getZStyle = (anim) => ({
    opacity: anim.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [0.3, 1, 0],
    }),
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -60],
        }),
      },
    ],
  });

  // 🛑 KİLİT EKRANINA GEÇİŞ: Sesi hemen sustur ve kilit ekranına yönlendir
  const handleExitAttempt = () => {
    SoundManager?.stopSound?.("sleep_intro");

    navigation.navigate("SecurityOverlay", {
      type: selectedLock,
      kidId,
      isTimeExpired: true,
      remainingSeconds: 0,
      pinCode,
      patternPath,
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden={true} />

      <View style={styles.star1} />
      <View style={styles.star2} />
      <View style={styles.star3} />

      <View style={styles.moonContainer}>
        <View style={styles.moon}>
          <View style={styles.moonEyes}>
            <View style={styles.moonEye} />
            <View style={styles.moonEye} />
          </View>
          <View style={styles.moonMouth} />
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Oyun Bitti!</Text>
          <Text style={styles.subtitle}>Dinlenme Zamanı!</Text>
        </View>

        <View style={styles.illustrationContainer}>
          <View style={styles.cloudBed} />
          <View style={styles.foxWrapper}>
            <Image
              source={{
                uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuAaw4jjuitmxq3B_zJ4_2EPfB7jRWUSaURinMU7GkrqTLrtDFI-vM8rGRfLJ5ZwqL7LwHVu2FQZgCvtVF9FJXJSVUm8uk2w-Fhs5slp6ypFzOBfvkJp81JgZ7G23i8m0o6T79MbKlec3cp1BREAAfcvZrgKXrX5aEbLRJML2LrY7LDGe2dEOm1UWdn1bzIJ-yiP7BrZbdASWUA5dImQngieo_opVO4sCJblIe2FILOXx5H6koBkoXS7bCCLjCCV6jeJVaETNJXUY4m8",
              }}
              style={styles.foxImage}
            />
            <Animated.Text
              style={[styles.zzz, styles.z1, getZStyle(floatAnim1)]}
            >
              Z
            </Animated.Text>
            <Animated.Text
              style={[styles.zzz, styles.z2, getZStyle(floatAnim2)]}
            >
              z
            </Animated.Text>
            <Animated.Text
              style={[styles.zzz, styles.z3, getZStyle(floatAnim3)]}
            >
              z
            </Animated.Text>
          </View>
        </View>

        <View style={styles.footerIcons}>
          <MaterialCommunityIcons
            name="star-four-points"
            size={32}
            color="rgba(225, 232, 255, 0.4)"
          />
          <MaterialCommunityIcons
            name="weather-night"
            size={40}
            color="rgba(225, 232, 255, 0.4)"
          />
          <MaterialCommunityIcons
            name="star-four-points"
            size={32}
            color="rgba(225, 232, 255, 0.4)"
          />
        </View>
      </View>

      <TouchableOpacity
        style={styles.exitButton}
        onPress={handleExitAttempt}
        activeOpacity={0.8}
      >
        <MaterialCommunityIcons
          name="lock"
          size={28}
          color="rgba(255, 255, 255, 0.6)"
        />
      </TouchableOpacity>
    </View>
  );
};

export default SleepModeScreen;