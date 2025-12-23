import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db, signOut, collection, getDocs, addDoc, query, where, doc, getDoc, updateDoc } from '../firebase';
import './Dashboard.css';

function CustomerDashboard() {
  const [categories, setCategories] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [myAppointments, setMyAppointments] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBusiness, setSelectedBusiness] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [activeTab, setActiveTab] = useState('book');
  const [customerPhone, setCustomerPhone] = useState('');
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedBusiness) {
      loadEmployeesAndSlots();
    }
  }, [selectedBusiness]);

  useEffect(() => {
    if (selectedEmployee) {
      loadAvailableSlots();
    }
  }, [selectedEmployee]);

  const loadData = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      // Kullanıcı adını al
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        setUserName(userDoc.data().name);
      }

      // Kategorileri al
      const categoriesSnap = await getDocs(collection(db, 'categories'));
      setCategories(categoriesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

      // İşletmeleri al
      const businessesSnap = await getDocs(collection(db, 'businesses'));
      setBusinesses(businessesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

      // Kendi randevularını al
      const appointmentsQuery = query(
        collection(db, 'appointments'),
        where('customerId', '==', user.uid)
      );
      const appointmentsSnap = await getDocs(appointmentsQuery);
      setMyAppointments(appointmentsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

      setLoading(false);
    } catch (error) {
      console.error('Veri yükleme hatası:', error);
      setLoading(false);
    }
  };

  const loadEmployeesAndSlots = async () => {
    try {
      const employeesQuery = query(
        collection(db, 'employees'),
        where('businessId', '==', selectedBusiness)
      );
      const employeesSnap = await getDocs(employeesQuery);
      setEmployees(employeesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setSelectedEmployee('');
    } catch (error) {
      console.error('Çalışan yükleme hatası:', error);
    }
  };

  const loadAvailableSlots = async () => {
    try {
      const slotsQuery = query(
        collection(db, 'availableSlots'),
        where('businessId', '==', selectedBusiness),
        where('employeeId', '==', selectedEmployee),
        where('isBooked', '==', false)
      );
      const slotsSnap = await getDocs(slotsQuery);
      setAvailableSlots(slotsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Müsait saat yükleme hatası:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Çıkış hatası:', error);
    }
  };

  const bookAppointment = async (slot) => {
    if (!customerPhone) {
      alert('Lütfen telefon numaranızı girin!');
      return;
    }

    const user = auth.currentUser;
    if (!user) return;

    try {
      // Randevu oluştur
      await addDoc(collection(db, 'appointments'), {
        customerId: user.uid,
        customerName: userName,
        customerEmail: user.email,
        customerPhone: customerPhone,
        businessId: selectedBusiness,
        employeeId: selectedEmployee,
        slotId: slot.id,
        date: slot.date,
        time: `${slot.startTime} - ${slot.endTime}`,
        status: 'pending',
        createdAt: new Date().toISOString()
      });

      // Slotu dolu olarak işaretle
      await updateDoc(doc(db, 'availableSlots', slot.id), {
        isBooked: true,
        bookedBy: user.uid,
        bookedAt: new Date().toISOString()
      });

      alert('Randevunuz başarıyla oluşturuldu! İşletme sahibi onayladığında bilgilendirileceksiniz.');
      loadData();
      loadAvailableSlots();
      setActiveTab('my-appointments');
    } catch (error) {
      console.error('Randevu oluşturma hatası:', error);
      alert('Bir hata oluştu. Lütfen tekrar deneyin.');
    }
  };

  const filteredBusinesses = selectedCategory
    ? businesses.filter(b => b.categoryId === selectedCategory)
    : [];

  if (loading) {
    return <div className="loading-container"><div className="spinner"></div></div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>Hoş Geldiniz, {userName}</h1>
          <p className="subtitle">Randevu Sistemi</p>
        </div>
        <button onClick={handleLogout} className="btn-logout">Çıkış Yap</button>
      </div>

      <div className="dashboard-tabs">
        <button 
          className={activeTab === 'book' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('book')}
        >
          Randevu Al
        </button>
        <button 
          className={activeTab === 'my-appointments' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('my-appointments')}
        >
          Randevularım ({myAppointments.length})
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'book' && (
          <div className="tab-content">
            <div className="booking-wizard">
              <div className="wizard-step">
                <h3>1. Kategori Seçin</h3>
                <div className="category-grid">
                  {categories.map(category => (
                    <button
                      key={category.id}
                      className={selectedCategory === category.id ? 'category-card selected' : 'category-card'}
                      onClick={() => {
                        setSelectedCategory(category.id);
                        setSelectedBusiness('');
                        setSelectedEmployee('');
                      }}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>

              {selectedCategory && (
                <div className="wizard-step">
                  <h3>2. İşletme Seçin</h3>
                  <div className="items-grid">
                    {filteredBusinesses.map(business => (
                      <div
                        key={business.id}
                        className={selectedBusiness === business.id ? 'card selected' : 'card'}
                        onClick={() => setSelectedBusiness(business.id)}
                        style={{ cursor: 'pointer' }}
                      >
                        <h3>{business.name}</h3>
                        <p>{business.address}</p>
                        <p>{business.phone}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedBusiness && employees.length > 0 && (
                <div className="wizard-step">
                  <h3>3. Çalışan Seçin</h3>
                  <div className="items-grid">
                    {employees.map(employee => (
                      <div
                        key={employee.id}
                        className={selectedEmployee === employee.id ? 'card selected' : 'card'}
                        onClick={() => setSelectedEmployee(employee.id)}
                        style={{ cursor: 'pointer' }}
                      >
                        <h3>{employee.name}</h3>
                        <p><strong>Uzmanlık:</strong> {employee.specialty}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedEmployee && (
                <div className="wizard-step">
                  <h3>4. İletişim Bilgileri</h3>
                  <input
                    type="tel"
                    placeholder="Telefon numaranız"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="input-field"
                    style={{ marginBottom: '20px' }}
                  />

                  <h3>5. Müsait Saat Seçin</h3>
                  {availableSlots.length === 0 ? (
                    <p className="empty-message">Bu çalışan için müsait saat bulunmamaktadır.</p>
                  ) : (
                    <div className="items-grid">
                      {availableSlots.map(slot => (
                        <div key={slot.id} className="card slot-card">
                          <h3>{slot.date}</h3>
                          <p><strong>Saat:</strong> {slot.startTime} - {slot.endTime}</p>
                          <button 
                            onClick={() => bookAppointment(slot)} 
                            className="btn-book"
                          >
                            Randevu Al
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'my-appointments' && (
          <div className="tab-content">
            {myAppointments.length === 0 ? (
              <p className="empty-message">Henüz randevunuz bulunmamaktadır.</p>
            ) : (
              <div className="items-grid">
                {myAppointments.map(appointment => {
                  const business = businesses.find(b => b.id === appointment.businessId);
                  const employee = employees.find(e => e.id === appointment.employeeId);
                  
                  return (
                    <div key={appointment.id} className="card appointment-card">
                      <div className="appointment-header">
                        <h3>{business?.name || 'İşletme'}</h3>
                        <span className={`status-badge ${appointment.status}`}>
                          {appointment.status === 'pending' ? 'Beklemede' :
                           appointment.status === 'confirmed' ? 'Onaylandı' :
                           appointment.status === 'cancelled' ? 'İptal Edildi' : 'Tamamlandı'}
                        </span>
                      </div>
                      <p><strong>Çalışan:</strong> {employee?.name || 'Yükleniyor...'}</p>
                      <p><strong>Tarih:</strong> {appointment.date}</p>
                      <p><strong>Saat:</strong> {appointment.time}</p>
                      <p><strong>Adres:</strong> {business?.address}</p>
                      <p><strong>Telefon:</strong> {business?.phone}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default CustomerDashboard;

