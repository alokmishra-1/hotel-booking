import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pool from './db.js'
dotenv.config();
import authRouter from './routes/routes.js';
import hotelRoutes from './routes/hotelRoutes.js'
import roomRoutes from './routes/roomRoutes.js'
import bookingRoutes from './routes/bookingRoutes.js';
import adminRoutes from './routes/AdminRoutes.js';
import dotenv from 'dotenv';

const app = express()

dotenv.config();

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing');
  process.exit(1);
}

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(cors({ origin: allowedOrigins }));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use(express.json())


app.use('/admin', adminRoutes);

app.use('/api',authRouter)

app.use('/room',roomRoutes)

app.use('/api/hotel',hotelRoutes)

app.use('/api/bookings', bookingRoutes);


const PORT = process.env.PORT || 5001

app.listen(PORT,async()=>{
    try {
       await pool.query('SELECT 1')
       console.log("database connected")
    } catch (err) {
        console.error(err.message)        
    }
    console.log(`Server is listening at port 5001`)
})