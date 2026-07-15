import { useEffect, useState } from 'react';

export default function FiltersPanel({ categories = [], values = {}, onChange }) {
  const [local, setLocal] = useState({
    category: values.category || '',
    minPrice: values.minPrice ?? '',
    maxPrice: values.maxPrice ?? '',
    prescriptionRequired: values.prescriptionRequired || false,
    inStockOnly: values.inStockOnly || false,
  });

  useEffect(() => setLocal({
    category: values.category || '',
    minPrice: values.minPrice ?? '',
    maxPrice: values.maxPrice ?? '',
    prescriptionRequired: values.prescriptionRequired || false,
    inStockOnly: values.inStockOnly || false,
  }), [values]);

  const handleApply = () => onChange?.(local);
  const handleClear = () => {
    const cleared = { category: '', minPrice: '', maxPrice: '', prescriptionRequired: false, inStockOnly: false };
    setLocal(cleared);
    onChange?.(cleared);
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-slate-700">Category</label>
      <select value={local.category} onChange={(e) => setLocal({ ...local, category: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-2">
        <option value="">Any</option>
        {categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-sm font-medium text-slate-700">Min price</label>
          <input type="number" value={local.minPrice} onChange={(e) => setLocal({ ...local, minPrice: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Max price</label>
          <input type="number" value={local.maxPrice} onChange={(e) => setLocal({ ...local, maxPrice: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-3 py-2" />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={local.prescriptionRequired} onChange={(e) => setLocal({ ...local, prescriptionRequired: e.target.checked })} />
          <span className="text-sm text-slate-600">Prescription required</span>
        </label>
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={local.inStockOnly} onChange={(e) => setLocal({ ...local, inStockOnly: e.target.checked })} />
          <span className="text-sm text-slate-600">In stock only</span>
        </label>
      </div>

      <div className="flex gap-2">
        <button onClick={handleApply} className="rounded-2xl bg-brand-600 px-4 py-2 text-sm font-medium text-white">Apply</button>
        <button onClick={handleClear} className="rounded-2xl border border-slate-200 px-4 py-2 text-sm">Clear</button>
      </div>
    </div>
  );
}
