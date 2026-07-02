const pool = require('../config/database');

exports.getDashboardSummary = async (req, res, next) => {
  try {
    // 1. Total Products
    const productsRes = await pool.query('SELECT COUNT(*) FROM products WHERE deleted_at IS NULL');
    const totalProducts = parseInt(productsRes.rows[0].count, 10);

    // 2. Total Categories
    const categoriesRes = await pool.query('SELECT COUNT(*) FROM categories');
    const totalCategories = parseInt(categoriesRes.rows[0].count, 10);

    // 3. Low Stock Count
    const lowStockRes = await pool.query('SELECT COUNT(*) FROM products WHERE quantity <= 10 AND deleted_at IS NULL');
    const lowStockCount = parseInt(lowStockRes.rows[0].count, 10);

    // 4. Recent Products (limit 5)
    const recentRes = await pool.query(`
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.deleted_at IS NULL
      ORDER BY p.created_at DESC
      LIMIT 5
    `);
    const recentProducts = recentRes.rows;

    res.status(200).json({
      success: true,
      data: {
        total_products: totalProducts,
        total_categories: totalCategories,
        low_stock_count: lowStockCount,
        recent_products: recentProducts
      }
    });
  } catch (error) {
    next(error);
  }
};
