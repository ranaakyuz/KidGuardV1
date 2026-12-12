import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  LayoutAnimation,
  Platform,
  UIManager,
  PanResponder,
  StatusBar,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { collection, doc, getDocs, updateDoc } from 'firebase/firestore';
import { auth, db } from '../../api/firebaseConfig';
import { useTheme } from '../../context/ThemeContext';
import { styles } from './ExitLock.style';

// 🎯 Merkezi 3D Avatar Kataloğu ve Yardımcı Fonksiyonu
import { AVATAR_MAP, getAvatarSource } from '../../constants/avatar';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ExitLockScreen = ({ navigation, route }) => {
  const { colors, isDark } = useTheme();

  const [kids, setKids] = useState([]);
  const [selectedKid, setSelectedKid] = useState(null);
  const [loadingKids, setLoadingKids] = useState(true);

  const [selectedMode, setSelectedMode] = useState('math');
  const [pin, setPin] = useState('');
  const [activeDots, setActiveDots] = useState([]);
  const [saving, setSaving] = useState(false);

  // 🎯 Desen Çizimi Sırasında ScrollView Çakışmasını Önleme
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const gridContainerRef = useRef(null);
  const gridBounds = useRef({ x: 0, y: 0, width: 0, height: 0 });

  // 🎯 Çocuk Profillerini Yükleme
  useEffect(() => {
    const fetchKids = async () => {
      const user = auth.currentUser;
      if (!user) {
        setLoadingKids(false);
        return;
      }

      try {
        const querySnapshot = await getDocs(collection(db, 'users', user.uid, 'kids'));
        const list = querySnapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setKids(list);

        const targetId = route.params?.kidId;
        const initialKid = list.find((k) => k.id === targetId) || list[0] || null;
        setSelectedKid(initialKid);

        if (initialKid?.lockMode) {
          setSelectedMode(initialKid.lockMode);
        }
      } catch (error) {
        console.log('Çocuk listesi alınamadı:', error);
      } finally {
        setLoadingKids(false);
      }
    };

    fetchKids();
  }, [route.params?.kidId]);

  // Çocuk seçimi değiştiğinde o çocuğun mevcut kilidini ve bilgilerini senkronize et
  const handleSelectKid = (kid) => {
    setSelectedKid(kid);
    setSelectedMode(kid.lockMode || 'math');
    setPin(kid.pinCode || '');
    setActiveDots(kid.patternPath || []);
  };

  const changeMode = (mode) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSelectedMode(mode);
    setPin('');
    setActiveDots([]);
  };

  // 🎯 Grid Alanının Ekrandaki Kesin Konumunu Hesaplama
  const updateGridBounds = () => {
    if (gridContainerRef.current) {
      gridContainerRef.current.measureInWindow((x, y, width, height) => {
        if (width && height) {
          gridBounds.current = { x, y, width, height };
        }
      });
    }
  };

  // 🎯 Dokunulan Koordinatı 3x3 Matrise Çevirme
  const handleTouchCoordinate = (touchX, touchY) => {
    const { x, y, width, height } = gridBounds.current;
    if (!width || !height) return;

    const localX = touchX - x;
    const localY = touchY - y;

    if (localX < 0 || localX > width || localY < 0 || localY > height) return;

    const colWidth = width / 3;
    const rowHeight = height / 3;

    const col = Math.floor(localX / colWidth);
    const row = Math.floor(localY / rowHeight);

    if (col >= 0 && col < 3 && row >= 0 && row < 3) {
      const dotId = row * 3 + col + 1;
      setActiveDots((prev) => (prev.includes(dotId) ? prev : [...prev, dotId]));
    }
  };

  // 🎯 Kesintisiz Desen Kaydırma Dinleyicisi
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        setScrollEnabled(false);
        updateGridBounds();
        handleTouchCoordinate(evt.nativeEvent.pageX, evt.nativeEvent.pageY);
      },
      onPanResponderMove: (evt) => {
        handleTouchCoordinate(evt.nativeEvent.pageX, evt.nativeEvent.pageY);
      },
      onPanResponderRelease: () => {
        setScrollEnabled(true);
      },
      onPanResponderTerminate: () => {
        setScrollEnabled(true);
      },
    })
  ).current;

  const handleKeyPress = (num) => {
    if (pin.length < 4) setPin((prev) => prev + num);
  };

  const handleDelete = () => setPin((prev) => prev.slice(0, -1));

  // 🎯 Firestore'a Çocuğa Özel Kilit Kaydı
  const handleApplyLock = async () => {
    if (!selectedKid) {
      Alert.alert('Uyarı', 'Lütfen kilit atanacak bir çocuk profili seçin.');
      return;
    }

    if (selectedMode === 'pin' && pin.length < 4) {
      Alert.alert('Uyarı', 'PIN kodu 4 haneli olmalıdır.');
      return;
    }

    if (selectedMode === 'pattern' && activeDots.length < 4) {
      Alert.alert('Uyarı', 'Desen en az 4 noktadan oluşmalıdır.');
      return;
    }

    const user = auth.currentUser;
    if (!user) return;

    setSaving(true);
    try {
      const kidRef = doc(db, 'users', user.uid, 'kids', selectedKid.id);
      const updateData = {
        lockMode: selectedMode,
      };

      if (selectedMode === 'pin') updateData.pinCode = pin;
      if (selectedMode === 'pattern') updateData.patternPath = activeDots;

      await updateDoc(kidRef, updateData);

      Alert.alert('Başarılı', `${selectedKid.name} için çıkış kilidi güncellendi!`, [
        {
          text: 'Tamam',
          onPress: () => navigation.navigate('Dashboard'),
        },
      ]);
    } catch (error) {
      console.log('Kilit kaydedilemedi:', error);
      Alert.alert('Hata', 'Kilit güncellenirken bir sorun oluştu.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colors.statusBar} backgroundColor={colors.background} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ zIndex: 10 }}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Çıkış Kilidini Belirle</Text>
        <MaterialCommunityIcons name="lock-outline" size={24} color={colors.primary} />
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={[styles.scrollContent, { backgroundColor: colors.background }]}
        scrollEnabled={scrollEnabled}
      >
        {/* ÇOCUK SEÇİCİ BÖLÜMÜ */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>ÇOCUĞA ATA</Text>
        {loadingKids ? (
          <ActivityIndicator color={colors.primary} style={{ marginBottom: 20 }} />
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 20 }}
            contentContainerStyle={{ gap: 12, paddingHorizontal: 2 }}
          >
            {kids.map((kid) => {
              const isSelected = selectedKid?.id === kid.id;
              const avatarConfig = AVATAR_MAP[kid.avatar] || AVATAR_MAP['lion'];

              return (
                <TouchableOpacity
                  key={kid.id}
                  onPress={() => handleSelectKid(kid)}
                  activeOpacity={0.8}
                  style={{
                    backgroundColor: isSelected 
                      ? (isDark ? '#1e1e2d' : '#eff4ff') 
                      : colors.surface,
                    borderColor: isSelected ? colors.primary : colors.cardBorder,
                    borderWidth: isSelected ? 2 : 1,
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderRadius: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  {/* 🎯 3D Çocuk Avatarı */}
                  <View
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 17,
                      backgroundColor: isDark ? '#27273a' : (avatarConfig?.bg || '#eff4ff'),
                      overflow: 'hidden',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Image
                      source={getAvatarSource(kid.avatar)}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode="cover"
                    />
                  </View>
                  <View>
                    <Text
                      style={{
                        fontWeight: isSelected ? '700' : '600',
                        color: isSelected ? colors.textPrimary : colors.textSecondary,
                        fontSize: 13,
                      }}
                    >
                      {kid.name}
                    </Text>
                    {isSelected && (
                      <Text
                        style={{
                          fontSize: 9,
                          color: colors.primary,
                          fontWeight: '800',
                          marginTop: -2,
                        }}
                      >
                        SEÇİLDİ
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>GÜVENLİK MODUNU SEÇİN</Text>

        {/* MOD SEÇENEKLERİ */}
        <View style={{ gap: 10, marginBottom: 25 }}>
          {['math', 'pattern', 'pin'].map((mode) => {
            const isActive = selectedMode === mode;
            return (
              <TouchableOpacity
                key={mode}
                style={[
                  styles.modeCard,
                  {
                    backgroundColor: isActive 
                      ? (isDark ? '#1a1a28' : '#eff4ff') 
                      : colors.surface,
                    borderColor: isActive ? colors.primary : colors.cardBorder,
                    borderWidth: 1,
                  },
                ]}
                onPress={() => changeMode(mode)}
              >
                <View
                  style={[
                    styles.iconBox,
                    {
                      backgroundColor: isActive 
                        ? colors.primary 
                        : (isDark ? 'rgba(99, 102, 241, 0.15)' : '#eff4ff'),
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={mode === 'math' ? 'calculator' : mode === 'pattern' ? 'grid' : 'dialpad'}
                    size={24}
                    color={isActive ? '#fff' : colors.primary}
                  />
                </View>
                <Text
                  style={{
                    fontWeight: '700',
                    flex: 1,
                    color: isActive ? colors.textPrimary : colors.textSecondary,
                  }}
                >
                  {mode === 'math'
                    ? 'Matematik Sorusu'
                    : mode === 'pattern'
                    ? 'Desen Kilidi'
                    : 'PIN Kodu'}
                </Text>
                {isActive && (
                  <MaterialCommunityIcons name="check-circle" size={20} color={colors.primary} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* --- DİNAMİK GİRİŞ ALANLARI --- */}

        {/* 1. MATEMATİK SORUSU */}
        {selectedMode === 'math' && (
          <View
            style={{
              alignItems: 'center',
              padding: 24,
              backgroundColor: colors.surface,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: colors.cardBorder,
              elevation: 2,
            }}
          >
            <View
              style={{
                backgroundColor: isDark ? 'rgba(99, 102, 241, 0.15)' : '#f0f4ff',
                padding: 16,
                borderRadius: 20,
                marginBottom: 15,
              }}
            >
              <MaterialCommunityIcons name="brain" size={40} color={colors.primary} />
            </View>
            <Text style={{ fontSize: 20, fontWeight: '800', color: colors.textPrimary }}>
              15 + 8 = ?
            </Text>
            <Text
              style={{
                textAlign: 'center',
                color: colors.textSecondary,
                marginTop: 10,
                fontSize: 13,
                lineHeight: 18,
              }}
            >
              Uygulamadan her çıkış denemesinde otomatik rastgele toplama sorusu üretilir.
            </Text>
          </View>
        )}

        {/* 2. DESEN KİLİDİ */}
        {selectedMode === 'pattern' && (
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 6, color: colors.textPrimary }}>
              Desenizi Çizin
            </Text>
            <Text style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 20 }}>
              Parmağınızı noktalar üzerinde kaydırarak desen oluşturun (En az 4 nokta)
            </Text>

            <View 
              ref={gridContainerRef}
              onLayout={updateGridBounds}
              style={[
                styles.patternGrid, 
                { 
                  backgroundColor: colors.surface, 
                  borderColor: colors.cardBorder, 
                  borderWidth: 1 
                }
              ]} 
              {...panResponder.panHandlers}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((dotId) => (
                <View
                  key={dotId}
                  style={[
                    styles.dotContainer,
                    activeDots.includes(dotId) && [
                      styles.dotContainerActive, 
                      { borderColor: colors.primary, backgroundColor: isDark ? 'rgba(99, 102, 241, 0.15)' : undefined }
                    ],
                  ]}
                >
                  <View
                    style={[
                      styles.dotInner,
                      { backgroundColor: isDark ? '#3f3f46' : '#94a3b8' },
                      activeDots.includes(dotId) && [
                        styles.dotInnerActive, 
                        { backgroundColor: colors.primary }
                      ],
                    ]}
                  />
                </View>
              ))}
            </View>

            <TouchableOpacity
              onPress={() => setActiveDots([])}
              style={{ marginTop: 20, padding: 8 }}
            >
              <Text style={{ color: colors.danger, fontWeight: '800', fontSize: 13 }}>
                DESENİ TEMİZLE ({activeDots.length} Nokta)
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 3. PIN KODU */}
        {selectedMode === 'pin' && (
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 20, color: colors.textPrimary }}>
              4 Haneli Çıkış PIN'i Belirleyin
            </Text>
            <View style={styles.pinDisplay}>
              {[0, 1, 2, 3].map((i) => (
                <View
                  key={i}
                  style={[
                    styles.pinDot,
                    { borderColor: colors.cardBorder, backgroundColor: colors.surface },
                    pin.length > i && [styles.pinDotFilled, { backgroundColor: colors.primary, borderColor: colors.primary }],
                  ]}
                />
              ))}
            </View>
            <View style={styles.keypadGrid}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <TouchableOpacity
                  key={num}
                  style={[
                    styles.key,
                    { 
                      backgroundColor: colors.surface, 
                      borderColor: colors.cardBorder, 
                      borderWidth: 1 
                    }
                  ]}
                  onPress={() => handleKeyPress(num.toString())}
                >
                  <Text style={[styles.keyText, { color: colors.textPrimary }]}>{num}</Text>
                </TouchableOpacity>
              ))}
              <View style={{ width: 65 }} />
              <TouchableOpacity
                style={[
                  styles.key,
                  { 
                    backgroundColor: colors.surface, 
                    borderColor: colors.cardBorder, 
                    borderWidth: 1 
                  }
                ]}
                onPress={() => handleKeyPress('0')}
              >
                <Text style={[styles.keyText, { color: colors.textPrimary }]}>0</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[
                  styles.key, 
                  { 
                    backgroundColor: colors.surface, 
                    borderColor: colors.cardBorder, 
                    borderWidth: 1 
                  }
                ]} 
                onPress={handleDelete}
              >
                <MaterialCommunityIcons name="backspace-outline" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Alt Buton */}
      <View style={[styles.footer, { backgroundColor: colors.surface, borderColor: colors.cardBorder, borderTopWidth: 1 }]}>
        <TouchableOpacity
          style={[
            styles.applyButton, 
            { backgroundColor: colors.primary }, 
            saving && { opacity: 0.7 }
          ]}
          onPress={handleApplyLock}
          disabled={saving || !selectedKid}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.applyButtonText}>
              {selectedKid?.name ? `${selectedKid.name} İçin Uygula` : 'Uygula'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ExitLockScreen;