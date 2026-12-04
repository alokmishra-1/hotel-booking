import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/date';

function HotelCard({ hotel }) {
  return (
    <Link to={`/hotels/${hotel.id}`} className="hotel-card">
      {hotel.image_url ? (
        <img
          src={hotel.image_url}
          alt={hotel.name}
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />
      ) : null}
      <div className="hotel-card-body">
        <h3>{hotel.name}</h3>
        <p className="muted">{hotel.city}</p>
        <p className="price">
          {formatPrice(hotel.starting_price)} <span className="muted">/ night onwards</span>
        </p>
      </div>
    </Link>
  );
}

export default HotelCard