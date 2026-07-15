import { ArrowRight, Activity, BadgeCheck, BrainCircuit, ShoppingCart, Sparkles } from 'lucide-react';
import MedicineCard from '../components/MedicineCard';
import { getSharedState } from '../utils/sharedState';

const highlights = [
  'Pharmacy stock management',
  'Fast medicine entry and updates',
  'Digital billing and invoices',
  'Inventory insights for the pharmacy'
];

function HomePage() {
  const inventory = getSharedState().inventory || [];
  const floating = inventory.slice(0, 3);

  return (
    <section className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      {/* Hero */}
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-2 text-sm font-medium text-primary">
            <Sparkles size={16} />
            Pharmacy inventory and billing system
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              Modern pharmacy management — stock, billing, and sales in one place.
            </h1>
            <p className="max-w-2xl text-lg text-slate-600">
              Run your pharmacy with confidence. Fast stock updates, quick billing, and clear invoices — built for pharmacists.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a href="/medicines" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-medium text-white shadow-lg">
              Manage medicines <ArrowRight size={18} />
            </a>
            <a href="/billing" className="rounded-full border border-slate-200 bg-white px-5 py-3 font-medium text-slate-700">
              View billing flow
            </a>
          </div>

          <div className="flex flex-wrap gap-3 text-sm text-slate-600">
            {highlights.map((item) => (
              <span key={item} className="rounded-full bg-white px-3 py-2 shadow-sm ring-1 ring-slate-200">
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-xl overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Trusted pharmacies</p>
              <h2 className="text-2xl font-semibold text-slate-900">Fast delivery • Verified sellers</h2>
            </div>
            <div className="rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-700">Delivery in 2-4 days</div>
          </div>

          <div className="mt-4 flex items-center gap-4">
            <div className="flex-1">
              <svg width="100%" height="180" viewBox="0 0 600 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="rounded-lg bg-slate-50">
                <rect x="0" y="0" width="600" height="240" rx="12" fill="#F8FAFC" />
                <text x="40" y="120" fill="#94a3b8" fontSize="20">Healthcare illustration placeholder</text>
              </svg>
            </div>

            <div className="relative hidden w-52 shrink-0 md:block">
              {floating.map((med, idx) => (
                <div
                  key={med.name}
                  className="absolute"
                  style={{ top: 10 + idx * 52, left: idx * 18, width: 200, animationDelay: `${idx * 120}ms` }}
                >
                  <MedicineCard medicine={med} selectedQty={1} onAdjust={() => {}} onAdd={() => {}} />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-slate-50 p-3 text-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <BadgeCheck size={16} className="text-green-600" />
                Trusted by 1,200+ pharmacies
              </div>
              <div className="text-sm text-slate-500">Secure payments • GST-ready invoices</div>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-3">
        {[
          { title: 'Fast billing', text: 'Create invoices quickly for each sale and customer.', icon: ShoppingCart },
          { title: 'Reliable stock control', text: 'Track medicines and keep stock levels accurate.', icon: BadgeCheck },
          { title: 'Digital receipts', text: 'Generate clear billing records and receipts instantly.', icon: Sparkles }
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-2xl bg-slate-50 p-4">
              <div className="mb-3 inline-flex rounded-full bg-primary/10 p-2 text-primary">
                <Icon size={18} />
              </div>
              <h3 className="font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{item.text}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default HomePage;
