import { Heart, Star, Tag, Truck, Eye } from 'lucide-react';
import { useState } from 'react';

export default function MedicineCard({ medicine, selectedQty = 1, onAdjust, onAdd }) {
  const [openQuickView, setOpenQuickView] = useState(false);
  const discount = medicine.originalPrice && medicine.originalPrice > medicine.price ? Math.round(((medicine.originalPrice - medicine.price) / medicine.originalPrice) * 100) : 0;
  const rating = medicine.rating ?? 4.5;

  const Stars = () => (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={14} className={i < Math.round(rating) ? 'text-amber-400' : 'text-slate-200'} />
      ))}
      <span className="ml-2 text-xs text-slate-500">{rating.toFixed(1)}</span>
    </div>
  );

  return (
    <div className="relative rounded-xl bg-white p-4 shadow-soft transition-transform hover:-translate-y-1 hover:shadow-glass animate-fade" role="article" aria-label={`${medicine.name} card`}>
      {discount > 0 && (
        <div className="absolute right-3 top-3 z-10 rounded-full bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-600">{discount}% OFF</div>
      )}

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="h-20 w-20 flex-shrink-0 rounded-lg bg-slate-50 p-3">
            <img alt={medicine.name} src={medicine.image || '/placeholder-medicine.png'} className="h-full w-full object-contain" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">{medicine.name}</h3>
            <p className="text-sm text-slate-500">Sold by <span className="font-medium text-slate-700">{medicine.seller}</span></p>
            <div className="mt-2 flex items-center gap-2">
              <Stars />
            </div>

            <div className="mt-2 flex items-center gap-2 text-xs">
              {medicine.prescriptionRequired && <span className="rounded-md bg-amber-50 px-2 py-1 text-amber-700">Prescription</span>}
              <span className="rounded-md bg-green-50 px-2 py-1 text-green-700">{medicine.category}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-3">
          <div className="flex items-center gap-2">
            <button aria-label="Add to wishlist" title="Add to wishlist" className="rounded-full p-1 text-slate-500 hover:bg-slate-100"><Heart size={16} /></button>
            <button aria-label="Quick view" title="Quick view" onClick={() => setOpenQuickView(true)} className="rounded-full p-1 text-slate-500 hover:bg-slate-100"><Eye size={16} /></button>
          </div>
          <div className="text-right">
            <p className="text-xl font-semibold text-slate-900">₹{medicine.price}</p>
            <p className="text-sm text-slate-400 line-through">₹{medicine.originalPrice}</p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-full border border-slate-200 bg-white">
            <button type="button" aria-label={`Decrease quantity of ${medicine.name}`} onClick={() => onAdjust(medicine.name, -1)} className="px-3 py-1 text-lg">−</button>
            <span className="min-w-8 text-center text-sm font-semibold">{selectedQty}</span>
            <button type="button" aria-label={`Increase quantity of ${medicine.name}`} onClick={() => onAdjust(medicine.name, 1)} className="px-3 py-1 text-lg">+</button>
          </div>
          <div className="text-sm text-slate-500">{medicine.stock} left</div>
        </div>

        <div className="flex items-center gap-3">
          <button aria-label={`Add ${medicine.name} to cart`} onClick={() => onAdd(medicine.name)} className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white">Add</button>
          <button aria-label={`Buy ${medicine.name} now`} className="rounded-full border border-slate-200 px-3 py-2 text-sm text-slate-700">Buy now</button>
        </div>
      </div>

      {openQuickView && (
        <div role="dialog" aria-modal="true" aria-label={`Quick view of ${medicine.name}`} className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpenQuickView(false)} />
          <div className="relative z-10 w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <h3 className="text-xl font-semibold">{medicine.name}</h3>
              <button aria-label="Close quick view" onClick={() => setOpenQuickView(false)} className="text-slate-500">Close</button>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-4">
                <img alt={medicine.name} src={medicine.image || '/placeholder-medicine.png'} className="mx-auto w-full object-contain" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Seller: <span className="font-medium text-slate-900">{medicine.seller}</span></p>
                <p className="mt-3 text-lg font-semibold">₹{medicine.price} <span className="text-sm text-slate-400 line-through">₹{medicine.originalPrice}</span></p>
                <p className="mt-4 text-sm text-slate-600">{medicine.description || 'No description available.'}</p>
                <div className="mt-6 flex gap-3">
                  <button onClick={() => { onAdd(medicine.name); setOpenQuickView(false); }} className="btn-primary">Add to cart</button>
                  <button onClick={() => setOpenQuickView(false)} className="rounded-2xl border px-4 py-2">Close</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
