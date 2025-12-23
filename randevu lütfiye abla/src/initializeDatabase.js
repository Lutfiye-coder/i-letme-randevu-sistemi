// Firebase Database Initialization Script
// Bu dosyayı çalıştırmak için: node src/initializeDatabase.js

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, query, where, setDoc, doc } from 'firebase/firestore';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';

// Firebase yapılandırmanızı buraya ekleyin
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Demo veriler
const categories = [
  { name: 'Kuaför & Berber' },
  { name: 'Güzellik Salonu' },
  { name: 'Sağlık Hizmetleri' }
];

const businesses = [
  // Kuaför & Berber kategorisi (3 işletme)
  {
    name: 'Modern Kuaför',
    address: 'Atatürk Cad. No:45 Kadıköy/İstanbul',
    phone: '0216 555 01 01',
    ownerEmail: 'business1@example.com',
    categoryName: 'Kuaför & Berber'
  },
  {
    name: 'Beyaz Berber',
    address: 'İstiklal Cad. No:123 Beyoğlu/İstanbul',
    phone: '0212 555 02 02',
    ownerEmail: 'business2@example.com',
    categoryName: 'Kuaför & Berber'
  },
  {
    name: 'Elit Saç Tasarım',
    address: 'Bağdat Cad. No:78 Kadıköy/İstanbul',
    phone: '0216 555 03 03',
    ownerEmail: 'business3@example.com',
    categoryName: 'Kuaför & Berber'
  },
  // Güzellik Salonu kategorisi (3 işletme)
  {
    name: 'Venus Güzellik',
    address: 'Halaskargazi Cad. No:56 Şişli/İstanbul',
    phone: '0212 555 04 04',
    ownerEmail: 'business4@example.com',
    categoryName: 'Güzellik Salonu'
  },
  {
    name: 'Afrodit Beauty Center',
    address: 'Nispetiye Cad. No:34 Beşiktaş/İstanbul',
    phone: '0212 555 05 05',
    ownerEmail: 'business5@example.com',
    categoryName: 'Güzellik Salonu'
  },
  {
    name: 'Şık Güzellik Merkezi',
    address: 'Cumhuriyet Cad. No:90 Şişli/İstanbul',
    phone: '0212 555 06 06',
    ownerEmail: 'business6@example.com',
    categoryName: 'Güzellik Salonu'
  },
  // Sağlık Hizmetleri kategorisi (3 işletme)
  {
    name: 'Sağlıklı Yaşam Polikliniği',
    address: 'Valikonağı Cad. No:12 Nişantaşı/İstanbul',
    phone: '0212 555 07 07',
    ownerEmail: 'business7@example.com',
    categoryName: 'Sağlık Hizmetleri'
  },
  {
    name: 'Medikal Plus Kliniği',
    address: 'Teşvikiye Cad. No:67 Şişli/İstanbul',
    phone: '0212 555 08 08',
    ownerEmail: 'business8@example.com',
    categoryName: 'Sağlık Hizmetleri'
  },
  {
    name: 'Yaşam Sağlık Merkezi',
    address: 'Barbaros Bulvarı No:145 Beşiktaş/İstanbul',
    phone: '0212 555 09 09',
    ownerEmail: 'business9@example.com',
    categoryName: 'Sağlık Hizmetleri'
  }
];

const employeeNames = [
  ['Ahmet Yılmaz', 'Mehmet Demir'],
  ['Ayşe Kaya', 'Fatma Şahin'],
  ['Ali Çelik', 'Hasan Öztürk'],
  ['Zeynep Yıldız', 'Elif Aydın'],
  ['Kemal Arslan', 'Mustafa Kurt'],
  ['Selin Koç', 'Deniz Özkan'],
  ['Dr. Emre Tan', 'Dr. Can Yalçın'],
  ['Dr. Aylin Erdoğan', 'Dr. Burak Aksoy'],
  ['Dr. Murat Polat', 'Dr. Seda Çetin']
];

const specialties = [
  ['Saç Kesimi & Şekillendirme', 'Sakal & Bıyık Bakımı'],
  ['Saç Kesimi & Boyama', 'Fön & Makyaj'],
  ['Erkek Saç Tasarımı', 'Modern Kesim'],
  ['Cilt Bakımı', 'Manikür & Pedikür'],
  ['Epilasyon', 'Kalıcı Makyaj'],
  ['Güzellik Bakımı', 'Masaj & SPA'],
  ['Genel Sağlık Kontrolü', 'Diyetisyen Konsültasyonu'],
  ['Fizik Tedavi', 'Beslenme Danışmanlığı'],
  ['Kardiyoloji', 'Dahiliye']
];

const demoUsers = [
  {
    email: 'admin@example.com',
    password: 'admin123',
    name: 'Admin User',
    role: 'admin'
  },
  {
    email: 'business1@example.com',
    password: 'business123',
    name: 'Modern Kuaför Sahibi',
    role: 'business_owner'
  },
  {
    email: 'customer@example.com',
    password: 'customer123',
    name: 'Müşteri User',
    role: 'customer'
  }
];

async function initializeDatabase() {
  console.log('Veritabanı başlatılıyor...\n');

  try {
    // 1. Kategorileri ekle
    console.log('1. Kategoriler ekleniyor...');
    const categoryIds = {};
    for (const category of categories) {
      const docRef = await addDoc(collection(db, 'categories'), {
        ...category,
        createdAt: new Date().toISOString()
      });
      categoryIds[category.name] = docRef.id;
      console.log(`   ✓ ${category.name} eklendi`);
    }

    // 2. İşletmeleri ekle
    console.log('\n2. İşletmeler ekleniyor...');
    const businessIds = [];
    for (let i = 0; i < businesses.length; i++) {
      const business = businesses[i];
      const docRef = await addDoc(collection(db, 'businesses'), {
        name: business.name,
        address: business.address,
        phone: business.phone,
        ownerEmail: business.ownerEmail,
        categoryId: categoryIds[business.categoryName],
        createdAt: new Date().toISOString()
      });
      businessIds.push({ id: docRef.id, index: i });
      console.log(`   ✓ ${business.name} eklendi`);
    }

    // 3. Çalışanları ekle (Her işletmeye 2 çalışan)
    console.log('\n3. Çalışanlar ekleniyor...');
    for (const businessData of businessIds) {
      const businessIndex = businessData.index;
      const names = employeeNames[businessIndex];
      const specs = specialties[businessIndex];

      for (let j = 0; j < 2; j++) {
        await addDoc(collection(db, 'employees'), {
          name: names[j],
          specialty: specs[j],
          businessId: businessData.id,
          createdAt: new Date().toISOString()
        });
        console.log(`   ✓ ${names[j]} (${businesses[businessIndex].name}) eklendi`);
      }
    }

    // 4. Demo kullanıcıları oluştur
    console.log('\n4. Demo kullanıcılar oluşturuluyor...');
    for (const user of demoUsers) {
      try {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          user.email,
          user.password
        );

        // Use setDoc with user UID as document ID
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: new Date().toISOString()
        });
        console.log(`   ✓ ${user.name} (${user.email}) oluşturuldu`);
      } catch (error) {
        if (error.code === 'auth/email-already-in-use') {
          console.log(`   ⚠ ${user.email} zaten mevcut, atlanıyor...`);
        } else {
          console.error(`   ✗ ${user.email} oluşturulurken hata:`, error.message);
        }
      }
    }

    // 5. Örnek müsait saatler ekle (İlk işletme için)
    console.log('\n5. Örnek müsait saatler ekleniyor...');
    const firstBusinessId = businessIds[0].id;
    const employeesQuery = query(
      collection(db, 'employees'),
      where('businessId', '==', firstBusinessId)
    );
    const employeesSnap = await getDocs(employeesQuery);
    const firstEmployeeId = employeesSnap.docs[0]?.id;

    if (firstEmployeeId) {
      const today = new Date();
      for (let i = 1; i <= 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];

        // Her gün için 3 saat ekle
        const times = [
          { start: '09:00', end: '10:00' },
          { start: '11:00', end: '12:00' },
          { start: '14:00', end: '15:00' }
        ];

        for (const time of times) {
          await addDoc(collection(db, 'availableSlots'), {
            businessId: firstBusinessId,
            employeeId: firstEmployeeId,
            date: dateStr,
            startTime: time.start,
            endTime: time.end,
            isBooked: false,
            createdAt: new Date().toISOString()
          });
        }
      }
      console.log('   ✓ Örnek müsait saatler eklendi');
    }

    console.log('\n✅ Veritabanı başarıyla başlatıldı!');
    console.log('\n📋 Demo Hesaplar:');
    console.log('   Admin: admin@example.com / admin123');
    console.log('   İşletme Sahibi: business1@example.com / business123');
    console.log('   Müşteri: customer@example.com / customer123');
    
  } catch (error) {
    console.error('❌ Hata oluştu:', error);
  }
}

// Scripti çalıştır
initializeDatabase();

