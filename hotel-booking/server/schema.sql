CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE hotel (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  city VARCHAR(100) NOT NULL,
  address TEXT,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE room (
  id SERIAL PRIMARY KEY,
  hotel_id INT REFERENCES hotel(id) ON DELETE CASCADE,
  room_type VARCHAR(50) NOT NULL,
  price_per_night NUMERIC(10,2) NOT NULL,
  total_rooms INT NOT NULL DEFAULT 1,
  capacity INT NOT NULL
);

CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  room_id INT REFERENCES room(id) ON DELETE CASCADE,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  total_price NUMERIC(10,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'confirmed',
  created_at TIMESTAMP DEFAULT NOW(),
  CHECK (check_out > check_in)
);

CREATE INDEX idx_hotels_city ON hotel(city);
CREATE INDEX idx_rooms_hotel_id ON room(hotel_id);
CREATE INDEX idx_rooms_price ON room(price_per_night);
CREATE INDEX idx_bookings_room_dates ON bookings(room_id, check_in, check_out);
CREATE INDEX idx_bookings_user ON bookings(user_id);