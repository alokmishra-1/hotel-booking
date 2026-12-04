import { useEffect, useState } from 'react';
import api from '../../api/axios';
import AdminRooms from './AdminRooms.jsx';

const EMPTY = { name: '', city: '', address: '', description: '', image_url: '' };

export default function AdminHotels() {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [openRoomsId, setOpenRoomsId] = useState(null);

  const loadHotels = async () => {
    try {
      const { data } = await api.get('/admin/hotels');
      setHotels(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Hotels load nahi hue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHotels();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm(EMPTY);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      if (editingId) {
        await api.put(`/hotels/${editingId}`, form);
      } else {
        await api.post('/hotels', form);
      }
      resetForm();
      await loadHotels();
    } catch (err) {
      setError(err.response?.data?.message || 'Hotel save nahi hua');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (hotel) => {
    setEditingId(hotel.id);
    setForm({
      name: hotel.name,
      city: hotel.city,
      address: hotel.address || '',
      description: hotel.description || '',
      image_url: hotel.image_url || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (hotel) => {
    const ok = window.confirm(
      `"${hotel.name}" delete karna hai?\n\nIske saare rooms aur unki saari bookings bhi hamesha ke liye delete ho jayengi.`
    );
    if (!ok) return;

    try {
      await api.delete(`/hotels/${hotel.id}`);
      if (editingId === hotel.id) resetForm();
      if (openRoomsId === hotel.id) setOpenRoomsId(null);
      await loadHotels();
    } catch (err) {
      setError(err.response?.data?.message || 'Hotel delete nahi hua');
    }
  };

  return (
    <div>
      <form className="admin-form" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Edit hotel' : 'Add new hotel'}</h3>

        <div className="form-row">
          <input name="name" placeholder="Hotel name" value={form.name} onChange={handleChange} required />
          <input name="city" placeholder="City" value={form.city} onChange={handleChange} required />
        </div>
        <input name="address" placeholder="Address" value={form.address} onChange={handleChange} />
        <input name="image_url" placeholder="Image URL" value={form.image_url} onChange={handleChange} />
        <textarea name="description" placeholder="Description" rows="3" value={form.description} onChange={handleChange} />

        <div className="form-row">
          <button className="btn-primary" type="submit" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Update hotel' : 'Add hotel'}
          </button>
          {editingId && (
            <button type="button" className="btn-outline" onClick={resetForm}>Cancel edit</button>
          )}
        </div>
      </form>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && hotels.length === 0 && <p className="muted">Abhi koi hotel nahi hai. Upar se add karo.</p>}

      <div className="room-list">
        {hotels.map((h) => (
          <div key={h.id} className="admin-hotel">
            <div className="admin-hotel-top">
              <div>
                <h3>{h.name}</h3>
                <p className="muted">{h.city} • {h.room_count} room type(s)</p>
              </div>
              <div className="actions">
                <button
                  className="btn-small"
                  onClick={() => setOpenRoomsId(openRoomsId === h.id ? null : h.id)}
                >
                  {openRoomsId === h.id ? 'Hide rooms' : 'Rooms'}
                </button>
                <button className="btn-small" onClick={() => handleEdit(h)}>Edit</button>
                <button className="btn-small danger" onClick={() => handleDelete(h)}>Delete</button>
              </div>
            </div>

            {openRoomsId === h.id && <AdminRooms hotelId={h.id} onChange={loadHotels} />}
          </div>
        ))}
      </div>
    </div>
  );
}