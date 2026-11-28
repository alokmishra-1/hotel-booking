import pool from "../db.js";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// 'YYYY-MM-DD' ko milliseconds mein badalta hai, galat date par null deta hai
const parseDate = (str) => {
  if (typeof str !== 'string' || !DATE_RE.test(str)) return null;
  const [y, m, d] = str.split('-').map(Number);
  const ms = Date.UTC(y, m - 1, d);
  // 2026-13-45 jaisi date roll over ho jati hai, isliye wapas compare karte hain
  if (new Date(ms).toISOString().slice(0, 10) !== str) return null;
  return ms;
};

const DAY_MS = 24 * 60 * 60 * 1000;

// Dates validate karke nights return karta hai, galat ho to error throw karta hai
const validateDates = (checkIn, checkOut) => {
  const inMs = parseDate(checkIn);
  const outMs = parseDate(checkOut);

  if (inMs === null || outMs === null) {
    throw httpError(400, 'Dates must be valid and in YYYY-MM-DD format');
  }
  if (outMs <= inMs) {
    throw httpError(400, 'check_out must be after check_in');
  }

  const today = parseDate(new Date().toISOString().slice(0, 10));
  if (inMs < today) {
    throw httpError(400, 'check_in cannot be in the past');
  }

  return (outMs - inMs) / DAY_MS;
};

const httpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

// Is room ke kitne units in dates mein booked hain
const countBooked = async (client, roomId, checkIn, checkOut) => {
  const result = await client.query(
    `SELECT COUNT(*) AS booked
     FROM bookings
     WHERE room_id = $1
       AND status = 'confirmed'
       AND check_in < $3
       AND check_out > $2`,
    [roomId, checkIn, checkOut]
  );
  return Number(result.rows[0].booked);
};

// GET /api/room/:id/availability?checkIn=2026-12-10&checkOut=2026-12-12
const getAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const { checkIn, checkOut } = req.query;

    const nights = validateDates(checkIn, checkOut);

    const roomResult = await pool.query('SELECT * FROM room WHERE id = $1', [id]);
    const room = roomResult.rows[0];
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const booked = await countBooked(pool, id, checkIn, checkOut);
    const available = Math.max(room.total_room - booked, 0);

    res.json({
      room_id: room.id,
      checkIn,
      checkOut,
      nights,
      available_rooms: available,
      is_available: available > 0,
      total_price: Number(room.price_per_night) * nights,
    });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /api/bookings  (logged-in user)
const createBooking = async (req, res) => {
  const { room_id, check_in, check_out, guests } = req.body;
  const userId = req.user.id;

  const client = await pool.connect();

  try {
    if (!room_id) throw httpError(400, 'room_id is required');
    const nights = validateDates(check_in, check_out);

    await client.query('BEGIN');

    // FOR UPDATE: is room ki row lock ho jati hai.
    // Dusri request tab tak wait karegi jab tak ye transaction khatam na ho
    const roomResult = await client.query(
      'SELECT * FROM room WHERE id = $1 FOR UPDATE',
      [room_id]
    );
    const room = roomResult.rows[0];
    if (!room) throw httpError(404, 'Room not found');

    if (guests !== undefined && Number(guests) > room.capacity) {
      throw httpError(400, `This room allows maximum ${room.capacity} guests`);
    }

    const booked = await countBooked(client, room_id, check_in, check_out);
    if (booked >= room.total_room) {
      throw httpError(409, 'Room not available for selected dates');
    }

    // Price hamesha server par calculate karo, client se kabhi mat lo
    const totalPrice = Number(room.price_per_night) * nights;

    const insertResult = await client.query(
      `INSERT INTO bookings (user_id, room_id, check_in, check_out, total_price)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [userId, room_id, check_in, check_out, totalPrice]
    );

    await client.query('COMMIT');

    res.status(201).json({ booking: insertResult.rows[0], nights });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.status) return res.status(err.status).json({ message: err.message });
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    client.release();
  }
};

export {getAvailability,createBooking}