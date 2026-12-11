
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
      setError(
        err.response?.data?.message || 'Bookings load nahi ho payi'
      );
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

  // Loading
  if (loading) {
    return (
      <main className="min-h-screen bg-[#f8f7f2] px-5 py-16">
        <div className="mx-auto max-w-5xl animate-pulse space-y-5">
          <div className="h-12 w-1/3 rounded-xl bg-[#e7eee8]" />
          <div className="h-48 rounded-3xl bg-[#e7eee8]" />
          <div className="h-48 rounded-3xl bg-[#e7eee8]" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f7f2] px-5 pb-20 pt-12 text-[#243b32]">
      <div className="mx-auto max-w-5xl">

        {/* PAGE HEADER */}
        <div className="mb-10">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#a18b60]">
            Your journey with StayEasy
          </p>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-5xl text-[#173f35] sm:text-6xl">
                My Bookings<span className="text-[#bd9b62]">.</span>
              </h1>

              <p className="mt-3 text-sm text-gray-500">
                All your stays, together in one place.
              </p>
            </div>

            <Link
              to="/"
              className="inline-flex w-fit items-center gap-2 rounded-full border border-[#d9ded6] px-6 py-3 text-sm font-medium text-[#173f35] transition hover:border-[#173f35] hover:bg-[#e7eee8]"
            >
              Explore stays ↗
            </Link>
          </div>
        </div>

        {/* BOOKING SUMMARY */}
        {!error && bookings.length > 0 && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e8e5dc] bg-white px-6 py-5">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-gray-400">
                Your reservations
              </p>

              <p className="mt-1 font-display text-3xl text-[#173f35]">
                {bookings.length} booking(s)
              </p>
            </div>

            <div className="rounded-full bg-[#e7eee8] px-4 py-2 text-xs font-semibold text-[#173f35]">
              StayEasy Guest
            </div>
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error}
            <button
              onClick={() => {
                setLoading(true);
                fetchBookings();
              }}
              className="ml-3 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!error && bookings.length === 0 && (
          <div className="rounded-3xl border border-[#e8e5dc] bg-white px-6 py-20 text-center shadow-[0_12px_40px_rgba(25,50,40,0.04)]">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#e7eee8] text-2xl text-[#173f35]">
              ✦
            </div>

            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#a18b60]">
              Your next journey awaits
            </p>

            <h2 className="font-display text-4xl text-[#173f35]">
              No bookings yet.
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
              You haven't reserved a stay yet. Explore our handpicked
              destinations and find somewhere special.
            </p>

            <Link
              to="/"
              className="mt-8 inline-flex rounded-full bg-[#173f35] px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-[#102f28]"
            >
              Discover stays ↗
            </Link>
          </div>
        )}

        {/* BOOKING CARDS */}
        {!error && bookings.length > 0 && (
          <div className="space-y-5">
            {bookings.map((b) => {
              const statusStyles = {
                confirmed: 'bg-[#e7eee8] text-[#173f35]',
                cancelled: 'bg-red-50 text-red-600',
                completed: 'bg-[#f2eee4] text-[#947747]',
              };

              return (
                <article
                  key={b.id}
                  className="rounded-3xl border border-[#e8e5dc] bg-white p-6 shadow-[0_10px_35px_rgba(25,50,40,0.035)] transition duration-300 hover:shadow-[0_16px_40px_rgba(25,50,40,0.08)] sm:p-8"
                >
                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">

                    {/* HOTEL INFORMATION */}
                    <div className="min-w-0">
                      <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a18b60]">
                        StayEasy reservation
                      </p>

                      <h2 className="font-display text-3xl text-[#173f35] sm:text-4xl">
                        <Link
                          to={`/hotel/${b.hotel_id}`}
                          className="transition hover:text-[#a18b60]"
                        >
                          {b.hotel_name}
                        </Link>
                      </h2>

                      <p className="mt-2 text-sm text-gray-500">
                        {b.city} <span className="mx-1">·</span> {b.room_type}
                      </p>
                    </div>

                    {/* BOOKING STATUS */}
                    <span
                      className={`w-fit rounded-full px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] ${
                        statusStyles[b.status] || 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>

                  <div className="my-7 border-t border-[#eeece5]" />

                  {/* BOOKING DETAILS */}
                  <div className="grid gap-6 sm:grid-cols-3">

                    <div>
                      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-400">
                        Check-in
                      </p>

                      <p className="text-sm font-medium text-[#173f35]">
                        {formatDate(b.check_in)}
                      </p>
                    </div>

                    <div>
                      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-400">
                        Check-out
                      </p>

                      <p className="text-sm font-medium text-[#173f35]">
                        {formatDate(b.check_out)}
                      </p>
                    </div>

                    <div>
                      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-400">
                        Total amount
                      </p>

                      <p className="text-xl font-semibold text-[#173f35]">
                        {formatPrice(b.total_price)}
                      </p>
                    </div>

                  </div>

                  {/* ACTIONS */}
                  {b.status === 'confirmed' && (
                    <div className="mt-7 flex justify-end border-t border-[#eeece5] pt-6">
                      <button
                        disabled={cancellingId === b.id}
                        onClick={() => handleCancel(b.id)}
                        className="rounded-full border border-red-200 px-6 py-3 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {cancellingId === b.id
                          ? 'Cancelling...'
                          : 'Cancel reservation'}
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* FOOTER */}
        <div className="mt-14 border-t border-[#e5e2d9] pt-7 text-center">
          <p className="font-display text-2xl italic text-[#a18b60]">
            Every journey deserves a beautiful stay.
          </p>

          <p className="mt-2 text-xs text-gray-400">
            StayEasy · Stay somewhere special
          </p>
        </div>

      </div>
    </main>
  );
}
