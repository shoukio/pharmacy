import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Bell, ShoppingCart, User } from 'lucide-react';

export default function Navbar() {
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const updateCount = () => {
      try {
        const saved = localStorage.getItem('mediconnect-cart');
        const items = saved ? JSON.parse(saved) : [];
        setCartCount(items.reduce((sum, item) => sum + (item.qty || 0), 0));
      } catch {
        setCartCount(0);
      }
    };

    updateCount();
    window.addEventListener('mediconnect-cart-updated', updateCount);
    return () => window.removeEventListener('mediconnect-cart-updated', updateCount);
  }, []);

  return (
    <header className="fixed left-1/2 top-4 z-50 w-[calc(100%-48px)] -translate-x-1/2 rounded-2xl bg-white/60 py-3 px-4 shadow-glass backdrop-blur-md animate-fade">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-3 text-lg font-semibold text-slate-900">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary icon-bounce">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2v20" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            MediConnect
          </Link>
          <nav className="hidden items-center gap-4 text-sm text-slate-700 md:flex">
            <Link to="/dashboard" className="rounded-md px-3 py-2 hover:bg-slate-100">Dashboard</Link>
            <Link to="/medicines" className="rounded-md px-3 py-2 hover:bg-slate-100">Medicines</Link>
            <Link to="/billing" className="rounded-md px-3 py-2 hover:bg-slate-100">Billing</Link>
            <Link to="/sales-history" className="rounded-md px-3 py-2 hover:bg-slate-100">Sales</Link>
            <Link to="/reports" className="rounded-md px-3 py-2 hover:bg-slate-100">Reports</Link>
            <Link to="/settings" className="rounded-md px-3 py-2 hover:bg-slate-100">Settings</Link>
          </nav>
        </div>

        <div className="flex flex-1 items-center justify-end gap-4">
          <div className="flex items-center gap-2">
            <button className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100">
              <Bell size={18} />
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-danger text-xs text-white">3</span>
            </button>

            <Link to="/cart" className="relative flex items-center gap-2 rounded-full bg-primary text-white px-3 py-2 text-sm">
              <ShoppingCart size={16} />
              <span>Cart</span>
              <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-xs">{cartCount}</span>
            </Link>

            <Link to="/login" className="ml-2 flex items-center gap-2 rounded-full bg-white/80 px-3 py-2 text-sm text-slate-700 shadow-sm">
              <User size={16} />
              <span>Sign in</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
