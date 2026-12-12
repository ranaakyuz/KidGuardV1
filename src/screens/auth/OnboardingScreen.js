import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  useWindowDimensions,
  TouchableOpacity,
  Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';

const SLIDES = [
  {
    id: '1',
    badge: 'GÜVENLİ KİOSK & SÜRE',
    title: 'Tam Güvenlik, Akıllı Süre',
    description: 'Çocuğunuz belirlenen sürede güvenli alanda kalır, izniniz olmadan diğer uygulamalara erişemez.',
    icon: 'cellphone-lock',
    color: '#4648d4',
    image: null, // require('../../../assets/onboarding/card_1.png') eklendiğinde devreye girer
  },
  {
    id: '2',
    badge: 'PEDAGOJİK GELİŞİM',
    title: 'Öğrenirken Eğlensin',
    description: '3-8 yaş için özel tasarlanmış renkler, şekiller, mevsimler ve bilişsel dikkat mini oyunları.',
    icon: 'gamepad-variant-outline',
    color: '#10b981',
    image: null,
  },
  {
    id: '3',
    badge: 'AKILLI ANALİZ',
    title: 'Gerçek Zamanlı Analiz',
    description: 'Çocuğunuzun güçlü beceri alanlarını ve öğrenme profilini anlık yapay zeka analizleriyle takip edin.',
    icon: 'chart-bell-curve-cumulative',
    color: '#8127cf',
    image: null,
  },
];

export default function OnboardingScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);

  const completeOnboarding = async () => {
    try {
      // await AsyncStorage.setItem('hasSeenOnboarding', 'true'); // Prodüksiyona alırken açılabilir
      navigation.replace('SignUp');
    } catch (error) {
      console.error('Onboarding tamamlama hatası:', error);
    }
  };

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
    } else {
      completeOnboarding();
    }
  };

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems && viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const currentItem = SLIDES[currentIndex];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background || '#F8FAFC',
          paddingTop: Math.max(insets.top, 16),
          paddingBottom: Math.max(insets.bottom, 20),
        },
      ]}
    >
      {/* Üst Bar: Sol Logo & Sağ Geç Butonu */}
      <View style={styles.topBar}>
        <View style={styles.brandGroup}>
          <Image
            source={require('../../../assets/icon.png')}
            style={styles.brandIcon}
            resizeMode="contain"
          />
          <Text style={[styles.brandName, { color: colors.text || '#0F172A' }]}>
            KidGuard
          </Text>
        </View>

        {currentIndex < SLIDES.length - 1 ? (
          <TouchableOpacity
            onPress={completeOnboarding}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={styles.skipBtn}
          >
            <Text style={styles.skipText}>Geç</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 44 }} />
        )}
      </View>

      {/* Kaydırılabilir Kartlar */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={styles.cardContainer}>
              {/* Kategori Rozeti */}
              <View style={[styles.badge, { backgroundColor: item.color + '18' }]}>
                <Text style={[styles.badgeText, { color: item.color }]}>
                  {item.badge}
                </Text>
              </View>

              {/* Görsel veya İkon Alanı */}
              <View style={[styles.iconContainer, { backgroundColor: item.color + '15' }]}>
                {item.image ? (
                  <Image source={item.image} style={styles.cardImg} resizeMode="contain" />
                ) : (
                  <MaterialCommunityIcons name={item.icon} size={86} color={item.color} />
                )}
              </View>

              <Text style={[styles.title, { color: colors.text || '#0F172A' }]}>
                {item.title}
              </Text>
              <Text style={[styles.description, { color: colors.textSecondary || '#64748B' }]}>
                {item.description}
              </Text>
            </View>
          </View>
        )}
      />

      {/* Alt Kısım: Sayfa Göstergeleri ve İlerle Butonu */}
      <View style={styles.bottomBar}>
        <View style={styles.indicatorContainer}>
          {SLIDES.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                currentIndex === index
                  ? [styles.activeDot, { backgroundColor: currentItem.color }]
                  : styles.inactiveDot,
              ]}
            />
          ))}
        </View>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: currentItem.color }]}
          onPress={handleNext}
          activeOpacity={0.88}
        >
          <Text style={styles.buttonText}>
            {currentIndex === SLIDES.length - 1 ? 'Başlayın' : 'İlerle'}
          </Text>
          <MaterialCommunityIcons
            name={currentIndex === SLIDES.length - 1 ? 'rocket-launch' : 'arrow-right'}
            size={18}
            color="#FFFFFF"
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topBar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
  brandName: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  skipBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(100, 116, 139, 0.08)',
  },
  skipText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748B',
  },
  slide: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  cardContainer: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    paddingVertical: 32,
    paddingHorizontal: 20,
    alignItems: 'center',
    shadowColor: '#4648d4',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 5,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    marginBottom: 20,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  cardImg: {
    width: 110,
    height: 110,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 8,
  },
  bottomBar: {
    paddingHorizontal: 28,
    paddingTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  indicatorContainer: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  activeDot: {
    width: 24,
  },
  inactiveDot: {
    width: 8,
    backgroundColor: '#E2E8F0',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});