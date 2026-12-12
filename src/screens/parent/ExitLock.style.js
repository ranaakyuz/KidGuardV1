import { StyleSheet, Platform} from 'react-native';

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
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    zIndex: -1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 150, 
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#767586',
    letterSpacing: 1,
    marginBottom: 16,
    marginLeft: 8,
  },
  // Mod Seçim Kartları
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  modeCardActive: {
    borderColor: '#6063ee',
    backgroundColor: '#fff',
    elevation: 4,
    shadowColor: '#6063ee',
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#eff4ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  iconBoxActive: {
    backgroundColor: '#6063ee',
  },

  // --- Pattern Lock (Manuel Çizim Alanı) ---
  patternGrid: {
    width: 300,
    height: 300,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 32,
    padding: 10,
    elevation: 4,
    shadowColor: '#4648d4',
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  dotContainer: {
    width: 85, // Dokunma hassasiyeti için alanı biraz geniş tutuyoruz
    height: 85,
    justifyContent: 'center',
    alignItems: 'center',
    // Arka planı transparent yaparak dokunmatik alanı görünür kılarız
    backgroundColor: 'transparent', 
  },
  dotInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#d1d5db',
  },
  dotContainerActive: {
    // Nokta seçildiğinde hafif bir arka plan rengi
    backgroundColor: 'rgba(70, 72, 212, 0.05)',
    borderRadius: 42,
  },
  dotInnerActive: {
    backgroundColor: '#4648d4',
    width: 20,
    height: 20,
    borderRadius: 10,
    shadowColor: '#4648d4',
    shadowOpacity: 0.5,
    shadowRadius: 5,
  },

  // PIN Display
  pinDisplay: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 30,
  },
  pinDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#c7c4d7',
  },
  pinDotFilled: {
    backgroundColor: '#4648d4',
    borderColor: '#4648d4',
  },

  // Keypad
  keypadGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: 260,
    gap: 15,
  },
  key: {
    width: 65,
    height: 65,
    borderRadius: 35,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  keyText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0b1c30',
  },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    padding: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.4)',
    paddingBottom: Platform.OS === 'android' ? 52 : 30, // Android sanal tuşlarını kurtaran pay,
  },
  applyButton: {
    height: 56,
    backgroundColor: '#4648d4',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  }
});