import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, UserRound } from 'lucide-react';

const roles = [
  {
    id: 'pharmacist',
    label: 'Pharmacist',
    description: 'Manage prescriptions, inventory, and customer orders',
    icon: UserRound
  },
  {
    id: 'supplier',
    label: 'Supplier',
    description: 'Manage incoming orders and pharmacy stock deliveries',
    icon: ShieldCheck
  }
];

function LoginPage() {
  const navigate = useNavigate();
  const [role] = useState('pharmacist');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Login failed.');
        return;
      }

      localStorage.setItem('mediconnect-user', JSON.stringify(data.user));
      navigate(data.user.role === 'supplier' ? '/supplier-dashboard' : '/pharmacist-dashboard');
    } catch (err) {
      setError('Unable to reach the server. Please try again.');
    }
  };

  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:px-8 lg:py-16">
      <div className="flex-1 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-2 text-sm font-medium text-brand-700">
          <ShieldCheck size={16} />
          Secure role-based access
        </div>
        <h1 className="mt-4 text-3xl font-semibold text-slate-900">Login to the pharmacy dashboard</h1>
        <p className="mt-3 text-lg text-slate-600">
          Sign in and continue to your pharmacy management dashboard.
        </p>

        <div className="mt-6">
          {roles.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.id} className="rounded-2xl border border-brand-200 bg-brand-50 p-4 text-left">
                <div className="flex items-center gap-2">
                  <Icon size={18} />
                  <span className="font-semibold text-brand-700">{item.label}</span>
                </div>
                <p className="mt-2 text-sm text-brand-700">{item.description}</p>
              </div>
            );
          })}
        </div>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="pharma@mediconnect.com"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none ring-0 focus:border-brand-500"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none ring-0 focus:border-brand-500"
            />
          </div>
          {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}
          <button className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 px-4 py-3 font-semibold text-white">
            <Lock size={16} />
            Sign in
          </button>
        </form>
      </div>

      <div className="flex-1 rounded-3xl bg-slate-900 p-8 text-white shadow-xl">
        <h2 className="text-2xl font-semibold">Demo access</h2>
        <p className="mt-3 text-sm text-slate-300">
          Use a matching email for the selected role to continue to the demo dashboard.
        </p>
        <div className="mt-6 space-y-3 rounded-2xl border border-slate-800 bg-slate-800/70 p-4 text-sm">
          <div>
            <p className="font-semibold text-white">Pharmacist</p>
            <p className="text-slate-300">Email: pharma@mediconnect.com</p>
            <p className="text-slate-400">Password: pharma123</p>
          </div>
        </div>
        <div className="mt-6 rounded-2xl bg-brand-600/20 p-4 text-sm text-slate-200">
          Pharmacy-only access for order handling, stock updates, and billing.
        </div>
      </div>
    </section>
  );
}

export default LoginPage;
