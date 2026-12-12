import { MaterialCommunityIcons } from "@expo/vector-icons";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  Image,
  ScrollView,
  StatusBar,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../api/firebaseConfig";
import { useTheme } from "../../context/ThemeContext";
import { styles } from "./GameSelection.style";

const INTERNAL_GAMES = [
  // --- GÖRSEL DİKKAT ---
  {
    id: "shadow_match",
    name: "Gölge Eşleştirme",
    minAge: 3,
    maxAge: 5,
    category: "GÖRSEL DİKKAT",
    categoryName: "Görsel Dikkat & Algı",
    color: "#17184d",
    desc: "Görsel algı ve dikkat geliştirici gölge bulma oyunu",
    icon: require("../../../assets/games/shadow_match/icon.png"),
    img: require("../../../assets/games/shadow_match/icon.png"),
  },
  {
    id: "memory_game",
    name: "Hafıza Kartları",
    minAge: 3,
    maxAge: 8,
    category: "GÖRSEL DİKKAT",
    categoryName: "Görsel Dikkat & Hafıza",
    color: "#17184d",
    desc: "Görsel hafıza, konsantrasyon ve kart eşleştirme oyunu",
    icon: require("../../../assets/games/memory_game/ui/icon_main.png"),
    img: require("../../../assets/games/memory_game/ui/icon_main.png"),
  },
  {
    id: "shape_learn",
    name: "Şekilleri Öğreniyorum",
    minAge: 3,
    maxAge: 5,
    category: "GÖRSEL DİKKAT",
    categoryName: "Görsel Dikkat & Şekiller",
    color: "#17184d",
    desc: "Geometrik şekilleri tanı, eşleştir ve görsel farkındalık kazan!",
    icon: require("../../../assets/games/shape_learn/ui/icon_main.png"),
    img: require("../../../assets/games/shape_learn/ui/icon_main.png"),
  },

  // --- MANTIK & KODLAMA ---
  {
    id: "block_coding",
    name: "Blok Kodlama",
    minAge: 5,
    maxAge: 8,
    category: "MANTIK",
    categoryName: "Mantık & Kodlama",
    color: "#0b0872",
    desc: "Algoritmik düşünme ve adım adım blok programlama",
    icon: require("../../../assets/games/block_coding/icons/main_badge.png"),
    img: require("../../../assets/games/block_coding/icons/main_badge.png"),
  },
  {
    id: "scale_balance",
    name: "Dengeleme",
    minAge: 5,
    maxAge: 8,
    category: "MANTIK",
    categoryName: "Mantık & Problem Çözme",
    color: "#0b0872",
    desc: "Ağırlıkları dengeleyerek mantıksal ve analitik düşünme",
    icon: require("../../../assets/games/scale_balance/ui/badge_main.png"),
    img: require("../../../assets/games/scale_balance/ui/badge_main.png"),
  },
  {
    id: "pattern_game",
    name: "Sıradaki Nesne Ne?",
    minAge: 4,
    maxAge: 7,
    category: "MANTIK",
    categoryName: "Mantık & Örüntü",
    color: "#0b0872",
    desc: "Desenleri ve dizilim kuralını keşfederek sıradaki nesneyi tahmin et",
    icon: require("../../../assets/games/pattern_game/ui/icon_main.png"),
    img: require("../../../assets/games/pattern_game/ui/icon_main.png"),
  },
  {
    id: "math_village",
    name: "Matematik Köyü",
    minAge: 5,
    maxAge: 8,
    category: "MANTIK",
    categoryName: "Erken Matematik",
    color: "#0b0872",
    desc: "Temel aritmetik, toplama-çıkarma ve sayısal problem çözme",
    icon: require("../../../assets/games/math_village/ui/badge_main.png"),
    img: require("../../../assets/games/math_village/ui/badge_main.png"),
  },

  // --- ERKEN ÖĞRENME ---
  {
    id: "number_learn",
    name: "Sayıları Öğreniyorum",
    minAge: 3,
    maxAge: 6,
    category: "ERKEN ÖĞRENME",
    categoryName: "Erken Öğrenme & Sayılar",
    color: "#f53a0b",
    desc: "Rakamları tanı, nesneleri say ve sayı-miktar eşleştirmesi yap!",
    icon: require("../../../assets/games/number_learn/ui/icon_main.png"),
    img: require("../../../assets/games/number_learn/ui/icon_main.png"),
  },
  {
    id: "color_world",
    name: "Renklerin Dünyası",
    minAge: 3,
    maxAge: 5,
    category: "ERKEN ÖĞRENME",
    categoryName: "Erken Öğrenme & Renkler",
    color: "#f53a0b",
    desc: "Temel ve ara renkleri tanıma, gruplama ve eşleştirme",
    icon: require("../../../assets/games/color_world/icons/icon_main.png"),
    img: require("../../../assets/games/color_world/icons/icon_main.png"),
  },
  {
    id: "opposites",
    name: "Zıt Kavramlar",
    minAge: 4,
    maxAge: 6,
    category: "ERKEN ÖĞRENME",
    categoryName: "Erken Öğrenme & Kavramlar",
    color: "#f53a0b",
    desc: "Büyük-küçük, sıcak-soğuk gibi zıt kavramları keşfet ve pekiştir",
    icon: require("../../../assets/games/opposites/ui/icon_main_badge.png"),
    img: require("../../../assets/games/opposites/ui/icon_main_badge.png"),
  },

  // --- DOĞA & ÇEVRE ---
  {
    id: "animal_feed",
    name: "Hayvanlar Alemi",
    minAge: 3,
    maxAge: 6,
    category: "DOĞA & YAŞAM",
    categoryName: "Doğa & Hayvanlar",
    color: "#06770a",
    desc: "Hayvan dostlarımızı, beslenme alışkanlıklarını ve seslerini öğren",
    icon: require("../../../assets/games/animal_feed/ui/main_icon.png"),
    img: require("../../../assets/games/animal_feed/ui/main_icon.png"),
  },
  {
    id: "waste_sorting",
    name: "Atık Sınıflandırma",
    minAge: 4,
    maxAge: 8,
    category: "DOĞA & YAŞAM",
    categoryName: "Çevre & Geri Dönüşüm",
    color: "#06770a",
    desc: "Geri dönüştürülebilir atıkları tanı ve doğru kutulara ayır",
    icon: require("../../../assets/games/waste_sorting/ui/icon_main.png"),
    img: require("../../../assets/games/waste_sorting/ui/icon_main.png"),
  },
  {
    id: "seasons",
    name: "Mevsimler",
    minAge: 3,
    maxAge: 6,
    category: "DOĞA & YAŞAM",
    categoryName: "Doğa & Mevsimler",
    color: "#06770a",
    desc: "Dört mevsimi, doğadaki değişimleri ve uygun giysileri keşfet!",
    icon: require("../../../assets/games/seasons/ui/icon_main.jpeg"),
    img: require("../../../assets/games/seasons/ui/icon_main.jpeg"),
  },

  // --- SOSYAL & DUYGU ---
  {
    id: "emotion_face",
    name: "Duygularımız",
    minAge: 3,
    maxAge: 7,
    category: "SOSYAL & DUYGU",
    categoryName: "Sosyal & Duygusal Gelişim",
    color: "#922994",
    desc: "Yüz ifadelerini tanıma, duyguları anlama ve empati kurma",
    icon: require("../../../assets/games/emotion_face/ui/badge_main.png"),
    img: require("../../../assets/games/emotion_face/ui/badge_main.png"),
  },
  {
    id: "community_helpers",
    name: "Topluluk Yardımcıları",
    minAge: 4,
    maxAge: 7,
    category: "SOSYAL & DUYGU",
    categoryName: "Toplum & Meslekler",
    color: "#922994",
    desc: "Meslekleri, görevlerini ve kullandıkları temel araçları tanı",
    icon: require("../../../assets/games/community_helpers/icon_badge.png"),
    img: require("../../../assets/games/community_helpers/icon_badge.png"),
  },
];

const GameSelectionScreen = ({ navigation, route }) => {
  const { colors, isDark } = useTheme();
  const { kidId } = route.params || {};

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAgeGroup, setSelectedAgeGroup] = useState("ALL");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const [allowedModes, setAllowedModes] = useState([]);
  const [aiSuggestedModes, setAiSuggestedModes] = useState([]);
  const initialSnapshotLocked = useRef(false);

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser || !kidId) return;

    const kidDocRef = doc(db, "users", currentUser.uid, "kids", kidId);
    const unsubscribe = onSnapshot(kidDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();

        const activeModes = Array.isArray(data.allowedModes)
          ? data.allowedModes.map(String)
          : [];
        setAllowedModes(activeModes);

        if (
          Array.isArray(data.aiSuggestedModes) &&
          data.aiSuggestedModes.length > 0
        ) {
          setAiSuggestedModes(data.aiSuggestedModes.map(String));
        } else if (!initialSnapshotLocked.current && activeModes.length > 0) {
          setAiSuggestedModes(activeModes);
          initialSnapshotLocked.current = true;

          updateDoc(kidDocRef, { aiSuggestedModes: activeModes }).catch((err) =>
            console.log("aiSuggestedModes senkron hatası:", err),
          );
        }
      }
    });

    return () => unsubscribe();
  }, [kidId]);

  const toggleSwitch = async (gameId) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !kidId) return;

    const strId = String(gameId);
    const updatedModes = allowedModes.includes(strId)
      ? allowedModes.filter((id) => id !== strId)
      : [...allowedModes, strId];

    setAllowedModes(updatedModes);

    try {
      const kidDocRef = doc(db, "users", currentUser.uid, "kids", kidId);
      await updateDoc(kidDocRef, {
        allowedModes: updatedModes,
      });
    } catch (error) {
      console.log("Oyun izni güncellenirken hata:", error);
    }
  };

  const filteredGames = INTERNAL_GAMES.filter((game) => {
    const matchesSearch = game.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    let matchesAge = true;
    if (selectedAgeGroup === "3-4")
      matchesAge = game.minAge <= 4 && game.maxAge >= 3;
    else if (selectedAgeGroup === "5-6")
      matchesAge = game.minAge <= 6 && game.maxAge >= 5;
    else if (selectedAgeGroup === "7-8")
      matchesAge = game.minAge <= 8 && game.maxAge >= 7;

    const matchesCategory =
      selectedCategory === "ALL" || game.category === selectedCategory;

    return matchesSearch && matchesAge && matchesCategory;
  });

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <StatusBar
        barStyle={colors.statusBar}
        backgroundColor={colors.background}
      />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={colors.primary}
          />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          Güvenli Oyun Alanı
        </Text>
        <MaterialCommunityIcons
          name="shield-check"
          size={24}
          color={colors.primary}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { backgroundColor: colors.background },
        ]}
      >
        {/* Arama Çubuğu */}
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: colors.surface,
              borderColor: colors.cardBorder,
              borderWidth: 1,
            },
          ]}
        >
          <MaterialCommunityIcons
            name="magnify"
            size={24}
            color={colors.textSecondary}
          />
          <TextInput
            style={[styles.searchInput, { color: colors.textPrimary }]}
            placeholder="Oyunlarda Ara..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Yaş Grubu Filtresi */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
          YAŞ GRUBU
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipScroll}
        >
          {["ALL", "3-4", "5-6", "7-8"].map((ageRange) => {
            const isActive = selectedAgeGroup === ageRange;
            return (
              <TouchableOpacity
                key={ageRange}
                style={[
                  styles.ageChip,
                  {
                    backgroundColor: isActive ? colors.primary : colors.surface,
                    borderColor: isActive ? colors.primary : colors.cardBorder,
                    borderWidth: 1,
                  },
                ]}
                onPress={() => setSelectedAgeGroup(ageRange)}
              >
                <Text
                  style={{
                    color: isActive ? "#ffffff" : colors.textSecondary,
                    fontWeight: isActive ? "700" : "500",
                  }}
                >
                  {ageRange === "ALL" ? "Tüm Yaşlar" : `${ageRange} Yaş`}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Kategori Filtresi */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipScroll}
        >
          <TouchableOpacity
            style={[
              styles.categoryChip,
              {
                backgroundColor:
                  selectedCategory === "ALL" ? colors.primary : colors.surface,
                borderColor:
                  selectedCategory === "ALL"
                    ? colors.primary
                    : colors.cardBorder,
                borderWidth: 1,
              },
            ]}
            onPress={() => setSelectedCategory("ALL")}
          >
            <Text
              style={{
                color: selectedCategory === "ALL" ? "#ffffff" : colors.primary,
                fontSize: 10,
                fontWeight: "700",
              }}
            >
              TÜMÜ
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.categoryChip,
              {
                backgroundColor:
                  selectedCategory === "GÖRSEL DİKKAT"
                    ? colors.primary
                    : colors.surface,
                borderColor:
                  selectedCategory === "GÖRSEL DİKKAT"
                    ? colors.primary
                    : colors.cardBorder,
                borderWidth: 1,
              },
            ]}
            onPress={() => setSelectedCategory("GÖRSEL DİKKAT")}
          >
            <Text
              style={{
                color:
                  selectedCategory === "GÖRSEL DİKKAT" ? "#ffffff" : colors.primary,
                fontSize: 10,
                fontWeight: "700",
              }}
            >
              GÖRSEL DİKKAT
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.categoryChip,
              {
                backgroundColor:
                  selectedCategory === "ERKEN ÖĞRENME"
                    ? "#a855f7"
                    : isDark
                      ? "rgba(168, 85, 247, 0.15)"
                      : "rgba(129, 39, 207, 0.1)",
                borderColor:
                  selectedCategory === "ERKEN ÖĞRENME" ? "#a855f7" : colors.cardBorder,
                borderWidth: 1,
              },
            ]}
            onPress={() => setSelectedCategory("ERKEN ÖĞRENME")}
          >
            <Text
              style={{
                color: selectedCategory === "ERKEN ÖĞRENME" ? "#ffffff" : "#a855f7",
                fontSize: 10,
                fontWeight: "700",
              }}
            >
              ERKEN ÖĞRENME
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.categoryChip,
              {
                backgroundColor:
                  selectedCategory === "MANTIK"
                    ? "#db2777"
                    : isDark
                      ? "rgba(219, 39, 119, 0.15)"
                      : "rgba(177, 14, 107, 0.1)",
                borderColor:
                  selectedCategory === "MANTIK" ? "#db2777" : colors.cardBorder,
                borderWidth: 1,
              },
            ]}
            onPress={() => setSelectedCategory("MANTIK")}
          >
            <Text
              style={{
                color: selectedCategory === "MANTIK" ? "#ffffff" : "#db2777",
                fontSize: 10,
                fontWeight: "700",
              }}
            >
              MANTIK
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.categoryChip,
              {
                backgroundColor:
                  selectedCategory === "DOĞA & YAŞAM"
                    ? "#077a4a"
                    : isDark
                      ? "rgba(7, 122, 74, 0.15)"
                      : "rgba(7, 122, 74, 0.1)",
                borderColor:
                  selectedCategory === "DOĞA & YAŞAM" ? "#077a4a" : colors.cardBorder,
                borderWidth: 1,
              },
            ]}
            onPress={() => setSelectedCategory("DOĞA & YAŞAM")}
          >
            <Text
              style={{
                color: selectedCategory === "DOĞA & YAŞAM" ? "#ffffff" : "#077a4a",
                fontSize: 10,
                fontWeight: "700",
              }}
            >
              DOĞA & YAŞAM
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.categoryChip,
              {
                backgroundColor:
                  selectedCategory === "SOSYAL & DUYGU"
                    ? "#ec1544"
                    : isDark
                      ? "rgba(236, 21, 68, 0.15)"
                      : "rgba(236, 21, 68, 0.1)",
                borderColor:
                  selectedCategory === "SOSYAL & DUYGU" ? "#ec1544" : colors.cardBorder,
                borderWidth: 1,
              },
            ]}
            onPress={() => setSelectedCategory("SOSYAL & DUYGU")}
          >
            <Text
              style={{
                color: selectedCategory === "SOSYAL & DUYGU" ? "#ffffff" : "#ec1544",
                fontSize: 10,
                fontWeight: "700",
              }}
            >
              SOSYAL & DUYGU
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Oyun Listesi Başlığı */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 15,
            marginBottom: 15,
          }}
        >
          <Text
            style={{
              fontSize: 20,
              fontWeight: "700",
              color: colors.textPrimary,
            }}
          >
            Kullanılabilir Oyunlar ({filteredGames.length})
          </Text>
          {(selectedAgeGroup !== "ALL" ||
            selectedCategory !== "ALL" ||
            searchQuery !== "") && (
            <TouchableOpacity
              onPress={() => {
                setSelectedAgeGroup("ALL");
                setSelectedCategory("ALL");
                setSearchQuery("");
              }}
            >
              <Text style={{ color: colors.primary, fontWeight: "700" }}>
                SIFIRLA
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Oyun Kartları */}
        {filteredGames.map((game) => {
          const gameIdStr = String(game.id);
          const isEnabled = allowedModes.includes(gameIdStr);
          const isAiSuggested = aiSuggestedModes.includes(gameIdStr);

          const imageSource =
            typeof game.img === "string"
              ? { uri: game.img }
              : game.img ||
                (typeof game.icon === "string"
                  ? { uri: game.icon }
                  : game.icon);

          return (
            <View
              key={game.id}
              style={[
                styles.gameItem,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.cardBorder,
                  borderWidth: 1,
                },
                isAiSuggested && {
                  borderColor: colors.primary,
                  borderWidth: 1.5,
                  backgroundColor: isDark
                    ? "rgba(99, 102, 241, 0.08)"
                    : "#fafcff",
                },
              ]}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  flex: 1,
                  paddingRight: 10,
                }}
              >
                <Image
                  source={imageSource}
                  style={styles.gameIcon}
                  resizeMode="cover"
                />
                <View style={{ flex: 1 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      flexWrap: "wrap",
                    }}
                  >
                    <Text
                      style={{
                        fontWeight: "700",
                        fontSize: 15,
                        color: colors.textPrimary,
                      }}
                    >
                      {game.name}
                    </Text>

                    {/* AI Önerisi Rozeti */}
                    {isAiSuggested && (
                      <View
                        style={{
                          backgroundColor: isDark
                            ? "rgba(99, 102, 241, 0.2)"
                            : "#eff4ff",
                          paddingHorizontal: 6,
                          paddingVertical: 2,
                          borderRadius: 6,
                          borderWidth: 1,
                          borderColor: colors.primary,
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 3,
                        }}
                      >
                        <MaterialCommunityIcons
                          name="robot"
                          size={11}
                          color={colors.primary}
                        />
                        <Text
                          style={{
                            fontSize: 9,
                            fontWeight: "800",
                            color: colors.primary,
                          }}
                        >
                          YZ ÖNERİSİ
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text
                    style={{
                      fontSize: 12,
                      color: colors.textSecondary,
                      marginTop: 2,
                    }}
                  >
                    {game.minAge && game.maxAge
                      ? `${game.minAge}-${game.maxAge} Yaş • `
                      : ""}
                    {game.category}
                  </Text>
                  {game.desc && (
                    <Text
                      style={{
                        fontSize: 11,
                        color: colors.textMuted,
                        marginTop: 1,
                      }}
                    >
                      {game.desc}
                    </Text>
                  )}
                </View>
              </View>

              <Switch
                trackColor={{
                  false: isDark ? "#27272a" : "#d3e4fe",
                  true: colors.primary,
                }}
                thumbColor={"#ffffff"}
                onValueChange={() => toggleSwitch(game.id)}
                value={isEnabled}
              />
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

export default GameSelectionScreen;
