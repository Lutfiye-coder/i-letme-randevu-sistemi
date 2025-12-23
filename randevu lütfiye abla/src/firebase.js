// Firebase Mock Sistemi - Firebase OLMADAN çalışır!
// NOT: Gerçek Firebase kullanmak isterseniz config bilgilerini güncelleyin

const firebaseConfig = {
  apiKey: "DEMO_MODE", // Bu "DEMO_MODE" ise LocalStorage kullanılır
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Demo modu kontrolü
const USE_MOCK = firebaseConfig.apiKey === "DEMO_MODE";

let auth, db, app;

if (USE_MOCK) {
  console.log('🎮 DEMO MODU AKTIF: Firebase gerekmez, LocalStorage kullanılıyor!');
  
  // Mock Auth
  class MockAuth {
    constructor() {
      this.currentUser = JSON.parse(localStorage.getItem('mockCurrentUser'));
      this._authStateCallback = null;
    }

    async signInWithEmailAndPassword(auth, email, password) {
      const users = JSON.parse(localStorage.getItem('mockUsers') || '[]');
      const user = users.find(u => u.email === email && u.password === password);
      
      if (!user) {
        const error = new Error('Giriş başarısız');
        error.code = 'auth/user-not-found';
        throw error;
      }

      this.currentUser = { uid: user.uid, email: user.email };
      localStorage.setItem('mockCurrentUser', JSON.stringify(this.currentUser));
      
      if (this._authStateCallback) {
        setTimeout(() => this._authStateCallback(this.currentUser), 0);
      }

      return { user: this.currentUser };
    }

    async createUserWithEmailAndPassword(auth, email, password) {
      const users = JSON.parse(localStorage.getItem('mockUsers') || '[]');
      
      if (users.find(u => u.email === email)) {
        const error = new Error('Email zaten kullanımda');
        error.code = 'auth/email-already-in-use';
        throw error;
      }

      const newUser = {
        uid: 'user_' + Date.now(),
        email,
        password
      };

      users.push(newUser);
      localStorage.setItem('mockUsers', JSON.stringify(users));

      this.currentUser = { uid: newUser.uid, email: newUser.email };
      localStorage.setItem('mockCurrentUser', JSON.stringify(this.currentUser));

      return { user: this.currentUser };
    }

    async signOut() {
      this.currentUser = null;
      localStorage.removeItem('mockCurrentUser');
      
      if (this._authStateCallback) {
        setTimeout(() => this._authStateCallback(null), 0);
      }
    }

    onAuthStateChanged(callback) {
      this._authStateCallback = callback;
      setTimeout(() => callback(this.currentUser), 0);
      return () => {}; // unsubscribe
    }
  }

  // Mock Firestore
  class MockFirestore {
    constructor() {
      this.data = JSON.parse(localStorage.getItem('mockFirestore') || '{}');
    }

    collection(name) {
      return {
        name: name,
        db: this,
        getDocs: async function() {
          const data = this.db.data[this.name] || {};
          return {
            docs: Object.keys(data).map(id => ({
              id,
              data: () => data[id],
              exists: () => true
            })),
            empty: Object.keys(data).length === 0
          };
        },
        addDoc: async function(docData) {
          const id = 'doc_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
          if (!this.db.data[this.name]) {
            this.db.data[this.name] = {};
          }
          this.db.data[this.name][id] = docData;
          localStorage.setItem('mockFirestore', JSON.stringify(this.db.data));
          return { id };
        },
        doc: function(id) {
          return {
            collection: this.name,
            id: id,
            db: this.db,
            get: async function() {
              const data = this.db.data[this.collection]?.[this.id];
              return {
                id: this.id,
                data: () => data,
                exists: () => !!data
              };
            },
            set: async function(docData) {
              if (!this.db.data[this.collection]) {
                this.db.data[this.collection] = {};
              }
              this.db.data[this.collection][this.id] = docData;
              localStorage.setItem('mockFirestore', JSON.stringify(this.db.data));
            },
            update: async function(docData) {
              if (!this.db.data[this.collection]?.[this.id]) {
                throw new Error('Document does not exist');
              }
              this.db.data[this.collection][this.id] = {
                ...this.db.data[this.collection][this.id],
                ...docData
              };
              localStorage.setItem('mockFirestore', JSON.stringify(this.db.data));
            },
            delete: async function() {
              if (this.db.data[this.collection]?.[this.id]) {
                delete this.db.data[this.collection][this.id];
                localStorage.setItem('mockFirestore', JSON.stringify(this.db.data));
              }
            }
          };
        },
        where: function(field, operator, value) {
          return {
            collection: this.name,
            db: this.db,
            conditions: [{ field, operator, value }],
            getDocs: async function() {
              const data = this.db.data[this.collection] || {};
              const filtered = Object.keys(data).filter(id => {
                const doc = data[id];
                return this.conditions.every(condition => {
                  const fieldValue = doc[condition.field];
                  switch (condition.operator) {
                    case '==': return fieldValue === condition.value;
                    case '!=': return fieldValue !== condition.value;
                    case '>': return fieldValue > condition.value;
                    case '<': return fieldValue < condition.value;
                    case '>=': return fieldValue >= condition.value;
                    case '<=': return fieldValue <= condition.value;
                    default: return true;
                  }
                });
              });

              return {
                docs: filtered.map(id => ({
                  id,
                  data: () => data[id],
                  exists: () => true
                })),
                empty: filtered.length === 0
              };
            }
          };
        }
      };
    }

    doc(collectionName, docId) {
      return this.collection(collectionName).doc(docId);
    }
  }

  // Mock instance'ları oluştur
  const mockAuth = new MockAuth();
  const mockDb = new MockFirestore();

  auth = mockAuth;
  db = mockDb;
  app = null;

  // Demo verileri başlat
  initializeDemoData();

} else {
  // Gerçek Firebase kullan
  console.log('🔥 Firebase modu aktif');
  const { initializeApp } = require('firebase/app');
  const { getAuth } = require('firebase/auth');
  const { getFirestore } = require('firebase/firestore');
  
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

// Demo verileri başlat
function initializeDemoData() {
  // Her zaman yeni verileri yükle (güncelleme için)
  console.log('📊 Demo verileri yükleniyor...');

  // Demo kullanıcılar - Her işletme için ayrı hesap
  const users = [
    // Admin
    { uid: 'admin_1', email: 'admin@example.com', password: 'admin123', name: 'Admin User', role: 'admin' },
    
    // Müşteri
    { uid: 'customer_1', email: 'customer@example.com', password: 'customer123', name: 'Müşteri User', role: 'customer' },
    
    // Kuaför & Berber Sahipleri
    { uid: 'business_1', email: 'business1@example.com', password: 'business123', name: 'Modern Kuaför Sahibi', role: 'business_owner' },
    { uid: 'business_2', email: 'business2@example.com', password: 'business123', name: 'Beyaz Berber Sahibi', role: 'business_owner' },
    { uid: 'business_3', email: 'business3@example.com', password: 'business123', name: 'Elit Saç Tasarım Sahibi', role: 'business_owner' },
    
    // Çiçekçi Sahipleri
    { uid: 'business_4', email: 'business4@example.com', password: 'business123', name: 'Gül Çiçekçilik Sahibi', role: 'business_owner' },
    { uid: 'business_5', email: 'business5@example.com', password: 'business123', name: 'Papatya Çiçek Evi Sahibi', role: 'business_owner' },
    { uid: 'business_6', email: 'business6@example.com', password: 'business123', name: 'Orkide Çiçek Dünyası Sahibi', role: 'business_owner' },
    
    // Hayvan Bakıcılığı Sahipleri
    { uid: 'business_7', email: 'business7@example.com', password: 'business123', name: 'Patili Dostlar Sahibi', role: 'business_owner' },
    { uid: 'business_8', email: 'business8@example.com', password: 'business123', name: 'Pet Care Center Sahibi', role: 'business_owner' },
    { uid: 'business_9', email: 'business9@example.com', password: 'business123', name: 'Sevimli Patiler Sahibi', role: 'business_owner' },
    
    // Düğün Salonu Sahipleri
    { uid: 'business_10', email: 'business10@example.com', password: 'business123', name: 'Royal Düğün Salonu Sahibi', role: 'business_owner' },
    { uid: 'business_11', email: 'business11@example.com', password: 'business123', name: 'Crystal Palace Sahibi', role: 'business_owner' },
    { uid: 'business_12', email: 'business12@example.com', password: 'business123', name: 'Elit Düğün Davet Sahibi', role: 'business_owner' },
    
    // Spor Salonu Sahipleri
    { uid: 'business_13', email: 'business13@example.com', password: 'business123', name: 'Fitness World Sahibi', role: 'business_owner' },
    { uid: 'business_14', email: 'business14@example.com', password: 'business123', name: 'Power Gym Sahibi', role: 'business_owner' },
    { uid: 'business_15', email: 'business15@example.com', password: 'business123', name: 'Energy Sport Club Sahibi', role: 'business_owner' }
  ];
  localStorage.setItem('mockUsers', JSON.stringify(users));

  // Demo veritabanı
  const demoData = {
    users: {
      'admin_1': { name: 'Admin User', email: 'admin@example.com', role: 'admin', createdAt: new Date().toISOString() },
      'customer_1': { name: 'Müşteri User', email: 'customer@example.com', role: 'customer', createdAt: new Date().toISOString() },
      'business_1': { name: 'Modern Kuaför Sahibi', email: 'business1@example.com', role: 'business_owner', createdAt: new Date().toISOString() },
      'business_2': { name: 'Beyaz Berber Sahibi', email: 'business2@example.com', role: 'business_owner', createdAt: new Date().toISOString() },
      'business_3': { name: 'Elit Saç Tasarım Sahibi', email: 'business3@example.com', role: 'business_owner', createdAt: new Date().toISOString() },
      'business_4': { name: 'Gül Çiçekçilik Sahibi', email: 'business4@example.com', role: 'business_owner', createdAt: new Date().toISOString() },
      'business_5': { name: 'Papatya Çiçek Evi Sahibi', email: 'business5@example.com', role: 'business_owner', createdAt: new Date().toISOString() },
      'business_6': { name: 'Orkide Çiçek Dünyası Sahibi', email: 'business6@example.com', role: 'business_owner', createdAt: new Date().toISOString() },
      'business_7': { name: 'Patili Dostlar Sahibi', email: 'business7@example.com', role: 'business_owner', createdAt: new Date().toISOString() },
      'business_8': { name: 'Pet Care Center Sahibi', email: 'business8@example.com', role: 'business_owner', createdAt: new Date().toISOString() },
      'business_9': { name: 'Sevimli Patiler Sahibi', email: 'business9@example.com', role: 'business_owner', createdAt: new Date().toISOString() },
      'business_10': { name: 'Royal Düğün Salonu Sahibi', email: 'business10@example.com', role: 'business_owner', createdAt: new Date().toISOString() },
      'business_11': { name: 'Crystal Palace Sahibi', email: 'business11@example.com', role: 'business_owner', createdAt: new Date().toISOString() },
      'business_12': { name: 'Elit Düğün Davet Sahibi', email: 'business12@example.com', role: 'business_owner', createdAt: new Date().toISOString() },
      'business_13': { name: 'Fitness World Sahibi', email: 'business13@example.com', role: 'business_owner', createdAt: new Date().toISOString() },
      'business_14': { name: 'Power Gym Sahibi', email: 'business14@example.com', role: 'business_owner', createdAt: new Date().toISOString() },
      'business_15': { name: 'Energy Sport Club Sahibi', email: 'business15@example.com', role: 'business_owner', createdAt: new Date().toISOString() }
    },
    categories: {
      'cat_1': { name: 'Kuaför & Berber', createdAt: new Date().toISOString() },
      'cat_2': { name: 'Güzellik Salonu', createdAt: new Date().toISOString() },
      'cat_3': { name: 'Sağlık Hizmetleri', createdAt: new Date().toISOString() },
      'cat_4': { name: 'Çiçekçi', createdAt: new Date().toISOString() },
      'cat_5': { name: 'Hayvan Bakıcılığı', createdAt: new Date().toISOString() },
      'cat_6': { name: 'Düğün Salonu', createdAt: new Date().toISOString() },
      'cat_7': { name: 'Spor Salonu', createdAt: new Date().toISOString() }
    },
    businesses: {
      // Kuaför & Berber
      'biz_1': { name: 'Modern Kuaför', address: 'Atatürk Cad. No:45 Kadıköy/İstanbul', phone: '0216 555 01 01', ownerEmail: 'business1@example.com', categoryId: 'cat_1', createdAt: new Date().toISOString() },
      'biz_2': { name: 'Beyaz Berber', address: 'İstiklal Cad. No:123 Beyoğlu/İstanbul', phone: '0212 555 02 02', ownerEmail: 'business2@example.com', categoryId: 'cat_1', createdAt: new Date().toISOString() },
      'biz_3': { name: 'Elit Saç Tasarım', address: 'Bağdat Cad. No:78 Kadıköy/İstanbul', phone: '0216 555 03 03', ownerEmail: 'business3@example.com', categoryId: 'cat_1', createdAt: new Date().toISOString() },
      
      // Çiçekçi
      'biz_4': { name: 'Gül Çiçekçilik', address: 'Cumhuriyet Cad. No:34 Şişli/İstanbul', phone: '0212 555 10 01', ownerEmail: 'business4@example.com', categoryId: 'cat_4', createdAt: new Date().toISOString() },
      'biz_5': { name: 'Papatya Çiçek Evi', address: 'Nispetiye Cad. No:67 Beşiktaş/İstanbul', phone: '0212 555 10 02', ownerEmail: 'business5@example.com', categoryId: 'cat_4', createdAt: new Date().toISOString() },
      'biz_6': { name: 'Orkide Çiçek Dünyası', address: 'Bağdat Cad. No:156 Kadıköy/İstanbul', phone: '0216 555 10 03', ownerEmail: 'business6@example.com', categoryId: 'cat_4', createdAt: new Date().toISOString() },
      
      // Hayvan Bakıcılığı
      'biz_7': { name: 'Patili Dostlar', address: 'Etiler Mahallesi No:12 Beşiktaş/İstanbul', phone: '0212 555 20 01', ownerEmail: 'business7@example.com', categoryId: 'cat_5', createdAt: new Date().toISOString() },
      'biz_8': { name: 'Pet Care Center', address: 'Kozyatağı Mahallesi No:89 Kadıköy/İstanbul', phone: '0216 555 20 02', ownerEmail: 'business8@example.com', categoryId: 'cat_5', createdAt: new Date().toISOString() },
      'biz_9': { name: 'Sevimli Patiler', address: 'Levent Mahallesi No:45 Beşiktaş/İstanbul', phone: '0212 555 20 03', ownerEmail: 'business9@example.com', categoryId: 'cat_5', createdAt: new Date().toISOString() },
      
      // Düğün Salonu
      'biz_10': { name: 'Royal Düğün Salonu', address: 'Ortaköy Mahallesi No:23 Beşiktaş/İstanbul', phone: '0212 555 30 01', ownerEmail: 'business10@example.com', categoryId: 'cat_6', createdAt: new Date().toISOString() },
      'biz_11': { name: 'Crystal Palace', address: 'Maslak Mahallesi No:78 Sarıyer/İstanbul', phone: '0212 555 30 02', ownerEmail: 'business11@example.com', categoryId: 'cat_6', createdAt: new Date().toISOString() },
      'biz_12': { name: 'Elit Düğün Davet', address: 'Acıbadem Cad. No:134 Kadıköy/İstanbul', phone: '0216 555 30 03', ownerEmail: 'business12@example.com', categoryId: 'cat_6', createdAt: new Date().toISOString() },
      
      // Spor Salonu
      'biz_13': { name: 'Fitness World', address: 'Mecidiyeköy Mahallesi No:56 Şişli/İstanbul', phone: '0212 555 40 01', ownerEmail: 'business13@example.com', categoryId: 'cat_7', createdAt: new Date().toISOString() },
      'biz_14': { name: 'Power Gym', address: 'Erenköy Mahallesi No:91 Kadıköy/İstanbul', phone: '0216 555 40 02', ownerEmail: 'business14@example.com', categoryId: 'cat_7', createdAt: new Date().toISOString() },
      'biz_15': { name: 'Energy Sport Club', address: 'Nişantaşı Mahallesi No:67 Şişli/İstanbul', phone: '0212 555 40 03', ownerEmail: 'business15@example.com', categoryId: 'cat_7', createdAt: new Date().toISOString() }
    },
    employees: {
      // Kuaför & Berber çalışanları (biz_1, biz_2, biz_3)
      'emp_1': { name: 'Ahmet Yılmaz', specialty: 'Saç Kesimi & Şekillendirme', businessId: 'biz_1', createdAt: new Date().toISOString() },
      'emp_2': { name: 'Mehmet Demir', specialty: 'Sakal & Bıyık Bakımı', businessId: 'biz_1', createdAt: new Date().toISOString() },
      'emp_3': { name: 'Ayşe Kaya', specialty: 'Saç Kesimi & Boyama', businessId: 'biz_2', createdAt: new Date().toISOString() },
      'emp_4': { name: 'Fatma Şahin', specialty: 'Fön & Makyaj', businessId: 'biz_2', createdAt: new Date().toISOString() },
      'emp_5': { name: 'Ali Çelik', specialty: 'Erkek Saç Tasarımı', businessId: 'biz_3', createdAt: new Date().toISOString() },
      'emp_6': { name: 'Hasan Öztürk', specialty: 'Modern Kesim', businessId: 'biz_3', createdAt: new Date().toISOString() },
      
      // Çiçekçi çalışanları (biz_4, biz_5, biz_6)
      'emp_7': { name: 'Zeynep Yıldız', specialty: 'Gelin Çiçeği & Buketleri', businessId: 'biz_4', createdAt: new Date().toISOString() },
      'emp_8': { name: 'Elif Aydın', specialty: 'Özel Gün Aranjmanları', businessId: 'biz_4', createdAt: new Date().toISOString() },
      'emp_9': { name: 'Selin Koç', specialty: 'Düğün Çiçekleri', businessId: 'biz_5', createdAt: new Date().toISOString() },
      'emp_10': { name: 'Deniz Özkan', specialty: 'Etkinlik Süsleme', businessId: 'biz_5', createdAt: new Date().toISOString() },
      'emp_11': { name: 'Canan Aydın', specialty: 'Masa & Mekan Süsleme', businessId: 'biz_6', createdAt: new Date().toISOString() },
      'emp_12': { name: 'Ebru Yılmaz', specialty: 'Çiçek Tasarımı', businessId: 'biz_6', createdAt: new Date().toISOString() },
      
      // Hayvan Bakıcılığı çalışanları (biz_7, biz_8, biz_9)
      'emp_13': { name: 'Kemal Arslan', specialty: 'Köpek Bakımı & Eğitimi', businessId: 'biz_7', createdAt: new Date().toISOString() },
      'emp_14': { name: 'Mustafa Kurt', specialty: 'Kedi Bakımı & Tımar', businessId: 'biz_7', createdAt: new Date().toISOString() },
      'emp_15': { name: 'Cem Bulut', specialty: 'Veteriner Hekimlik', businessId: 'biz_8', createdAt: new Date().toISOString() },
      'emp_16': { name: 'Burak Acar', specialty: 'Pet Grooming', businessId: 'biz_8', createdAt: new Date().toISOString() },
      'emp_17': { name: 'Furkan Demir', specialty: 'Hayvan Eğitimi', businessId: 'biz_9', createdAt: new Date().toISOString() },
      'emp_18': { name: 'Oğuz Kaya', specialty: 'Genel Bakım', businessId: 'biz_9', createdAt: new Date().toISOString() },
      
      // Düğün Salonu çalışanları (biz_10, biz_11, biz_12)
      'emp_19': { name: 'Emre Tan', specialty: 'Organizasyon Koordinatörü', businessId: 'biz_10', createdAt: new Date().toISOString() },
      'emp_20': { name: 'Can Yalçın', specialty: 'Mekan Düzenleme', businessId: 'biz_10', createdAt: new Date().toISOString() },
      'emp_21': { name: 'Aylin Erdoğan', specialty: 'Düğün Planlama', businessId: 'biz_11', createdAt: new Date().toISOString() },
      'emp_22': { name: 'Berk Aksoy', specialty: 'Teknik Ekip Sorumlusu', businessId: 'biz_11', createdAt: new Date().toISOString() },
      'emp_23': { name: 'Murat Polat', specialty: 'Etkinlik Yöneticisi', businessId: 'biz_12', createdAt: new Date().toISOString() },
      'emp_24': { name: 'Seda Çetin', specialty: 'Misafir İlişkileri', businessId: 'biz_12', createdAt: new Date().toISOString() },
      
      // Spor Salonu çalışanları (biz_13, biz_14, biz_15)
      'emp_25': { name: 'Barış Yıldırım', specialty: 'Kişisel Antrenör', businessId: 'biz_13', createdAt: new Date().toISOString() },
      'emp_26': { name: 'Serkan Kara', specialty: 'Crossfit & Kondisyon', businessId: 'biz_13', createdAt: new Date().toISOString() },
      'emp_27': { name: 'Gökhan Şen', specialty: 'Pilates & Yoga', businessId: 'biz_14', createdAt: new Date().toISOString() },
      'emp_28': { name: 'Tolga Yurt', specialty: 'Beslenme Danışmanı', businessId: 'biz_14', createdAt: new Date().toISOString() },
      'emp_29': { name: 'Erdem Güneş', specialty: 'Fitness Antrenörü', businessId: 'biz_15', createdAt: new Date().toISOString() },
      'emp_30': { name: 'Onur Kaya', specialty: 'Spor Masajı', businessId: 'biz_15', createdAt: new Date().toISOString() }
    },
    availableSlots: {
      // Her işletme ve çalışan için müsait saatler
      // Kuaför & Berber
      'slot_1': { businessId: 'biz_1', employeeId: 'emp_1', date: getDateString(1), startTime: '09:00', endTime: '10:00', isBooked: false },
      'slot_2': { businessId: 'biz_1', employeeId: 'emp_1', date: getDateString(2), startTime: '11:00', endTime: '12:00', isBooked: false },
      'slot_3': { businessId: 'biz_1', employeeId: 'emp_2', date: getDateString(1), startTime: '10:00', endTime: '11:00', isBooked: false },
      'slot_4': { businessId: 'biz_1', employeeId: 'emp_2', date: getDateString(3), startTime: '14:00', endTime: '15:00', isBooked: false },
      'slot_5': { businessId: 'biz_2', employeeId: 'emp_3', date: getDateString(1), startTime: '09:00', endTime: '10:00', isBooked: false },
      'slot_6': { businessId: 'biz_2', employeeId: 'emp_4', date: getDateString(2), startTime: '13:00', endTime: '14:00', isBooked: false },
      'slot_7': { businessId: 'biz_3', employeeId: 'emp_5', date: getDateString(1), startTime: '10:30', endTime: '11:30', isBooked: false },
      'slot_8': { businessId: 'biz_3', employeeId: 'emp_6', date: getDateString(2), startTime: '15:00', endTime: '16:00', isBooked: false },
      
      // Çiçekçi
      'slot_9': { businessId: 'biz_4', employeeId: 'emp_7', date: getDateString(1), startTime: '10:00', endTime: '11:00', isBooked: false },
      'slot_10': { businessId: 'biz_4', employeeId: 'emp_8', date: getDateString(2), startTime: '14:00', endTime: '15:00', isBooked: false },
      'slot_11': { businessId: 'biz_5', employeeId: 'emp_9', date: getDateString(1), startTime: '09:00', endTime: '10:00', isBooked: false },
      'slot_12': { businessId: 'biz_5', employeeId: 'emp_10', date: getDateString(3), startTime: '12:00', endTime: '13:00', isBooked: false },
      'slot_13': { businessId: 'biz_6', employeeId: 'emp_11', date: getDateString(1), startTime: '11:00', endTime: '12:00', isBooked: false },
      'slot_14': { businessId: 'biz_6', employeeId: 'emp_12', date: getDateString(2), startTime: '13:00', endTime: '14:00', isBooked: false },
      
      // Hayvan Bakıcılığı
      'slot_15': { businessId: 'biz_7', employeeId: 'emp_13', date: getDateString(1), startTime: '10:00', endTime: '11:00', isBooked: false },
      'slot_16': { businessId: 'biz_7', employeeId: 'emp_14', date: getDateString(2), startTime: '15:00', endTime: '16:00', isBooked: false },
      'slot_17': { businessId: 'biz_8', employeeId: 'emp_15', date: getDateString(1), startTime: '09:00', endTime: '10:00', isBooked: false },
      'slot_18': { businessId: 'biz_8', employeeId: 'emp_16', date: getDateString(3), startTime: '11:00', endTime: '12:00', isBooked: false },
      'slot_19': { businessId: 'biz_9', employeeId: 'emp_17', date: getDateString(1), startTime: '10:00', endTime: '11:00', isBooked: false },
      'slot_20': { businessId: 'biz_9', employeeId: 'emp_18', date: getDateString(2), startTime: '14:00', endTime: '15:00', isBooked: false },
      
      // Düğün Salonu
      'slot_21': { businessId: 'biz_10', employeeId: 'emp_19', date: getDateString(1), startTime: '14:00', endTime: '15:00', isBooked: false },
      'slot_22': { businessId: 'biz_10', employeeId: 'emp_20', date: getDateString(2), startTime: '16:00', endTime: '17:00', isBooked: false },
      'slot_23': { businessId: 'biz_11', employeeId: 'emp_21', date: getDateString(1), startTime: '13:00', endTime: '14:00', isBooked: false },
      'slot_24': { businessId: 'biz_11', employeeId: 'emp_22', date: getDateString(3), startTime: '15:00', endTime: '16:00', isBooked: false },
      'slot_25': { businessId: 'biz_12', employeeId: 'emp_23', date: getDateString(1), startTime: '14:00', endTime: '15:00', isBooked: false },
      'slot_26': { businessId: 'biz_12', employeeId: 'emp_24', date: getDateString(2), startTime: '16:00', endTime: '17:00', isBooked: false },
      
      // Spor Salonu
      'slot_27': { businessId: 'biz_13', employeeId: 'emp_25', date: getDateString(1), startTime: '08:00', endTime: '09:00', isBooked: false },
      'slot_28': { businessId: 'biz_13', employeeId: 'emp_26', date: getDateString(2), startTime: '18:00', endTime: '19:00', isBooked: false },
      'slot_29': { businessId: 'biz_14', employeeId: 'emp_27', date: getDateString(1), startTime: '07:00', endTime: '08:00', isBooked: false },
      'slot_30': { businessId: 'biz_14', employeeId: 'emp_28', date: getDateString(3), startTime: '19:00', endTime: '20:00', isBooked: false },
      'slot_31': { businessId: 'biz_15', employeeId: 'emp_29', date: getDateString(1), startTime: '06:00', endTime: '07:00', isBooked: false },
      'slot_32': { businessId: 'biz_15', employeeId: 'emp_30', date: getDateString(2), startTime: '20:00', endTime: '21:00', isBooked: false }
    },
    appointments: {}
  };

  localStorage.setItem('mockFirestore', JSON.stringify(demoData));
  console.log('✅ Demo verileri yüklendi!');
}

function getDateString(daysAhead) {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return date.toISOString().split('T')[0];
}

// Export mock fonksiyonlar
export const signInWithEmailAndPassword = (authInstance, email, password) => 
  authInstance.signInWithEmailAndPassword(authInstance, email, password);

export const createUserWithEmailAndPassword = (authInstance, email, password) => 
  authInstance.createUserWithEmailAndPassword(authInstance, email, password);

export const signOut = (authInstance) => authInstance.signOut();

export const onAuthStateChanged = (authInstance, callback) => 
  authInstance.onAuthStateChanged(callback);

export const collection = (dbInstance, collectionName) => 
  dbInstance.collection(collectionName);

export const doc = (dbInstance, collectionName, docId) => 
  dbInstance.doc(collectionName, docId);

export const getDocs = async (collectionRef) => await collectionRef.getDocs();

export const getDoc = async (docRef) => await docRef.get();

export const addDoc = async (collectionRef, data) => await collectionRef.addDoc(data);

export const setDoc = async (docRef, data) => await docRef.set(data);

export const updateDoc = async (docRef, data) => await docRef.update(data);

export const deleteDoc = async (docRef) => await docRef.delete();

export const query = (collectionRef, ...whereConditions) => {
  // Mock query - birden fazla where koşulunu destekle
  return {
    ...collectionRef,
    _whereConditions: whereConditions,
    getDocs: async function() {
      const baseResult = await collectionRef.getDocs();
      
      if (!whereConditions || whereConditions.length === 0) {
        return baseResult;
      }

      // Where koşullarını filtrele - TÜM koşulları kontrol et
      const filtered = baseResult.docs.filter(doc => {
        const docData = doc.data();
        
        // Her where koşulunu kontrol et
        return whereConditions.every(condition => {
          // Koşul bir obje mi kontrol et
          if (!condition || !condition.field) {
            return true;
          }
          
          const fieldValue = docData[condition.field];
          
          switch (condition.operator) {
            case '==': 
              return fieldValue === condition.value;
            case '!=': 
              return fieldValue !== condition.value;
            case '>': 
              return fieldValue > condition.value;
            case '<': 
              return fieldValue < condition.value;
            case '>=': 
              return fieldValue >= condition.value;
            case '<=': 
              return fieldValue <= condition.value;
            default: 
              return true;
          }
        });
      });

      console.log('Query filtered results:', filtered.length, 'docs');

      return {
        docs: filtered,
        empty: filtered.length === 0
      };
    }
  };
};

export const where = (field, operator, value) => ({ field, operator, value });

// Export auth ve db
export { auth, db };
export default app;
