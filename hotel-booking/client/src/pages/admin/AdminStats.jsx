import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { formatPrice } from '../../utils/date';

export default function AdminStats() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/stats')
      .then(({ data }) => setStats(data))
      .catch((err) => setError(err.response?.data?.message || 'Stats load nahi hue'));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p className="muted">Loading...</p>;

  const cards = [
    { label: 'Revenue', value: formatPrice(stats.revenue) },
    { label: 'Confirmed bookings', value: stats.confirmed_bookings },
    { label: 'Cancelled bookings', value: stats.cancelled_bookings },
    { label: 'Hotel', value: stats.total_hotels },
    { label: 'Room', value: stats.total_rooms },
    { label: 'Users', value: stats.total_users },
  ];

  return (
    <div className="stats-grid">
      {cards.map((c) => (
        <div key={c.label} className="stat-card">
          <p className="muted">{c.label}</p>
          <h2>{c.value}</h2>
        </div>
      ))}
    </div>
  );
}