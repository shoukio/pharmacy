function SupplierDashboard() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-900">Supplier Dashboard</h1>
        <p className="mt-3 text-slate-600">Track incoming shipments, stock requests, and supplier orders.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ['Pending deliveries', '9'],
            ['Supplier requests', '13'],
            ['Revenue this month', '₹1.8L']
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default SupplierDashboard;
