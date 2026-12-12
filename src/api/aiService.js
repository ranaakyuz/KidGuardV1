// src/api/aiService.js

// 🎯 Groq Console'dan aldığın anahtar (Güvenlik için .env üzerinden okunması önerilir):
const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY;

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL_NAME = "openai/gpt-oss-120b";

// Tekrarlanan istekleri önleyen hafıza
const suggestionCache = new Map();
const statsCache = new Map();

// 🎯 Sistemdeki 15 Geçerli Oyun ve İsim Eşleşmesi
export const APP_GAMES_CATALOG = {
  shadow_match: "Gölge Eşleştirme",
  animal_feed: "Hayvanlar Alemi",
  opposites: "Zıt Kavramlar",
  community_helpers: "Topluluk Yardımcıları",
  color_world: "Renklerin Dünyası",
  shape_learn: "Şekilleri Öğreniyorum",
  seasons: "Mevsimler",
  number_learn: "Sayılar",
  math_village: "Matematik Köyü",
  emotion_face: "Duygularımız",
  pattern_game: "Sıradaki Nesne Ne?",
  memory_game: "Hafıza Kartları",
  waste_sorting: "Atık Sınıflandırma",
  scale_balance: "Dengeleme",
  block_coding: "Blok Kodlama",
};

// 🛡️ Yarım kalan cümleleri temizleyen yardımcı fonksiyon
const ensureCompleteSentences = (rawText) => {
  if (!rawText || typeof rawText !== "string") return "";
  const cleaned = rawText.replace(/\s+/g, " ").trim();
  if (!cleaned) return "";

  if (/[.!?]$/.test(cleaned)) {
    return cleaned;
  }

  const lastEndIdx = Math.max(
    cleaned.lastIndexOf("."),
    cleaned.lastIndexOf("!"),
    cleaned.lastIndexOf("?")
  );

  if (lastEndIdx > 20) {
    return cleaned.slice(0, lastEndIdx + 1).trim();
  }

  return "";
};

/**
 * 🎯 1. ÇOCUK PROFİLİ EKLEME AI ÖNERİSİ
 */
export const getKidGuardAISuggestions = async (name, age, interests = []) => {
  const safeAge = parseInt(age, 10) || 5;
  const childName = name?.trim() || "Çocuk";
  const cacheKey = `${childName}_${safeAge}_${[...interests].sort().join(",")}`;

  if (suggestionCache.has(cacheKey)) {
    return suggestionCache.get(cacheKey);
  }

  const prompt = `Sen uzman bir çocuk gelişim pedagogusun.
Çocuk Bilgisi:
- İsim: ${childName}
- Yaş: ${safeAge}
- İlgi Alanları: ${interests.length > 0 ? interests.join(", ") : "Genel Keşif"}

GÖREV:
1) Ebeveyne yönelik çocuğun gelişimini destekleyen 2 samimi pedagojik tavsiye cümlesi yaz. Cümleler mutlaka nokta ile bitsin.
2) Aşağıdaki 15 oyun arasından bu yaşa ve ilgi alanlarına EN UYGUN 2 veya 3 oyunu seç.

ÇOK KESİN KURAL:
"selectedGameIds" dizisinde YALNIZCA aşağıdaki ID'leri kullanabilirsin. Başka hiçbir ID uydurma veya değiştirme!

Geçerli Oyun Listesi:
- "shadow_match" (Gölge Eşleştirme)
- "animal_feed" (Hayvanlar Alemi)
- "opposites" (Zıt Kavramlar)
- "community_helpers" (Topluluk Yardımcıları)
- "color_world" (Renklerin Dünyası)
- "shape_learn" (Şekilleri Öğreniyorum)
- "seasons" (Mevsimler)
- "number_learn" (Sayılar)
- "math_village" (Matematik Köyü)
- "emotion_face" (Duygularımız)
- "pattern_game" (Sıradaki Nesne Ne?)
- "memory_game" (Hafıza Kartları)
- "waste_sorting" (Atık Sınıflandırma)
- "scale_balance" (Dengeleme)
- "block_coding" (Blok Kodlama)

YALNIZCA geçerli bir JSON nesnesi döndür, başka hiçbir metin veya markdown etiketi ekleme:
{
  "pedagogicalAdvice": "...",
  "selectedGameIds": ["shadow_match", "animal_feed"],
  "selectedGameNames": ["Gölge Eşleştirme", "Hayvanlar Alemi"]
}`;

  try {
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL_NAME,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.2,
        max_completion_tokens: 2048,
        reasoning_effort: "low",
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const fallback = buildPedagogicalFallback(childName, safeAge, interests);
      suggestionCache.set(cacheKey, fallback);
      return fallback;
    }

    const data = await response.json();
    const rawContent = data?.choices?.[0]?.message?.content;
    const parsed = JSON.parse(rawContent);

    const validIds = (parsed.selectedGameIds || []).filter((id) =>
      Boolean(APP_GAMES_CATALOG[id])
    );

    const safeAdvice =
      ensureCompleteSentences(parsed.pedagogicalAdvice) ||
      "Gelişim odaklı dengeli oyun seçimi önerilir.";

    const safeResult = {
      pedagogicalAdvice: safeAdvice,
      selectedGameIds:
        validIds.length > 0 ? validIds : ["shadow_match", "shape_learn"],
      selectedGameNames:
        validIds.length > 0
          ? validIds.map((id) => APP_GAMES_CATALOG[id])
          : ["Gölge Eşleştirme", "Şekilleri Öğreniyorum"],
    };

    suggestionCache.set(cacheKey, safeResult);
    return safeResult;
  } catch (error) {
    console.log("Groq Öneri Hatası:", error.message);
    const fallback = buildPedagogicalFallback(childName, safeAge, interests);
    suggestionCache.set(cacheKey, fallback);
    return fallback;
  }
};

/**
 * 🎯 2. İSTATİSTİK SAYFASI AI ANALİZİ
 */
export const getChildPedagogicalAnalysis = async ({
  name,
  age,
  usedMinutes,
  dailyQuota,
  radarScores = {},
  earnedSkills = {},
  totalScore = 0,
  interests = [],
  allowedModes = [],
}) => {
  const childName = name?.trim() || "Çocuk";
  const safeAge = age || 5;
  const numericTotalScore = Number(totalScore) || 0;
  const earnedSum = Object.values(earnedSkills || {}).reduce(
    (acc, val) => acc + (Number(val) || 0),
    0
  );
  const hasPlayedAnyGame = numericTotalScore > 0 || earnedSum > 0;

  const activeGameNames = (allowedModes || [])
    .map((id) => APP_GAMES_CATALOG[id] || id)
    .join(", ");

  const cacheKey = `${childName}_${safeAge}_${usedMinutes}_${numericTotalScore}_${JSON.stringify(
    earnedSkills
  )}_${JSON.stringify(radarScores)}`;

  if (statsCache.has(cacheKey)) {
    return statsCache.get(cacheKey);
  }

  const dataContext = hasPlayedAnyGame
    ? `- Oyun Durumu: Aktif oyun geçmişi mevcut.
- Oyunlardan Kazanılan Gerçek Beceri Artışları: ${JSON.stringify(earnedSkills)}
- Güncel 6 Eksen Profil Dağılımı: ${JSON.stringify(radarScores)}`
    : `- Oyun Durumu: Henüz hiç oyun tamamlanmadı (Başlangıç profili, kazanılmış oyun verisi yok).
- Başlangıç İlgi Alanları: ${interests.length > 0 ? interests.join(", ") : "Genel Keşif"}`;

  const prompt = `KidGuard Uzman Çocuk Pedagogusun.
Aşağıdaki çocuk gelişim profilini incele:
- Çocuk: ${childName}, Yaş: ${safeAge}
- Günlük Ekran Süresi: ${usedMinutes} dk kullanıldı (Günlük sınır: ${dailyQuota} dk)
${dataContext}
- İlgi Alanları: ${interests.length > 0 ? interests.join(", ") : "Genel Keşif"}
- İzin Verilen Aktif Oyunlar: ${activeGameNames || "Henüz seçilmedi"}

GÖREV:
Giriş veya selamlama (Merhaba vb.) yapmadan doğrudan ebeveyne yönelik 3-4 cümlelik sıcak, gerçekçi ve profesyonel pedagojik değerlendirme yaz.

ÖNEMLİ KURALLAR:
1. METİNDE ASLA SAYISAL SKOR, PUAN VEYA YÜZDELİK DEĞER YAZMA (Örn: "65 puan", "skoru 70" gibi ifadeler KESİNLİKLE YASAKTIR).
2. EĞER ÇOCUK HENÜZ HİÇ OYUN TAMAMLAMADIYSA: Kesinlikle "görsel becerileri gelişmiş", "analitik yeteneği yüksek" gibi oynanmamış oyunlara dayalı uydurma övgüler YAZMA. Bunun yerine henüz oyun verisi oluşmadığını nazikçe belirt, seçilen ilgi alanları ve aktif oyunlar üzerinden nasıl bir başlangıç yapılabileceğini öner.
3. EĞER OYUN VERİSİ VARSA: Yalnızca gerçekten artış gösteren beceri alanlarına (örneğin mantık, yaratıcılık, refleks, dil, sosyal veya problem çözme) odaklanarak davranışsal pedagojik ifadelerle yorumla.
4. Ekran süresi kullanım dengesini yorumla ve gelişimi desteklemek için günlük yaşamda uygulanabilecek kısa bir aktivite öner.
5. Cümlelerin mutlaka tamamlanmış olsun ve nokta ile bitsin.`;

  try {
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL_NAME,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.25,
        max_completion_tokens: 2048,
        reasoning_effort: "low",
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.log("Groq Analiz Yanıt Hatası:", response.status, errText);
      const fallback = buildStatsFallback(
        childName,
        usedMinutes,
        dailyQuota,
        earnedSkills,
        hasPlayedAnyGame,
        interests
      );
      statsCache.set(cacheKey, fallback);
      return fallback;
    }

    const data = await response.json();
    const choice = data?.choices?.[0];
    const rawText = choice?.message?.content?.trim();

    if (choice?.finish_reason === "length") {
      console.log("Groq Analiz Uyarı: finish_reason length döndü.");
    }

    const safeText = ensureCompleteSentences(rawText);

    if (safeText) {
      statsCache.set(cacheKey, safeText);
      return safeText;
    }

    const fallback = buildStatsFallback(
      childName,
      usedMinutes,
      dailyQuota,
      earnedSkills,
      hasPlayedAnyGame,
      interests
    );
    statsCache.set(cacheKey, fallback);
    return fallback;
  } catch (error) {
    console.log("Groq Analiz Catch Hatası:", error);
    const fallback = buildStatsFallback(
      childName,
      usedMinutes,
      dailyQuota,
      earnedSkills,
      hasPlayedAnyGame,
      interests
    );
    statsCache.set(cacheKey, fallback);
    return fallback;
  }
};

// ==========================================
// 🧠 YEREL PEDAGOJİK MOTORLAR (GÜVENCE ALTYAPISI)
// ==========================================

function buildPedagogicalFallback(name, age, interests) {
  const interestList = interests || [];
  let selectedGameIds = [];
  let advice = "";

  if (interestList.includes("Math") || interestList.includes("Coding")) {
    selectedGameIds = ["block_coding", "math_village", "scale_balance"];
    advice = `${name}, analitik ve mantıksal düşünme becerilerini besleyen aktivitelere yatkınlık gösteriyor. Blok kodlama ve matematik oyunları problem çözme refleksini güçlendirecektir.`;
  } else if (
    interestList.includes("Nature") ||
    interestList.includes("Science")
  ) {
    selectedGameIds = ["animal_feed", "seasons", "waste_sorting"];
    advice = `${name}, çevreye ve doğaya karşı yüksek bir merak besliyor. Canlıları, mevsimsel döngüleri ve geri dönüşümü tanıtan oyunlar gözlem yeteneğini destekleyecektir.`;
  } else if (interestList.includes("Art") || interestList.includes("Music")) {
    selectedGameIds = ["color_world", "shape_learn", "pattern_game"];
    advice = `${name}, görsel algı ve estetik yaratıcılık tarafında zengin bir potansiyele sahip. Renk, şekil ve örüntü çalışmaları soyut algılama kabiliyetini geliştirecektir.`;
  } else if (interestList.includes("Sports") || interestList.includes("Gaming")) {
    selectedGameIds = ["shadow_match", "memory_game", "opposites"];
    advice = `${name}, hızlı refleks ve görsel dikkat gerektiren aktivitelere ilgi duyuyor. Eşleştirme ve hafıza oyunları konsantrasyon süresini artıracaktır.`;
  } else {
    selectedGameIds = ["shadow_match", "shape_learn", "community_helpers"];
    advice = `${name} için temel kavramları pekiştiren ve görsel odaklanmayı artıran oyunlar zihinsel çevikliği destekleyecektir.`;
  }

  return {
    pedagogicalAdvice: advice,
    selectedGameIds,
    selectedGameNames: selectedGameIds.map((id) => APP_GAMES_CATALOG[id]),
  };
}

function buildStatsFallback(
  name,
  usedMinutes,
  dailyQuota,
  earnedSkills = {},
  hasPlayedAnyGame = false,
  interests = []
) {
  if (!hasPlayedAnyGame) {
    const interestHint =
      interests && interests.length > 0
        ? "Seçilen ilgi alanlarına uygun eğitici oyunlarla kısa oturumlar halinde başlanması keşif motivasyonunu artıracaktır."
        : "Yaş grubuna uygun temel kavram ve dikkat oyunlarıyla kısa oturumlar halinde başlanması öğrenme sürecini keyifli hale getirecektir.";

    return `${name} için henüz tamamlanmış bir oyun oturumu bulunmadığından gelişim profili başlangıç aşamasında görünüyor. ${interestHint} Dijital etkinliklerin yanında günlük yaşamda birlikte kitap okuma veya eşleştirme oyunları oynama gelişimi dengeli biçimde destekleyecektir.`;
  }

  let timeComment = "";
  if (usedMinutes === 0) {
    timeComment = `${name} bugün henüz yeni bir dijital ekran süresi kullanmadı.`;
  } else if (usedMinutes >= dailyQuota) {
    timeComment = `${name} bugün için belirlenen ekran süresi sınırını tamamladı.`;
  } else {
    timeComment = `${name} bugün dijital ekran süresini oldukça dengeli ve kontrollü kullandı.`;
  }

  let topSkill = "logic";
  let maxScore = -1;
  Object.entries(earnedSkills).forEach(([skill, score]) => {
    const val = Number(score) || 0;
    if (val > maxScore) {
      maxScore = val;
      topSkill = skill;
    }
  });

  const skillComments = {
    logic:
      "mantıksal akıl yürütme ve kural bulma reflekslerinin öne çıkmaya başladığını gösteriyor.",
    creativity:
      "görsel ayırt etme ve renk-şekil odaklı yaratıcı alanlarda belirgin bir ilgi sergilediğini gösteriyor.",
    reflexes:
      "dikkat toplama ve görsel ayrıntıları hızlıca fark etme becerisinde aktif bir gelişim gösterdiğini ortaya koyuyor.",
    language:
      "kavramsal düşünme ve dil gelişimi odaklı etkinliklerde olumlu bir ilerleme yakaladığını gösteriyor.",
    social:
      "çevresini gözlemleme, empati ve sosyal farkındalık konularında duyarlılık geliştirdiğini gösteriyor.",
    problemSolving:
      "karşılaştığı görevlerde adım adım çözüm üretme refleksini başarıyla kullandığını gösteriyor.",
  };

  const talentComment = skillComments[topSkill] || skillComments.logic;

  return `${timeComment} Tamamlanan oyun verileri, çocuğunuzun ${talentComment} Bilişsel gelişimini dengede tutmak adına günün kalanında açık hava etkinliklerine veya yaratıcı el becerisi çalışmalarına yönlendirilmesi tavsiye edilir.`;
}