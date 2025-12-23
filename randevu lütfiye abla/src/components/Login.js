import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth, signInWithEmailAndPassword } from '../firebase';
import './Auth.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError('Giriş başarısız. Email veya şifre hatalı.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Demo kullanıcılarla hızlı giriş
  const quickLogin = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h1>Randevu Sistemi</h1>
        <h2>Giriş Yap</h2>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="email@example.com"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Şifre</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>
          
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
          </button>
        </form>

        <div className="demo-accounts">
          <p className="demo-title">Demo Hesaplar:</p>
          <button 
            className="btn-demo" 
            onClick={() => quickLogin('admin@example.com', 'admin123')}
          >
            Admin Girişi
          </button>
          <button 
            className="btn-demo" 
            onClick={() => quickLogin('business1@example.com', 'business123')}
          >
            İşletme Sahibi Girişi
          </button>
          <button 
            className="btn-demo" 
            onClick={() => quickLogin('customer@example.com', 'customer123')}
          >
            Müşteri Girişi
          </button>
        </div>
        
        <p className="auth-link">
          Hesabınız yok mu? <Link to="/register">Kayıt Ol</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;

