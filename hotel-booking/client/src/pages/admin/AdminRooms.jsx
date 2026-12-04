import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { formatPrice } from '../../utils/date';

const EMPTY = { room_type: '', price_per_night: '', total_rooms: 1, capacity: 2 };

export default function AdminRooms({ hotelId, onChange }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadRooms = async () => {
    try {
      const { data } = await api.get(`/hotel/${hotelId}`);
      setRooms(data.rooms);
    } catch (err) {
      setError(err.response?.data?.message || 'Rooms load nahi hue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, [hotelId]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm(EMPTY);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      room_type: form.room_type.trim(),
      price_per_night: Number(form.price_per_night),
      total_rooms: Number(form.total_rooms),
      capacity: Number(form.capacity),
    };

    if (!payload.room_type) return setError('Room type likho');
    if ([payload.price_per_night, payload.total_rooms, payload.capacity].some((n) => !(n > 0))) {
      return setError('Price, total rooms aur capacity 0 se zyada honi chahiye');
    }

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/room/${editingId}`, payload);
      } else {
        await api.post(`/hotel/${hotelId}/room`, payload);
      }
      resetForm();
      await loadRooms();
      onChange?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Room save nahi hua');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (room) => {
    setEditingId(room.id);
    setForm({
      room_type: room.room_type,
      price_per_night: room.price_per_night,
      total_rooms: room.total_rooms,
      capacity: room.capacity,
    });
  };

  const handleDelete = async (room) => {
    if (!window.confirm(`"${room.room_type}" delete karna hai? Uski saari bookings bhi delete ho jayengi.`)) return;
    try {
      await api.delete(`/room/${room.id}`);
      if (editingId === room.id) resetForm();
      await loadRooms();
      onChange?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Room delete nahi hua');
    }
  };

  return (
    <div className="rooms-panel">
      <h4>Rooms</h4>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && rooms.length === 0 && <p className="muted">Abhi koi room nahi hai.</p>}

      {rooms.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Price/night</th>
                <th>Total rooms</th>
                <th>Capacity</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.id}>
                  <td>{r.room_type}</td>
                  <td>{formatPrice(r.price_per_night)}</td>
                  <td>{r.total_rooms}</td>
                  <td>{r.capacity}</td>
                  <td className="actions">
                    <button className="btn-small" onClick={() => handleEdit(r)}>Edit</button>
                    <button className="btn-small danger" onClick={() => handleDelete(r)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <form className="inline-form" onSubmit={handleSubmit}>
        <input name="room_type" placeholder="Room type (Deluxe)" value={form.room_type} onChange={handleChange} required />
        <input name="price_per_night" type="number" min="1" placeholder="Price" value={form.price_per_night} onChange={handleChange} required />
        <input name="total_rooms" type="number" min="1" placeholder="Total rooms" value={form.total_rooms} onChange={handleChange} required />
        <input name="capacity" type="number" min="1" placeholder="Capacity" value={form.capacity} onChange={handleChange} required />
        <button className="btn-primary" type="submit" disabled={saving}>
          {saving ? 'Saving...' : editingId ? 'Update room' : 'Add room'}
        </button>
        {editingId && (
          <button type="button" className="btn-outline" onClick={resetForm}>Cancel</button>
        )}
      </form>
    </div>
  );
}