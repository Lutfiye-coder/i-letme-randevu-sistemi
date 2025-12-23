import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db, signOut, collection, getDocs, addDoc, deleteDoc, doc, updateDoc } from '../firebase';
import './Dashboard.css';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('categories');
  const [categories, setCategories] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [users, setUsers] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const categoriesSnap = await getDocs(collection(db, 'categories'));
      setCategories(categoriesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

      const businessesSnap = await getDocs(collection(db, 'businesses'));
      setBusinesses(businessesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

      const employeesSnap = await getDocs(collection(db, 'employees'));
      setEmployees(employeesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

      const usersSnap = await getDocs(collection(db, 'users'));
      setUsers(usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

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

  const addCategory = async () => {
    if (!newCategory.trim()) return;
    
    try {
      await addDoc(collection(db, 'categories'), {
        name: newCategory,
        createdAt: new Date().toISOString()
      });
      setNewCategory('');
      loadData();
    } catch (error) {
      console.error('Kategori ekleme hatası:', error);
    }
  };

  const deleteCategory = async (id) => {
    if (window.confirm('Bu kategoriyi silmek istediğinizden emin misiniz?')) {
      try {
        await deleteDoc(doc(db, 'categories', id));
        loadData();
      } catch (error) {
        console.error('Kategori silme hatası:', error);
      }
    }
  };

  if (loading) {
    return <div className="loading-container"><div className="spinner"></div></div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Admin Paneli</h1>
        <button onClick={handleLogout} className="btn-logout">Çıkış Yap</button>
      </div>

      <div className="dashboard-tabs">
        <button 
          className={activeTab === 'categories' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('categories')}
        >
          Kategoriler ({categories.length})
        </button>
        <button 
          className={activeTab === 'businesses' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('businesses')}
        >
          İşletmeler ({businesses.length})
        </button>
        <button 
          className={activeTab === 'employees' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('employees')}
        >
          Çalışanlar ({employees.length})
        </button>
        <button 
          className={activeTab === 'users' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('users')}
        >
          Kullanıcılar ({users.length})
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'categories' && (
          <div className="tab-content">
            <div className="add-section">
              <input
                type="text"
                placeholder="Yeni kategori adı"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="input-field"
              />
              <button onClick={addCategory} className="btn-add">Ekle</button>
            </div>

            <div className="items-grid">
              {categories.map(category => (
                <div key={category.id} className="card">
                  <h3>{category.name}</h3>
                  <button 
                    onClick={() => deleteCategory(category.id)} 
                    className="btn-delete"
                  >
                    Sil
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'businesses' && (
          <div className="tab-content">
            <div className="items-grid">
              {businesses.map(business => {
                const category = categories.find(c => c.id === business.categoryId);
                return (
                  <div key={business.id} className="card">
                    <h3>{business.name}</h3>
                    <p><strong>Kategori:</strong> {category?.name || 'Bilinmiyor'}</p>
                    <p><strong>Adres:</strong> {business.address}</p>
                    <p><strong>Telefon:</strong> {business.phone}</p>
                    <p><strong>Sahibi:</strong> {business.ownerEmail}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'employees' && (
          <div className="tab-content">
            <div className="items-grid">
              {employees.map(employee => {
                const business = businesses.find(b => b.id === employee.businessId);
                return (
                  <div key={employee.id} className="card">
                    <h3>{employee.name}</h3>
                    <p><strong>İşletme:</strong> {business?.name || 'Bilinmiyor'}</p>
                    <p><strong>Uzmanlık:</strong> {employee.specialty}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="tab-content">
            <div className="items-grid">
              {users.map(user => (
                <div key={user.id} className="card">
                  <h3>{user.name}</h3>
                  <p><strong>Email:</strong> {user.email}</p>
                  <p><strong>Rol:</strong> {
                    user.role === 'admin' ? 'Admin' :
                    user.role === 'business_owner' ? 'İşletme Sahibi' :
                    'Müşteri'
                  }</p>
                  <p><strong>Kayıt:</strong> {new Date(user.createdAt).toLocaleDateString('tr-TR')}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;

