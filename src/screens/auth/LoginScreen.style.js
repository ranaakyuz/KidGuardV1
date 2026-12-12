import { StyleSheet } from "react-native";
import { isTablet } from "../../utils/responsive";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    maxWidth: isTablet ? 600 : "100%",
    alignSelf: "center",
    width: "100%",
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40, // En alttaki yazıyı tuş takımının üstüne çıkaran net pay
  },
  // Orijinal Görkemli Başlık Bölümü
  headerCard: {
    height: 220,
    backgroundColor: "#16194f",
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    paddingHorizontal: 28,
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
    width: 105,
    height: 105,
    borderRadius: 24,
  },
  // Form Alanı
  formContainer: {
    paddingHorizontal: 28,
    paddingTop: 24,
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
    marginBottom: 24,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: 18,
    paddingHorizontal: 16,
    height: 56,
    marginBottom: 16,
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
  forgotRow: {
    alignItems: "flex-end",
    marginBottom: 20,
  },
  forgotText: {
    fontSize: 13,
  },
  loginButton: {
    width: "100%",
    backgroundColor: "#17184d",
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#17184d",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 6,
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E2E8F0",
  },
  dividerText: {
    fontSize: 13,
    color: "#94A3B8",
    fontWeight: "500",
  },
  socialGrid: {
    flexDirection: "row",
    gap: 14,
  },
  socialButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    height: 52,
    borderRadius: 18,
  },
  socialText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#334155",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 24,
    marginBottom: 20,
  },
  footerText: {
    fontSize: 14,
    color: "#64748B",
  },
  signUpLink: {
    fontSize: 14,
    fontWeight: "800",
    color: "#17184d",
  },
});