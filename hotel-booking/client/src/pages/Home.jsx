import { useEffect, useState } from 'react';
import api from '../api/axios.js';
import HotelCard from '../components/HotelCard.jsx';

const EMPTY = { city: '', minPrice: '', maxPrice: '', guests: '', sort: 'newest' };

function Home() {
  const [form, setForm] = useState(EMPTY);
  const [filters, setFilters] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ hotels: [], total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const fetchHotels = async () => {
      setLoading(true);
      setError('');
      const params = Object.fromEntries(
        Object.entries({ ...filters, page, limit: 6 }).filter(([, value]) => value !== '')
      );
      try {
           const res = await api.get('/hotel', { params }); 
           if (!cancelled) setData(res.data);
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.message || 'We could not load stays right now. Please try again.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchHotels();
    return () => { cancelled = true; };
  }, [filters, page]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSearch = (e) => { e.preventDefault(); setPage(1); setFilters(form); };
  const handleReset = () => { setForm(EMPTY); setFilters(EMPTY); setPage(1); };

  return (
    <main className="overflow-hidden">
      <section className="relative isolate min-h-[610px] bg-[#173f35]">
        <div className="absolute inset-0 -z-10">
          <img src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=2200&q=90" alt="Beautiful resort beside a pool" className="h-full w-full object-cover opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#102f28]/95 via-[#173f35]/70 to-[#173f35]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#102f28]/65 via-transparent to-[#102f28]/10" />
        </div>

        <div className="mx-auto flex min-h-[610px] max-w-7xl flex-col justify-center px-5 pb-28 pt-20 lg:px-8">
          <div className="max-w-3xl">
            <p className="mb-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#e2c99b]"><span className="h-px w-9 bg-[#c6a56d]" /> Thoughtful stays. Beautiful journeys.</p>
            <h1 className="font-display text-6xl font-medium leading-[0.98] tracking-tight text-white sm:text-7xl lg:text-[88px]">Find a place<br /><span className="italic text-[#e5d3b1]">to belong.</span></h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-white/75 sm:text-lg">Discover considered spaces, welcoming hospitality and stays worth travelling for.</p>
            <a href="#stays" className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#f4efe4] px-7 py-4 text-sm font-semibold text-forest no-underline transition hover:bg-white">Explore our stays <span className="text-lg">↘</span></a>
          </div>
          <div className="absolute bottom-7 right-8 hidden text-right text-[10px] font-medium uppercase tracking-[0.25em] text-white/60 lg:block">Curated comfort · Since day one</div>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-16 max-w-7xl px-5 lg:px-8">
        <form onSubmit={handleSearch} className="grid gap-3 rounded-[1.4rem] border border-[#e9e5d9] bg-[#fffefa] p-4 shadow-[0_20px_55px_rgba(20,43,32,0.13)] sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_0.8fr_1fr_auto] lg:items-end lg:gap-4 lg:p-6">
          <label className="block">
            <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#858b80]">Destination</span>
            <input name="city" placeholder="Where are you going?" value={form.city} onChange={handleChange} className="w-full border-0 border-b border-[#e5e2d8] bg-transparent px-0 py-2.5 text-sm text-[#26382f] outline-none placeholder:text-[#a5a69d] focus:border-forest" />
          </label>
          <label className="block">
            <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#858b80]">Min. budget</span>
            <input name="minPrice" type="number" min="0" placeholder="₹ Minimum" value={form.minPrice} onChange={handleChange} className="w-full border-0 border-b border-[#e5e2d8] bg-transparent px-0 py-2.5 text-sm outline-none placeholder:text-[#a5a69d] focus:border-forest" />
          </label>
          <label className="block">
            <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#858b80]">Max. budget</span>
            <input name="maxPrice" type="number" min="0" placeholder="₹ Maximum" value={form.maxPrice} onChange={handleChange} className="w-full border-0 border-b border-[#e5e2d8] bg-transparent px-0 py-2.5 text-sm outline-none placeholder:text-[#a5a69d] focus:border-forest" />
          </label>
          <label className="block">
            <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#858b80]">Guests</span>
            <input name="guests" type="number" min="1" placeholder="2 guests" value={form.guests} onChange={handleChange} className="w-full border-0 border-b border-[#e5e2d8] bg-transparent px-0 py-2.5 text-sm outline-none placeholder:text-[#a5a69d] focus:border-forest" />
          </label>
          <label className="block">
            <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#858b80]">Sort by</span>
            <select name="sort" value={form.sort} onChange={handleChange} className="w-full border-0 border-b border-[#e5e2d8] bg-transparent px-0 py-2.5 text-sm text-[#26382f] outline-none focus:border-forest">
              <option value="newest">Recommended</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="name">Name</option>
            </select>
          </label>
          <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
            <button type="submit" className="min-h-11 flex-1 rounded-full bg-forest px-6 text-sm font-semibold text-white transition hover:bg-forest-dark">Search stays ↗</button>
            <button type="button" onClick={handleReset} aria-label="Reset filters" className="rounded-full border border-[#dfe2d8] px-4 text-sm text-forest transition hover:bg-sage">↺</button>
          </div>
        </form>
      </section>

      <section id="stays" className="mx-auto max-w-7xl px-5 pb-24 pt-24 lg:px-8">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#a18454]">A little more extraordinary</p>
            <h2 className="font-display text-5xl font-medium tracking-tight text-[#24372e] sm:text-6xl">Stays worth <span className="italic text-[#9a8055]">remembering.</span></h2>
            <p className="mt-3 text-sm text-[#81877e]">Handpicked spaces for your next memorable escape.</p>
          </div>
          <p className="text-sm text-[#858b80]">{data.total ? `${data.total} places to discover` : 'Find your next favourite place'}</p>
        </div>

        {error && <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>}
        {loading && <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-[390px] animate-pulse rounded-[1.35rem] bg-[#eae9e1]" />)}</div>}
        {!loading && !error && data.hotels.length === 0 && <div className="rounded-3xl border border-dashed border-[#d8d9cf] bg-white/60 px-6 py-16 text-center"><p className="font-display text-3xl text-forest">No stays found just yet</p><p className="mt-2 text-sm text-[#858b80]">Try another destination or adjust your filters.</p><button onClick={handleReset} className="mt-5 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white">Clear filters</button></div>}

        {!loading && data.hotels.length > 0 && <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.hotels.map((hotel) => <HotelCard key={hotel.id} hotel={hotel} />)}</div>}

        {data.totalPages > 1 && <div className="mt-12 flex items-center justify-center gap-5"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-full border border-[#d9ddd4] px-5 py-2.5 text-sm font-semibold text-forest transition hover:bg-sage disabled:opacity-40">← Previous</button><span className="text-sm text-[#858b80]">Page <strong className="text-forest">{page}</strong> of {data.totalPages}</span><button disabled={page >= data.totalPages} onClick={() => setPage(page + 1)} className="rounded-full border border-[#d9ddd4] px-5 py-2.5 text-sm font-semibold text-forest transition hover:bg-sage disabled:opacity-40">Next →</button></div>}
      </section>

      <section className="bg-[#e9eee7]">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-16 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#9a8055]">The StayEasy feeling</p><h2 className="font-display text-4xl text-forest sm:text-5xl">Come as you are.<br /><span className="italic">Leave inspired.</span></h2></div>
          <a href="#stays" className="inline-flex w-fit items-center gap-3 rounded-full bg-forest px-7 py-4 text-sm font-semibold text-white no-underline transition hover:bg-forest-dark">Find your stay <span>↗</span></a>
        </div>
      </section>
      <footer className="bg-[#102f28] px-5 py-8 text-center text-xs tracking-wide text-white/60">© {new Date().getFullYear()} StayEasy. Make room for better journeys.</footer>
    </main>
  );
}

export default Home;
