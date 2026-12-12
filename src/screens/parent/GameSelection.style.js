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
  logoText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0b1c30',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 120, // Bottom Navigation arkasında kalmasın diye
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff4ff',
    borderRadius: 999,
    paddingHorizontal: 16,
    height: 56,
    marginBottom: 24,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#0b1c30',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#464554',
    letterSpacing: 1,
    marginBottom: 12,
  },
  // Chips
  chipScroll: {
    marginBottom: 20,
  },
  ageChip: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#c7c4d7',
    marginRight: 12,
  },
  ageChipActive: {
    backgroundColor: '#8127cf',
    borderColor: '#8127cf',
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    marginRight: 8,
    backgroundColor: 'rgba(70, 72, 212, 0.1)',
  },
  // AI Insight Card
  aiCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6063ee', // Gradient simülasyonu
    padding: 20,
    borderRadius: 24,
    marginBottom: 24,
  },
  aiIconBox: {
    width: 48,
    height: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  // Game List Item
  gameItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    marginBottom: 16,
  },
  gameIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    marginRight: 12,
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
  }
});