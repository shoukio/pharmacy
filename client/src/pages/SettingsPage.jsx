import { useState } from 'react';
import { getSharedState, updateSharedProfile, updateSharedSettings } from '../utils/sharedState';

function SettingsPage() {
  const state = getSharedState();
  const [profile, setProfile] = useState(state.profile || {});
  const [settings, setSettings] = useState(state.settings || { taxPercent: 12, lowStockDefault: 10, expiryAlertDays: 30 });
  const [message, setMessage] = useState('');

  const handleSave = () => {
    updateSharedProfile(() => profile);
    updateSharedSettings(() => settings);
    setMessage('Settings updated successfully.');
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-600">Settings</p>
        <h1 className="text-3xl font-semibold text-slate-900">Store and accounting settings</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Pharmacy info</h2>
          <div className="mt-4 space-y-4">
            <label className="block text-sm font-medium text-slate-700">Pharmacy name</label>
            <input value={profile.name || ''} onChange={(e) => setProfile((current) => ({ ...current, name: e.target.value }))} className="w-full rounded-2xl border border-slate-200 px-4 py-3" />
            <label className="block text-sm font-medium text-slate-700">Phone</label>
            <input value={profile.phone || ''} onChange={(e) => setProfile((current) => ({ ...current, phone: e.target.value }))} className="w-full rounded-2xl border border-slate-200 px-4 py-3" />
            <label className="block text-sm font-medium text-slate-700">Address</label>
            <input value={profile.address || ''} onChange={(e) => setProfile((current) => ({ ...current, address: e.target.value }))} className="w-full rounded-2xl border border-slate-200 px-4 py-3" />
            <label className="block text-sm font-medium text-slate-700">License</label>
            <input value={profile.license || ''} onChange={(e) => setProfile((current) => ({ ...current, license: e.target.value }))} className="w-full rounded-2xl border border-slate-200 px-4 py-3" />
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Billing settings</h2>
          <div className="mt-4 space-y-4">
            <label className="block text-sm font-medium text-slate-700">Default GST (%)</label>
            <input type="number" value={settings.taxPercent} onChange={(e) => setSettings((current) => ({ ...current, taxPercent: Number(e.target.value) }))} className="w-full rounded-2xl border border-slate-200 px-4 py-3" />
            <label className="block text-sm font-medium text-slate-700">Low stock threshold</label>
            <input type="number" value={settings.lowStockDefault} onChange={(e) => setSettings((current) => ({ ...current, lowStockDefault: Number(e.target.value) }))} className="w-full rounded-2xl border border-slate-200 px-4 py-3" />
            <label className="block text-sm font-medium text-slate-700">Expiry alert days</label>
            <input type="number" value={settings.expiryAlertDays} onChange={(e) => setSettings((current) => ({ ...current, expiryAlertDays: Number(e.target.value) }))} className="w-full rounded-2xl border border-slate-200 px-4 py-3" />
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <button onClick={handleSave} className="rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white">Save settings</button>
        {message && <span className="text-sm text-emerald-600">{message}</span>}
      </div>
    </section>
  );
}

export default SettingsPage;
