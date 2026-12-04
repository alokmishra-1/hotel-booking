import pool from '../db.js'

// GET /api/hotel?city=&minPrice=&maxPrice=&guests=&sort=&page=&limit=
const getHotel = async (req, res) => {
  try {
    const { city, minPrice, maxPrice, guests, sort } = req.query;

    // Numbers validate karo
    const toNumber = (v) => (v === undefined || v === '' ? undefined : Number(v));
    const min = toNumber(minPrice);
    const max = toNumber(maxPrice);
    const guestCount = toNumber(guests);

    if ([min, max, guestCount].some((n) => n !== undefined && Number.isNaN(n))) {
      return res.status(400).json({ message: 'minPrice, maxPrice and guests must be numbers' });
    }

    // Pagination
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
    const offset = (page - 1) * limit;

    // Dynamic WHERE
    const conditions = [];
    const params = [];

    if (city) {
      params.push(`%${city}%`);
      conditions.push(`h.city ILIKE $${params.length}`);
    }
    if (min !== undefined) {
      params.push(min);
      conditions.push(`r.price_per_night >= $${params.length}`);
    }
    if (max !== undefined) {
      params.push(max);
      conditions.push(`r.price_per_night <= $${params.length}`);
    }
    if (guestCount !== undefined) {
      params.push(guestCount);
      conditions.push(`r.capacity >= $${params.length}`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    // ORDER BY ko $1 se nahi bhej sakte, isliye whitelist use karte hain
    const sortMap = {
      price_asc: 'starting_price ASC',
      price_desc: 'starting_price DESC',
      name: 'h.name ASC',
      newest: 'h.created_at DESC',
    };
    const orderBy = sortMap[sort] || sortMap.newest;

    params.push(limit);
    const limitIdx = params.length;
    params.push(offset);
    const offsetIdx = params.length;

    const query = `
      SELECT h.*,
             MIN(r.price_per_night) AS starting_price,
             COUNT(r.id) AS matching_room,
             COUNT(*) OVER() AS total_count
      FROM hotel h
      JOIN room r ON r.hotel_id = h.id
      ${whereClause}
      GROUP BY h.id
      ORDER BY ${orderBy}
      LIMIT $${limitIdx} OFFSET $${offsetIdx}
    `;

    const result = await pool.query(query, params);

    const total = result.rows.length ? Number(result.rows[0].total_count) : 0;
    const hotel = result.rows.map(({ total_count, ...hotel }) => hotel);

    res.json({
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hotels:hotel,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};



const getHotelId = async (req, res) => {
  try {
    const { id } = req.params;

    const hotelResult = await pool.query(
      "SELECT * FROM hotel WHERE id = $1",
      [id]
    );

    if (hotelResult.rows.length === 0) {
      return res.status(404).json("Hotel not found");
    }

    const roomResult = await pool.query(
      "SELECT * FROM room WHERE hotel_id = $1 ORDER BY price_per_night",
      [id]
    );

    res.json({
      ...hotelResult.rows[0],
      room: roomResult.rows
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server Error" });
  }
};


const createHotel = async(req,res) =>{
    try {
        
        const {name,city,address,image_url,description} = req.body;
        if(!name || !city){
            return res.status(400).json({mssg:"all fields are required"})
        }
        const result = await pool.query("INSERT INTO hotel (name,city,address,image_url,description) VALUES ($1,$2,$3,$4,$5) RETURNING *",[name,city,address,image_url,description]);

        res.status(201).json(result.rows[0])
    } catch (err) {
        console.error(err.message)
        res.status(500).json({mssg:"server error"})
    }
}

const updateHotel = async(req,res)=>{
    try {
        const {id} = req.params;
        const {name,city,address,img_url,description} = req.body
        const result = await pool.query("UPDATE hotel SET name = COALESCE($1,name),city = COALESCE($2,city),address = COALESCE($3,address),img_url = COALESCE($4,img_url),description = COALESCE($5,descrption) WHERE id = $6 RETURNING *",[id,name,city,address,img_url,description])
        if(result.rows.length ===0){
            return res.status(404).json({mssg:"Hotel not found"})
        }
        res.json(result.rows[0])
    } catch (err) {
        console.error(err.message)
        res.status(500).json({mssg:"server error"})
    }
}

const deleteHotel = async(req,res) =>{
    try {
        const {id} = req.params;
        const result = await pool.query("DELETE FROM hotel WHERE id = $1 RETURNING ID",[id])
        if(result.rows.length===0){
           return res.status(404).json({mssg:"Hotel Not Found"})
        }
        res.json({mssg:"Hotel Deleted"})
    } catch (err) {
        console.error(err.message)
        res.stauts(500).json({mssg:"servor error"})
    }
}

export {getHotel,getHotelId,createHotel,updateHotel,deleteHotel}