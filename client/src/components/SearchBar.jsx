import { useEffect, useState } from 'react';

export default function SearchBar({ inventory = [], value = '', onChange }) {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    const handler = setTimeout(() => {
      onChange?.(query.trim());
      if (!query.trim()) {
        setSuggestions([]);
        return;
      }

      const q = query.toLowerCase();
      const matches = inventory
        .filter((m) => m.name.toLowerCase().includes(q) || (m.seller || '').toLowerCase().includes(q))
        .slice(0, 6)
        .map((m) => m.name);
      setSuggestions(matches);
    }, 250);

    return () => clearTimeout(handler);
  }, [query, inventory, onChange]);

  useEffect(() => setQuery(value), [value]);

  return (
    <div className="relative w-full" role="search">
      <input
        aria-label="Search medicines"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search medicines, sellers, or categories"
        className="w-full rounded-2xl border border-slate-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-200"
      />

      {suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 z-20 mt-2 max-h-48 overflow-auto rounded-xl bg-white border border-slate-100 p-2 shadow-lg">
          {suggestions.map((s) => (
            <li key={s} className="cursor-pointer rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-50" onClick={() => setQuery(s)}>
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
