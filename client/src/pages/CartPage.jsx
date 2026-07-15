import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { emitCartUpdate, getSharedState, saveSharedState } from '../utils/sharedState';
import { removeItemFromCart, updateCartItemQuantity } from '../utils/cartLogic';

function CartPage() {
  const navigate = useNavigate();
  const [inventory, setInventory] = useState(() => getSharedState().inventory);
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('mediconnect-cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (cartItems.length) {
      localStorage.setItem('mediconnect-cart', JSON.stringify(cartItems));
    } else {
      localStorage.removeItem('mediconnect-cart');
    }
    emitCartUpdate();
  }, [cartItems]);

  const totals = useMemo(() => {
    const subtotal = cartItems.reduce((s, it) => s + it.qty * (it.price || it.unitPrice || 0), 0);
    const delivery = cartItems.length ? 40 : 0;
    return { subtotal, delivery, grandTotal: subtotal + delivery };
  }, [cartItems]);

  const handleQuantity = (name, delta) => {
    const current = cartItems.find((c) => c.name === name);
    if (!current) return;
    const nextQty = Math.max(1, current.qty + delta);
    const result = updateCartItemQuantity(cartItems, inventory, name, nextQty);
    if (result.error) {
      setMessage(result.error);
      return;
    }
    setCartItems(result.cartItems);
    setInventory(result.inventoryItems);
    saveSharedState({ ...getSharedState(), inventory: result.inventoryItems });
  };

  const handleRemove = (name) => {
    const result = removeItemFromCart(cartItems, inventory, name);
    setCartItems(result.cartItems);
    setInventory(result.inventoryItems);
    saveSharedState({ ...getSharedState(), inventory: result.inventoryItems });
    setMessage(`${name} removed from cart.`);
  };

  const handleCheckout = () => {
    navigate('/checkout', { state: { cartItems } });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 animate-fade">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Your cart</h1>
        <Link to="/medicines" className="text-sm text-primary">Continue shopping</Link>
      </div>

      {message ? <p className="mb-4 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand-700">{message}</p> : null}

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl bg-white p-4 shadow-soft">
          {cartItems.length === 0 ? (
            <p className="text-sm text-slate-600">Your cart is empty.</p>
          ) : (
            <ul className="space-y-3">
              {cartItems.map((item) => (
                <li key={item.name} className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-slate-500">Sold by {item.seller}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center rounded-full border border-slate-200 bg-white">
                      <button onClick={() => handleQuantity(item.name, -1)} className="px-3 py-1">−</button>
                      <span className="px-3">{item.qty}</span>
                      <button onClick={() => handleQuantity(item.name, 1)} className="px-3 py-1">+</button>
                    </div>
                    <div className="text-sm text-slate-700">₹{(item.price || item.unitPrice || 0) * item.qty}</div>
                    <button onClick={() => handleRemove(item.name)} className="text-sm text-rose-600">Remove</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className="rounded-2xl bg-white p-4 shadow-soft">
          <h2 className="font-semibold">Order summary</h2>
          <div className="mt-4 space-y-2 text-sm text-slate-600">
            <div className="flex justify-between">Subtotal <span>₹{totals.subtotal}</span></div>
            <div className="flex justify-between">Delivery <span>₹{totals.delivery}</span></div>
            <div className="flex justify-between font-semibold text-slate-900">Total <span>₹{totals.grandTotal}</span></div>
          </div>
          <button onClick={handleCheckout} disabled={cartItems.length === 0} className="mt-4 w-full rounded-2xl bg-primary px-4 py-2 text-white disabled:opacity-60">Proceed to checkout</button>
        </aside>
      </div>
    </section>
  );
}

export default CartPage;
