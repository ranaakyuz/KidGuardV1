import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Alert,
  Linking,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// 🤖 1. ANDROID İÇİN KARTLAR (Orijinal hali korundu)
const ANDROID_CARDS = [
  {
    id: 1,
    icon: "cellphone-lock",
    iconColor: "#4648d4",
    title: "Uygulama Sabitlemeyi Açın",
    desc: 'KidGuard’ın tam koruma sağlaması için cihazınızın "Uygulama Sabitleme" (Screen Pinning) özelliğinin aktif olması gerekir.',
    actionLabel: "Ayarları Aç",
    hasAction: true,
  },
  {
    id: 2,
    icon: "shield-key-outline",
    iconColor: "#8127cf",
    title: "Cihaz Ekran Kilidi Koruması",
    desc: "Çocuğunuz tuşlara basarak sabitlemeyi kaldırmaya çalışsa bile karşısına telefonunuzun ekran şifresi çıkar. Uygulamadan güvenli çıkış içinse KidGuard ebeveyn şifreniz geçerlidir.",
    actionLabel: null,
    hasAction: false,
  },
  {
    id: 3,
    icon: "check-decagram",
    iconColor: "#10b981",
    title: "Güvenli Alana Geçiş",
    desc: 'Oyun başladığında ekrana gelen "Sabitle" uyarısını onaylayın. Artık çocuğunuz belirlenen süre boyunca yalnızca güvenli alanda kalacaktır.',
    actionLabel: "Anladım, Başlat",
    hasAction: false,
  },
];

// 🍎 2. IOS (APPLE) İÇİN KARTLAR (Denetimli Erişim Rehberi)
const IOS_CARDS = [
  {
    id: 1,
    icon: "gesture-tap-hold",
    iconColor: "#4648d4",
    title: "Denetimli Erişimi Açın",
    desc: "KidGuard’ın tam koruma sağlaması için iPhone Ayarları > Erişilebilirlik > Denetimli Erişim özelliğinin açık olması gerekir.",
    actionLabel: "Ayarları Aç",
    hasAction: true,
  },
  {
    id: 2,
    icon: "shield-key-outline",
    iconColor: "#8127cf",
    title: "Cihaz Parolası Koruması",
    desc: "Denetimli Erişim aktifken çıkış yapmak için kilit (yan) tuşa 3 kez basılır ve cihaz parolası istenir. Uygulama içi yönetim içinse KidGuard şifreniz geçerlidir.",
    actionLabel: null,
    hasAction: false,
  },
  {
    id: 3,
    icon: "check-decagram",
    iconColor: "#10b981",
    title: "Güvenli Alana Geçiş",
    desc: "Oyun başladığında yan tuşa 3 kez basıp Denetimli Erişimi Başlat deyin. Çocuğunuz süre boyunca sadece bu uygulamada kalacaktır.",
    actionLabel: "Anladım, Başlat",
    hasAction: false,
  },
];

const KioskGuideModal = ({ visible, onClose, onConfirmStart }) => {
  const [currentStep, setCurrentStep] = useState(0);

  // 🎯 Cihaza göre doğru kart listesini seçiyoruz:
  const activeCardsList = Platform.OS === "ios" ? IOS_CARDS : ANDROID_CARDS;

  // 🎯 Ayarları Açma Fonksiyonu (Android ve iOS ayrımı)
  // 🎯 Ayarları Açma Fonksiyonu
  const handleOpenSettings = async () => {
    try {
      if (Platform.OS === "android") {
        await Linking.sendIntent("android.settings.SECURITY_SETTINGS");
      } else {
        // 🍎 iOS: Apple'ın izin verdiği doğrudan kök şemayı dene
        const rootUrl = "App-Prefs:";

        try {
          await Linking.openURL(rootUrl);
        } catch (e) {
          // iOS sürümü kök şemayı engellerse kullanıcıya tek adımlık yolu gösterip yönlendir:
          Alert.alert(
            "Denetimli Erişim Kurulumu",
            'Açılan ekranda sol üstteki "Ayarlar" butonuna dokunup sırasıyla:\n\n1. Erişilebilirlik\n2. Denetimli Erişim\n\nadımlarını takip ederek özelliği açabilirsiniz.',
            [
              {
                text: "Ayarları Aç",
                onPress: () => Linking.openURL("app-settings:"),
              },
              { text: "Kapat", style: "cancel" },
            ],
          );
        }
      }
    } catch (error) {
      Linking.openSettings();
    }
  };

  const handleNext = () => {
    if (currentStep < activeCardsList.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      setCurrentStep(0);
      onConfirmStart();
    }
  };

  const handleSkipOrClose = () => {
    setCurrentStep(0);
    onClose();
  };

  const activeCard = activeCardsList[currentStep];

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={modalStyles.overlay}>
        <View style={modalStyles.card}>
          {/* İlerleme Çubukları */}
          <View style={modalStyles.progressRow}>
            {activeCardsList.map((_, idx) => (
              <View
                key={idx}
                style={[
                  modalStyles.progressBar,
                  idx <= currentStep
                    ? modalStyles.progressActive
                    : modalStyles.progressInactive,
                ]}
              />
            ))}
          </View>

          {/* İkon Çerçevesi */}
          <View
            style={[
              modalStyles.iconCircle,
              { backgroundColor: `${activeCard.iconColor}15` },
            ]}
          >
            <MaterialCommunityIcons
              name={activeCard.icon}
              size={44}
              color={activeCard.iconColor}
            />
          </View>

          {/* Başlık ve Açıklama */}
          <Text style={modalStyles.title}>{activeCard.title}</Text>
          <Text style={modalStyles.desc}>{activeCard.desc}</Text>

          {/* Ara Buton (Ayarları Aç) */}
          {activeCard.hasAction && (
            <TouchableOpacity
              style={modalStyles.secondaryButton}
              activeOpacity={0.8}
              onPress={handleOpenSettings}
            >
              <MaterialCommunityIcons
                name="cog-outline"
                size={20}
                color="#4648d4"
              />
              <Text style={modalStyles.secondaryButtonText}>
                {activeCard.actionLabel}
              </Text>
            </TouchableOpacity>
          )}

          {/* Alt Kontrol Butonları */}
          <View style={modalStyles.footer}>
            <TouchableOpacity
              onPress={handleSkipOrClose}
              style={modalStyles.cancelBtn}
            >
              <Text style={modalStyles.cancelBtnText}>Vazgeç</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={modalStyles.primaryBtn}
              activeOpacity={0.85}
              onPress={handleNext}
            >
              <Text style={modalStyles.primaryBtnText}>
                {currentStep === activeCardsList.length - 1
                  ? "Oyun Alanını Başlat"
                  : "Devam Et"}
              </Text>
              <MaterialCommunityIcons
                name={
                  currentStep === activeCardsList.length - 1
                    ? "rocket-launch"
                    : "arrow-right"
                }
                size={18}
                color="#fff"
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: 28,
    padding: 26,
    alignItems: "center",
    shadowColor: "#4648d4",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 12,
  },
  progressRow: {
    flexDirection: "row",
    gap: 6,
    width: "100%",
    marginBottom: 20,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  progressActive: {
    backgroundColor: "#4648d4",
  },
  progressInactive: {
    backgroundColor: "#e2e8f0",
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1e293b",
    textAlign: "center",
    marginBottom: 10,
  },
  desc: {
    fontSize: 14,
    lineHeight: 22,
    color: "#64748b",
    textAlign: "center",
    paddingHorizontal: 8,
    marginBottom: 20,
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#eff2fe",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    marginBottom: 20,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4648d4",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 4,
    gap: 12,
  },
  cancelBtn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  cancelBtnText: {
    color: "#94a3b8",
    fontSize: 14,
    fontWeight: "600",
  },
  primaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#4648d4",
    paddingVertical: 14,
    borderRadius: 16,
  },
  primaryBtnText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
});

export default KioskGuideModal;
