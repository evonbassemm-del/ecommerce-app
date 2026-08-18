const db = require('../config/db');

// 1. جلب جميع المنتجات
exports.getAllProducts = async (req, res) => {
  try {
    const [products] = await db.query('SELECT * FROM products ORDER BY id DESC');
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: error.message });
  }
};

// 2. إضافة منتج جديد
exports.createProduct = async (req, res) => {
  const { name, price, description, image_url, category } = req.body;

  if (!name || !price) {
    return res.status(400).json({ message: 'اسم المنتج والسعر مطلوبين!' });
  }

  try {
    const defaultImage = image_url && image_url.trim() !== '' 
      ? image_url 
      : 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500';

    const [result] = await db.query(
      'INSERT INTO products (name, price, description, image_url, category) VALUES (?, ?, ?, ?, ?)',
      [name, Number(price), description || '', defaultImage, category || 'عام']
    );

    res.status(201).json({
      message: 'تم إضافة المنتج بنجاح!',
      productId: result.insertId
    });
  } catch (error) {
    console.error('Database Error:', error);
    res.status(500).json({ message: error.message });
  }
};

// 3. حذف منتج
exports.deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query('DELETE FROM products WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'المنتج غير موجود!' });
    }
    res.json({ message: 'تم حذف المنتج بنجاح!' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ message: error.message });
  }
};