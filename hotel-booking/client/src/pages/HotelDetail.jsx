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

  const [availability, setAvailability] = useState({}); // roomId -> availability data
  const [refreshKey, setRefreshKey] = useState(0);
  const [bookingRoomId, setBookingRoomId] = useState(null);
  const [bookingError, setBookingError] = useState('');

  // 1. Hotel + rooms load karo
  useEffect(() => {
    let cancelled = false;

    const fetchHotel = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/hotels/${id}`);
        if (!cancelled) setHotel(data);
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
    return () => { cancelled = true; };
  }, [id]);

  // 2. Dates badalne par har room ki availability dobara lo
  useEffect(() => {
    if (!hotel || hotel.rooms.length === 0) return;
    let cancelled = false;

    const loadAvailability = async () => {
      const entries = await Promise.all(
        hotel.rooms.map(async (room) => {
          try {
            const { data } = await api.get(`/rooms/${room.id}/availability`, {
              params: { checkIn, checkOut },
            });
            return [room.id, data];
          } catch {
            return [room.id, null];
          }
        })
      );
      if (!cancelled) setAvailability(Object.fromEntries(entries));
    };

    loadAvailability();
    return () => { cancelled = true; };
  }, [hotel, checkIn, checkOut, refreshKey]);

  const handleCheckInChange = (value) => {
    setCheckIn(value);
    // checkOut hamesha checkIn se baad hona chahiye
    if (checkOut <= value) setCheckOut(addDays(value, 1));
  };

  const handleBook = async (room) => {
    if (!user) {
      return navigate('/login', { state: { from: location } });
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
      setBookingError(err.response?.data?.message || 'Booking fail ho gayi');
      setRefreshKey((k) => k + 1); // availability dobara check karo
    } finally {
      setBookingRoomId(null);
    }
  };

  if (loading) return <div className="container"><p className="muted">Loading...</p></div>;
  if (error) return <div className="container"><p className="error">{error}</p></div>;

  return (
    <div className="container">
      <div className="detail-header">
        {hotel.image_url && (
          <img
            className="detail-image"
            src={hotel.image_url}
            alt={hotel.name}
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
        )}
        <h1>{hotel.name}</h1>
        <p className="muted">{hotel.city}{hotel.address ? ` • ${hotel.address}` : ''}</p>
        {hotel.description && <p>{hotel.description}</p>}
      </div>

      <h2>Book a room</h2>

      <div className="filters">
        <label>
          Check-in
          <input type="date" value={checkIn} min={todayStr()} onChange={(e) => handleCheckInChange(e.target.value)} />
        </label>
        <label>
          Check-out
          <input type="date" value={checkOut} min={addDays(checkIn, 1)} onChange={(e) => setCheckOut(e.target.value)} />
        </label>
        <label>
          Guests
          <input type="number" min="1" value={guests} onChange={(e) => setGuests(e.target.value)} />
        </label>
      </div>

      {bookingError && <p className="error">{bookingError}</p>}

      {hotel.rooms.length === 0 && <p className="muted">Is hotel mein abhi koi room nahi hai.</p>}

      <div className="room-list">
        {hotel.rooms.map((room) => {
          const a = availability[room.id];
          const tooManyGuests = Number(guests) > room.capacity;
          const soldOut = a && !a.is_available;
          const disabled = !a || soldOut || tooManyGuests || bookingRoomId === room.id;

          return (
            <div key={room.id} className="room-card">
              <div>
                <h3>{room.room_type}</h3>
                <p className="muted">Max {room.capacity} guests</p>
                <p className="price">{formatPrice(room.price_per_night)} <span className="muted">/ night</span></p>
              </div>

              <div className="room-right">
                {!a && <p className="muted">Checking...</p>}
                {a && a.is_available && (
                  <>
                    <p>{a.available_rooms} room(s) left</p>
                    <p><strong>{formatPrice(a.total_price)}</strong> for {a.nights} night(s)</p>
                  </>
                )}
                {soldOut && <p className="error-text">Sold out for these dates</p>}
                {tooManyGuests && <p className="error-text">Max {room.capacity} guests allowed</p>}

                <button className="btn-primary" disabled={disabled} onClick={() => handleBook(room)}>
                  {bookingRoomId === room.id ? 'Booking...' : user ? 'Book now' : 'Login to book'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}