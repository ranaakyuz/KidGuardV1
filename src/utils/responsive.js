// src/utils/responsive.js
import { Dimensions, Platform } from 'react-native';

const { width: rawWidth, height: rawHeight } = Dimensions.get('window');

// Web'de tarayıcı genişliği ne olursa olsun mobil oranında sabit tutar; mobilde gerçek ekranı kullanır
const width = Platform.OS === 'web' ? Math.min(rawWidth, 430) : rawWidth;
const height = Platform.OS === 'web' ? Math.min(rawHeight, 860) : rawHeight;

// Tasarımın referans alındığı standart ekran boyutu (Standart mobil ekran: 375 x 812)
const guidelineBaseWidth = 375;
const guidelineBaseHeight = 812;

// Genişliğe göre oranlar (padding, margin, width için)
export const scale = (size) => (width / guidelineBaseWidth) * size;

// Yüksekliğe göre oranlar (height için)
export const verticalScale = (size) => (height / guidelineBaseHeight) * size;

// Yazı boyutları (fontSize) ve ikonlar için aşırı büyümeyi engelleyen yumuşak ölçekleme
export const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

// Cihaz türü kontrolleri
export const isTablet = Platform.OS !== 'web' && width >= 768;
export const SCREEN_WIDTH = width;
export const SCREEN_HEIGHT = height;