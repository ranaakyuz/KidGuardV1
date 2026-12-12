import { auth, db } from './firebaseConfig';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

/**
 * 1. GELİŞMİŞ KAYIT FONKSİYONU (REGISTER)
 * Kullanıcıyı Auth sistemine eklerken, eş zamanlı olarak kullanıcı adını 
 * e-posta ile Firestore üzerinde haritalar (map eder).
 */
export const registerParentAdvanced = async (email, password, username, fullName) => {
  try {
    const cleanUsername = username.toLowerCase().trim();
    const cleanEmail = email.trim();

    // 1. Firebase Auth ile kullanıcı oluştur
    const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    const user = userCredential.user;

    // 2. Users koleksiyonuna genel ebeveyn bilgilerini yaz
    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      fullName: fullName,
      email: cleanEmail,
      username: cleanUsername,
      createdAt: new Date().toISOString(),
    });

    // 3. Kullanıcı adını email ile eşleştiren dökümanı oluştur (Girişte sorgulamak için)
    await setDoc(doc(db, "usernames", cleanUsername), {
      email: cleanEmail,
      uid: user.uid
    });

    return { success: true, user };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * 2. GELİŞMİŞ GİRİŞ FONKSİYONU (LOGIN)
 * Kutudan gelen verinin email mi yoksa kullanıcı adı mı olduğunu anlar
 * ve arka planda sorunsuz giriş yaptırır.
 */
export const loginParentAdvanced = async (loginInput, password) => {
  try {
    let targetEmail = loginInput.trim();

    // Eğer girdide '@' işareti yoksa, bu bir kullanıcı adıdır!
    if (!targetEmail.includes('@')) {
      const usernameRef = doc(db, "usernames", targetEmail.toLowerCase());
      const usernameSnap = await getDoc(usernameRef);

      if (usernameSnap.exists()) {
        // Veritabanından kullanıcı adına karşılık gelen gerçek e-postayı bulduk
        targetEmail = usernameSnap.data().email;
      } else {
        throw new Error("Kullanıcı adı bulunamadı!");
      }
    }

    // Firebase Auth ile giriş işlemini tamamla
    const userCredential = await signInWithEmailAndPassword(auth, targetEmail, password);
    return { success: true, user: userCredential.user };
  } catch (error) {
    return { success: false, error: error.message };
  }
};