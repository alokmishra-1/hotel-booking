# 🏨 StayEasy: Hotel Booking App

A full-stack hotel booking platform built with the PERN stack. Users can search hotels, check room availability for any date range and book instantly. Admins manage hotels, rooms and bookings from a dashboard.

🔗 **Live demo:**https://hotel-booking-1-iu8n.onrender.com/
🔗 **API:** https://server-jxum.onrender.com

> ⏳ The backend runs on a free plan and may take about a minute to wake up on the first request.

**Demo accounts**

| Role | Email | Password |
|---|---|---|
| User | YOUR_DEMO_USER_EMAIL | YOUR_DEMO_PASSWORD |
| Admin | YOUR_DEMO_ADMIN_EMAIL | YOUR_DEMO_PASSWORD |

## ✨ Features

**Guests and users**
- Register and login with JWT authentication
- Search hotels by city, price range and guest count, with sorting and pagination
- Live room availability and total price for the selected dates
- Book a room, view all bookings and cancel a booking

**Admin**
- Overview stats: revenue, confirmed and cancelled bookings, hotels, rooms, users
- Add, edit and delete hotels and rooms
- View all bookings with status filter and pagination, and cancel any booking

## 🧠 Key engineering decisions

- **Double-booking prevention:** a booking runs inside a PostgreSQL transaction and locks the room row with `SELECT ... FOR UPDATE`, so concurrent requests are processed one by one. I tested it with 5 parallel requests for a single room, and exactly 1 succeeded.
- **Date-overlap detection:** bookings use a half-open range `[check_in, check_out)`. Two stays overlap when `existing.check_in < new.check_out AND existing.check_out > new.check_in`, so same-day check-out and check-in is allowed.
- **Server-side pricing:** the total price is calculated on the server and never trusted from the client.
- **Security:** bcrypt password hashing, parameterized queries (no SQL injection), a whitelist for `ORDER BY`, role-based middleware (401 vs 403) and ownership checks on bookings to prevent IDOR.
- **Soft cancel:** cancelled bookings keep their history and free the room again.
- **Dynamic search query:** optional filters are built safely with placeholders, and a window function returns the total count in the same query for pagination.

## 🛠 Tech stack

| Layer | Tech |
|---|---|
| Frontend | React (Vite), React Router, Axios, Context API |
| Backend | Node.js, Express |
| Database | PostgreSQL (`pg`) |
| Auth | JWT, bcrypt |
| Hosting | Vercel (frontend), Render (backend), Neon (database) |

## 🗄 Database schema

```
users (id, name, email, password_hash, role, created_at)
hotels (id, name, city, address, description, image_url, created_at)
rooms (id, hotel_id → hotels, room_type, price_per_night, total_rooms, capacity)
bookings (id, user_id → users, room_id → rooms, check_in, check_out,
          total_price, status, created_at)
```

## 📸 Screenshots

| Home / Search | My Bookings |
|---|---|
| ![Home](hotel-booking/screenshots/home.png) | ![Bookings](hotel-booking/screenshots/booking.png) |

| Admin Dashboard |
|---|
| ![Admin](hotel-booking/screenshots/admin.png) |

## 🚀 Run locally

**Prerequisites:** Node.js 18+, PostgreSQL

```bash
git clone https://github.com/YOUR_USERNAME/stayeasy-hotel-booking.git
cd stayeasy-hotel-booking
```

**1. Database**
```bash
createdb hotel_booking
psql -d hotel_booking -f server/schema.sql
```

**2. Backend**
```bash
cd server
npm install
cp .env.example .env     # fill in your values
npm run dev              # http://localhost:5000
```

**3. Frontend**
```bash
cd client
npm install
cp .env.example .env
npm run dev              # http://localhost:5173
```

**4. Make yourself admin** (register first, then run in psql)
```sql
UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
```
Then log in again to get a fresh token.

## 🔐 Environment variables

`server/.env`
```
PORT=5000
DB_USER=postgres
DB_PASSWORD=
DB_HOST=localhost
DB_PORT=5432
DB_NAME=hotel_booking
JWT_SECRET=
CLIENT_URL=http://localhost:5173
```
In production, use `DATABASE_URL` instead of the individual `DB_*` variables.

`client/.env`
```
VITE_API_URL=http://localhost:5000/api
```

## 📡 API overview

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/hotels` (filters: `city, minPrice, maxPrice, guests, sort, page, limit`) | Public |
| GET | `/api/hotels/:id` | Public |
| GET | `/api/rooms/:id/availability?checkIn=&checkOut=` | Public |
| POST | `/api/bookings` | User |
| GET | `/api/bookings/my` | User |
| GET | `/api/bookings/:id` | Owner / Admin |
| PATCH | `/api/bookings/:id/cancel` | Owner / Admin |
| POST, PUT, DELETE | `/api/hotels`, `/api/hotels/:id/rooms`, `/api/rooms/:id` | Admin |
| GET | `/api/admin/stats`, `/api/admin/hotels`, `/api/bookings` | Admin |

## 🔮 Future improvements

- Payments (Razorpay), reviews and ratings
- Email booking confirmations
- Refresh tokens with `httpOnly` cookies
- Rate limiting and automated tests (Jest + Supertest)
- Hotel image upload

## 👤 Author

**YOUR_NAME**
[GitHub](https://github.com/alokmishra-1) · [LinkedIn](https://www.linkedin.com/in/alok-mishra-4768b62aa/)
