# Firebase Kurulum Rehberi

Bu dosya, projenizi Firebase'e bağlamak için gereken adımları içerir.

## 1. Firebase Projesi Oluşturma

1. [Firebase Console](https://console.firebase.google.com/) adresine gidin
2. "Add project" butonuna tıklayın
3. Projenize bir isim verin (örn: "randevu-sistemi")
4. Google Analytics'i istediğiniz gibi yapılandırın
5. "Create project" butonuna tıklayın

## 2. Firebase Authentication Kurulumu

1. Sol menüden **Authentication** seçin
2. "Get Started" butonuna tıklayın
3. **Sign-in method** sekmesine gidin
4. **Email/Password** seçeneğini etkinleştirin
5. "Enable" butonuna basıp kaydedin

## 3. Firestore Database Kurulumu

1. Sol menüden **Firestore Database** seçin
2. "Create database" butonuna tıklayın
3. **Start in test mode** seçin (geliştirme için)
4. Sunucu lokasyonunu seçin (örn: europe-west)
5. "Enable" butonuna tıklayın

### Güvenlik Kuralları (Production için)

Test modundan production'a geçerken, Firestore kurallarını şu şekilde güncelleyin:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId || 
                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Categories collection
    match /categories/{categoryId} {
      allow read: if true;
      allow write: if request.auth != null && 
                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Businesses collection
    match /businesses/{businessId} {
      allow read: if true;
      allow create: if request.auth != null && 
                       get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
      allow update, delete: if request.auth != null && 
                               (get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin' ||
                                resource.data.ownerEmail == request.auth.token.email);
    }
    
    // Employees collection
    match /employees/{employeeId} {
      allow read: if true;
      allow write: if request.auth != null && 
                      (get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin' ||
                       get(/databases/$(database)/documents/businesses/$(resource.data.businessId)).data.ownerEmail == request.auth.token.email);
    }
    
    // Available slots collection
    match /availableSlots/{slotId} {
      allow read: if true;
      allow create: if request.auth != null && 
                       (get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin' ||
                        get(/databases/$(database)/documents/businesses/$(request.resource.data.businessId)).data.ownerEmail == request.auth.token.email);
      allow update, delete: if request.auth != null && 
                               (get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin' ||
                                get(/databases/$(database)/documents/businesses/$(resource.data.businessId)).data.ownerEmail == request.auth.token.email);
    }
    
    // Appointments collection
    match /appointments/{appointmentId} {
      allow read: if request.auth != null && 
                     (request.auth.uid == resource.data.customerId ||
                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin' ||
                      get(/databases/$(database)/documents/businesses/$(resource.data.businessId)).data.ownerEmail == request.auth.token.email);
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
                       (request.auth.uid == resource.data.customerId ||
                        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin' ||
                        get(/databases/$(database)/documents/businesses/$(resource.data.businessId)).data.ownerEmail == request.auth.token.email);
      allow delete: if request.auth != null && 
                       (get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
    }
  }
}
```

## 4. Firebase Config Bilgilerini Alma

1. Firebase Console'da sol üstteki ⚙️ (Settings) ikonuna tıklayın
2. **Project Settings** seçin
3. Aşağı kaydırın, **Your apps** bölümünde **Web** ikonuna (</>)tıklayın
4. Uygulamanıza bir isim verin
5. "Register app" butonuna tıklayın
6. Gösterilen `firebaseConfig` objesini kopyalayın

## 5. Projeye Firebase Config Ekleme

`src/firebase.js` dosyasını açın ve kendi Firebase config bilgilerinizle güncelleyin:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...", // Kendi bilgileriniz
  authDomain: "your-app.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-app.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

Aynı şekilde `src/initializeDatabase.js` dosyasındaki config bilgilerini de güncelleyin.

## 6. Veritabanını Başlatma

Terminal'de şu komutu çalıştırın:

```bash
npm install
node src/initializeDatabase.js
```

Bu komut:
- 3 kategori oluşturacak
- 9 işletme ekleyecek
- 18 çalışan ekleyecek
- Demo kullanıcıları oluşturacak
- Örnek müsait saatler ekleyecek

## 7. Uygulamayı Başlatma

```bash
npm start
```

## Sorun Giderme

### "Permission denied" hatası alıyorsanız
- Firestore kurallarınızı kontrol edin
- Test mode'da olduğunuzdan emin olun (geliştirme sırasında)

### "Firebase config is invalid" hatası
- Config bilgilerinizi doğru kopyaladığınızdan emin olun
- Tırnak işaretlerinin doğru olduğundan emin olun

### "Email already in use" hatası
- Bu normal, demo kullanıcılar zaten oluşturulmuş
- Script'i tekrar çalıştırmak güvenlidir

### "Module not found" hatası
- `npm install` komutunu çalıştırın
- node_modules klasörünü silip tekrar yükleyin

## Firebase Hosting (Opsiyonel)

Uygulamanızı Firebase Hosting'de yayınlamak için:

```bash
# Firebase CLI'yi yükleyin
npm install -g firebase-tools

# Firebase'e giriş yapın
firebase login

# Projeyi başlatın
firebase init hosting

# Build alın
npm run build

# Deploy edin
firebase deploy --only hosting
```

## Önemli Notlar

⚠️ **Firebase config bilgilerinizi asla public repository'lere yüklemeyin!**

✅ Production ortamında mutlaka Firestore güvenlik kurallarını güncelleyin

✅ Firebase Authentication'da Email/Password metodunu etkinleştirmeyi unutmayın

✅ Firestore'da composite index'ler gerekirse Firebase Console'dan oluşturun

## Yardım

Daha fazla bilgi için:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Authentication](https://firebase.google.com/docs/auth)

