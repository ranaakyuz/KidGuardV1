import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../api/firebaseConfig'; // Yolunu kontrol et

export const lightColors = {
  mode: 'light',
  background: '#f8fafc',
  surface: '#ffffff',
  surfaceVariant: '#eff4ff',
  cardBorder: '#e2e8f0',
  textPrimary: '#0f172a',
  textSecondary: '#64748b',
  textMuted: '#94a3b8',
  primary: '#4648d4',
  primaryLight: '#e0e7ff',
  accent: '#8127cf',
  danger: '#ef4444',
  dangerLight: '#fee2e2',
  tabBarBg: '#ffffff',
  tabBarBorder: '#e2e8f0',
  statusBar: 'dark-content',
};

export const darkColors = {
  mode: 'dark',
  background: '#000000',
  surface: '#121212',
  surfaceVariant: '#1e1e1e',
  cardBorder: '#27272a',
  textPrimary: '#ffffff',
  textSecondary: '#a1a1aa',
  textMuted: '#71717a',
  primary: '#6366f1',
  primaryLight: 'rgba(99, 102, 241, 0.2)',
  accent: '#a855f7',
  danger: '#ef4444',
  dangerLight: 'rgba(239, 68, 68, 0.2)',
  tabBarBg: '#09090b',
  tabBarBorder: '#27272a',
  statusBar: 'light-content',
};

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);
  const [themeLoaded, setThemeLoaded] = useState(false);

  useEffect(() => {
    const loadSavedTheme = async () => {
      try {
        // 1. Önce telefonun yerel hafızasından oku (Login ekranları için kritik)
        const cachedTheme = await AsyncStorage.getItem('appTheme');
        if (cachedTheme !== null) {
          setIsDark(cachedTheme === 'dark');
        } else {
          // 2. Cihazda yoksa ve giriş yapılmışsa Firestore'dan çek
          const user = auth.currentUser;
          if (user) {
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            if (userDoc.exists() && userDoc.data().theme) {
              const firestoreTheme = userDoc.data().theme;
              setIsDark(firestoreTheme === 'dark');
              await AsyncStorage.setItem('appTheme', firestoreTheme);
            }
          }
        }
      } catch (e) {
        console.log('Tema okunamadı:', e);
      } finally {
        setThemeLoaded(true);
      }
    };

    loadSavedTheme();
  }, []);

  const toggleTheme = async (themeMode) => {
    const isTargetDark = themeMode === 'dark';
    setIsDark(isTargetDark);

    try {
      // Her halükarda cihaza yaz (Çıkış yapılsa bile login koyu kalsın)
      await AsyncStorage.setItem('appTheme', themeMode);

      // Oturum varsa Firestore'a da kaydet
      const user = auth.currentUser;
      if (user) {
        await updateDoc(doc(db, 'users', user.uid), {
          theme: themeMode,
        });
      }
    } catch (e) {
      console.log('Tema kayıt hatası:', e);
    }
  };

  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ isDark, colors, toggleTheme, themeLoaded }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);