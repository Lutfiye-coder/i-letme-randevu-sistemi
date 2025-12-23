# 🔧 Sorun Giderme Rehberi

Bu dokümanda sık karşılaşılan sorunlar ve çözümleri bulabilirsiniz.

## 🔥 Firebase Hataları

### "Firebase: Error (auth/invalid-api-key)"
**Sorun:** Firebase API anahtarı geçersiz veya yanlış.

**Çözüm:**
1. Firebase Console → Project Settings → General
2. "Your apps" bölümünden config bilgilerini kontrol edin
3. `src/firebase.js` dosyasındaki `apiKey` değerini güncelleyin
4. Tırnak işaretlerinin doğru olduğundan emin olun

### "Firebase: Error (auth/project-not-found)"
**Sorun:** Firebase projesi bulunamadı.

**Çözüm:**
1. `projectId` değerinin doğru olduğundan emin olun
2. Firebase Console'da projenin aktif olduğunu kontrol edin

### "Missing or insufficient permissions"
**Sorun:** Firestore güvenlik kuralları erişimi engelliyor.

**Çözüm:**
1. Firebase Console → Firestore Database → Rules
2. Geliştirme için test mode'u etkinleştirin:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.time < timestamp.date(2024, 12, 31);
    }
  }
}
```
3. "Publish" butonuna tıklayın

### "Firebase: Email already in use (auth/email-already-in-use)"
**Sorun:** Kayıt sırasında email zaten kullanımda.

**Çözüm:**
- Bu normal bir durum, başka bir email deneyin
- Veya Firebase Console → Authentication'dan kullanıcıyı silin

## 📦 NPM ve Paket Hataları

### "Cannot find module 'firebase'"
**Sorun:** Firebase paketi yüklenmemiş.

**Çözüm:**
```bash
npm install firebase
```

### "Module not found: Error: Can't resolve 'react-router-dom'"
**Sorun:** React Router paketi eksik.

**Çözüm:**
```bash
npm install react-router-dom
```

### Tüm paketleri yeniden yüklemek için:
```bash
rm -rf node_modules package-lock.json
npm install
```

## 🚀 Başlatma Hataları

### "Port 3000 is already in use"
**Sorun:** 3000 portu başka bir uygulama tarafından kullanılıyor.

**Çözüm (Windows):**
```bash
netstat -ano | findstr :3000
taskkill /PID <PID_NUMARASI> /F
```

**Çözüm (Mac/Linux):**
```bash
lsof -ti:3000 | xargs kill
```

**Veya farklı bir port kullanın:**
```bash
PORT=3001 npm start
```

### "react-scripts: command not found"
**Sorun:** React Scripts yüklenmemiş.

**Çözüm:**
```bash
npm install react-scripts
```

## 🗄️ Veritabanı Başlatma Hataları

### "SyntaxError: Cannot use import statement outside a module"
**Sorun:** Node.js ES6 import'ları desteklemiyor.

**Çözüm 1:** `package.json` dosyasına ekleyin:
```json
{
  "type": "module"
}
```

**Çözüm 2:** CommonJS syntax kullanın (require/module.exports)

### "initializeDatabase.js çalışmıyor"
**Sorun:** Firebase config eksik veya hatalı.

**Çözüm:**
1. `src/initializeDatabase.js` dosyasını açın
2. Firebase config bilgilerini `src/firebase.js`'deki ile aynı yapın
3. Authentication'ın Email/Password metodunun etkin olduğunu kontrol edin

## 🖥️ Tarayıcı Hataları

### "Failed to compile" hatası
**Sorun:** Kod içinde syntax hatası var.

**Çözüm:**
1. Terminal'deki hata mesajını okuyun
2. Belirtilen satırı kontrol edin
3. Eksik parantez, virgül veya noktalı virgül olup olmadığını kontrol edin

### Beyaz ekran görüyorum
**Sorun:** JavaScript hatası veya routing sorunu.

**Çözüm:**
1. Tarayıcı Console'u açın (F12)
2. Hata mesajlarını kontrol edin
3. `src/App.js` dosyasını kontrol edin
4. Tüm import'ların doğru olduğundan emin olun

### "Loading..." ekranda kalıyor
**Sorun:** Firebase bağlantısı kurulamıyor.

**Çözüm:**
1. İnternet bağlantınızı kontrol edin
2. Firebase config bilgilerini kontrol edin
3. Firebase Console'da projenin aktif olduğunu kontrol edin
4. Tarayıcı Console'da hata mesajlarına bakın

## 🔐 Authentication Sorunları

### Giriş yapamıyorum
**Sorun:** Email veya şifre hatalı.

**Çözüm:**
1. Demo hesapları kullanın:
   - Admin: `admin@example.com` / `admin123`
   - İşletme: `business1@example.com` / `business123`
   - Müşteri: `customer@example.com` / `customer123`
2. Firebase Console → Authentication'da kullanıcının var olduğunu kontrol edin

### Kayıt olurken hata alıyorum
**Sorun:** Şifre çok kısa veya email formatı yanlış.

**Çözüm:**
- Şifre en az 6 karakter olmalı
- Geçerli bir email formatı kullanın
- Şifre ve şifre tekrar alanlarının aynı olduğundan emin olun

## 📱 Görüntü Sorunları

### Mobilde düzgün görünmüyor
**Sorun:** Responsive tasarım sorunu.

**Çözüm:**
1. Tarayıcıyı yenileyin
2. Cache'i temizleyin (Ctrl + Shift + Del)
3. CSS dosyalarının doğru yüklendiğini kontrol edin

### Butonlar çalışmıyor
**Sorun:** JavaScript hatası veya olay dinleyici sorunu.

**Çözüm:**
1. Tarayıcı Console'unu kontrol edin
2. React DevTools ile component state'ini kontrol edin
3. onClick handler'larının doğru tanımlandığından emin olun

## 🔄 State ve Data Sorunları

### Veriler güncellenmiyor
**Sorun:** Component yeniden render olmuyor.

**Çözüm:**
1. `loadData()` fonksiyonunun çağrıldığından emin olun
2. useState hook'larının doğru kullanıldığını kontrol edin
3. Tarayıcıyı yenileyin

### Randevu oluşturulmuyor
**Sorun:** Firestore yazma izni yok veya validation hatası.

**Çözüm:**
1. Firestore rules'ı test mode'a alın
2. Tüm required alanların dolu olduğundan emin olun
3. Tarayıcı Console'da hata mesajlarını kontrol edin

## 🛠️ Geliştirme Araçları

### React DevTools
Chrome/Firefox için React DevTools extension'ı yükleyin:
- [Chrome](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi)
- [Firefox](https://addons.mozilla.org/en-US/firefox/addon/react-devtools/)

### Faydalı Console Komutları

**Firebase state'i kontrol et:**
```javascript
console.log(auth.currentUser);
```

**Component state'i görüntüle:**
React DevTools ile component'i seçin ve Console'da:
```javascript
$r.state
```

## 📞 Yardım Kaynakları

### Dokümantasyon
- [React Docs](https://react.dev)
- [Firebase Docs](https://firebase.google.com/docs)
- [React Router Docs](https://reactrouter.com)

### Hata Arama
1. Hata mesajını Google'da arayın
2. Stack Overflow'da benzer sorunlara bakın
3. GitHub Issues'larda arayın

### Log Dosyaları
Detaylı hata mesajları için:
```bash
npm start > output.log 2>&1
```

## ✅ Sorun Çözme Kontrol Listesi

Bir sorunla karşılaştığınızda şu adımları takip edin:

1. [ ] Hata mesajını dikkatle okuyun
2. [ ] Tarayıcı Console'unu kontrol edin (F12)
3. [ ] Terminal'deki hata mesajlarına bakın
4. [ ] Firebase Console'da projenin aktif olduğunu kontrol edin
5. [ ] Internet bağlantınızı kontrol edin
6. [ ] node_modules'ü silip yeniden yükleyin
7. [ ] Tarayıcı cache'ini temizleyin
8. [ ] Uygulamayı yeniden başlatın
9. [ ] Bilgisayarı yeniden başlatın (son çare)

## 🐛 Hata Raporlama

Bir hata bulduysanız, şu bilgileri toplayın:

- **Ne yapıyordunuz?** (Adım adım)
- **Ne bekliyordunuz?**
- **Ne oldu?**
- **Hata mesajı:** (Console'dan tam metin)
- **Tarayıcı:** (Chrome, Firefox, Safari, vb.)
- **İşletim Sistemi:** (Windows, Mac, Linux)
- **Node.js versiyonu:** (`node --version`)
- **npm versiyonu:** (`npm --version`)

---

**💡 İpucu:** Çoğu sorun, paketi yeniden yükleyerek veya cache temizleyerek çözülür!

