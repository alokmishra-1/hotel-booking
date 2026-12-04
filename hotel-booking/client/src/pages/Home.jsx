import { useEffect, useState } from 'react';
import api from '../api/axios.js';
import HotelCard from '../components/HotelCard.jsx';

const EMPTY = { city: '', minPrice: '', maxPrice: '', guests: '', sort: 'newest' };

function Home() {
  const [form, setForm] = useState(EMPTY);       // jo user type kar raha hai
  const [filters, setFilters] = useState(EMPTY); // jo actually search mein laga hai
  const [page, setPage] = useState(1);

  const [data, setData] = useState({ hotels: [], total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const fetchHotels = async () => {
      setLoading(true);
      setError('');

      // Khaali values hata do
      const params = Object.fromEntries(
        Object.entries({ ...filters, page, limit: 6 }).filter(([, v]) => v !== '')
      );

      try {
        const res = await api.get('/hotel', { params });
        if (!cancelled) setData(res.data);
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.message || 'Hotels load nahi ho paye');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchHotels();
    return () => { cancelled = true; };
  }, [filters, page]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setFilters(form);
  };

  const handleReset = () => {
    setForm(EMPTY);
    setFilters(EMPTY);
    setPage(1);
  };

  return (
    <div className="container">
      <h1>Find your perfect stay</h1>

      <form className="filters" onSubmit={handleSearch}>
        <input name="city" placeholder="City" value={form.city} onChange={handleChange} />
        <input name="minPrice" type="number" min="0" placeholder="Min price" value={form.minPrice} onChange={handleChange} />
        <input name="maxPrice" type="number" min="0" placeholder="Max price" value={form.maxPrice} onChange={handleChange} />
        <input name="guests" type="number" min="1" placeholder="Guests" value={form.guests} onChange={handleChange} />
        <select name="sort" value={form.sort} onChange={handleChange}>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="name">Name</option>
        </select>
        <button type="submit" className="btn-primary">Search</button>
        <button type="button" className="btn-outline" onClick={handleReset}>Reset</button>
      </form>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}

      {!loading && !error && data.hotels.length === 0 && (
        <p className="muted">Koi hotel nahi mila. Filters badal ke dekho.</p>
      )}

      <div className="hotel-grid">
        {data.hotels.map((h) => (
          <HotelCard key={h.id} hotel={h} />
        ))}
      </div>

      {data.totalPages > 1 && (
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
          <span>Page {page} of {data.totalPages}</span>
          <button disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}

export default Home