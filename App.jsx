import { useEffect, useState } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState('');
  const [currentView, setCurrentView] = useState('products'); // 'products', 'login', 'register', 'dashboard', 'cart', 'checkout'
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  // تحميل بيانات المستخدم والسلة عند بدء التطبيق
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    const savedCart = localStorage.getItem('cart');

    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
    }
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
    fetchProducts();
  }, []);

  // حفظ السلة في localStorage كلما تغيرت
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const fetchProducts = () => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching products:', err);
        setLoading(false);
      });
  };

  // إضافة منتج إلى السلة
  const addToCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
    alert(`🛒 تم إضافة "${product.name}" إلى السلة!`);
  };

  // تعديل الكمية
  const updateQuantity = (id, newQty) => {
    if (newQty <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) => (item.id === id ? { ...item, quantity: newQty } : item))
    );
  };

  // حذف عنصر من السلة
  const removeFromCart = (id) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };

  // إفراغ السلة
  const clearCart = () => {
    if (window.confirm('هل أنتِ متأكدة من إفراغ السلة؟')) {
      setCart([]);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setToken('');
    setCurrentView('products');
  };

  const totalCartCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <div style={{ fontFamily: 'Segoe UI', backgroundColor: '#f4f6f8', minHeight: '100vh', direction: 'rtl' }}>
      {/* Header */}
      <header style={styles.header}>
        <h1 style={{ margin: 0, fontSize: '22px', cursor: 'pointer' }} onClick={() => setCurrentView('products')}>
          🛒 المتجر الإلكتروني
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          
          {/* زر السلة */}
          <button onClick={() => setCurrentView('cart')} style={styles.cartHeaderBtn}>
            🛒 السلة ({totalCartCount})
          </button>

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span>مرحباً، <b>{user.name}</b></span>
              {user.role === 'admin' && (
                <button onClick={() => setCurrentView('dashboard')} style={styles.adminBtn}>
                  لوحة التحكم 👑
                </button>
              )}
              <button onClick={handleLogout} style={styles.logoutBtn}>خروج 🚪</button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setCurrentView('login')} style={styles.authBtn}>دخول</button>
              <button onClick={() => setCurrentView('register')} style={{ ...styles.authBtn, backgroundColor: '#059669' }}>تسجيل</button>
            </div>
          )}
        </div>
      </header>

      {/* Switch Views */}
      {currentView === 'checkout' && (
        <Checkout
          cartItems={cart}
          token={token}
          onOrderSuccess={() => {
            setCart([]);
            setCurrentView('products');
          }}
          onBackToCart={() => setCurrentView('cart')}
        />
      )}

      {currentView === 'cart' && (
        <Cart
          cartItems={cart}
          onUpdateQuantity={updateQuantity}
          onRemoveItem={removeFromCart}
          onClearCart={clearCart}
          onCheckout={() => {
            if (!user) {
              alert('يرجى تسجيل الدخول أولاً لإتمام الطلب!');
              setCurrentView('login');
            } else {
              setCurrentView('checkout');
            }
          }}
        />
      )}

      {currentView === 'dashboard' && user?.role === 'admin' && (
        <AdminDashboard token={token} />
      )}

      {currentView === 'login' && (
        <Login
          onLoginSuccess={(loggedInUser) => {
            setUser(loggedInUser);
            setToken(localStorage.getItem('token'));
            setCurrentView(loggedInUser.role === 'admin' ? 'dashboard' : 'products');
          }}
          onSwitchToRegister={() => setCurrentView('register')}
        />
      )}

      {currentView === 'register' && (
        <Register onSwitchToLogin={() => setCurrentView('login')} />
      )}

      {currentView === 'products' && (
        <div style={{ padding: '30px' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>المنتجات المتاحة</h2>
          {loading ? (
            <p style={{ textAlign: 'center' }}>جاري تحميل المنتجات...</p>
          ) : (
            <div style={styles.grid}>
              {products.map((product) => (
                <div key={product.id} style={styles.card}>
                  <img src={product.image_url || 'https://via.placeholder.com/150'} alt={product.name} style={styles.image} />
                  <div style={{ padding: '15px' }}>
                    <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>{product.name}</h3>
                    <p style={{ color: '#2563eb', fontWeight: 'bold', fontSize: '18px', margin: '0 0 10px 0' }}>{product.price} ج.م</p>
                    <button onClick={() => addToCart(product)} style={styles.addCartBtn}>
                      إضافة للسلة 🛒
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  header: { backgroundColor: '#1e293b', color: '#fff', padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  authBtn: { backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  cartHeaderBtn: { backgroundColor: '#059669', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  adminBtn: { backgroundColor: '#7c3aed', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  logoutBtn: { backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer' },
  grid: { display: 'flex', flexWrap: 'wrap', gap: '20px', justifyContent: 'center' },
  card: { backgroundColor: '#fff', borderRadius: '10px', width: '220px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', textAlign: 'center' },
  image: { width: '100%', height: '150px', objectFit: 'cover' },
  addCartBtn: { backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '10px', width: '100%', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }
};

export default App;