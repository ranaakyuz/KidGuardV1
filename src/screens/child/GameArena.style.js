import { StyleSheet } from "react-native";
import { isTablet, moderateScale, scale } from "../../utils/responsive"; // responsive.js dosya yolunuza göre '../' sayısını teyit edin

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9ff",
  },
  // Arka plandaki uçuşan objeler
  floatingIcon: {
    position: "absolute",
    opacity: 0.1,
  },
  mainContent: {
    width: "100%",
    maxWidth: isTablet ? 720 : "100%", // iPad'de ekranın ortasında derli toplu durmasını sağlar
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  grid: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: isTablet ? "flex-start" : "space-between",
    rowGap: scale(20),
    columnGap: isTablet ? "4%" : 0, // iPad'de kartlar arası boşluk
  },
  // 🎴 Responsive Oyun Kartı (Telefonda %48 ile 2'li, iPad'de %22 ile 4'lü)
  gameCard: {
    alignItems: "center",
    width: isTablet ? "22%" : "48%",
    marginBottom: scale(8),
  },
  iconWrapper: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(24),
    backgroundColor: "#fff",
    borderWidth: 3,
    borderColor: "#fff",
    overflow: "hidden",
    elevation: 8,
    shadowColor: "#4648d4",
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  gameIcon: {
    width: "100%",
    height: "100%",
  },
  gameTitle: {
    marginTop: scale(8),
    fontSize: moderateScale(15),
    fontWeight: "800",
    color: "#eef1f5",
    textAlign: "center",
    lineHeight: moderateScale(18),
    textShadowColor: "#02010e", // İstediğin kenarlık rengi (örneğin koyu lacivert veya #000)
    textShadowOffset: { width: 1, height:1 },
    textShadowRadius: 5,
  },
  // Sağ Alt Çıkış Butonu (Ebeveyn Kilidi)
  exitButtonWrapper: {
    position: "absolute",
    bottom: scale(30),
    right: scale(24),
  },
  exitButton: {
    width: moderateScale(56),
    height: moderateScale(56),
    borderRadius: moderateScale(18),
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
});
