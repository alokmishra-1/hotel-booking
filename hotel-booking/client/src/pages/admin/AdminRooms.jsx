
import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { formatPrice } from '../../utils/date';

const EMPTY = {
  room_type: '',
  price_per_night: '',
  total_room: 1,
  capacity: 2,
};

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

      // Backend getHotelId returns "room", not "rooms".
      setRooms(
        Array.isArray(data.room)
          ? data.room
          : Array.isArray(data.rooms)
            ? data.rooms
            : []
      );

      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Rooms load nahi hue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadRooms();
  }, [hotelId]);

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

    const payload = {
      room_type: form.room_type.trim(),
      price_per_night: Number(form.price_per_night),
      total_room: Number(form.total_room),
      capacity: Number(form.capacity),
    };

    if (!payload.room_type) {
      return setError('Room type likho');
    }

    if (
      !Number.isFinite(payload.price_per_night) ||
      !Number.isInteger(payload.total_room) ||
      !Number.isInteger(payload.capacity) ||
      payload.price_per_night <= 0 ||
      payload.total_room <= 0 ||
      payload.capacity <= 0
    ) {
      return setError(
        'Price, total rooms aur capacity valid positive numbers hone chahiye'
      );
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
      room_type: room.room_type || '',
      price_per_night: room.price_per_night ?? '',
      total_room: room.total_room ?? room.total_rooms ?? 1,
      capacity: room.capacity ?? 2,
    });
  };

  const handleDelete = async (room) => {
    const ok = window.confirm(
      `"${room.room_type}" delete karna hai? Uski related bookings bhi delete ho sakti hain.`
    );

    if (!ok) return;

    setError('');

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
    <section className="space-y-5">

      {/* ROOM HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a18b60]">
            Accommodation
          </p>
          <h4 className="mt-1 font-display text-2xl text-[#173f35]">
            Room management.
          </h4>
        </div>

        <span className="rounded-full bg-[#e7eee8] px-3 py-2 text-xs font-semibold text-[#173f35]">
          {rooms.length} room types
        </span>
      </div>

      {/* ERROR */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* LOADING */}
      {loading && (
        <div className="h-24 animate-pulse rounded-2xl bg-[#e7eee8]" />
      )}

      {/* ROOM LIST */}
      {!loading && rooms.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#d9dfd8] bg-[#faf9f6] p-7 text-center">
          <p className="font-display text-xl text-[#173f35]">
            No rooms added yet.
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Use the form below to add the first room type.
          </p>
        </div>
      )}

      {!loading && rooms.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-[#e8e5dc]">
          <table className="w-full min-w-[620px] text-left">
            <thead className="bg-[#faf9f6]">
              <tr>
                {['Room type', 'Price / night', 'Total rooms', 'Capacity', 'Actions'].map((heading) => (
                  <th
                    key={heading}
                    className="px-4 py-4 text-[10px] font-semibold uppercase tracking-wider text-gray-400"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rooms.map((room) => (
                <tr
                  key={room.id}
                  className="border-t border-[#eeece5] hover:bg-[#faf9f6]"
                >
                  <td className="px-4 py-4 text-sm font-semibold text-[#173f35]">
                    {room.room_type}
                  </td>

                  <td className="px-4 py-4 text-sm font-semibold text-[#173f35]">
                    {formatPrice(room.price_per_night)}
                  </td>

                  <td className="px-4 py-4 text-sm text-gray-500">
                    {room.total_room ?? room.total_rooms}
                  </td>

                  <td className="px-4 py-4 text-sm text-gray-500">
                    {room.capacity} guests
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(room)}
                        className="rounded-lg border border-[#e5e2d9] px-3 py-2 text-xs font-semibold text-[#173f35] hover:bg-[#e7eee8]"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(room)}
                        className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ROOM FORM */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-[#e8e5dc] bg-[#faf9f6] p-5"
      >
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a18b60]">
            {editingId ? 'Edit accommodation' : 'Add accommodation'}
          </p>
          <h5 className="mt-1 font-display text-xl text-[#173f35]">
            {editingId ? 'Update room details.' : 'Create a room type.'}
          </h5>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-gray-500">Room type</span>
            <input
              name="room_type"
              placeholder="e.g. Deluxe"
              value={form.room_type}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-[#e5e2d9] bg-white px-3 py-3 text-sm text-[#173f35] outline-none focus:border-[#bd9b62]"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-gray-500">Price per night (₹)</span>
            <input
              name="price_per_night"
              type="number"
              min="1"
              step="0.01"
              placeholder="3500"
              value={form.price_per_night}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-[#e5e2d9] bg-white px-3 py-3 text-sm text-[#173f35] outline-none focus:border-[#bd9b62]"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-gray-500">Total rooms</span>
            <input
              name="total_room"
              type="number"
              min="1"
              step="1"
              value={form.total_room}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-[#e5e2d9] bg-white px-3 py-3 text-sm text-[#173f35] outline-none focus:border-[#bd9b62]"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-gray-500">Guest capacity</span>
            <input
              name="capacity"
              type="number"
              min="1"
              step="1"
              value={form.capacity}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-[#e5e2d9] bg-white px-3 py-3 text-sm text-[#173f35] outline-none focus:border-[#bd9b62]"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[#173f35] px-6 py-3 text-xs font-semibold text-white hover:bg-[#102f28] disabled:opacity-50"
          >
            {saving
              ? 'Saving...'
              : editingId
                ? 'Update room ↗'
                : 'Add room ↗'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-full border border-[#e5e2d9] px-6 py-3 text-xs font-semibold text-[#173f35] hover:bg-white"
            >
              Cancel edit
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
