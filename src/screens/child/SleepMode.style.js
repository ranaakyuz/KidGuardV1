import { StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1b4b', // Indigo 950
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 40,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 10,
  },
  subtitle: {
    fontSize: 24,
    color: '#e0e7ff',
    opacity: 0.8,
    fontWeight: '600',
  },
  illustrationContainer: {
    width: width * 0.8,
    height: width * 0.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cloudBed: {
    position: 'absolute',
    bottom: 20,
    width: '100%',
    height: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 60,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  foxWrapper: {
    width: 220,
    height: 220,
    position: 'relative',
  },
  foxImage: {
    width: '100%',
    height: '100%',
    borderRadius: 110,
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  zzz: {
    position: 'absolute',
    color: '#fff',
    fontWeight: '800',
    fontFamily: 'Plus Jakarta Sans',
  },
  z1: { fontSize: 40, right: -10, top: 0 },
  z2: { fontSize: 50, right: -40, top: 40 },
  z3: { fontSize: 30, right: -20, top: 90 },
  
  moonContainer: {
    position: 'absolute',
    top: 60,
    right: 40,
  },
  moon: {
    width: 80,
    height: 80,
    backgroundColor: '#fefce8',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#fef2e8',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  moonEyes: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  moonEye: {
    width: 6,
    height: 6,
    backgroundColor: 'rgba(30, 27, 75, 0.1)',
    borderRadius: 3,
  },
  moonMouth: {
    width: 20,
    height: 10,
    borderBottomWidth: 2,
    borderColor: 'rgba(30, 27, 75, 0.1)',
    borderRadius: 10,
  },
  footerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginTop: 40,
  },
  exitButton: {
    position: 'absolute',
    bottom: 40,
    right: 30,
    width: 60,
    height: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  // Background Stars
  star1: { position: 'absolute', top: 100, left: '20%', width: 4, height: 4, backgroundColor: '#fff', borderRadius: 2, opacity: 0.6 },
  star2: { position: 'absolute', top: 200, right: '30%', width: 6, height: 6, backgroundColor: '#fff', borderRadius: 3, opacity: 0.4 },
  star3: { position: 'absolute', bottom: '25%', left: 40, width: 5, height: 5, backgroundColor: '#fff', borderRadius: 2.5, opacity: 0.5 },
});