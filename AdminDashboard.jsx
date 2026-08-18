import { useState, useEffect } from 'react';

function AdminDashboard({ token }) {
  const [activeTab, setActiveTab] = useState('products'); // 'stats', 'products', 'orders'
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({ name: '', price: '', description: '', category: 'عام', image_url: '' });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = () => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error(err));
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // 🔑 حماية بالـ Token
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      alert('✅ تم إضافة المنتج بنجاح!');
      setFormData({ name: '', price: '', description: '', category: 'عام', image_url: '' });
      fetchProducts();
    } catch (err) {
      alert(`⚠️ خطأ: ${err.message}`);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('هل أنتِ متأكدة من حذف هذا المنتج؟')) return;

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      alert('🗑️ تم الحذف بنجاح!');
      fetchProducts();
    } catch (err) {
      alert(`⚠️ خطأ: ${err.message}`);
    }
  };

  return (
    <div style={styles.dashboardContainer}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <h2 style={{ fontSize: '20px', marginBottom: '30px' }}>👑 لوحة التحكم</h2>
        <button style={activeTab === 'stats' ? styles.activeTab : styles.tab} onClick={() => setActiveTab('stats')}>📊 الإحصائيات</button>
        <button style={activeTab === 'products' ? styles.activeTab : styles.tab} onClick={() => setActiveTab('products')}>📦 إدارة المنتجات</button>
        <button style={activeTab === 'orders' ? styles.activeTab : styles.tab} onClick={() => setActiveTab('orders')}>🛒 إدارة الطلبات</button>
      </aside>

      {/* Main Content */}
      <main style={styles.mainContent}>
        {activeTab === 'stats' && (
          <div>
            <h2>📊 إحصائيات المتجر</h2>
            <div style={styles.statsGrid}>
              <div style={styles.statCard}><h3>إجمالي المنتجات</h3><p>{products.length}</p></div>
              <div style={styles.statCard}><h3>إجمالي المبيعات</h3><p>0 ج.م</p></div>
              <div style={styles.statCard}><h3>الطلبات الجديدة</h3><p>0</p></div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div>
            <h2>📦 إدارة المنتجات</h2>
            
            {/* Form إضافة منتج */}
            <form onSubmit={handleAddProduct} style={styles.addForm}>
              <h3>➕ إضافة منتج جديد</h3>
              <div style={styles.formGrid}>
                <input type="text" placeholder="اسم المنتج" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required style={styles.input} />
                <input type="number" placeholder="السعر" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} required style={styles.input} />
                <input type="text" placeholder="رابط الصورة" value={formData.image_url} onChange={(e) => setFormData({...formData, image_url: e.target.value})} style={styles.input} />
                <input type="text" placeholder="القسم" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} style={styles.input} />
              </div>
              <textarea placeholder="الوصف" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} style={{...styles.input, marginTop: '10px', height: '60px'}} />
              <button type="submit" style={styles.submitBtn}>حفظ المنتج 🚀</button>
            </form>

            {/* جدول المنتجات */}
            <table style={styles.table}>
              <thead>
                <tr>
                  <th>الصورة</th>
                  <th>الاسم</th>
                  <th>السعر</th>
                  <th>القسم</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td><img src={p.image_url || 'https://via.placeholder.com/40'} alt={p.name} style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} /></td>
                    <td>{p.name}</td>
                    <td>{p.price} ج.م</td>
                    <td>{p.category}</td>
                    <td>
                      <button onClick={() => handleDeleteProduct(p.id)} style={styles.deleteBtn}>حذف 🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'orders' && (
          <div>
            <h2>🛒 إدارة الطلبات</h2>
            <p>لا توجد طلبات جديدة حتى الآن.</p>
          </div>
        )}
      </main>
    </div>
  );
}

const styles = {
  dashboardContainer: { display: 'flex', minHeight: 'calc(100vh - 60px)', direction: 'rtl' },
  sidebar: { width: '240px', backgroundColor: '#1e293b', color: '#fff', padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' },
  tab: { backgroundColor: 'transparent', color: '#94a3b8', border: 'none', padding: '12px', textAlign: 'right', borderRadius: '8px', cursor: 'pointer', fontSize: '15px' },
  activeTab: { backgroundColor: '#334155', color: '#fff', border: 'none', padding: '12px', textAlign: 'right', borderRadius: '8px', cursor: 'pointer', fontSize: '15px', fontWeight: 'bold' },
  mainContent: { flex: 1, padding: '30px', backgroundColor: '#f8fafc' },
  statsGrid: { display: 'flex', gap: '20px', marginTop: '20px' },
  statCard: { backgroundColor: '#fff', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', flex: 1, textAlign: 'center' },
  addForm: { backgroundColor: '#fff', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginBottom: '30px' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
  input: { padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', width: '100%', boxSizing: 'border-box' },
  submitBtn: { backgroundColor: '#059669', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', marginTop: '10px' },
  table: { width: '100%', backgroundColor: '#fff', borderCollapse: 'collapse', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  deleteBtn: { backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }
};

export default AdminDashboard;