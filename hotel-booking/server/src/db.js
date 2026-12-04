
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool, types } = pg;

// DATE ko string hi rehne do (timezone bug se bachne ke liye)
types.setTypeParser(1082, (value) => value);

// Production mein DATABASE_URL, local mein alag-alag variables
const config = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL }
  : {
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      database: process.env.DB_NAME,
    };

const pool = new Pool({
  ...config,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

// Idle connection tootne par server crash na ho
pool.on('error', (err) => {
  console.error('Unexpected DB error:', err.message);
});

export default pool;
