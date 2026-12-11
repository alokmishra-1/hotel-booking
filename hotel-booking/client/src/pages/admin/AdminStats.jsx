
import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { formatPrice } from '../../utils/date';

export default function AdminStats() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/stats')
      .then(({ data }) => setStats(data))
      .catch((err) => {
        setError(
          err.response?.data?.message || 'Stats load nahi hue'
        );
      });
  }, []);

  // Loading state
  if (!stats && !error) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div
            key={item}
            className="h-36 animate-pulse rounded-3xl bg-[#e7eee8]"
          />
        ))}
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-7">
        <p className="text-sm font-semibold text-red-700">
          Unable to load dashboard statistics
        </p>
        <p className="mt-2 text-sm text-red-600">{error}</p>
      </div>
    );
  }

  const cards = [
    {
      label: 'Total revenue',
      value: formatPrice(stats.revenue),
      description: 'From confirmed bookings',
      symbol: '₹',
      featured: true,
    },
    {
      label: 'Confirmed bookings',
      value: stats.confirmed_bookings,
      description: 'Successfully confirmed',
      symbol: '✓',
      color: 'green',
    },
    {
      label: 'Cancelled bookings',
      value: stats.cancelled_bookings,
      description: 'Cancelled reservations',
      symbol: '×',
      color: 'red',
    },
    {
      label: 'Total hotels',
      value: stats.total_hotels,
      description: 'Properties listed',
      symbol: '⌂',
    },
    {
      label: 'Total rooms',
      value: stats.total_rooms,
      description: 'Rooms across properties',
      symbol: '▤',
    },
    {
      label: 'Total users',
      value: stats.total_users,
      description: 'Registered user accounts',
      symbol: '◎',
    },
  ];

  return (
    <section className="space-y-8">

      {/* SECTION INTRO */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a18b60]">
            Business at a glance
          </p>

          <h2 className="font-display text-3xl text-[#173f35] sm:text-4xl">
            Performance overview.
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            A snapshot of your StayEasy platform.
          </p>
        </div>

        <span className="rounded-full bg-[#e7eee8] px-4 py-2 text-xs font-semibold text-[#173f35]">
          Live dashboard data
        </span>
      </div>

      {/* STATISTICS GRID */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

        {cards.map((card) => (
          <article
            key={card.label}
            className={`group relative overflow-hidden rounded-3xl border p-6 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(25,50,40,0.09)] sm:p-7 ${
              card.featured
                ? 'border-[#173f35] bg-[#173f35] text-white'
                : 'border-[#e8e5dc] bg-white text-[#173f35] shadow-[0_8px_30px_rgba(25,50,40,0.035)]'
            }`}
          >
            {card.featured && (
              <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full border border-white/10" />
            )}

            <div className="relative flex items-start justify-between">
              <div>
                <p
                  className={`text-xs font-medium ${
                    card.featured ? 'text-white/65' : 'text-gray-400'
                  }`}
                >
                  {card.label}
                </p>

                <h3
                  className={`mt-5 break-words font-display text-4xl ${
                    card.featured ? 'text-white sm:text-5xl' : 'text-[#173f35]'
                  }`}
                >
                  {card.value}
                </h3>

                <p
                  className={`mt-3 text-xs ${
                    card.featured ? 'text-white/55' : 'text-gray-400'
                  }`}
                >
                  {card.description}
                </p>
              </div>

              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl ${
                  card.featured
                    ? 'border border-white/20 bg-white/10 text-[#e4d1a7]'
                    : card.color === 'green'
                      ? 'bg-[#e7eee8] text-[#173f35]'
                      : card.color === 'red'
                        ? 'bg-red-50 text-red-500'
                        : 'bg-[#f2eee4] text-[#a18b60]'
                }`}
              >
                {card.symbol}
              </div>
            </div>

            <div
              className={`mt-7 h-px ${
                card.featured ? 'bg-white/15' : 'bg-[#eeece5]'
              }`}
            />
          </article>
        ))}

      </div>

      {/* FOOTNOTE */}
      <div className="rounded-2xl border border-[#e8e5dc] bg-white px-6 py-5">
        <p className="text-xs leading-6 text-gray-500">
          <span className="font-semibold text-[#173f35]">
            Dashboard note:
          </span>{' '}
          Revenue is calculated from confirmed bookings. Statistics are
          fetched directly from your StayEasy backend.
        </p>
      </div>

    </section>
  );
}
