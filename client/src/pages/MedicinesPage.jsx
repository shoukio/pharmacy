import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addItemToCart, completeSale, removeItemFromCart, updateCartItemQuantity } from '../utils/cartLogic';
import { emitCartUpdate, getSharedState, saveSharedState } from '../utils/sharedState';
import MedicineCard from '../components/MedicineCard';
import SearchBar from '../components/SearchBar';
import FiltersPanel from '../components/FiltersPanel';

function MedicinesPage() {
  const navigate = useNavigate();
  const [inventory, setInventory] = useState(() => getSharedState().inventory);
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem('mediconnect-cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  const [selectedQuantities, setSelectedQuantities] = useState({});
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({});

  const cartCount = useMemo(() => cartItems.reduce((sum, item) => sum + item.qty, 0), [cartItems]);

  useEffect(() => {
    if (cartItems.length) {
      localStorage.setItem('mediconnect-cart', JSON.stringify(cartItems));
    } else {
      localStorage.removeItem('mediconnect-cart');
    }
    emitCartUpdate();
  }, [cartItems]);

  useEffect(() => {
    const shared = getSharedState();
    if (shared.inventory.length !== inventory.length || shared.inventory.some((item, index) => item.stock !== inventory[index]?.stock)) {
      setInventory(shared.inventory);
    }
  }, [inventory.length]);

  const categories = useMemo(() => Array.from(new Set(inventory.map((i) => i.category).filter(Boolean))), [inventory]);

  const filteredInventory = useMemo(() => {
    const q = (searchQuery || '').toLowerCase().trim();
    return inventory.filter((m) => {
      if (q) {
        const matched = m.name.toLowerCase().includes(q) || (m.seller || '').toLowerCase().includes(q) || (m.category || '').toLowerCase().includes(q);
        if (!matched) return false;
      }

      if (filters.category && m.category !== filters.category) return false;
      if (filters.prescriptionRequired && !m.prescriptionRequired) return false;
      if (filters.inStockOnly && (!m.stock || m.stock <= 0)) return false;

      if (filters.minPrice && Number(filters.minPrice) > Number(m.price)) return false;
      if (filters.maxPrice && Number(filters.maxPrice) < Number(m.price)) return false;

      return true;
    });
  }, [inventory, searchQuery, filters]);

  const handleAdjustQuantity = (medicineName, delta) => {
    const currentQty = Number(selectedQuantities[medicineName] || 1);
    const nextQty = Math.max(1, currentQty + delta);
    setSelectedQuantities((current) => ({ ...current, [medicineName]: nextQty }));
  };

  const handleAddToCart = (medicineName) => {
    const quantity = Number(selectedQuantities[medicineName] || 1);
    const result = addItemToCart(cartItems, inventory, medicineName, quantity);

    if (result.error) {
      setMessage(result.error);
      return;
    }

    setCartItems(result.cartItems);
    setInventory(result.inventoryItems);
    saveSharedState({ ...getSharedState(), inventory: result.inventoryItems });
    setMessage(`Added ${quantity} ${medicineName} to the cart.`);
  };

  const handleAdjustCartQuantity = (medicineName, delta) => {
    const currentItem = cartItems.find((item) => item.name === medicineName);
    if (!currentItem) {
      return;
    }

    const nextQuantity = Math.max(1, currentItem.qty + delta);
    const result = updateCartItemQuantity(cartItems, inventory, medicineName, nextQuantity);

    if (result.error) {
      setMessage(result.error);
      return;
    }

    setCartItems(result.cartItems);
    setInventory(result.inventoryItems);
    saveSharedState({ ...getSharedState(), inventory: result.inventoryItems });
    setMessage(`${medicineName} quantity updated.`);
  };

  const handleRemoveFromCart = (medicineName) => {
    const result = removeItemFromCart(cartItems, inventory, medicineName);
    setCartItems(result.cartItems);
    setInventory(result.inventoryItems);
    saveSharedState({ ...getSharedState(), inventory: result.inventoryItems });
    setMessage(`${medicineName} removed from the cart.`);
  };

  const handleCompleteSale = () => {
    const result = completeSale(cartItems, inventory);
    setInventory(result.inventoryItems);
    setCartItems(result.cartItems);
    saveSharedState({ ...getSharedState(), inventory: result.inventoryItems });
    setMessage('Sale completed and stock updated.');
    navigate('/billing', { state: { cartItems } });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-600">Marketplace</p>
          <h1 className="text-3xl font-semibold text-slate-900">Browse medicines across trusted sellers</h1>
        </div>
        <div className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
          Smart search, filters, and compare tools ready
        </div>
      </div>

      <div className="mb-6 grid gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-4">
        <SearchBar inventory={inventory} value={searchQuery} onChange={setSearchQuery} />
        <div className="hidden md:block">
          <FiltersPanel categories={categories} values={filters} onChange={setFilters} />
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { setFilters({}); setSearchQuery(''); }} className="rounded-2xl border border-slate-200 px-4 py-2 text-sm">Clear</button>
        </div>
      </div>

      {message ? <p className="mb-4 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand-700">{message}</p> : null}

      <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Cart</h2>
            <p className="text-sm text-slate-500">{cartCount} item{cartCount === 1 ? '' : 's'} selected</p>
          </div>
          <button
            onClick={handleCompleteSale}
            disabled={cartItems.length === 0}
            className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Complete sale
          </button>
        </div>
        {cartItems.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No medicines in the cart yet.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {cartItems.map((item) => (
              <li key={item.name} className="flex items-center justify-between rounded-2xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
                <div>
                  <p>{item.name}</p>
                  <p className="text-xs text-slate-500">Stock left: {inventory.find((entry) => entry.name === item.name)?.stock ?? item.stock}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center rounded-full border border-slate-200 bg-white">
                    <button
                      type="button"
                      onClick={() => handleAdjustCartQuantity(item.name, -1)}
                      className="flex h-8 w-8 items-center justify-center text-lg font-semibold text-slate-700"
                    >
                      −
                    </button>
                    <span className="min-w-7 text-center text-sm font-semibold text-slate-900">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => handleAdjustCartQuantity(item.name, 1)}
                      className="flex h-8 w-8 items-center justify-center text-lg font-semibold text-slate-700"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => handleRemoveFromCart(item.name)}
                    className="rounded-full border border-rose-200 px-3 py-1 text-xs font-medium text-rose-600"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredInventory.map((medicine) => (
          <MedicineCard
            key={medicine.name}
            medicine={medicine}
            selectedQty={selectedQuantities[medicine.name] || 1}
            onAdjust={handleAdjustQuantity}
            onAdd={handleAddToCart}
          />
        ))}
      </div>
    </section>
  );
}

export default MedicinesPage;
