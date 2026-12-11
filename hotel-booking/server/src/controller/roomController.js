
import pool from "../db.js";

const createRoom = async (req, res) => {
  try {
    const hotel_id = req.params.id;
    const { room_type, price_per_night, total_room, capacity } = req.body;

    // Required fields validation
    if (
      !room_type ||
      price_per_night === undefined ||
      total_room === undefined ||
      capacity === undefined
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const price = Number(price_per_night);
    const total = Number(total_room);
    const guests = Number(capacity);

    // Number validation
    if (
      !Number.isFinite(price) ||
      !Number.isInteger(total) ||
      !Number.isInteger(guests) ||
      price <= 0 ||
      total <= 0 ||
      guests <= 0
    ) {
      return res.status(400).json({
        message: "Price, total rooms and capacity must be positive numbers"
      });
    }

    // Check hotel exists
    const hotels = await pool.query(
      "SELECT id FROM hotel WHERE id = $1",
      [hotel_id]
    );

    if (hotels.rows.length === 0) {
      return res.status(404).json({ message: "Hotel not found" });
    }

    // Create room
    const result = await pool.query(
      `INSERT INTO room
       (room_type, hotel_id, price_per_night, total_room, capacity)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [room_type, hotel_id, price, total, guests]
    );

    res.status(201).json(result.rows[0]);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


const updateRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const { room_type, price_per_night, total_room, capacity } = req.body;

    const price = price_per_night === undefined ? null : Number(price_per_night);
    const total = total_room === undefined ? null : Number(total_room);
    const guests = capacity === undefined ? null : Number(capacity);

    if (
      (price !== null && (!Number.isFinite(price) || price <= 0)) ||
      (total !== null && (!Number.isInteger(total) || total <= 0)) ||
      (guests !== null && (!Number.isInteger(guests) || guests <= 0))
    ) {
      return res.status(400).json({ message: "Invalid room values" });
    }

    const result = await pool.query(
      `UPDATE room SET
        room_type = COALESCE($1, room_type),
        price_per_night = COALESCE($2, price_per_night),
        total_room = COALESCE($3, total_room),
        capacity = COALESCE($4, capacity)
       WHERE id = $5
       RETURNING *`,
      [room_type ?? null, price, total, guests, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.status(200).json(result.rows[0]);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


const deleteRoom = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM room WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.status(200).json({ message: "Room deleted successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export { createRoom, updateRoom, deleteRoom };
