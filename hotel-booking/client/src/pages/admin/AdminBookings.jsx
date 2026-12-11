
import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { formatDate, formatPrice } from '../../utils/date';

export default function AdminBookings() {
  const [data, setData] = useState({
    bookings: [],
    total: 0,
    totalPages: 0,
  });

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
      setError(
        err.response?.data?.message || 'Bookings load nahi hui'
      );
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
    <section className="space-y-7">

      {/* HEADER */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a18b60]">
            Reservation management
          </p>

          <h2 className="font-display text-3xl text-[#173f35] sm:text-4xl">
            All bookings.
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Manage guest reservations and booking activity.
          </p>
        </div>

        <div className="rounded-2xl border border-[#e8e5dc] bg-white px-5 py-3 shadow-sm">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-400">
            Total reservations
          </p>
          <p className="mt-1 font-display text-3xl text-[#173f35]">
            {data.total}
          </p>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#e8e5dc] bg-white p-5 shadow-[0_8px_30px_rgba(25,50,40,0.035)]">
        <div>
          <p className="text-sm font-semibold text-[#173f35]">
            Booking reservations
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Filter reservations by their current status.
          </p>
        </div>

        <label className="flex items-center gap-3">
          <span className="text-xs font-semibold text-gray-500">
            Status
          </span>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="min-w-36 rounded-xl border border-[#e5e2d9] bg-[#faf9f6] px-4 py-3 text-sm text-[#173f35] outline-none transition focus:border-[#bd9b62]"
          >
            <option value="">All bookings</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
      </div>

      {/* ERROR */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* LOADING */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-24 animate-pulse rounded-2xl bg-[#e7eee8]"
            />
          ))}
        </div>
      )}

      {/* EMPTY */}
      {!loading && !error && data.bookings.length === 0 && (
        <div className="rounded-3xl border border-[#e8e5dc] bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e7eee8] text-2xl text-[#173f35]">
            ▤
          </div>

          <h3 className="mt-5 font-display text-2xl text-[#173f35]">
            No reservations found.
          </h3>

          <p className="mt-2 text-sm text-gray-400">
            There are no bookings matching this filter.
          </p>
        </div>
      )}

      {/* BOOKINGS TABLE */}
      {!loading && !error && data.bookings.length > 0 && (
        <div className="overflow-hidden rounded-3xl border border-[#e8e5dc] bg-white shadow-[0_8px_30px_rgba(25,50,40,0.035)]">

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] border-collapse text-left">

              <thead>
                <tr className="border-b border-[#eeece5] bg-[#faf9f6]">
                  {[
                    'Booking',
                    'Guest',
                    'Hotel / Room',
                    'Stay dates',
                    'Amount',
                    'Status',
                    'Action',
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-5 py-5 text-[10px] font-semibold uppercase tracking-[0.15em] text-gray-400"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {data.bookings.map((b) => (
                  <tr
                    key={b.id}
                    className="border-b border-[#f0eee8] transition hover:bg-[#faf9f6] last:border-0"
                  >
                    {/* BOOKING ID */}
                    <td className="px-5 py-6">
                      <span className="font-semibold text-[#173f35]">
                        #{b.id}
                      </span>
                    </td>

                    {/* GUEST */}
                    <td className="px-5 py-6">
                      <p className="font-medium text-[#173f35]">
                        {b.user_name}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {b.user_email}
                      </p>
                    </td>

                    {/* HOTEL */}
                    <td className="px-5 py-6">
                      <p className="font-medium text-[#173f35]">
                        {b.hotel_name}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {b.city} · {b.room_type}
                      </p>
                    </td>

                    {/* DATES */}
                    <td className="px-5 py-6">
                      <p className="whitespace-nowrap text-sm text-[#173f35]">
                        {formatDate(b.check_in)}
                      </p>
                      <p className="mt-1 whitespace-nowrap text-xs text-gray-400">
                        to {formatDate(b.check_out)}
                      </p>
                    </td>

                    {/* AMOUNT */}
                    <td className="px-5 py-6">
                      <p className="whitespace-nowrap font-semibold text-[#173f35]">
                        {formatPrice(b.total_price)}
                      </p>
                    </td>

                    {/* STATUS */}
                    <td className="px-5 py-6">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em] ${
                          b.status === 'confirmed'
                            ? 'bg-[#e7eee8] text-[#173f35]'
                            : 'bg-red-50 text-red-600'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            b.status === 'confirmed'
                              ? 'bg-[#397b5c]'
                              : 'bg-red-500'
                          }`}
                        />
                        {b.status}
                      </span>
                    </td>

                    {/* ACTION */}
                    <td className="px-5 py-6">
                      {b.status === 'confirmed' ? (
                        <button
                          type="button"
                          disabled={cancellingId === b.id}
                          onClick={() => handleCancel(b.id)}
                          className="whitespace-nowrap rounded-xl border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-600 transition hover:border-red-500 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {cancellingId === b.id
                            ? 'Cancelling...'
                            : 'Cancel booking'}
                        </button>
                      ) : (
                        <span className="text-xs text-gray-300">
                          No action
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        </div>
      )}

      {/* PAGINATION */}
      {!loading && !error && data.totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e8e5dc] bg-white px-5 py-4">
          <p className="text-xs text-gray-400">
            Page <span className="font-semibold text-[#173f35]">{page}</span>
            {' '}of{' '}
            <span className="font-semibold text-[#173f35]">
              {data.totalPages}
            </span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-xl border border-[#e5e2d9] px-4 py-2.5 text-xs font-semibold text-[#173f35] transition hover:bg-[#e7eee8] disabled:cursor-not-allowed disabled:opacity-40"
            >
              ← Previous
            </button>

            <button
              type="button"
              disabled={page >= data.totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-xl bg-[#173f35] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#102f28] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        </div>
      )}

    </section>
  );
}
