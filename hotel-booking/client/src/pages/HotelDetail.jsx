
import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { todayStr, addDays, formatPrice } from '../utils/date';

export default function HotelDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [checkIn, setCheckIn] = useState(todayStr());
  const [checkOut, setCheckOut] = useState(addDays(todayStr(), 1));
  const [guests, setGuests] = useState(1);

  const [availability, setAvailability] = useState({});
  const [refreshKey, setRefreshKey] = useState(0);
  const [bookingRoomId, setBookingRoomId] = useState(null);
  const [bookingError, setBookingError] = useState('');

  // Fetch hotel details
  useEffect(() => {
    let cancelled = false;

    const fetchHotel = async () => {
      setLoading(true);
      setError('');

      try {
        const { data } = await api.get(`/hotel/${id}`);

        const formattedHotel = {
          ...data,
          rooms: Array.isArray(data.room)
            ? data.room
            : Array.isArray(data.rooms)
              ? data.rooms
              : [],
        };

        if (!cancelled) setHotel(formattedHotel);
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.status === 404
              ? 'Hotel nahi mila'
              : err.response?.data?.message || 'Hotel load nahi ho paya'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchHotel();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Fetch room availability whenever dates change
  useEffect(() => {
    if (!hotel || hotel.rooms.length === 0) return;

    let cancelled = false;

    const loadAvailability = async () => {
      const entries = await Promise.all(
        hotel.rooms.map(async (room) => {
          try {
            const { data } = await api.get(
              `/room/${room.id}/availability`,
              {
                params: { checkIn, checkOut },
              }
            );

            return [room.id, data];
          } catch {
            return [room.id, null];
          }
        })
      );

      if (!cancelled) {
        setAvailability(Object.fromEntries(entries));
      }
    };

    loadAvailability();

    return () => {
      cancelled = true;
    };
  }, [hotel, checkIn, checkOut, refreshKey]);

  const handleCheckInChange = (value) => {
    setCheckIn(value);

    if (checkOut <= value) {
      setCheckOut(addDays(value, 1));
    }
  };

  const handleBook = async (room) => {
    if (!user) {
      return navigate('/login', {
        state: { from: location },
      });
    }

    setBookingError('');
    setBookingRoomId(room.id);

    try {
      await api.post('/bookings', {
        room_id: room.id,
        check_in: checkIn,
        check_out: checkOut,
        guests: Number(guests),
      });

      navigate('/my-bookings');
    } catch (err) {
      setBookingError(
        err.response?.data?.message || 'Booking fail ho gayi'
      );

      setRefreshKey((key) => key + 1);
    } finally {
      setBookingRoomId(null);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f7f2] px-5 py-24">
        <div className="mx-auto max-w-6xl animate-pulse space-y-6">
          <div className="h-[420px] rounded-3xl bg-[#e7eee8]" />
          <div className="h-10 w-1/3 rounded bg-[#e7eee8]" />
          <div className="h-32 rounded-2xl bg-[#e7eee8]" />
        </div>
      </div>
    );
  }

  // Error state
  if (error || !hotel) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#f8f7f2] px-5">
        <div className="max-w-md text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#bd9b62]">
            StayEasy
          </p>

          <h1 className="font-display text-4xl text-[#173f35]">
            Something went wrong
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            {error || 'Hotel details are unavailable.'}
          </p>

          <button
            onClick={() => navigate('/')}
            className="mt-7 rounded-full bg-[#173f35] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#102f28]"
          >
            Back to stays
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f7f2] pb-20 text-[#243b32]">

      {/* HOTEL HERO */}
      <section className="mx-auto max-w-6xl px-5 pb-10 pt-8 lg:px-8">

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => navigate(-1)}
            className="text-sm text-gray-500 transition hover:text-[#173f35]"
          >
            ← Back to stays
          </button>

          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#a18b60]">
            Thoughtful stays · Beautiful journeys
          </p>
        </div>

        <div className="relative h-[300px] overflow-hidden rounded-3xl bg-[#dfe6df] sm:h-[420px] lg:h-[500px]">
          {hotel.image_url ? (
            <img
              src={hotel.image_url}
              alt={hotel.name}
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-gray-500">
              Hotel image unavailable
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#102f28]/85 via-[#102f28]/10 to-transparent" />

          <div className="absolute bottom-0 left-0 p-6 text-white sm:p-10">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#e5d2a9]">
              Discover your next escape
            </p>

            <h1 className="font-display text-4xl leading-tight sm:text-6xl">
              {hotel.name}
            </h1>

            <p className="mt-3 text-sm text-white/80 sm:text-base">
              {hotel.city}
              {hotel.address ? ` · ${hotel.address}` : ''}
            </p>
          </div>

          <div className="absolute right-5 top-5 rounded-full border border-white/30 bg-white/90 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#173f35]">
            StaySomewhereSpecial
          </div>
        </div>

        {/* HOTEL INFORMATION */}
        <div className="flex flex-col justify-between gap-5 border-b border-[#e5e2d9] py-8 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#a18b60]">
              A place to unwind
            </p>

            <h2 className="font-display text-3xl text-[#173f35] sm:text-4xl">
              Experience something special.
            </h2>

            {hotel.description && (
              <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-500">
                {hotel.description}
              </p>
            )}
          </div>

          <div className="shrink-0 text-sm text-gray-500">
            <span className="text-[#bd9b62]">✦</span> Carefully selected stay
          </div>
        </div>
      </section>

      {/* BOOKING SECTION */}
      <section className="mx-auto max-w-6xl px-5 lg:px-8">

        <div className="mb-7">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#a18b60]">
            Your stay, your way
          </p>

          <h2 className="font-display text-4xl text-[#173f35] sm:text-5xl">
            Reserve your room.
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Choose your dates and find the perfect room for your stay.
          </p>
        </div>

        {/* DATE AND GUEST SELECTOR */}
        <div className="mb-10 grid gap-5 rounded-3xl border border-[#e8e5dc] bg-white p-5 shadow-[0_15px_50px_rgba(25,50,40,0.05)] sm:grid-cols-3 sm:p-7">

          <label className="block">
            <span className="mb-3 block text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400">
              Check-in
            </span>

            <input
              type="date"
              value={checkIn}
              min={todayStr()}
              onChange={(e) => handleCheckInChange(e.target.value)}
              className="w-full border-b border-[#deded5] bg-transparent pb-3 text-sm text-[#173f35] outline-none focus:border-[#bd9b62]"
            />
          </label>

          <label className="block">
            <span className="mb-3 block text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400">
              Check-out
            </span>

            <input
              type="date"
              value={checkOut}
              min={addDays(checkIn, 1)}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full border-b border-[#deded5] bg-transparent pb-3 text-sm text-[#173f35] outline-none focus:border-[#bd9b62]"
            />
          </label>

          <label className="block">
            <span className="mb-3 block text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400">
              Guests
            </span>

            <input
              type="number"
              min="1"
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="w-full border-b border-[#deded5] bg-transparent pb-3 text-sm text-[#173f35] outline-none focus:border-[#bd9b62]"
            />
          </label>
        </div>

        {/* ROOM LIST */}
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#a18b60]">
              Find your comfort
            </p>

            <h3 className="font-display text-3xl text-[#173f35]">
              Available rooms
            </h3>
          </div>

          <p className="text-xs text-gray-400">
            {hotel.rooms.length} room type(s)
          </p>
        </div>

        {bookingError && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            {bookingError}
          </div>
        )}

        {hotel.rooms.length === 0 && (
          <div className="rounded-3xl border border-[#e8e5dc] bg-white px-6 py-14 text-center">
            <h3 className="font-display text-2xl text-[#173f35]">
              No rooms available yet
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              This hotel has no rooms listed at the moment.
            </p>
          </div>
        )}

        <div className="space-y-5">
          {hotel.rooms.map((room) => {
            const a = availability[room.id];
            const tooManyGuests = Number(guests) > Number(room.capacity);
            const soldOut = a && !a.is_available;

            const disabled =
              !a ||
              soldOut ||
              tooManyGuests ||
              Number(guests) < 1 ||
              bookingRoomId === room.id;

            return (
              <article
                key={room.id}
                className="group grid gap-6 rounded-3xl border border-[#e8e5dc] bg-white p-6 shadow-[0_10px_35px_rgba(25,50,40,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(25,50,40,0.09)] sm:grid-cols-[1fr_auto] sm:items-center sm:p-8"
              >
                <div>
                  <div className="mb-3 inline-flex rounded-full bg-[#e7eee8] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#173f35]">
                    Room selection
                  </div>

                  <h4 className="font-display text-3xl text-[#173f35]">
                    {room.room_type}
                  </h4>

                  <p className="mt-2 text-sm text-gray-500">
                    Accommodates up to {room.capacity} guests
                  </p>

                  <div className="mt-5">
                    <span className="text-xl font-semibold text-[#173f35]">
                      {formatPrice(room.price_per_night)}
                    </span>

                    <span className="ml-2 text-xs text-gray-400">
                      / night
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-start gap-3 border-t border-[#eeece5] pt-5 sm:min-w-[220px] sm:items-end sm:border-l sm:border-t-0 sm:pl-7 sm:pt-0">

                  {!a && (
                    <p className="text-xs text-gray-400">
                      Checking availability...
                    </p>
                  )}

                  {a && a.is_available && (
                    <>
                      <p className="text-sm text-[#173f35]">
                        <span className="text-[#bd9b62]">✦</span>{' '}
                        {a.available_rooms} room(s) left
                      </p>

                      <p className="text-xs text-gray-500">
                        Total for {a.nights} night(s)
                      </p>

                      <p className="text-2xl font-semibold text-[#173f35]">
                        {formatPrice(a.total_price)}
                      </p>
                    </>
                  )}

                  {soldOut && (
                    <p className="text-sm text-red-600">
                      Sold out for these dates
                    </p>
                  )}

                  {tooManyGuests && (
                    <p className="text-sm text-red-600">
                      Maximum {room.capacity} guests allowed
                    </p>
                  )}

                  <button
                    disabled={disabled}
                    onClick={() => handleBook(room)}
                    className="mt-2 w-full rounded-full bg-[#173f35] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#102f28] disabled:cursor-not-allowed disabled:bg-gray-300 sm:w-auto"
                  >
                    {bookingRoomId === room.id
                      ? 'Booking...'
                      : user
                        ? 'Reserve this room ↗'
                        : 'Login to book ↗'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* FOOTER NOTE */}
        <div className="mt-12 border-t border-[#e5e2d9] pt-7 text-center">
          <p className="font-display text-2xl italic text-[#a18b60]">
            Make room for memorable moments.
          </p>

          <p className="mt-2 text-xs text-gray-400">
            StayEasy · Stay somewhere special
          </p>
        </div>
      </section>
    </main>
  );
}
