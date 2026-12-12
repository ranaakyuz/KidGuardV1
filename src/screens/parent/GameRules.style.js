import { StyleSheet, Dimensions, Platform} from 'react-native';

const { width } = Dimensions.get('window');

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
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0b1c30',
  },
  main: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  welcomeSection: {
    alignItems: 'center',
    marginVertical: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0b1c30',
  },
  subtitle: {
    fontSize: 14,
    color: '#464554',
    marginTop: 4,
  },
  // Circular Slider Area
  sliderContainer: {
    width: 280,
    height: 280,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 30,
  },
  glassCircle: {
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    elevation: 10,
    shadowColor: '#4648d4',
    shadowOpacity: 0.1,
    shadowRadius: 20,
  },
  timeText: {
    fontSize: 48,
    fontWeight: '800',
    color: '#4648d4',
  },
  timeUnit: {
    fontSize: 12,
    fontWeight: '700',
    color: '#464554',
    letterSpacing: 2,
  },
  // Presets
  presetRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 30,
  },
  presetBadge: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#e5eeff',
  },
  presetActive: {
    backgroundColor: '#4648d4',
  },
  presetText: {
    color: '#464554',
    fontWeight: '600',
  },
  presetTextActive: {
    color: '#fff',
  },
  // Game Select Card
  gameSelectCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    
  },
  gameIconBox: {
    width: 48,
    height: 48,
    backgroundColor: '#f0f4ff',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  badgeCount: {
    width: 28,
    height: 28,
    backgroundColor: '#d23284',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  // Start Button
  footer: {
    padding: 20,
    paddingBottom: 40,
  },
  startButton: {
    height: 64,
    borderRadius: 32,
    backgroundColor: '#4648d4', // Gradient yerine ana renk
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    elevation: 8,
    shadowColor: '#4648d4',
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  }
});