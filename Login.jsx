import { useState } from 'react';

function Login({ onLoginSuccess, onSwitchToRegister }) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'بيانات الدخول غير صحيحة');

      // حفظ الـ Token وبيانات المستخدم في الـ localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.card}>
      <h2>تسجيل الدخول 🔑</h2>
      {error && <div style={styles.error}>{error}</div>}

      <form onSubmit={handleSubmit} style={styles.form}>
        <input type="email" name="email" placeholder="البريد الإلكتروني" value={formData.email} onChange={handleChange} required style={styles.input} />
        <input type="password" name="password" placeholder="كلمة السر" value={formData.password} onChange={handleChange} required style={styles.input} />
        <button type="submit" style={styles.button}>دخول 🔓</button>
      </form>

      <p style={{ marginTop: '15px' }}>
        ليس لديك حساب؟{' '}
        <span onClick={onSwitchToRegister} style={styles.link}>إنشاء حساب جديد</span>
      </p>
    </div>
  );
}

const styles = {
  card: { backgroundColor: '#fff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', maxWidth: '400px', margin: '40px auto', textAlign: 'center', direction: 'rtl' },
  form: { display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '15px' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' },
  button: { backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' },
  error: { backgroundColor: '#fee2e2', color: '#dc2626', padding: '10px', borderRadius: '6px', fontSize: '14px' },
  link: { color: '#2563eb', cursor: 'pointer', fontWeight: 'bold', textDecoration: 'underline' }
};

export default Login;