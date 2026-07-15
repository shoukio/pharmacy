import { useMemo } from 'react';
import { getSharedState } from '../utils/sharedState';

function SalesHistoryPage() {
  const { bills = [] } = getSharedState();
  const sortedBills = useMemo(
    () => [...bills].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [bills]
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-600">Sales history</p>
        <h1 className="text-3xl font-semibold text-slate-900">Past bills and receipts</h1>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        {sortedBills.length === 0 ? (
          <p className="text-sm text-slate-500">No sales history available yet.</p>
        ) : (
          <div className="space-y-4">
            {sortedBills.map((bill) => (
              <div key={bill.id} className="rounded-3xl border border-slate-100 p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-semibold text-slate-900">{bill.billNo}</p>
                    <p className="text-sm text-slate-500">{bill.customerName || 'Walk-in customer'} • {new Date(bill.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">{bill.paymentMode}</span>
                    <span className={`rounded-full px-3 py-1 text-sm ${bill.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {bill.paymentStatus || 'Pending'}
                    </span>
                    <span className="text-sm font-semibold text-slate-900">₹{bill.grandTotal?.toFixed(2)}</span>
                    <button className="rounded-2xl border border-slate-200 px-3 py-2 text-sm text-slate-700">Reprint</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default SalesHistoryPage;
