const db = require('../config/db');

// إنشاء طلب جديد
exports.createOrder = async (req, res) => {
  const { cartItems, totalPrice, address, phone } = req.body;
  const userId = req.user.id; // القادمة من الـ Auth Middleware

  if (!cartItems || cartItems.length === 0 || !address || !phone) {
    return res.status(400).json({ message: 'يرجى إكمال بيانات العنوان وحفظ السلة!' });
  }

  try {
    // 1. إضافة الطلب الرئيسي
    const [orderResult] = await db.query(
      'INSERT INTO orders (user_id, total_price, address, phone) VALUES (?, ?, ?, ?)',
      [userId, totalPrice, address, phone]
    );

    const orderId = orderResult.insertId;

    // 2. إدخال عناصر السلة جوه order_items
    const orderItemsData = cartItems.map((item) => [
      orderId,
      item.id,
      item.quantity,
      item.price
    ]);

    await db.query(
      'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ?',
      [orderItemsData]
    );

    res.status(201).json({
      message: '🎉 تم تأكيد الطلب بنجاح!',
      orderId
    });
  } catch (error) {
    console.error('Order Error:', error);
    res.status(500).json({ message: error.message });
  }
};

// جلب طلبات المستخدم الحالي
exports.getUserOrders = async (req, res) => {
  try {
    const [orders] = await db.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};