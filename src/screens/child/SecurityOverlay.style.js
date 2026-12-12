import { Dimensions, StyleSheet } from "react-native";

const { width } = Dimensions.get("window");

const GRID_SIZE = 280;

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9ff",
  },
  blurOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(70, 72, 212, 0.05)",
    zIndex: -1,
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
  main: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 20,
    justifyContent: "center",
  },
  robotContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#fff",
    elevation: 10,
    shadowColor: "#4648d4",
    shadowOpacity: 0.2,
    shadowRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  robotImage: {
    width: 80,
    height: 80,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#4648d4",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#767586",
    textAlign: "center",
    marginBottom: 30,
  },
  // Kart Yapısı
  glassCard: {
    width: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    borderRadius: 32,
    padding: 24,
    borderWidth: 1,
    borderColor: "#fff",
    alignItems: "center",
    elevation: 0,
  },
  mathBox: {
    backgroundColor: "#fff",
    width: "100%",
    padding: 20,
    borderRadius: 20,
    alignItems: "center",
    marginBottom: 20,
  },
  mathText: {
    fontSize: 48,
    fontWeight: "800",
    color: "#4648d4",
    letterSpacing: 4,
  },
  // PIN Slotları
  pinSlots: {
    flexDirection: "row",
    gap: 15,
    marginVertical: 20,
  },
  pinSlot: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: "#e1e0ff",
    backgroundColor: "#fff",
  },
  pinSlotFilled: {
    backgroundColor: "#4648d4",
    borderColor: "#4648d4",
  },
  // Klavye
  keypad: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    width: "100%",
    gap: 15,
    marginTop: 30,
  },
  key: {
    width: width * 0.2,
    height: width * 0.2,
    borderRadius: (width * 0.2) / 2,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
  },
  keyText: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0b1c30",
  },
  patternGrid: {
    width: 280, // Izgara kutusunun toplam genişliği
    height: 280,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  row: {
    flexDirection: 'row', // Noktaları yan yana diz
    width: '100%', // Satırı tam genişlet
    justifyContent: 'space-between', // Noktaları en sola, ortaya ve en sağa it
    marginBottom: 30, // Satırlar arası dikey boşluk
  },
  dotWrapper: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  patternDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#dce9ff',
    borderWidth: 1,
    borderColor: '#fff',
  },
  patternDotActive: {
    backgroundColor: '#4648d4',
    transform: [{ scale: 1.4 }],
  },
  // Alt Durum Çubukları
  statusBar: {
    width: "100%",
    height: 56,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginTop: 20,
  },
  statusText: {
    color: "#fff",
    fontWeight: "700",
    textTransform: "uppercase",
  },
  statusActionArea: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 40,
    paddingBottom: 20,
  },
  statusControl: {
    alignItems: 'center',
    gap: 8,
  },
  statusButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
});
