// Uygulama sabitleri ve çeviriler

export const USER_ROLES = {
  ADMIN: 'admin',
  BUSINESS_OWNER: 'business_owner',
  CUSTOMER: 'customer'
};

export const APPOINTMENT_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed'
};

export const STATUS_LABELS = {
  [APPOINTMENT_STATUS.PENDING]: 'Beklemede',
  [APPOINTMENT_STATUS.CONFIRMED]: 'Onaylandı',
  [APPOINTMENT_STATUS.CANCELLED]: 'İptal Edildi',
  [APPOINTMENT_STATUS.COMPLETED]: 'Tamamlandı'
};

export const ROLE_LABELS = {
  [USER_ROLES.ADMIN]: 'Admin',
  [USER_ROLES.BUSINESS_OWNER]: 'İşletme Sahibi',
  [USER_ROLES.CUSTOMER]: 'Müşteri'
};

export const ERROR_MESSAGES = {
  LOGIN_FAILED: 'Giriş başarısız. Email veya şifre hatalı.',
  PASSWORD_MISMATCH: 'Şifreler eşleşmiyor!',
  PASSWORD_TOO_SHORT: 'Şifre en az 6 karakter olmalıdır!',
  EMAIL_IN_USE: 'Bu email adresi zaten kullanımda!',
  REGISTER_FAILED: 'Kayıt başarısız. Lütfen tekrar deneyin.',
  FILL_ALL_FIELDS: 'Lütfen tüm alanları doldurun!',
  PHONE_REQUIRED: 'Lütfen telefon numaranızı girin!'
};

export const SUCCESS_MESSAGES = {
  APPOINTMENT_CREATED: 'Randevunuz başarıyla oluşturuldu! İşletme sahibi onayladığında bilgilendirileceksiniz.',
  CATEGORY_ADDED: 'Kategori başarıyla eklendi!',
  SLOT_ADDED: 'Müsait saat başarıyla eklendi!'
};

export const CONFIRM_MESSAGES = {
  DELETE_CATEGORY: 'Bu kategoriyi silmek istediğinizden emin misiniz?',
  DELETE_SLOT: 'Bu saati silmek istediğinizden emin misiniz?'
};

export const PLACEHOLDERS = {
  EMAIL: 'email@example.com',
  PASSWORD: '••••••••',
  NAME: 'Ad Soyad',
  PHONE: 'Telefon numaranız',
  CATEGORY_NAME: 'Yeni kategori adı'
};

export const BUTTON_LABELS = {
  LOGIN: 'Giriş Yap',
  REGISTER: 'Kayıt Ol',
  LOGOUT: 'Çıkış Yap',
  ADD: 'Ekle',
  DELETE: 'Sil',
  CONFIRM: 'Onayla',
  CANCEL: 'İptal Et',
  BOOK: 'Randevu Al',
  LOGGING_IN: 'Giriş Yapılıyor...',
  REGISTERING: 'Kayıt Yapılıyor...',
  LOADING: 'Yükleniyor...'
};

export const TAB_LABELS = {
  CATEGORIES: 'Kategoriler',
  BUSINESSES: 'İşletmeler',
  EMPLOYEES: 'Çalışanlar',
  USERS: 'Kullanıcılar',
  APPOINTMENTS: 'Randevular',
  AVAILABLE_SLOTS: 'Müsait Saatler',
  BOOK_APPOINTMENT: 'Randevu Al',
  MY_APPOINTMENTS: 'Randevularım'
};

export const EMPTY_MESSAGES = {
  NO_APPOINTMENTS: 'Henüz randevu bulunmamaktadır.',
  NO_SLOTS: 'Bu çalışan için müsait saat bulunmamaktadır.'
};

