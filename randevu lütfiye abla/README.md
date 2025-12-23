# Randevu Yönetim Sistemi

Modern ve kullanıcı dostu bir randevu yönetim sistemi. React ve Firebase ile geliştirilmiştir.

## 🚀 Özellikler

### Admin Paneli
- Kategorileri yönetme (ekleme/silme)
- Tüm işletmeleri görüntüleme
- Tüm çalışanları görüntüleme
- Kullanıcı yönetimi

### İşletme Sahibi Paneli
- Randevuları görüntüleme ve yönetme
- Randevuları onaylama/iptal etme
- Müsait saatleri ekleme/düzenleme
- Çalışanları görüntüleme

### Müşteri Paneli
- Kategorilere göre işletme arama
- İşletme ve çalışan seçimi
- Müsait saatleri görüntüleme
- Randevu alma
- Kendi randevularını görüntüleme

## 📦 Kurulum

### 1. Bağımlılıkları Yükleyin

```bash
npm install
```

### 2. Firebase Yapılandırması

1. [Firebase Console](https://console.firebase.google.com/) üzerinden yeni bir proje oluşturun
2. Authentication'ı etkinleştirin (Email/Password)
3. Firestore Database oluşturun
4. Proje ayarlarından Firebase config bilgilerinizi alın
5. `src/firebase.js` dosyasındaki yapılandırma bilgilerini güncelleyin

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 3. Veritabanını Başlatın

Örnek verilerle veritabanını başlatmak için:

```bash
node src/initializeDatabase.js
```

Bu komut şunları oluşturacaktır:
- 3 kategori (Kuaför & Berber, Güzellik Salonu, Sağlık Hizmetleri)
- Her kategoride 3 işletme (toplam 9 işletme)
- Her işletmede 2 çalışan (toplam 18 çalışan)
- Demo kullanıcı hesapları
- Örnek müsait saatler

### 4. Uygulamayı Başlatın

```bash
npm start
```

Uygulama [http://localhost:3000](http://localhost:3000) adresinde açılacaktır.

## 👥 Demo Hesaplar

Sisteme giriş yapmak için aşağıdaki demo hesapları kullanabilirsiniz:

### Admin
- **Email:** admin@example.com
- **Şifre:** admin123

### İşletme Sahibi
- **Email:** business1@example.com
- **Şifre:** business123
- **İşletme:** Modern Kuaför

### Müşteri
- **Email:** customer@example.com
- **Şifre:** customer123

## 🗂️ Proje Yapısı

```
randevu-sistemi/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Login.js                    # Giriş sayfası
│   │   ├── Register.js                 # Kayıt sayfası
│   │   ├── AdminDashboard.js           # Admin paneli
│   │   ├── BusinessOwnerDashboard.js   # İşletme sahibi paneli
│   │   ├── CustomerDashboard.js        # Müşteri paneli
│   │   ├── Auth.css                    # Giriş/Kayıt stilleri
│   │   └── Dashboard.css               # Panel stilleri
│   ├── App.js                          # Ana uygulama
│   ├── App.css                         # Ana stil
│   ├── index.js                        # Giriş noktası
│   ├── index.css                       # Genel stiller
│   ├── firebase.js                     # Firebase yapılandırması
│   └── initializeDatabase.js           # Veritabanı başlatma scripti
├── package.json
└── README.md
```

## 🔥 Firebase Koleksiyonları

### users
```javascript
{
  uid: string,
  name: string,
  email: string,
  role: 'admin' | 'business_owner' | 'customer',
  createdAt: timestamp
}
```

### categories
```javascript
{
  name: string,
  createdAt: timestamp
}
```

### businesses
```javascript
{
  name: string,
  address: string,
  phone: string,
  ownerEmail: string,
  categoryId: string,
  createdAt: timestamp
}
```

### employees
```javascript
{
  name: string,
  specialty: string,
  businessId: string,
  createdAt: timestamp
}
```

### availableSlots
```javascript
{
  businessId: string,
  employeeId: string,
  date: string,
  startTime: string,
  endTime: string,
  isBooked: boolean,
  bookedBy?: string,
  bookedAt?: timestamp,
  createdAt: timestamp
}
```

### appointments
```javascript
{
  customerId: string,
  customerName: string,
  customerEmail: string,
  customerPhone: string,
  businessId: string,
  employeeId: string,
  slotId: string,
  date: string,
  time: string,
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed',
  createdAt: timestamp,
  updatedAt?: timestamp
}
```

## 🎨 Teknolojiler

- **Frontend:** React 18
- **Routing:** React Router v6
- **Backend:** Firebase (Authentication + Firestore)
- **Styling:** CSS3 (Custom)
- **Date Handling:** date-fns

## 📱 Responsive Tasarım

Uygulama mobil, tablet ve masaüstü cihazlarda sorunsuz çalışacak şekilde tasarlanmıştır.

## 🔒 Güvenlik

- Firebase Authentication ile güvenli kullanıcı yönetimi
- Rol tabanlı erişim kontrolü
- Firestore güvenlik kurallarıyla veri koruması

## 🚀 Deployment

### Vercel/Netlify
```bash
npm run build
```

Build klasörünü Vercel veya Netlify'a yükleyin.

### Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
npm run build
firebase deploy
```

## 📝 Lisans

Bu proje eğitim amaçlı geliştirilmiştir.

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'feat: Add amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📧 İletişim

Sorularınız için iletişime geçebilirsiniz.

---

**Not:** Firebase yapılandırma bilgilerinizi asla public repository'lere yüklemeyin!

