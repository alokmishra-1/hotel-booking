const pad = (n) => String(n).padStart(2, '0');

const toStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// 'YYYY-MM-DD' (local), aaj ki date
export const todayStr = () => toStr(new Date());

// 'YYYY-MM-DD' mein n din jodo
export const addDays = (str, n) => {
  const [y, m, d] = str.split('-').map(Number);
  return toStr(new Date(y, m - 1, d + n));
};

// '2026-12-10' -> '10 Dec 2026'
export const formatDate = (str) => {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`;