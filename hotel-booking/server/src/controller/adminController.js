import pool from '../db.js'

// GET /api/admin/stats
const getStats = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'user') AS total_users,
        (SELECT COUNT(*) FROM hotel) AS total_hotels,
        (SELECT COUNT(*) FROM room) AS total_rooms,
        (SELECT COUNT(*) FROM bookings WHERE status = 'confirmed') AS confirmed_bookings,
        (SELECT COUNT(*) FROM bookings WHERE status = 'cancelled') AS cancelled_bookings,
        (SELECT COALESCE(SUM(total_price), 0) FROM bookings WHERE status = 'confirmed') AS revenue
    `);

    // Postgres COUNT/SUM string deta hai, isliye Number mein badalte hain
    const stats = Object.fromEntries (
      Object.entries(result.rows[0]).map(([key, value]) => [key, Number(value)])
    );

    res.json(stats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/admin/hotels  (rooms na hon tab bhi hotel aayega)
const getAdminHotels = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT h.*, COUNT(r.id)::int AS room_count
      FROM hotel h
      LEFT JOIN room r ON r.hotel_id = h.id
      GROUP BY h.id
      ORDER BY h.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export  {getStats,getAdminHotels}