# 🚀 Hızlı Başlangıç Rehberi

Bu rehber, projeyi 5 dakikada çalıştırmanızı sağlayacaktır.

## ⚡ Hızlı Kurulum

### 1. Bağımlılıkları Yükleyin
```bash
npm install
```

### 2. Firebase Yapılandırması

#### Firebase Projesi Oluşturun
1. [Firebase Console](https://console.firebase.google.com/) 
2. "Add project" → Proje adı girin → "Create project"
3. **Authentication** → "Get Started" → **Email/Password** → Enable
4. **Firestore Database** → "Create database" → **Test mode** → Enable

#### Config Bilgilerini Alın
1. Project Settings (⚙️) → Your apps → Web (</>)
2. App nickname girin → "Register app"
3. `firebaseConfig` objesini kopyalayın

#### Config Dosyalarını Güncelleyin

**src/firebase.js** dosyasını açın ve kendi bilgilerinizi girin:
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",           // Buraya kendi bilgilerinizi yapıştırın
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

**src/initializeDatabase.js** dosyasını açın ve aynı bilgileri buraya da girin.

### 3. Veritabanını Başlatın
```bash
node src/initializeDatabase.js
```

Bu komut şunları oluşturacak:
- ✅ 3 kategori
- ✅ 9 işletme (her kategoride 3 tane)
- ✅ 18 çalışan (her işletmede 2 tane)
- ✅ Demo kullanıcı hesapları
- ✅ Örnek müsait saatler

### 4. Uygulamayı Başlatın
```bash
npm start
```

Tarayıcınız otomatik olarak [http://localhost:3000](http://localhost:3000) adresinde açılacaktır.

## 🔑 Demo Hesaplar

### 👨‍💼 Admin Hesabı
```
Email: admin@example.com
Şifre: admin123
```
**Yetkiler:**
- Tüm kategorileri yönet
- Tüm işletmeleri görüntüle
- Tüm çalışanları görüntüle
- Kullanıcıları yönet

### 🏢 İşletme Sahibi Hesabı
```
Email: business1@example.com
Şifre: business123
İşletme: Modern Kuaför
```
**Yetkiler:**
- Randevuları görüntüle ve yönet
- Randevuları onayla/iptal et
- Müsait saatleri ekle/sil
- Çalışanları görüntüle

### 👤 Müşteri Hesabı
```
Email: customer@example.com
Şifre: customer123
```
**Yetkiler:**
- İşletmeleri ara ve seç
- Randevu al
- Kendi randevularını görüntüle

## 📱 Uygulamayı Kullanma

### Müşteri Olarak Randevu Alma

1. Müşteri hesabıyla giriş yapın
2. **Randevu Al** sekmesine tıklayın
3. Bir kategori seçin (örn: "Kuaför & Berber")
4. Bir işletme seçin (örn: "Modern Kuaför")
5. Bir çalışan seçin
6. Telefon numaranızı girin
7. Müsait bir saat seçin
8. "Randevu Al" butonuna tıklayın
9. **Randevularım** sekmesinden randevunuzu kontrol edin

### İşletme Sahibi Olarak Randevu Yönetme

1. İşletme sahibi hesabıyla giriş yapın
2. **Randevular** sekmesinde gelen randevuları görün
3. "Onayla" veya "İptal Et" butonlarıyla randevuları yönetin
4. **Müsait Saatler** sekmesinden yeni saatler ekleyin
5. **Çalışanlar** sekmesinden çalışanlarınızı görün

### Admin Olarak Sistem Yönetimi

1. Admin hesabıyla giriş yapın
2. **Kategoriler** sekmesinden yeni kategori ekleyin
3. **İşletmeler** sekmesinde tüm işletmeleri görün
4. **Çalışanlar** sekmesinde tüm çalışanları görün
5. **Kullanıcılar** sekmesinde tüm kullanıcıları görün

## 🎯 Sonraki Adımlar

### Kendi Verilerinizi Ekleyin

#### Yeni Kategori Ekleme
- Admin olarak giriş yapın
- Kategoriler sekmesine gidin
- Kategori adını yazıp "Ekle" butonuna basın

#### Yeni İşletme Ekleme
Firebase Console → Firestore → businesses koleksiyonu → Add document:
```javascript
{
  name: "İşletme Adı",
  address: "Adres",
  phone: "Telefon",
  ownerEmail: "owner@example.com",
  categoryId: "kategori_id",
  createdAt: "2024-01-01T00:00:00.000Z"
}
```

#### Yeni Çalışan Ekleme
Firebase Console → Firestore → employees koleksiyonu → Add document:
```javascript
{
  name: "Çalışan Adı",
  specialty: "Uzmanlık Alanı",
  businessId: "isletme_id",
  createdAt: "2024-01-01T00:00:00.000Z"
}
```

#### Müsait Saat Ekleme
İşletme sahibi olarak giriş yapıp "Müsait Saatler" sekmesinden ekleyebilirsiniz.

## 🔧 Sorun Giderme

### Port 3000 zaten kullanılıyor
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F

# Mac/Linux
lsof -ti:3000 | xargs kill
```

### Firebase hatası alıyorum
- Config bilgilerinizi doğru kopyaladığınızdan emin olun
- Firebase Console'da Authentication ve Firestore'u etkinleştirdiğinizden emin olun

### "Module not found" hatası
```bash
rm -rf node_modules package-lock.json
npm install
```

### Veritabanı scripti çalışmıyor
- `src/initializeDatabase.js` dosyasındaki Firebase config'i güncelleyin
- Firebase Console'da Email/Password authentication'ın etkin olduğundan emin olun

## 📚 Daha Fazla Bilgi

- Detaylı Firebase kurulumu için: `FIREBASE_SETUP.md`
- Proje yapısı ve özellikler için: `README.md`

## 💡 İpuçları

1. **Test Mode:** Geliştirme sırasında Firestore'u test mode'da kullanın
2. **Demo Veriler:** Demo verileri silmek isterseniz Firebase Console'dan manuel silin
3. **Responsive:** Mobil, tablet ve masaüstünde test edin
4. **Güvenlik:** Production'a geçerken Firestore güvenlik kurallarını güncelleyin

## ✅ Kontrol Listesi

- [ ] Node.js yüklü (v14 veya üzeri)
- [ ] npm yüklü
- [ ] Firebase projesi oluşturuldu
- [ ] Authentication etkinleştirildi (Email/Password)
- [ ] Firestore Database oluşturuldu (Test mode)
- [ ] Firebase config bilgileri güncellendi
- [ ] `npm install` çalıştırıldı
- [ ] `node src/initializeDatabase.js` çalıştırıldı
- [ ] `npm start` ile uygulama başlatıldı
- [ ] Demo hesaplarla giriş yapıldı

---

**🎉 Tebrikler! Randevu sisteminiz hazır. İyi kullanımlar!**

