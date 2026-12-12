import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { ActivityIndicator, Platform, StyleSheet, View } from "react-native";
import "react-native-gesture-handler";
import "react-native-url-polyfill/auto";
import { auth } from "./src/api/firebaseConfig";

import { ThemeProvider, useTheme } from "./src/context/ThemeContext";
import AnimalFeedScreen from "./src/games/AnimalFeedScreen";
import BlockCodingGame from "./src/games/BlockCodingGame";
import ColorGroupingScreen from "./src/games/ColorGroupingScreen";
import CommunityHelpersScreen from "./src/games/CommunityHelpersScreen";
import EmotionFaceScreen from "./src/games/EmotionFaceScreen";
import MathVillageScreen from "./src/games/MathVillageScreen";
import MemoryCardsScreen from "./src/games/MemoryCardsScreen";
import NumberLearnScreen from "./src/games/NumberLearnScreen";
import OppositesScreen from "./src/games/OppositesScreen";
import PatternGameScreen from "./src/games/PatternGameScreen";
import ScaleBalanceScreen from "./src/games/ScaleBalanceScreen";
import SeasonsScreen from "./src/games/SeasonsScreen";
import ShadowMatchScreen from "./src/games/ShadowMatchScreen";
import ShapeLearnScreen from "./src/games/ShapeLearnScreen";
import WasteSortingScreen from "./src/games/WasteSortingScreen";
import LoginScreen from "./src/screens/auth/LoginScreen";
import OnboardingScreen from "./src/screens/auth/OnboardingScreen";
import SignUpScreen from "./src/screens/auth/SignUpScreen";
import GameArenaScreen from "./src/screens/child/GameArena";
import SecurityOverlayScreen from "./src/screens/child/SecurityOverlay";
import SleepModeScreen from "./src/screens/child/SleepMode";
import AddProfileScreen from "./src/screens/parent/AddProfile";
import ChildInfoScreen from "./src/screens/parent/ChildInfo";
import DashboardScreen from "./src/screens/parent/Dashboard";
import ExitLockScreen from "./src/screens/parent/ExitLock";
import GameRulesScreen from "./src/screens/parent/GameRules";
import GameSelectionScreen from "./src/screens/parent/GameSelection";
import PersonalInfoScreen from "./src/screens/parent/PersonalInfo";
import SettingsScreen from "./src/screens/parent/Settings";
import StatsScreen from "./src/screens/parent/Stats";
import SplashScreen from "./src/screens/splash/SplashScreen";

const Stack = createStackNavigator();

function RootNavigator() {
  const { colors } = useTheme();
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState(null);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const checkInitialState = async () => {
      try {
        const seen = await AsyncStorage.getItem("hasSeenOnboarding");
        if (isMounted) {
          setHasSeenOnboarding(seen === "true");
        }
      } catch (e) {
        console.log("Onboarding okuma hatası:", e);
      }
    };

    checkInitialState();

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        try {
          await currentUser.reload();
        } catch (e) {
          console.log("Kullanıcı yenileme hatası:", e);
        }

        if (currentUser.emailVerified) {
          if (isMounted) {
            setUser(currentUser);
            setInitializing(false);
          }
        } else {
          // Oturumu burada kesmiyoruz ki SignUpScreen Firestore kaydını tamamlayabilsin;
          // yalnızca user state'ini null tutarak Dashboard'a erken geçişi engelliyoruz.
          if (isMounted) {
            setUser(null);
            setInitializing(false);
          }
        }
      } else {
        if (isMounted) {
          setUser(null);
          setInitializing(false);
        }
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  if (initializing) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        // 🎯 YALNIZCA E-POSTASI DOĞRULANMIŞ KULLANICI VARSA DASHBOARD, DEĞİLSE SPLASH
        initialRouteName={user ? "Dashboard" : "Splash"}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen
          name="Splash"
          component={SplashScreen}
          initialParams={{
            isAuthenticated: !!user,
            hasSeenOnboarding,
          }}
        />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="SignUp" component={SignUpScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="AddProfile" component={AddProfileScreen} />
        <Stack.Screen name="GameRules" component={GameRulesScreen} />
        <Stack.Screen name="GameSelection" component={GameSelectionScreen} />
        <Stack.Screen name="Stats" component={StatsScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="PersonalInfo" component={PersonalInfoScreen} />
        <Stack.Screen name="ExitLock" component={ExitLockScreen} />
        <Stack.Screen name="SleepMode" component={SleepModeScreen} />
        <Stack.Screen name="ChildInfo" component={ChildInfoScreen} />
        <Stack.Screen
          name="GameArena"
          component={GameArenaScreen}
          options={{
            headerShown: false,
            gestureEnabled: false,
            fullScreenGestureEnabled: false,
            headerLeft: () => null,
          }}
        />
        <Stack.Screen
          name="SecurityOverlay"
          component={SecurityOverlayScreen}
          options={{
            headerShown: false,
            gestureEnabled: false,
            presentation: "modal",
          }}
        />
        <Stack.Screen name="shadow_match" component={ShadowMatchScreen} />
        <Stack.Screen name="animal_feed" component={AnimalFeedScreen} />
        <Stack.Screen name="color_world" component={ColorGroupingScreen} />
        <Stack.Screen name="memory_game" component={MemoryCardsScreen} />
        <Stack.Screen name="emotion_face" component={EmotionFaceScreen} />
        <Stack.Screen name="shape_learn" component={ShapeLearnScreen} />
        <Stack.Screen name="seasons" component={SeasonsScreen} />
        <Stack.Screen name="number_learn" component={NumberLearnScreen} />
        <Stack.Screen name="opposites" component={OppositesScreen} />
        <Stack.Screen name="community_helpers" component={CommunityHelpersScreen} />
        <Stack.Screen name="pattern_game" component={PatternGameScreen} />
        <Stack.Screen name="math_village" component={MathVillageScreen} />
        <Stack.Screen name="waste_sorting" component={WasteSortingScreen} />
        <Stack.Screen name="scale_balance" component={ScaleBalanceScreen} />
        <Stack.Screen name="block_coding" component={BlockCodingGame} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  useEffect(() => {
    if (Platform.OS === "web") {
      const style = document.createElement("style");
      style.textContent = `
        html, body, #root {
          height: 100%;
          overflow-y: auto !important;
          -webkit-overflow-scrolling: touch;
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  return (
    <ThemeProvider>
      <View style={styles.root}>
        <RootNavigator />
      </View>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    height: "100%",
    width: "100%",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});