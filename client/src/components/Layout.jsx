import Navbar from './Navbar';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-transparent text-slate-800">
      <Navbar />

      <main className="pt-24">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</div>
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-white/80">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-slate-600 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center gap-2">Secure, compliant, and built for modern pharmacies.</div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full bg-primary/10 px-3 py-2 text-primary">AI-powered search</div>
            <div className="flex items-center gap-2 rounded-full bg-green-50 px-3 py-2 text-green-700">Role-based dashboards</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
