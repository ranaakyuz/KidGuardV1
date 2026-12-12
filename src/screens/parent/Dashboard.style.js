import { StyleSheet, Platform } from "react-native";
import { isTablet, scale, moderateScale } from "../../utils/responsive";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: scale(20),
    paddingVertical: scale(15),
    borderBottomWidth: 1,
    maxWidth: isTablet ? 800 : "100%",
    width: "100%",
    alignSelf: "center",
  },
  logoText: {
    fontSize: moderateScale(20),
    fontWeight: "800",
  },
  profileImage: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    borderWidth: 2,
  },

  // 📌 Ana Kapsayıcı (Genişliği sınırlayıp ortalar)
  main: {
    flex: 1,
    width: "100%",
    maxWidth: isTablet ? 800 : "100%",
    alignSelf: "center",
  },

  // 📌 Doğal ve Derli Toplu Akış (Uçurumları engelleyen stil)
  scrollContent: {
    flexGrow: 1,
    justifyContent: "flex-start", // Blokları zorla yukarı/aşağı fırlatmaz, ardışık dizer
    paddingHorizontal: scale(20),
    paddingTop: isTablet ? 24 : 16,
    paddingBottom: scale(120),
  },

  greetingSection: {
    marginBottom: isTablet ? 20 : 16,
  },
  title: {
    fontSize: moderateScale(28),
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: moderateScale(14),
    marginTop: 4,
  },

  // Çocuk Profilleri
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
  },
  addText: {
    fontSize: moderateScale(13),
    fontWeight: "700",
  },
  profileCard: {
    width: moderateScale(95),
    borderRadius: moderateScale(20),
    padding: scale(12),
    alignItems: "center",
    marginRight: 10,
  },
  avatarContainer: {
    width: moderateScale(62),
    height: moderateScale(62),
    borderRadius: moderateScale(31),
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  avatar: {
    width: moderateScale(44),
    height: moderateScale(44),
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
  },

  // 🎯 Bugünkü Oyun Süresi Kartı (Dengeli boşluk)
  progressCard: {
    borderRadius: moderateScale(24),
    padding: scale(18),
    marginVertical: isTablet ? 18 : 12,
    borderWidth: 1,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  progressBarBg: {
    height: moderateScale(12),
    borderRadius: moderateScale(6),
    overflow: "hidden",
    marginBottom: 14,
  },
  progressBarFill: {
    height: "100%",
    borderRadius: moderateScale(6),
  },
  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: scale(12),
    borderRadius: moderateScale(16),
    marginTop: 6,
    borderWidth: 1,
  },

  // Aksiyon Butonları
  actionGrid: {
    flexDirection: "row",
    gap: 12,
    marginTop: isTablet ? 14 : 8,
    marginBottom: isTablet ? 24 : 20,
  },
  actionButton: {
    flex: 1,
    padding: scale(18),
    borderRadius: moderateScale(24),
    alignItems: "center",
    justifyContent: "center",
  },
  actionButtonPrimary: {},

  // Alt Gezinme Çubuğu (Bottom Nav)
  bottomNav: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    maxWidth: isTablet ? 800 : "100%",
    alignSelf: "center",
    flexDirection: "row",
    justifyContent: "space-around",
    paddingBottom: Platform.OS === "android" ? 44 : 26,
    paddingTop: 12,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    zIndex: 100,
  },
  navItem: {
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  navItemActive: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
});