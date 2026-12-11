
import { useEffect, useState } from 'react';
import api from '../../api/axios';
import AdminRooms from './AdminRooms.jsx';

const EMPTY = {
  name: '',
  city: '',
  address: '',
  description: '',
  image_url: '',
};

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
      const { data } = await api.get('/admin/hotel');
      setHotels(data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Hotels load nahi hue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHotels();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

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
        await api.put(`/hotel/${editingId}`, form);
      } else {
        await api.post('/hotel', form);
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
      name: hotel.name || '',
      city: hotel.city || '',
      address: hotel.address || '',
      description: hotel.description || '',
      image_url: hotel.image_url || '',
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (hotel) => {
    const ok = window.confirm(
      `"${hotel.name}" delete karna hai?\n\nIske rooms aur related bookings bhi delete ho sakti hain.`
    );

    if (!ok) return;

    setError('');

    try {
      await api.delete(`/hotel/${hotel.id}`);

      if (editingId === hotel.id) resetForm();
      if (openRoomsId === hotel.id) setOpenRoomsId(null);

      await loadHotels();
    } catch (err) {
      setError(err.response?.data?.message || 'Hotel delete nahi hua');
    }
  };

  return (
    <section className="space-y-8">

      {/* HEADER */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a18b60]">
            Property management
          </p>

          <h2 className="font-display text-3xl text-[#173f35] sm:text-4xl">
            Hotels & rooms.
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Manage your properties, room types and pricing.
          </p>
        </div>

        <div className="rounded-2xl border border-[#e8e5dc] bg-white px-5 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-gray-400">
            Total properties
          </p>
          <p className="mt-1 font-display text-3xl text-[#173f35]">
            {hotels.length}
          </p>
        </div>
      </div>

      {/* HOTEL FORM */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-[#e8e5dc] bg-white p-6 shadow-[0_8px_30px_rgba(25,50,40,0.035)] sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a18b60]">
              {editingId ? 'Update property' : 'New property'}
            </p>

            <h3 className="mt-1 font-display text-2xl text-[#173f35]">
              {editingId ? 'Edit hotel details.' : 'Add a new hotel.'}
            </h3>
          </div>

          <span className="rounded-full bg-[#e7eee8] px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#173f35]">
            StayEasy properties
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2">
            <span className="text-xs font-semibold text-gray-500">Hotel name</span>
            <input
              name="name"
              placeholder="e.g. Mountain View Resort"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-[#e5e2d9] bg-[#faf9f6] px-4 py-3 text-sm text-[#173f35] outline-none focus:border-[#bd9b62]"
            />
          </label>

          <label className="space-y-2">
            <span className="text-xs font-semibold text-gray-500">City</span>
            <input
              name="city"
              placeholder="e.g. Manali"
              value={form.city}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-[#e5e2d9] bg-[#faf9f6] px-4 py-3 text-sm text-[#173f35] outline-none focus:border-[#bd9b62]"
            />
          </label>
        </div>

        <label className="block space-y-2">
          <span className="text-xs font-semibold text-gray-500">Full address</span>
          <input
            name="address"
            placeholder="Enter hotel address"
            value={form.address}
            onChange={handleChange}
            className="w-full rounded-xl border border-[#e5e2d9] bg-[#faf9f6] px-4 py-3 text-sm text-[#173f35] outline-none focus:border-[#bd9b62]"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-xs font-semibold text-gray-500">Hotel image URL</span>
          <input
            name="image_url"
            type="url"
            placeholder="https://example.com/hotel-image.jpg"
            value={form.image_url}
            onChange={handleChange}
            className="w-full rounded-xl border border-[#e5e2d9] bg-[#faf9f6] px-4 py-3 text-sm text-[#173f35] outline-none focus:border-[#bd9b62]"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-xs font-semibold text-gray-500">Description</span>
          <textarea
            name="description"
            rows="4"
            placeholder="Describe the hotel and its experience..."
            value={form.description}
            onChange={handleChange}
            className="w-full resize-y rounded-xl border border-[#e5e2d9] bg-[#faf9f6] px-4 py-3 text-sm text-[#173f35] outline-none focus:border-[#bd9b62]"
          />
        </label>

        {form.image_url && (
          <img
            src={form.image_url}
            alt="Hotel preview"
            className="h-40 w-full rounded-2xl object-cover sm:w-72"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        )}

        <div className="flex flex-wrap gap-3 border-t border-[#eeece5] pt-5">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[#173f35] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#102f28] disabled:opacity-50"
          >
            {saving
              ? 'Saving...'
              : editingId
                ? 'Update hotel ↗'
                : 'Add hotel ↗'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-full border border-[#e5e2d9] px-7 py-3 text-sm font-semibold text-[#173f35] hover:bg-[#faf9f6]"
            >
              Cancel edit
            </button>
          )}
        </div>
      </form>

      {/* ERROR */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* LOADING */}
      {loading && (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-48 animate-pulse rounded-3xl bg-[#e7eee8]"
            />
          ))}
        </div>
      )}

      {/* EMPTY */}
      {!loading && !error && hotels.length === 0 && (
        <div className="rounded-3xl border border-[#e8e5dc] bg-white p-12 text-center">
          <h3 className="font-display text-2xl text-[#173f35]">
            No hotels yet.
          </h3>
          <p className="mt-2 text-sm text-gray-400">
            Add your first property using the form above.
          </p>
        </div>
      )}

      {/* HOTEL CARDS */}
      {!loading && hotels.length > 0 && (
        <div className="space-y-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a18b60]">
              Your portfolio
            </p>
            <h3 className="mt-1 font-display text-2xl text-[#173f35]">
              Listed properties
            </h3>
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            {hotels.map((hotel) => (
              <article
                key={hotel.id}
                className="overflow-hidden rounded-3xl border border-[#e8e5dc] bg-white shadow-[0_8px_30px_rgba(25,50,40,0.035)]"
              >
                {hotel.image_url ? (
                  <img
                    src={hotel.image_url}
                    alt={hotel.name}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-36 items-center justify-center bg-[#e7eee8] font-display text-2xl text-[#173f35]">
                    StayEasy
                  </div>
                )}

                <div className="space-y-5 p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a18b60]">
                        Property #{hotel.id}
                      </p>

                      <h4 className="mt-1 font-display text-2xl text-[#173f35]">
                        {hotel.name}
                      </h4>

                      <p className="mt-1 text-sm text-gray-400">
                        {hotel.city}
                        {hotel.address ? ` · ${hotel.address}` : ''}
                      </p>
                    </div>

                    <span className="rounded-full bg-[#e7eee8] px-3 py-2 text-xs font-semibold text-[#173f35]">
                      {hotel.room_count ?? 0} room types
                    </span>
                  </div>

                  {hotel.description && (
                    <p className="line-clamp-2 text-sm leading-6 text-gray-500">
                      {hotel.description}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2 border-t border-[#eeece5] pt-5">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenRoomsId(
                          openRoomsId === hotel.id ? null : hotel.id
                        )
                      }
                      className="rounded-full bg-[#173f35] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#102f28]"
                    >
                      {openRoomsId === hotel.id ? 'Hide rooms ↑' : 'Manage rooms ↗'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEdit(hotel)}
                      className="rounded-full border border-[#e5e2d9] px-5 py-2.5 text-xs font-semibold text-[#173f35] hover:bg-[#faf9f6]"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(hotel)}
                      className="rounded-full border border-red-200 px-5 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>

                  {openRoomsId === hotel.id && (
                    <div className="border-t border-[#eeece5] pt-5">
                      <AdminRooms
                        hotelId={hotel.id}
                        onChange={loadHotels}
                      />
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
