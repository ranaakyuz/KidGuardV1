import * as NavigationBar from "expo-navigation-bar";
import { Linking, Platform, StatusBar } from "react-native";

// ⚙️ Ayarlara Yönlendir (Flash karttaki buton için)
export const openSecuritySettings = () => {
  if (Platform.OS === "android") {
    Linking.sendIntent("android.settings.SECURITY_SETTINGS").catch(() => {
      Linking.openSettings();
    });
  } else {
    Linking.openSettings();
  }
};

// 🔒 Kiosk Modu: Sistem çubuklarını güvenli şekilde gizle
export const lockToKiosk = async () => {
  try {
    StatusBar.setHidden(true, "none");
  } catch (e) {}

  if (Platform.OS === "android") {
    try {
      // Fonksiyonların tanımlı olup olmadığını kontrol et (Expo Go patlamasın)
      if (typeof NavigationBar?.setVisibilityAsync === "function") {
        await NavigationBar.setVisibilityAsync("hidden");
      }
      if (typeof NavigationBar?.setBehaviorAsync === "function") {
        await NavigationBar.setBehaviorAsync("overlay-swipe");
      }
    } catch (e) {
      // Sessizce geç
    }
  }
};

// 🔓 Kiosk Çıkışı: Sistem çubuklarını geri getir
export const unlockKiosk = async () => {
  try {
    StatusBar.setHidden(false, "none");
  } catch (e) {}

  if (Platform.OS === "android") {
    try {
      if (typeof NavigationBar?.setVisibilityAsync === "function") {
        await NavigationBar.setVisibilityAsync("visible");
      }
    } catch (e) {}
  }
};