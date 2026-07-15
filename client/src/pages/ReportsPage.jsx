import { useMemo } from 'react';
import { getSharedState } from '../utils/sharedState';

function ReportsPage() {
  const state = getSharedState();
  const inventory = state.inventory || [];
  const bills = state.bills || [];

  const salesTotals = useMemo(() => {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    const weekAgo = startOfDay - 6 * 24 * 60 * 60 * 1000;
    const monthAgo = startOfDay - 29 * 24 * 60 * 60 * 1000;

    const daily = bills.filter((bill) => new Date(bill.createdAt).getTime() >= startOfDay).reduce((sum, bill) => sum + (bill.grandTotal || 0), 0);
    const weekly = bills.filter((bill) => new Date(bill.createdAt).getTime() >= weekAgo).reduce((sum, bill) => sum + (bill.grandTotal || 0), 0);
    const monthly = bills.filter((bill) => new Date(bill.createdAt).getTime() >= monthAgo).reduce((sum, bill) => sum + (bill.grandTotal || 0), 0);
    return { daily, weekly, monthly };
  }, [bills]);

  const bestSellers = useMemo(() => {
    const count = {};
    bills.forEach((bill) => {
      (bill.items || []).forEach((item) => {
        count[item.medicineName] = (count[item.medicineName] || 0) + item.qty;
      });
    });
    return Object.entries(count)
      .sort(([, aQty], [, bQty]) => bQty - aQty)
      .slice(0, 5)
      .map(([medicineName, qty]) => ({ medicineName, qty }));
  }, [bills]);

  const expiryReport = useMemo(() => {
    const today = new Date();
    return inventory
      .map((item) => ({
        ...item,
        daysUntilExpiry: Math.ceil((new Date(item.expiryDate) - today) / (1000 * 60 * 60 * 24))
      }))
      .filter((item) => item.daysUntilExpiry >= 0)
      .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry)
      .slice(0, 5);
  }, [inventory]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-600">Reports</p>
        <h1 className="text-3xl font-semibold text-slate-900">Sales and stock insights</h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Daily sales</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">₹{salesTotals.daily.toFixed(2)}</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Weekly sales</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">₹{salesTotals.weekly.toFixed(2)}</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Monthly sales</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">₹{salesTotals.monthly.toFixed(2)}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Best-selling medicines</h2>
          <div className="mt-4 space-y-3">
            {bestSellers.length === 0 ? (
              <p className="text-sm text-slate-500">No sales data available.</p>
            ) : (
              bestSellers.map((item) => (
                <div key={item.medicineName} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                  <span>{item.medicineName}</span>
                  <span className="font-semibold text-slate-900">{item.qty} pcs</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Expiry report</h2>
          <div className="mt-4 space-y-3">
            {expiryReport.length === 0 ? (
              <p className="text-sm text-slate-500">No upcoming expiry records.</p>
            ) : (
              expiryReport.map((item) => (
                <div key={item.id} className="rounded-2xl bg-slate-50 px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span>{item.name}</span>
                    <span className="text-sm text-slate-500">{item.daysUntilExpiry} days</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ReportsPage;
