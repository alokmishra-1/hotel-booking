import { useState } from 'react';
import AdminStats from './AdminStats.jsx';
import AdminHotels from './AdminHotels.jsx';
import AdminBookings from './AdminBookings.jsx';

const TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'hotels', label: 'Hotels & Rooms' },
  { key: 'bookings', label: 'Bookings' },
];

export default function Admin() {
  const [tab, setTab] = useState('overview');

  return (
    <div className="container">
      <h1>Admin Dashboard</h1>

      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={tab === t.key ? 'tab active' : 'tab'}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && <AdminStats />}
      {tab === 'hotels' && <AdminHotels />}
      {tab === 'bookings' && <AdminBookings />}
    </div>
  );
}