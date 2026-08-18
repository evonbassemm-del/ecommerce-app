import { useState } from 'react';

function Checkout({ cartItems, token, onOrderSuccess, onBackToCart }) {
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const totalPrice = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          cartItems,
          totalPrice,
          address,
          phone
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      alert('🎉 تم تأكيد طلبك بنجاح وسنقوم بالتواصل معك لشحنه!');
      onOrderSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.card}>
      <h2>💳 إتمام عملية الشراء</h2>
      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.summaryBox}>
        <h4>ملخص الطلب:</h4>
        <p>عدد المنتجات: {cartItems.length}</p>
        <p>إجمالي المبلغ: <b>{totalPrice.toFixed(2)} ج.م</b></p>
      </div>

      <form onSubmit={handleSubmitOrder} style={styles.form}>
        <input
          type="text"
          placeholder="عنوان الشحن بالتفصيل"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
          style={styles.input}
        />
        <input
          type="tel"
          placeholder="رقم الهاتف للتواصل"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
          style={styles.input}
        />

        <button type="submit" disabled={loading} style={styles.submitBtn}>
          {loading ? 'جاري تأكيد الطلب...' : 'تأكيد الطلب الآن 🚀'}
        </button>
      </form>

      <button onClick={onBackToCart} style={styles.backBtn}>الرجوع للسلة 🛒</button>
    </div>
  );
}

const styles = {
  card: { backgroundColor: '#fff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', maxWidth: '450px', margin: '40px auto', direction: 'rtl' },
  summaryBox: { backgroundColor: '#f8fafc', padding: '15px', borderRadius: '8px', marginBottom: '20px' },
  form: { display: 'flex', flexDirection: 'column', gap: '15px' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' },
  submitBtn: { backgroundColor: '#059669', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' },
  backBtn: { backgroundColor: 'transparent', color: '#64748b', border: 'none', marginTop: '15px', cursor: 'pointer', textDecoration: 'underline', width: '100%' },
  error: { backgroundColor: '#fee2e2', color: '#dc2626', padding: '10px', borderRadius: '6px', marginBottom: '15px' }
};

export default Checkout;