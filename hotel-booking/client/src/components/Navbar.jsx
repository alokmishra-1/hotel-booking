import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#e9e6dc] bg-[#fbfaf6]/95 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <Link to="/" onClick={closeMenu} className="group flex items-center gap-3 no-underline">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-forest text-lg text-white transition group-hover:bg-forest-dark">S</span>
          <span>
            <span className="block font-display text-[27px] font-semibold leading-none tracking-tight text-forest">StayEasy</span>
            <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.28em] text-[#9a8055]">Stay somewhere special</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <a href="/#stays" className="text-sm text-[#53615a] transition hover:text-forest">Explore stays</a>
          {user && <Link to="/my-bookings" className="text-sm text-[#53615a] transition hover:text-forest">My bookings</Link>}
          {user?.role === 'admin' && <Link to="/admin" className="text-sm text-[#53615a] transition hover:text-forest">Dashboard</Link>}
          {user ? (
            <div className="flex items-center gap-4">
              <span className="text-sm text-[#66736c]">Hello, <strong className="font-semibold text-forest">{user.name}</strong></span>
              <button onClick={handleLogout} className="rounded-full border border-[#d8d9cf] px-5 py-2.5 text-sm font-semibold text-forest transition hover:border-forest hover:bg-sage">Log out</button>
            </div>
          ) : (
            <div className="flex items-center gap-5">
              <Link to="/login" className="text-sm font-semibold text-forest transition hover:text-[#9a8055]">Log in</Link>
              <Link to="/register" className="rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white no-underline shadow-sm transition hover:-translate-y-0.5 hover:bg-forest-dark">Create account <span aria-hidden="true">↗</span></Link>
            </div>
          )}
        </div>

        <button type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="grid h-10 w-10 place-items-center rounded-full border border-[#dedbd1] text-xl text-forest md:hidden">
          {menuOpen ? '×' : '☰'}
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-[#e9e6dc] bg-[#fbfaf6] px-5 py-5 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-4">
            <a href="/#stays" onClick={closeMenu} className="text-sm text-forest">Explore stays</a>
            {user ? <>
              <Link onClick={closeMenu} to="/my-bookings" className="text-sm text-forest">My bookings</Link>
              {user.role === 'admin' && <Link onClick={closeMenu} to="/admin" className="text-sm text-forest">Dashboard</Link>}
              <button onClick={handleLogout} className="w-fit rounded-full border border-[#d8d9cf] px-5 py-2 text-sm font-semibold text-forest">Log out</button>
            </> : <>
              <Link onClick={closeMenu} to="/login" className="text-sm text-forest">Log in</Link>
              <Link onClick={closeMenu} to="/register" className="w-fit rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white">Create account</Link>
            </>}
          </div>
        </div>
      )}
    </header>
  );
}
