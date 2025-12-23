# 🚀 Deployment Rehberi

Bu rehber, randevu yönetim sisteminizi production ortamına deploy etmeniz için gereken adımları içerir.

## 📋 Deploy Öncesi Kontrol Listesi

- [ ] Firebase config bilgileri güncellenmiş
- [ ] Firestore güvenlik kuralları production için ayarlanmış
- [ ] Test mode'dan production mode'a geçilmiş
- [ ] Tüm özellikler test edilmiş
- [ ] Hata yokluğu doğrulanmış
- [ ] README güncellenmiş
- [ ] .gitignore dosyası kontrol edilmiş
- [ ] Hassas bilgiler kaldırılmış

## 🔥 Firebase Hosting (Önerilen)

Firebase Hosting, Firebase projeleriniz için en kolay ve hızlı deployment yöntemidir.

### Kurulum

1. **Firebase CLI'yı yükleyin:**
```bash
npm install -g firebase-tools
```

2. **Firebase'e giriş yapın:**
```bash
firebase login
```

3. **Firebase projesini başlatın:**
```bash
firebase init hosting
```

Aşağıdaki seçenekleri seçin:
- **Use an existing project:** Var olan projenizi seçin
- **Public directory:** `build`
- **Configure as single-page app:** `Yes`
- **Set up automatic builds:** `No` (şimdilik)
- **Overwrite index.html:** `No`

4. **Build alın:**
```bash
npm run build
```

5. **Deploy edin:**
```bash
firebase deploy --only hosting
```

6. **Hosting URL'niz:**
```
https://YOUR_PROJECT_ID.web.app
```

### Firebase Hosting ile CI/CD

GitHub Actions ile otomatik deployment:

`.github/workflows/deploy.yml` dosyası oluşturun:
```yaml
name: Deploy to Firebase Hosting

on:
  push:
    branches:
      - main

jobs:
  build_and_deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
      
      - name: Deploy to Firebase
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: '${{ secrets.GITHUB_TOKEN }}'
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
          channelId: live
          projectId: YOUR_PROJECT_ID
```

## 🌐 Vercel (Alternatif)

Vercel, React uygulamaları için çok popüler bir hosting platformudur.

### Kurulum

1. **Vercel CLI'yı yükleyin:**
```bash
npm install -g vercel
```

2. **Deploy edin:**
```bash
vercel
```

3. **Production deploy:**
```bash
vercel --prod
```

### Vercel ile GitHub Entegrasyonu

1. [Vercel Dashboard](https://vercel.com/dashboard)'a gidin
2. "Import Project" butonuna tıklayın
3. GitHub repository'nizi seçin
4. Build ayarları:
   - **Framework Preset:** Create React App
   - **Build Command:** `npm run build`
   - **Output Directory:** `build`
5. **Environment Variables** ekleyin:
   ```
   REACT_APP_FIREBASE_API_KEY=...
   REACT_APP_FIREBASE_AUTH_DOMAIN=...
   REACT_APP_FIREBASE_PROJECT_ID=...
   REACT_APP_FIREBASE_STORAGE_BUCKET=...
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=...
   REACT_APP_FIREBASE_APP_ID=...
   ```
6. "Deploy" butonuna tıklayın

## 🔷 Netlify (Alternatif)

### Kurulum

1. **Netlify CLI'yı yükleyin:**
```bash
npm install -g netlify-cli
```

2. **Build alın:**
```bash
npm run build
```

3. **Deploy edin:**
```bash
netlify deploy
```

4. **Production deploy:**
```bash
netlify deploy --prod
```

### Netlify ile GitHub Entegrasyonu

1. [Netlify](https://app.netlify.com/) hesabı oluşturun
2. "New site from Git" butonuna tıklayın
3. GitHub repository'nizi bağlayın
4. Build ayarları:
   - **Build command:** `npm run build`
   - **Publish directory:** `build`
5. **Environment variables** ekleyin
6. "Deploy site" butonuna tıklayın

### netlify.toml Dosyası

Proje kök dizinine `netlify.toml` ekleyin:
```toml
[build]
  command = "npm run build"
  publish = "build"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

## 🔒 Production için Firestore Güvenlik Kuralları

Firebase Console → Firestore Database → Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function to check if user is authenticated
    function isSignedIn() {
      return request.auth != null;
    }
    
    // Helper function to get user role
    function getUserRole() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role;
    }
    
    // Helper function to check if user is admin
    function isAdmin() {
      return isSignedIn() && getUserRole() == 'admin';
    }
    
    // Helper function to check if user owns the business
    function ownsBusinessViaBusiness(businessId) {
      return isSignedIn() && 
             get(/databases/$(database)/documents/businesses/$(businessId)).data.ownerEmail == request.auth.token.email;
    }
    
    // Users collection
    match /users/{userId} {
      allow read: if isSignedIn();
      allow create: if isSignedIn() && request.auth.uid == userId;
      allow update, delete: if isSignedIn() && (request.auth.uid == userId || isAdmin());
    }
    
    // Categories collection
    match /categories/{categoryId} {
      allow read: if true;
      allow write: if isAdmin();
    }
    
    // Businesses collection
    match /businesses/{businessId} {
      allow read: if true;
      allow create: if isAdmin();
      allow update, delete: if isAdmin() || ownsBusinessViaBusiness(businessId);
    }
    
    // Employees collection
    match /employees/{employeeId} {
      allow read: if true;
      allow write: if isAdmin() || ownsBusinessViaBusiness(resource.data.businessId);
    }
    
    // Available slots collection
    match /availableSlots/{slotId} {
      allow read: if true;
      allow create: if isSignedIn() && (isAdmin() || ownsBusinessViaBusiness(request.resource.data.businessId));
      allow update: if isSignedIn();
      allow delete: if isAdmin() || ownsBusinessViaBusiness(resource.data.businessId);
    }
    
    // Appointments collection
    match /appointments/{appointmentId} {
      allow read: if isSignedIn() && 
                     (request.auth.uid == resource.data.customerId || 
                      isAdmin() || 
                      ownsBusinessViaBusiness(resource.data.businessId));
      allow create: if isSignedIn();
      allow update: if isSignedIn() && 
                       (request.auth.uid == resource.data.customerId || 
                        isAdmin() || 
                        ownsBusinessViaBusiness(resource.data.businessId));
      allow delete: if isAdmin();
    }
  }
}
```

## 🌍 Custom Domain Ekleme

### Firebase Hosting için

1. Firebase Console → Hosting → Add custom domain
2. Domain adınızı girin (örn: `randevu.example.com`)
3. DNS kayıtlarını ekleyin:
   ```
   Type: A
   Name: @
   Value: (Firebase tarafından sağlanan IP)
   ```
4. SSL sertifikası otomatik olarak oluşturulacak

### Vercel için

1. Vercel Dashboard → Project Settings → Domains
2. "Add" butonuna tıklayın
3. Domain adınızı girin
4. DNS kayıtlarını güncelleyin
5. Doğrulama için bekleyin

## 📊 Analytics Ekleme

### Firebase Analytics

`src/firebase.js` dosyasına ekleyin:
```javascript
import { getAnalytics } from 'firebase/analytics';

const analytics = getAnalytics(app);
```

### Google Analytics

`public/index.html` dosyasına ekleyin:
```html
<!-- Global site tag (gtag.js) - Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

## ⚡ Performance Optimization

### Build Optimization

1. **Code splitting:**
```javascript
import React, { lazy, Suspense } from 'react';

const AdminDashboard = lazy(() => import('./components/AdminDashboard'));
const BusinessOwnerDashboard = lazy(() => import('./components/BusinessOwnerDashboard'));
const CustomerDashboard = lazy(() => import('./components/CustomerDashboard'));
```

2. **Compression:**
```bash
npm install compression --save
```

3. **Image optimization:**
- WebP formatı kullanın
- Lazy loading uygulayın
- CDN kullanın

### Caching Strategy

Firebase Hosting otomatik olarak cache'ler, ancak custom cache headers ekleyebilirsiniz:

`firebase.json`:
```json
{
  "hosting": {
    "public": "build",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "headers": [
      {
        "source": "/static/**",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "public, max-age=31536000, immutable"
          }
        ]
      }
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

## 🔐 Environment Variables

Production ortamında environment variables kullanın:

### .env.production dosyası oluşturun:
```bash
REACT_APP_FIREBASE_API_KEY=your_production_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_production_auth_domain
REACT_APP_FIREBASE_PROJECT_ID=your_production_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_production_storage_bucket
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_production_sender_id
REACT_APP_FIREBASE_APP_ID=your_production_app_id
```

### firebase.js'de kullanın:
```javascript
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID
};
```

## 🔍 Monitoring ve Error Tracking

### Sentry Integration

1. **Sentry'yi yükleyin:**
```bash
npm install --save @sentry/react @sentry/tracing
```

2. **src/index.js'de yapılandırın:**
```javascript
import * as Sentry from "@sentry/react";
import { BrowserTracing } from "@sentry/tracing";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  integrations: [new BrowserTracing()],
  tracesSampleRate: 1.0,
});
```

## ✅ Deployment Sonrası Kontrol

- [ ] Site erişilebilir mi?
- [ ] SSL sertifikası çalışıyor mu?
- [ ] Tüm sayfalar yükleniyor mu?
- [ ] Authentication çalışıyor mu?
- [ ] Database işlemleri sorunsuz mu?
- [ ] Responsive tasarım düzgün mü?
- [ ] Console'da hata var mı?
- [ ] Performance kabul edilebilir mi?

## 🐛 Production Hata Ayıklama

### Logları kontrol edin:
```bash
# Firebase Hosting logs
firebase hosting:channel:list

# Vercel logs
vercel logs

# Netlify logs
netlify deploy --debug
```

### Common Issues

1. **404 Error:** Routing sorunu - SPA rewrites yapılandırmasını kontrol edin
2. **Blank page:** JavaScript hatası - Browser console'u kontrol edin
3. **Slow loading:** Bundle size - Code splitting uygulayın
4. **CORS errors:** Firebase/API yapılandırmasını kontrol edin

---

**🎉 Tebrikler! Uygulamanız artık canlıda!**

**📌 Production URL'nizi kaydetmeyi unutmayın!**

