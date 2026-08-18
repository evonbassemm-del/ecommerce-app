import { useState } from 'react';

function Register({ onSwitchToLogin }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'customer'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'حدث خطأ أثناء التسجيل');

      setSuccess('🎉 تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول.');
      setTimeout(() => onSwitchToLogin(), 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.card}>
      <h2>إنشاء حساب جديد ✨</h2>
      {error && <div style={styles.error}>{error}</div>}
      {success && <div style={styles.success}>{success}</div>}

      <form onSubmit={handleSubmit} style={styles.form}>
        <input type="text" name="name" placeholder="الاسم بالكامل" value={formData.name} onChange={handleChange} required style={styles.input} />
        <input type="email" name="email" placeholder="البريد الإلكتروني" value={formData.email} onChange={handleChange} required style={styles.input} />
        <input type="password" name="password" placeholder="كلمة السر" value={formData.password} onChange={handleChange} required style={styles.input} />
       
        <button type="submit" style={styles.button}>إنشاء الحساب 🚀</button>
      </form>

      <p style={{ marginTop: '15px' }}>
        لديك حساب بالفعل؟{' '}
        <span onClick={onSwitchToLogin} style={styles.link}>تسجيل الدخول</span>
      </p>
    </div>
  );
}

const styles = {
  card: { backgroundColor: '#fff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', maxWidth: '400px', margin: '40px auto', textAlign: 'center', direction: 'rtl' },
  form: { display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '15px' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' },
  button: { backgroundColor: '#7c3aed', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' },
  error: { backgroundColor: '#fee2e2', color: '#dc2626', padding: '10px', borderRadius: '6px', fontSize: '14px' },
  success: { backgroundColor: '#d1fae5', color: '#059669', padding: '10px', borderRadius: '6px', fontSize: '14px' },
  link: { color: '#7c3aed', cursor: 'pointer', fontWeight: 'bold', textDecoration: 'underline' }
};

export default Register;