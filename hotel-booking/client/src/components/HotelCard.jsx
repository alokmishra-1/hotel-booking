import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/date';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=85';

function HotelCard({ hotel }) {
  return (
    <article className="group overflow-hidden rounded-[1.35rem] border border-[#ebe8df] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(28,55,43,0.10)]">
      <Link to={`/hotel/${hotel.id}`} className="block text-inherit no-underline">
        <div className="relative h-60 overflow-hidden bg-[#e8e9df]">
          <img
            src={hotel.image_url || FALLBACK_IMAGE}
            alt={hotel.name}
            loading="lazy"
            onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
          <span className="absolute left-4 top-4 rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-forest backdrop-blur">Guest favourite</span>
          <span className="absolute bottom-4 right-4 rounded-full bg-[#173f35]/90 px-3 py-1.5 text-xs font-medium text-white">Exceptional stays</span>
        </div>
        <div className="p-5">
          <div className="mb-2 flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-[25px] font-semibold leading-tight text-[#24372e]">{hotel.name}</h3>
              <p className="mt-1 text-sm text-[#788078]">⌖ {hotel.city}{hotel.address ? ` · ${hotel.address}` : ''}</p>
            </div>
            <span className="mt-1 shrink-0 text-sm font-semibold text-[#9a8055]">✦ 4.9</span>
          </div>
          <div className="mt-5 flex items-end justify-between border-t border-[#efede6] pt-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#96988e]">Starting from</p>
              <p className="mt-1 text-lg font-semibold text-forest">{formatPrice(hotel.starting_price)} <span className="text-xs font-normal text-[#858b83]">/ night</span></p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-full border border-[#dfe5dc] text-lg text-forest transition group-hover:border-forest group-hover:bg-forest group-hover:text-white">↗</span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export default HotelCard;
