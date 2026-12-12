import { StyleSheet, Dimensions, Platform } from "react-native";

const { height } = Dimensions.get("window");

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  // Üst Kavisli Başlık Bölümü (Curved Header)
  headerCard: {
    height: height * 0.28,
    backgroundColor: "#17184d",
    borderBottomLeftRadius: 38,
    borderBottomRightRadius: 38,
    paddingHorizontal: 28,
    paddingTop: Platform.OS === "ios" ? 54 : 36,
    justifyContent: "center",
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandInfo: {
    flex: 1,
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  brandSlogan: {
    fontSize: 15,
    fontWeight: "600",
    color: "#E0E7FF",
    marginTop: 6,
    lineHeight: 22,
  },
  mascotImage: {
    width: 95,
    height: 95,
    borderRadius: 22,
  },
  // Form Alanı
  keyboardContainer: {
    flex: 1,
  },
  formContainer: {
    flexGrow: 1,
    paddingHorizontal: 26,
    paddingTop: 22,
    paddingBottom: Platform.OS === "android" ? 180 : 24,
  },
  welcomeTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },
  welcomeSub: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 20,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: 18,
    paddingHorizontal: 16,
    height: 56,
    marginBottom: 14,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: "#1E293B",
    fontWeight: "500",
  },
  eyeIcon: {
    padding: 6,
  },
  primaryButton: {
    width: "100%",
    backgroundColor: "#17184d",
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    shadowColor: "#4648D4",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 6,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },
  footerText: {
    fontSize: 14,
    color: "#64748B",
  },
  loginLink: {
    fontSize: 14,
    fontWeight: "800",
    color: "#17184d",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: "#EFF2FE",
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginTop: 24,
    gap: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#17184d",
    letterSpacing: 0.5,
  },
  legalLinks: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    paddingBottom: Platform.OS === "android" ? 16 : 8,
  },
  legalText: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "700",
  },
  dot: {
    marginHorizontal: 8,
    color: "#CBD5E1",
  },
});