# KidGuardPlay 🛡️🎮

**KidGuardPlay**, çocukların dijital dünyada güvenli, kontrollü ve verimli vakit geçirmelerini sağlamak amacıyla geliştirilmiş; ebeveyn denetim araçları ile yaşa özel eğitici oyunları tek bir platformda birleştiren çapraz platform (Android & iOS) bir mobil uygulamadır.

Ebeveynler için kapsamlı bir yönetim paneli sunarken, çocuklar için reklamsız, dikkat dağıtmayan ve gelişim odaklı bir oyun alanı oluşturur.

---

## 📱 Proje Hakkında ve Temel Özellikler

### 👨‍👩‍👧 1. Ebeveyn Kontrol Paneli
* **Ekran Süresi Yönetimi:** Günlük kullanım limitleri belirleme ve kalan süreyi dinamik olarak takip etme.
* **Güvenli Alan Denetimi:** Çocukların uygulama dışına çıkışını sınırlandırmaya yönelik kısıtlama mekanizmaları.
* **Çocuk Profilleri:** Her çocuk için yaş grubuna uygun içerik ve süre kısıtlamaları tanımlama.

### 🧩 2. Yaş Gruplarına Göre Eğitici Mini Oyunlar
Uygulama, çocukların bilişsel ve motor gelişimlerini desteklemek üzere 3 farklı yaş kategorisine ayrılmıştır:

* **3–4 Yaş:**
  * Görsel dikkat ve nesne tanıma (Gölge Eşleştirme)
  * İşitsel algı ve hafıza (Ses Eşleştirme)
* **5–6 Yaş:**
  * Uzamsal algı ve yön becerileri (Pozisyon / Konum Bulma)
  * Temel mantık ve parça-bütün ilişkisi kurma
* **7–8 Yaş:**
  * Sayısal beceriler ve problem çözme (Temel Matematik)
  * Konsantrasyon ve yaratıcılık (Sayı ve Renk Eşleştirme)

---

## 🛠️ Kullanılan Teknolojiler

* **Mobil Framework:** [React Native](https://reactnative.dev/) & [Expo](https://expo.dev/)
* **Programlama Dili:** JavaScript
* **Backend & Veritabanı:** Firebase Authentication & Cloud Firestore

---

## 🚀 Kurulum ve Çalıştırma Rehberi

Projeyi yerel bilgisayarınızda klonlayıp çalıştırmak için aşağıdaki adımları sırasıyla izleyin.

### Gereksinimler
* Bilgisayarınızda **Node.js** (LTS sürümü önerilir) kurulu olmalıdır.
* Mobil cihazınızda test etmek için **Expo Go** uygulamasını yükleyin ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) / [iOS](https://apps.apple.com/app/expo-go/id982107779)).

---

### 1. Depoyu Klonlayın

```bash
git clone [https://github.com/ranaakyuz/KidGuardV1.git](https://github.com/ranaakyuz/KidGuardV1.git)
cd KidGuardV1
2. Bağımlılıkları Yükleyin
Proje için gerekli paketleri kurun:

Bash
npm install
3. Uygulamayı Başlatın
Geliştirici sunucusunu açmak için:

Bash
npx expo start
4. Uygulamayı Cihazda Görüntüleyin
Terminalde sunucu başladığında bir QR kod ve seçenekler belirecektir:

Fiziksel Cihazda Açma: Telefonunuzdaki Expo Go uygulaması ile terminaldeki QR kodu okutun (Cihazınız ile bilgisayarınız aynı Wi-Fi ağına bağlı olmalıdır).

Android Emülatör: Terminal açıkken klavyeden a tuşuna basın.

iOS Simülatör (macOS): Terminal açıkken klavyeden i tuşuna basın.

Web Arayüzü: Klavyeden w tuşuna basarak tarayıcıda önizleyin.

📂 Proje Yapısı
Plaintext
KidGuardPlay/
├── assets/         # Uygulama ikonları, görseller ve ses dosyaları
├── components/     # Tekrar kullanılabilir UI bileşenleri
├── screens/        # Ebeveyn paneli ve oyun ekranları
├── firebase/       # Firebase yapılandırma ve bağlantı ayarları
├── app.json        # Expo proje konfigürasyonu
└── package.json    # Bağımlılıklar ve proje betikleri


Expo Dokümantasyonu: Expo ekosistemi hakkında daha detaylı bilgi için docs.expo.dev adresini ziyaret edebilirsiniz.

📄 Lisans

Bu proje kişisel gelişim ve eğitim amacıyla açık kaynak olarak paylaşılmıştır.
