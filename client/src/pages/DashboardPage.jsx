import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getSharedState } from '../utils/sharedState';

function DashboardPage() {
  const state = getSharedState();
  const inventory = state.inventory || [];
  const bills = state.bills || [];
  const settings = state.settings || { expiryAlertDays: 30 };

  const today = useMemo(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const todayBills = bills.filter((bill) => bill.createdAt?.slice(0, 10) === todayKey);
    const totalSales = todayBills.reduce((sum, bill) => sum + (bill.grandTotal || 0), 0);
    return { count: todayBills.length, totalSales };
  }, [bills]);

  const lowStockItems = useMemo(
    () => inventory.filter((item) => (item.stockQty ?? item.stock ?? 0) <= (item.lowStockThreshold ?? settings.lowStockDefault ?? 10) && item.isActive !== false),
    [inventory, settings.lowStockDefault]
  );

  const nearExpiryItems = useMemo(() => {
    const threshold = Number(settings.expiryAlertDays) || 30;
    const now = new Date();
    return inventory.filter((item) => {
      const date = new Date(item.expiryDate);
      const diffDays = Math.ceil((date - now) / (1000 * 60 * 60 * 24));
      return diffDays <= threshold && diffDays >= 0 && item.isActive !== false;
    });
  }, [inventory, settings.expiryAlertDays]);

  const totalInventoryValue = useMemo(
    () => inventory.reduce((sum, item) => sum + ((item.sellingPrice ?? item.price ?? 0) * (item.stockQty ?? item.stock ?? 0)), 0),
    [inventory]
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-600">Dashboard</p>
          <h1 className="text-3xl font-semibold text-slate-900">Management overview</h1>
          <p className="mt-2 text-sm text-slate-600">Track sales, inventory alerts, and quick billing actions.</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/billing" className="rounded-2xl bg-primary px-4 py-2 text-sm font-semibold text-white">New bill</Link>
          <Link to="/medicines" className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-800">Add medicine</Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Today's sales</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">₹{today.totalSales.toFixed(2)}</p>
          <p className="mt-1 text-sm text-slate-500">{today.count} bill{today.count === 1 ? '' : 's'} today</p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Low-stock items</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">{lowStockItems.length}</p>
          <p className="mt-1 text-sm text-slate-500">Click inventory to restock</p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Near-expiry items</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">{nearExpiryItems.length}</p>
          <p className="mt-1 text-sm text-slate-500">Expiring within {settings.expiryAlertDays} days</p>
        </div>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Recent bills</h2>
          {bills.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No bills generated yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {bills.slice(0, 5).map((bill) => (
                <div key={bill.id} className="rounded-2xl border border-slate-100 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-900">{bill.billNo}</p>
                      <p className="text-sm text-slate-500">{bill.customerName || 'Walk-in customer'} • {new Date(bill.createdAt).toLocaleDateString()}</p>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">₹{bill.grandTotal?.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Inventory value</h2>
          <p className="mt-4 text-3xl font-semibold text-slate-900">₹{totalInventoryValue.toFixed(2)}</p>
          <p className="mt-2 text-sm text-slate-500">Current worth of active stock.</p>
        </div>
      </div>
    </section>
  );
}

export default DashboardPage;
