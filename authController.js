const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 1. إنشاء حساب جديد (Register)
exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'يرجى إدخال جميع البيانات المطلوبة!' });
  }

  try {
    // التأكد من عدم وجود الإيميل سابقاً
    const [existingUser] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUser.length > 0) {
      return res.status(400).json({ message: 'البريد الإلكتروني مُسجل بالفعل!' });
    }

    // تشفير كلمة السر
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // تحديد الدور (Customer بشكل افتراضي)
    const userRole = 'customer';

    // حفظ المستخدم في الداتابيز
    const [result] = await db.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, userRole]
    );

    res.status(201).json({ message: 'تم إنشاء الحساب بنجاح! 🎉' });
  } catch (error) {
    console.error('Register Error:', error);
    res.status(500).json({ message: error.message });
  }
};

// 2. تسجيل الدخول (Login)
exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'يرجى إدخال البريد وكلمة السر!' });
  }

  try {
    // البحث عن المستخدم
    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(400).json({ message: 'البريد الإلكتروني أو كلمة السر غير صحيحة!' });
    }

    const user = users[0];

    // التحقق من كلمة السر
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'البريد الإلكتروني أو كلمة السر غير صحيحة!' });
    }

    // إنشاء الـ JWT Token
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '7d' } // صلاحية الـ Token أسبوع
    );

    res.json({
      message: 'تم تسجيل الدخول بنجاح! 🔑',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: error.message });
  }
};