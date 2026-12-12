import { Dimensions, StyleSheet, Platform } from "react-native";

const { width } = Dimensions.get("window");

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9ff",
  },
  header: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.4)",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0b1c30",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 120, // Alt menü için boşluk
  },
  // Child Selector
  childSelectorScroll: {
    marginBottom: 24,
  },
  childCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#eef2ff",
    padding: 12,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "#c7d2fe",
    marginRight: 12,
  },
  childAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "#fff",
  },
  // Analytics Card
  analyticsCard: {
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    borderRadius: 32,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
  graphHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  barContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 150,
    paddingTop: 20,
  },
  barColumn: {
    alignItems: "center",
    gap: 8,
  },
  bar: {
    width: 10,
    borderRadius: 5,
    backgroundColor: "#4648d4", // Gradient yerine
  },
  // Spider Chart Simülasyonu
  spiderContainer: {
    width: 200,
    height: 200,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginVertical: 20,
  },
  // AI Insight Box
  aiInsightCard: {
    backgroundColor: "#4648d4",
    borderRadius: 32,
    padding: 24,
    marginBottom: 24,
  },
  exploreButton: {
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 20,
  },
  // Game Items
  gameItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    padding: 16,
    borderRadius: 24,
    marginBottom: 12,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "#eef2ff",
  },
  tagText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#4648d4",
  },
  // Bottom Nav
  bottomNav: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-around",
    paddingBottom: Platform.OS === 'android' ? 52 : 30, // Android sanal tuşlarını kurtaran pay,
    paddingTop: 15,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.4)",
  },
  navItem: {
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  navItemActive: {
    backgroundColor: "#eef2ff",
    borderRadius: 16,
    paddingHorizontal: 16, // Kelime ne kadar uzunsa arka plan o kadar genişler
    paddingVertical: 6,
  },
});
