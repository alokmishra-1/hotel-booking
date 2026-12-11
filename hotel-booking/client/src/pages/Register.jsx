
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      return setError('Password kam se kam 6 characters ka hona chahiye');
    }

    setLoading(true);

    try {
      await register(form.name, form.email, form.password);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f8f7f2] lg:grid lg:grid-cols-2">

      {/* LEFT BRAND PANEL */}
      <section className="relative hidden min-h-screen overflow-hidden bg-[#173f35] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-20">

        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -left-24 h-[500px] w-[500px] rounded-full border border-white/10" />

        <Link to="/" className="relative z-10 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 font-display text-xl">
            S
          </span>

          <span>
            <span className="block font-display text-2xl">StayEasy</span>
            <span className="block text-[9px] tracking-[0.3em] text-[#d7c49d]">
              STAY SOMEWHERE SPECIAL
            </span>
          </span>
        </Link>

        <div className="relative z-10 max-w-xl">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.3em] text-[#d7c49d]">
            Begin somewhere beautiful
          </p>

          <h1 className="font-display text-6xl leading-[1.12] xl:text-7xl">
            Every great
            <br />
            journey begins
            <br />
            <span className="italic text-[#d7c49d]">somewhere.</span>
          </h1>

          <p className="mt-7 max-w-md text-sm leading-7 text-white/65">
            Create your StayEasy account and find places worth remembering.
            Your next memorable escape is just around the corner.
          </p>
        </div>

        <p className="relative z-10 text-xs tracking-wider text-white/45">
          © StayEasy · Stay somewhere special
        </p>
      </section>

      {/* REGISTER FORM */}
      <section className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-10">

        <div className="w-full max-w-md">

          <Link
            to="/"
            className="mb-12 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-[#173f35] lg:hidden"
          >
            ← Back to StayEasy
          </Link>

          <div className="mb-9">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#a18b60]">
              Your story starts here
            </p>

            <h2 className="font-display text-5xl text-[#173f35] sm:text-6xl">
              Create account<span className="text-[#bd9b62]">.</span>
            </h2>

            <p className="mt-4 text-sm leading-6 text-gray-500">
              Join StayEasy and discover your next beautiful destination.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <label className="block">
              <span className="mb-3 block text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-500">
                Full name
              </span>

              <input
                type="text"
                name="name"
                placeholder="Your full name"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
                required
                className="w-full rounded-xl border border-[#e3e1d8] bg-white px-5 py-4 text-sm text-[#173f35] outline-none transition placeholder:text-gray-400 focus:border-[#bd9b62] focus:ring-2 focus:ring-[#bd9b62]/10"
              />
            </label>

            <label className="block">
              <span className="mb-3 block text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-500">
                Email address
              </span>

              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
                className="w-full rounded-xl border border-[#e3e1d8] bg-white px-5 py-4 text-sm text-[#173f35] outline-none transition placeholder:text-gray-400 focus:border-[#bd9b62] focus:ring-2 focus:ring-[#bd9b62]/10"
              />
            </label>

            <label className="block">
              <span className="mb-3 block text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-500">
                Password
              </span>

              <input
                type="password"
                name="password"
                placeholder="At least 6 characters"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={6}
                required
                className="w-full rounded-xl border border-[#e3e1d8] bg-white px-5 py-4 text-sm text-[#173f35] outline-none transition placeholder:text-gray-400 focus:border-[#bd9b62] focus:ring-2 focus:ring-[#bd9b62]/10"
              />

              <span className="mt-2 block text-xs text-gray-400">
                Use at least 6 characters.
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-full bg-[#173f35] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#102f28] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Creating account...' : 'Create your account ↗'}
            </button>

          </form>

          <div className="my-8 border-t border-[#e5e2d9]" />

          <p className="text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#173f35] underline decoration-[#bd9b62] underline-offset-4"
            >
              Sign in
            </Link>
          </p>

          <p className="mt-10 text-center font-display text-xl italic text-[#a18b60]">
            Make room for memorable moments.
          </p>

        </div>
      </section>
    </main>
  );
}
