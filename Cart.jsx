import React from 'react';

function Cart({ cartItems, onUpdateQuantity, onRemoveItem, onClearCart, onCheckout }) {
  const totalPrice = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  if (cartItems.length === 0) {
    return (
      <div style={styles.emptyContainer}>
        <h2>🛒 سلة المشتريات فارغة</h2>
        <p>لم تقومي بإضافة أي منتجات حتى الآن.</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h2>🛒 سلة المشتريات</h2>

      <div style={styles.cartList}>
        {cartItems.map((item) => (
          <div key={item.id} style={styles.cartItem}>
            <img src={item.image_url || 'https://via.placeholder.com/60'} alt={item.name} style={styles.itemImage} />
            
            <div style={{ flex: 1 }}>
              <h4 style={{ margin: '0 0 5px 0' }}>{item.name}</h4>
              <p style={{ margin: 0, color: '#2563eb', fontWeight: 'bold' }}>{item.price} ج.م</p>
            </div>

            {/* التحكم في الكمية */}
            <div style={styles.quantityControls}>
              <button onClick={() => onUpdateQuantity(item.id, item.quantity - 1)} style={styles.qtyBtn}>-</button>
              <span style={{ fontWeight: 'bold' }}>{item.quantity}</span>
              <button onClick={() => onUpdateQuantity(item.id, item.quantity + 1)} style={styles.qtyBtn}>+</button>
            </div>

            <div style={{ textAlign: 'left', minWidth: '80px' }}>
              <b>{(item.price * item.quantity).toFixed(2)} ج.م</b>
            </div>

            <button onClick={() => onRemoveItem(item.id)} style={styles.removeBtn}>حذف 🗑️</button>
          </div>
        ))}
      </div>

      {/* ملخص السلة والتكلفة */}
      <div style={styles.summaryCard}>
        <h3>إجمالي الإجمالي: <span style={{ color: '#059669' }}>{totalPrice.toFixed(2)} ج.م</span></h3>
        <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
          <button onClick={onCheckout} style={styles.checkoutBtn}>إتمام الشراء (Checkout) 💳</button>
          <button onClick={onClearCart} style={styles.clearBtn}>إفراغ السلة 🗑️</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: '800px', margin: '30px auto', padding: '20px', direction: 'rtl' },
  emptyContainer: { textAlign: 'center', padding: '50px', direction: 'rtl' },
  cartList: { display: 'flex', flexDirection: 'column', gap: '15px' },
  cartItem: { display: 'flex', alignItems: 'center', gap: '15px', backgroundColor: '#fff', padding: '15px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  itemImage: { width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' },
  quantityControls: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#f1f5f9', padding: '5px 10px', borderRadius: '6px' },
  qtyBtn: { border: 'none', backgroundColor: '#cbd5e1', width: '25px', height: '25px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' },
  removeBtn: { backgroundColor: '#fee2e2', color: '#dc2626', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer' },
  summaryCard: { backgroundColor: '#fff', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginTop: '20px', textAlign: 'center' },
  checkoutBtn: { backgroundColor: '#059669', color: '#fff', border: 'none', padding: '12px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', flex: 2 },
  clearBtn: { backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '12px 20px', borderRadius: '8px', cursor: 'pointer', flex: 1 }
};

export default Cart;