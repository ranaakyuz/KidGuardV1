import { StyleSheet, Platform } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9ff',
  },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 130, // Save butonu için boşluk
  },
  // Canlı Önizleme Alanı
  photoSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  previewBadgeWrapper: {
    width: 110,
    height: 110,
    borderRadius: 55,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    marginBottom: 10,
  },
  avatarNameLabel: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  avatarSubLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  // Yatay Avatar Seçici
  labelCaps: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.8,
  },
  avatarScrollContainer: {
    paddingVertical: 10,
    paddingHorizontal: 4,
    gap: 12,
    flexDirection: 'row',
  },
  avatarBox: {
    width: 68,
    height: 72,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 6,
  },
  // Inputs
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
    marginLeft: 4,
    letterSpacing: 0.5,
  },
  input: {
    width: '100%',
    height: 52,
    borderRadius: 16,
    paddingHorizontal: 16,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 16,
  },
  // Interests Chips
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  // AI Section
  aiBox: {
    padding: 16,
    borderRadius: 18,
    marginBottom: 16,
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  aiTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  aiText: {
    fontSize: 13,
    lineHeight: 18,
  },
  // Footer Button
  footer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    padding: 20,
    paddingBottom: Platform.OS === 'android' ? 36 : 24,
  },
  saveButton: {
    height: 54,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  }
});