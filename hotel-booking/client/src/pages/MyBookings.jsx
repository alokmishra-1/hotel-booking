import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { formatDate, formatPrice } from '../utils/date';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const fetchBookings = async () => {
    try {
      const { data } = await api.get('/bookings/my');
      setBookings(data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Bookings load nahi ho payi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Pakka cancel karna hai?')) return;

    setCancellingId(id);
    try {
      await api.patch(`/bookings/${id}/cancel`);
      await fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || 'Cancel nahi ho paya');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <div className="container"><p className="muted">Loading...</p></div>;

  return (
    <div className="container">
      <h1>My Bookings</h1>

      {error && <p className="error">{error}</p>}

      {!error && bookings.length === 0 && (
        <p className="muted">
          Abhi koi booking nahi hai. <Link to="/">Hotels dekho</Link>
        </p>
      )}

      <div className="room-list">
        {bookings.map((b) => (
          <div key={b.id} className="room-card">
            <div>
              <h3>
                <Link to={`/hotels/${b.hotel_id}`}>{b.hotel_name}</Link>
              </h3>
              <p className="muted">{b.city} • {b.room_type}</p>
              <p>{formatDate(b.check_in)} → {formatDate(b.check_out)}</p>
              <p><strong>{formatPrice(b.total_price)}</strong></p>
            </div>

            <div className="room-right">
              <span className={`badge ${b.status}`}>{b.status}</span>
              {b.status === 'confirmed' && (
                <button
                  className="btn-outline"
                  disabled={cancellingId === b.id}
                  onClick={() => handleCancel(b.id)}
                >
                  {cancellingId === b.id ? 'Cancelling...' : 'Cancel'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}