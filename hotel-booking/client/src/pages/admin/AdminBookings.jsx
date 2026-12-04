import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { formatDate, formatPrice } from '../../utils/date';

export default function AdminBookings() {
  const [data, setData] = useState({ bookings: [], total: 0, totalPages: 0 });
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (status) params.status = status;
      const res = await api.get('/bookings', { params });
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Bookings load nahi hui');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status, page]);

  const handleCancel = async (id) => {
    if (!window.confirm('Is booking ko cancel karna hai?')) return;
    setCancellingId(id);
    try {
      await api.patch(`/bookings/${id}/cancel`);
      await load();
    } catch (err) {
      alert(err.response?.data?.message || 'Cancel nahi hua');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div>
      <div className="filters">
        <label>
          Status
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
        <p className="muted">Total: {data.total}</p>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && !error && data.bookings.length === 0 && <p className="muted">Koi booking nahi mili.</p>}

      {data.bookings.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Guest</th>
                <th>Hotel / Room</th>
                <th>Dates</th>
                <th>Amount</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {data.bookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>
                    {b.user_name}
                    <br />
                    <span className="muted">{b.user_email}</span>
                  </td>
                  <td>
                    {b.hotel_name}
                    <br />
                    <span className="muted">{b.city} • {b.room_type}</span>
                  </td>
                  <td>{formatDate(b.check_in)} → {formatDate(b.check_out)}</td>
                  <td>{formatPrice(b.total_price)}</td>
                  <td><span className={`badge ${b.status}`}>{b.status}</span></td>
                  <td>
                    {b.status === 'confirmed' && (
                      <button
                        className="btn-small danger"
                        disabled={cancellingId === b.id}
                        onClick={() => handleCancel(b.id)}
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data.totalPages > 1 && (
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
          <span>Page {page} of {data.totalPages}</span>
          <button disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}