import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { completeSale } from '../utils/cartLogic';
import { emitCartUpdate, getSharedState, saveSharedState } from '../utils/sharedState';

function CheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialCart = location.state?.cartItems || JSON.parse(localStorage.getItem('mediconnect-cart') || 'null') || [];
  const [step, setStep] = useState(1);
  const [cartItems, setCartItems] = useState(initialCart);
  const [address, setAddress] = useState({ name: '', address: '', phone: '' });
  const [deliveryOption, setDeliveryOption] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('upi');

  useEffect(() => {
    // basic guard
    if (!cartItems.length) {
      navigate('/cart');
    }
  }, [cartItems.length]);

  const totals = useMemo(() => {
    const subtotal = cartItems.reduce((s, it) => s + it.qty * (it.price || it.unitPrice || 0), 0);
    const delivery = cartItems.length ? (deliveryOption === 'express' ? 80 : 40) : 0;
    return { subtotal, delivery, grandTotal: subtotal + delivery };
  }, [cartItems, deliveryOption]);

  const handleConfirm = () => {
    // complete sale: update shared inventory and clear cart
    const next = completeSale(cartItems, getSharedState().inventory);
    saveSharedState({ ...getSharedState(), inventory: next.inventoryItems });
    localStorage.removeItem('mediconnect-cart');
    emitCartUpdate();
    setTimeout(() => {
      navigate('/billing', { state: { cartItems, address, paymentMethod, totals } });
    }, 300);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 animate-fade">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Checkout</h1>
        <p className="text-sm text-slate-600">Complete your order in a few easy steps.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl bg-white p-6 shadow-soft">
          {step === 1 && (
            <div>
              <h2 className="font-semibold">1. Shipping address</h2>
              <div className="mt-4 grid gap-3">
                <input placeholder="Name" value={address.name} onChange={(e) => setAddress((c) => ({ ...c, name: e.target.value }))} className="rounded-lg border border-slate-200 px-3 py-2" />
                <input placeholder="Address" value={address.address} onChange={(e) => setAddress((c) => ({ ...c, address: e.target.value }))} className="rounded-lg border border-slate-200 px-3 py-2" />
                <input placeholder="Phone" value={address.phone} onChange={(e) => setAddress((c) => ({ ...c, phone: e.target.value }))} className="rounded-lg border border-slate-200 px-3 py-2" />
              </div>
              <div className="mt-4 flex gap-3">
                <button onClick={() => setStep(2)} className="rounded-2xl bg-primary px-4 py-2 text-white">Continue</button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-semibold">2. Delivery</h2>
              <div className="mt-4 space-y-3">
                <label className="flex items-center gap-3">
                  <input type="radio" name="delivery" checked={deliveryOption === 'standard'} onChange={() => setDeliveryOption('standard')} />
                  <div>
                    <div className="font-semibold">Standard delivery</div>
                    <div className="text-sm text-slate-600">2-4 days • ₹40</div>
                  </div>
                </label>
                <label className="flex items-center gap-3">
                  <input type="radio" name="delivery" checked={deliveryOption === 'express'} onChange={() => setDeliveryOption('express')} />
                  <div>
                    <div className="font-semibold">Express delivery</div>
                    <div className="text-sm text-slate-600">Same day • ₹80</div>
                  </div>
                </label>
              </div>
              <div className="mt-4 flex gap-3">
                <button onClick={() => setStep(1)} className="rounded-2xl border px-4 py-2">Back</button>
                <button onClick={() => setStep(3)} className="rounded-2xl bg-primary px-4 py-2 text-white">Continue</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="font-semibold">3. Payment</h2>
              <div className="mt-4 space-y-3">
                <label className="flex items-center gap-3">
                  <input type="radio" name="pay" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} />
                  <div>
                    <div className="font-semibold">UPI</div>
                    <div className="text-sm text-slate-600">Fast and secure</div>
                  </div>
                </label>
                <label className="flex items-center gap-3">
                  <input type="radio" name="pay" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} />
                  <div>
                    <div className="font-semibold">Card</div>
                    <div className="text-sm text-slate-600">Debit/Credit cards</div>
                  </div>
                </label>
              </div>
              <div className="mt-4 flex gap-3">
                <button onClick={() => setStep(2)} className="rounded-2xl border px-4 py-2">Back</button>
                <button onClick={() => setStep(4)} className="rounded-2xl bg-primary px-4 py-2 text-white">Continue</button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="font-semibold">4. Review</h2>
              <div className="mt-4 space-y-3">
                {cartItems.map((it) => (
                  <div key={it.name} className="flex items-center justify-between border-b border-slate-100 py-2">
                    <div>
                      <div className="font-medium">{it.name}</div>
                      <div className="text-sm text-slate-500">Qty {it.qty}</div>
                    </div>
                    <div className="text-sm">₹{(it.price || it.unitPrice || 0) * it.qty}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-3">
                <button onClick={() => setStep(3)} className="rounded-2xl border px-4 py-2">Back</button>
                <button onClick={handleConfirm} className="rounded-2xl bg-primary px-4 py-2 text-white">Confirm and pay ₹{totals.grandTotal}</button>
              </div>
            </div>
          )}
        </div>

        <aside className="rounded-2xl bg-white p-4 shadow-soft">
          <h3 className="font-semibold">Order summary</h3>
          <div className="mt-4 text-sm text-slate-600">
            <div className="flex justify-between"><span>Subtotal</span><span>₹{totals.subtotal}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>₹{totals.delivery}</span></div>
            <div className="mt-3 flex justify-between font-semibold text-slate-900"><span>Total</span><span>₹{totals.grandTotal}</span></div>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default CheckoutPage;
