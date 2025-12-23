import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db, signOut, collection, getDocs, query, where, addDoc, deleteDoc, doc, updateDoc } from '../firebase';
import { format, addDays, startOfWeek } from 'date-fns';
import { tr } from 'date-fns/locale';
import './Dashboard.css';

function BusinessOwnerDashboard() {
  const [business, setBusiness] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [activeTab, setActiveTab] = useState('appointments');
  const [loading, setLoading] = useState(true);
  const [newSlot, setNewSlot] = useState({
    date: '',
    startTime: '',
    endTime: '',
    employeeId: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      // İşletme bilgilerini al
      const businessQuery = query(
        collection(db, 'businesses'),
        where('ownerEmail', '==', user.email)
      );
      const businessSnap = await getDocs(businessQuery);
      
      if (!businessSnap.empty) {
        const businessData = { id: businessSnap.docs[0].id, ...businessSnap.docs[0].data() };
        setBusiness(businessData);

        // Çalışanları al
        const employeesQuery = query(
          collection(db, 'employees'),
          where('businessId', '==', businessData.id)
        );
        const employeesSnap = await getDocs(employeesQuery);
        setEmployees(employeesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

        // Randevuları al
        const appointmentsQuery = query(
          collection(db, 'appointments'),
          where('businessId', '==', businessData.id)
        );
        const appointmentsSnap = await getDocs(appointmentsQuery);
        setAppointments(appointmentsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

        // Müsait saatleri al
        const slotsQuery = query(
          collection(db, 'availableSlots'),
          where('businessId', '==', businessData.id)
        );
        const slotsSnap = await getDocs(slotsQuery);
        setAvailableSlots(slotsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }

      setLoading(false);
    } catch (error) {
      console.error('Veri yükleme hatası:', error);
      setLoading(false);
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

  const addTimeSlot = async () => {
    if (!newSlot.date || !newSlot.startTime || !newSlot.endTime || !newSlot.employeeId) {
      alert('Lütfen tüm alanları doldurun!');
      return;
    }

    try {
      await addDoc(collection(db, 'availableSlots'), {
        businessId: business.id,
        employeeId: newSlot.employeeId,
        date: newSlot.date,
        startTime: newSlot.startTime,
        endTime: newSlot.endTime,
        isBooked: false,
        createdAt: new Date().toISOString()
      });
      
      setNewSlot({ date: '', startTime: '', endTime: '', employeeId: '' });
      loadData();
      alert('Müsait saat başarıyla eklendi!');
    } catch (error) {
      console.error('Saat ekleme hatası:', error);
      alert('Bir hata oluştu!');
    }
  };

  const deleteTimeSlot = async (slotId) => {
    if (window.confirm('Bu saati silmek istediğinizden emin misiniz?')) {
      try {
        await deleteDoc(doc(db, 'availableSlots', slotId));
        loadData();
      } catch (error) {
        console.error('Saat silme hatası:', error);
      }
    }
  };

  const updateAppointmentStatus = async (appointmentId, status) => {
    try {
      await updateDoc(doc(db, 'appointments', appointmentId), {
        status: status,
        updatedAt: new Date().toISOString()
      });
      loadData();
    } catch (error) {
      console.error('Randevu güncelleme hatası:', error);
    }
  };

  if (loading) {
    return <div className="loading-container"><div className="spinner"></div></div>;
  }

  if (!business) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>İşletme Bulunamadı</h1>
          <button onClick={handleLogout} className="btn-logout">Çıkış Yap</button>
        </div>
        <div className="error-box">
          <p>Hesabınıza bağlı bir işletme bulunamadı. Lütfen admin ile iletişime geçin.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>{business.name}</h1>
          <p className="subtitle">{business.address}</p>
        </div>
        <button onClick={handleLogout} className="btn-logout">Çıkış Yap</button>
      </div>

      <div className="dashboard-tabs">
        <button 
          className={activeTab === 'appointments' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('appointments')}
        >
          Randevular ({appointments.length})
        </button>
        <button 
          className={activeTab === 'slots' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('slots')}
        >
          Müsait Saatler ({availableSlots.length})
        </button>
        <button 
          className={activeTab === 'employees' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('employees')}
        >
          Çalışanlar ({employees.length})
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'appointments' && (
          <div className="tab-content">
            <div className="items-grid">
              {appointments.length === 0 ? (
                <p className="empty-message">Henüz randevu bulunmamaktadır.</p>
              ) : (
                appointments.map(appointment => {
                  const employee = employees.find(e => e.id === appointment.employeeId);
                  return (
                    <div key={appointment.id} className="card appointment-card">
                      <div className="appointment-header">
                        <h3>{appointment.customerName}</h3>
                        <span className={`status-badge ${appointment.status}`}>
                          {appointment.status === 'pending' ? 'Beklemede' :
                           appointment.status === 'confirmed' ? 'Onaylandı' :
                           appointment.status === 'cancelled' ? 'İptal Edildi' : 'Tamamlandı'}
                        </span>
                      </div>
                      <p><strong>Çalışan:</strong> {employee?.name || 'Bilinmiyor'}</p>
                      <p><strong>Tarih:</strong> {appointment.date}</p>
                      <p><strong>Saat:</strong> {appointment.time}</p>
                      <p><strong>Telefon:</strong> {appointment.customerPhone || 'Belirtilmemiş'}</p>
                      
                      {appointment.status === 'pending' && (
                        <div className="appointment-actions">
                          <button 
                            onClick={() => updateAppointmentStatus(appointment.id, 'confirmed')}
                            className="btn-confirm"
                          >
                            Onayla
                          </button>
                          <button 
                            onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}
                            className="btn-cancel"
                          >
                            İptal Et
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeTab === 'slots' && (
          <div className="tab-content">
            <div className="add-section slot-form">
              <h3>Yeni Müsait Saat Ekle</h3>
              <div className="form-row">
                <input
                  type="date"
                  value={newSlot.date}
                  onChange={(e) => setNewSlot({ ...newSlot, date: e.target.value })}
                  className="input-field"
                  min={new Date().toISOString().split('T')[0]}
                />
                <input
                  type="time"
                  value={newSlot.startTime}
                  onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
                  className="input-field"
                />
                <input
                  type="time"
                  value={newSlot.endTime}
                  onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
                  className="input-field"
                />
                <select
                  value={newSlot.employeeId}
                  onChange={(e) => setNewSlot({ ...newSlot, employeeId: e.target.value })}
                  className="input-field"
                >
                  <option value="">Çalışan Seçin</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </select>
                <button onClick={addTimeSlot} className="btn-add">Ekle</button>
              </div>
            </div>

            <div className="items-grid">
              {availableSlots.map(slot => {
                const employee = employees.find(e => e.id === slot.employeeId);
                return (
                  <div key={slot.id} className="card">
                    <h3>{slot.date}</h3>
                    <p><strong>Saat:</strong> {slot.startTime} - {slot.endTime}</p>
                    <p><strong>Çalışan:</strong> {employee?.name || 'Bilinmiyor'}</p>
                    <p><strong>Durum:</strong> {slot.isBooked ? '❌ Dolu' : '✅ Müsait'}</p>
                    {!slot.isBooked && (
                      <button 
                        onClick={() => deleteTimeSlot(slot.id)} 
                        className="btn-delete"
                      >
                        Sil
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'employees' && (
          <div className="tab-content">
            <div className="items-grid">
              {employees.map(employee => (
                <div key={employee.id} className="card">
                  <h3>{employee.name}</h3>
                  <p><strong>Uzmanlık:</strong> {employee.specialty}</p>
                  <p><strong>Randevu Sayısı:</strong> {
                    appointments.filter(a => a.employeeId === employee.id).length
                  }</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default BusinessOwnerDashboard;

