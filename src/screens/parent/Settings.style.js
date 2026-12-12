import { StyleSheet,Platform } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9ff',
  },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.4)',
    zIndex: 50,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0b1c30',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 260, // Apply butonları ve nav bar için ekstra geniş boşluk
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#464554',
    letterSpacing: 1,
    marginBottom: 12,
    marginLeft: 8,
  },
  glassCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    padding: 16,
    marginBottom: 24,
    elevation: 0,
    shadowColor: '#4648d4',
    shadowOpacity: 0.05,
    shadowRadius: 15,
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  iconLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'transparent',
  },
  // Theme Switcher
  themeToggle: {
    flexDirection: 'row',
    borderRadius: 999,
    padding: 4,
    width: 120,
  },
  themeOption: {
    flex: 1,
    paddingVertical: 4,
    alignItems: 'center',
    borderRadius: 999,
  },
  themeActive: {
    backgroundColor: '#fff',
    elevation: 2,
  },
  // Security Section
  securityCard: {
    padding: 20,
    borderWidth: 2,
    borderColor: 'rgba(70, 72, 212, 0.1)',
    backgroundColor: '#fff',
  },
  glowDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4648d4',
  },
  lockOptionButton: {
    marginTop: 16,
    padding: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(70, 72, 212, 0.2)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  // 🎯 GÜNCELLEME: DANGER ZONE - HESABI KALICI OLARAK SİL BUTON STİLİ
  // Diğer tüm butonların yapısıyla (borderRadius, padding, shadow) tamamen eşitlendi
  deleteAccountCardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(239, 68, 68, 0.05)', // Yapıyı bozmayan çok hafif soft kırmızı arka plan
    borderRadius: 24, // glassCard ile tam simetrik oval yapı
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)', // Gözü yormayan tehlike çizgisi
    padding: 16,
    marginBottom: 24,
    elevation: 0,
    shadowColor: '#EF4444', // Gölge rengi butonla uyumlu kırmızı tona çekildi
    shadowOpacity: 0.04,
    shadowRadius: 15,
  },

  // Footer apply button
  applyArea: {
    position: 'absolute',
    bottom: 80, // Nav barın hemen üzerinde durması için
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  applyButton: {
    height: 60,
    borderRadius: 24,
    backgroundColor: '#4648d4',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    elevation: 10,
    shadowColor: '#4648d4',
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  // Bottom Nav
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingBottom: Platform.OS === 'android' ? 52 : 30, // Android sanal tuşlarını kurtaran pay,
    paddingTop: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.4)',
  },
  navItem: {
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  navItemActive: {
    backgroundColor: '#eef2ff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
});