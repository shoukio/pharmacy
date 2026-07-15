import { useEffect, useState } from 'react';
import { getSharedState, updateSharedInventory, updateSharedProfile } from '../utils/sharedState';

function PharmacistDashboard() {
  const [sharedState, setSharedState] = useState(getSharedState);
  const inventory = sharedState.inventory;
  const [medicineName, setMedicineName] = useState('');
  const [stock, setStock] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [priceEdits, setPriceEdits] = useState({});
  const [message, setMessage] = useState('');
  const [profile, setProfile] = useState(sharedState.profile);

  useEffect(() => {
    setProfile(sharedState.profile);
  }, [sharedState.profile]);

  const handleAddMedicine = (event) => {
    event.preventDefault();

    if (!medicineName.trim()) {
      setMessage('Medicine name is required.');
      return;
    }

    const parsedStock = Number(stock);
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setMessage('Enter a valid stock quantity.');
      return;
    }

    const parsedOriginalPrice = Number(originalPrice);
    const parsedOfferPrice = Number(offerPrice);
    if (!Number.isFinite(parsedOriginalPrice) || parsedOriginalPrice < 0 || !Number.isFinite(parsedOfferPrice) || parsedOfferPrice < 0) {
      setMessage('Enter valid price amounts.');
      return;
    }

    const nextState = updateSharedInventory((current) => {
      const existing = current.find((item) => item.name.toLowerCase() === medicineName.trim().toLowerCase());
      if (existing) {
        return current.map((item) =>
          item.name.toLowerCase() === medicineName.trim().toLowerCase()
            ? {
                ...item,
                stock: item.stock + parsedStock,
                originalPrice: parsedOriginalPrice,
                price: parsedOfferPrice
              }
            : item
        );
      }

      return [...current, { name: medicineName.trim(), stock: parsedStock, seller: 'MediCare Pharmacy', price: parsedOfferPrice, originalPrice: parsedOriginalPrice, category: 'General', prescriptionRequired: false }];
    });
    setSharedState(nextState);

    setMedicineName('');
    setStock('');
    setOriginalPrice('');
    setOfferPrice('');
    setMessage(`${medicineName.trim()} saved with updated pricing.`);
  };

  const handleStockUpdate = (medicineNameToUpdate, delta) => {
    const nextState = updateSharedInventory((current) =>
      current.map((item) => {
        if (item.name.toLowerCase() !== medicineNameToUpdate.toLowerCase()) {
          return item;
        }

        return { ...item, stock: Math.max(0, item.stock + delta) };
      })
    );
    setSharedState(nextState);
  };

  const handleRemoveMedicine = (medicineNameToRemove) => {
    const nextState = updateSharedInventory((current) => current.filter((item) => item.name.toLowerCase() !== medicineNameToRemove.toLowerCase()));
    setSharedState(nextState);
    setMessage(`${medicineNameToRemove} removed from inventory.`);
  };

  const handleProfileUpdate = () => {
    const nextState = updateSharedProfile(() => profile);
    setSharedState(nextState);
    setMessage('Pharmacy profile updated.');
  };

  const handleSaveMedicinePrices = (item) => {
    const currentEdits = priceEdits[item.name] || {};
    const parsedOriginalPrice = Number(currentEdits.originalPrice ?? item.originalPrice);
    const parsedOfferPrice = Number(currentEdits.price ?? item.price);

    if (!Number.isFinite(parsedOriginalPrice) || parsedOriginalPrice < 0 || !Number.isFinite(parsedOfferPrice) || parsedOfferPrice < 0) {
      setMessage('Enter valid price amounts for the selected medicine.');
      return;
    }

    const nextState = updateSharedInventory((current) =>
      current.map((entry) =>
        entry.name.toLowerCase() === item.name.toLowerCase()
          ? { ...entry, originalPrice: parsedOriginalPrice, price: parsedOfferPrice }
          : entry
      )
    );
    setSharedState(nextState);
    setMessage(`${item.name} pricing updated.`);
  };

  const handlePriceEditChange = (itemName, field, value) => {
    setPriceEdits((current) => ({
      ...current,
      [itemName]: {
        ...(current[itemName] || {}),
        [field]: value
      }
    }));
  };

  const totalMedicines = inventory.length;
  const totalStockUnits = inventory.reduce((sum, item) => sum + item.stock, 0);
  const lowStockItems = inventory.filter((item) => item.stock < 10);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-900">Pharmacist Dashboard</h1>
        <p className="mt-3 text-slate-600">Manage prescriptions, inventory, and customer orders from one place.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ['Pending prescriptions', '18'],
            ['Low stock alerts', '6'],
            ['Today’s orders', '24']
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Pharmacy profile</h2>
              <p className="mt-2 text-sm text-slate-600">Update your pharmacy details for billing and records.</p>
            </div>
            <div className="rounded-full bg-brand-100 px-3 py-1 text-sm font-medium text-brand-700">Active</div>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Pharmacy name</label>
              <input
                value={profile.name}
                onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Phone</label>
              <input
                value={profile.phone}
                onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">Address</label>
              <input
                value={profile.address}
                onChange={(event) => setProfile((current) => ({ ...current, address: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">License number</label>
              <input
                value={profile.license}
                onChange={(event) => setProfile((current) => ({ ...current, license: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-2 flex items-end justify-end">
              <button
                type="button"
                onClick={handleProfileUpdate}
                className="rounded-2xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
              >
                Update Profile
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <form onSubmit={handleAddMedicine} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-xl font-semibold text-slate-900">Add new medicine</h2>
            <p className="mt-2 text-sm text-slate-600">Add a medicine name and opening stock for inventory.</p>
            <div className="mt-4 space-y-3">
              <input
                value={medicineName}
                onChange={(event) => setMedicineName(event.target.value)}
                placeholder="Medicine name"
                className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                placeholder="Stock quantity"
                className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Original amount</label>
                  <input
                    type="number"
                    min="0"
                    value={originalPrice}
                    onChange={(event) => setOriginalPrice(event.target.value)}
                    placeholder="₹ Original price"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Offer amount</label>
                  <input
                    type="number"
                    min="0"
                    value={offerPrice}
                    onChange={(event) => setOfferPrice(event.target.value)}
                    placeholder="₹ Offer price"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button className="w-full rounded-2xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white">
                Save medicine
              </button>
            </div>
            {message ? <p className="mt-3 text-sm text-brand-700">{message}</p> : null}
          </form>

          <div className="rounded-3xl border border-slate-200 bg-white p-5">
            <h2 className="text-xl font-semibold text-slate-900">Current stock</h2>
            <div className="mt-4 space-y-3">
              {inventory.map((item) => (
                <div key={item.name} className="rounded-2xl bg-slate-50 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-slate-900">{item.name}</p>
                      <p className="text-sm text-slate-500">{item.stock} in stock</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleStockUpdate(item.name, -1)}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-lg text-slate-700"
                      >
                        −
                      </button>
                      <button
                        onClick={() => handleStockUpdate(item.name, 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-lg text-slate-700"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveMedicine(item.name)}
                        className="rounded-full border border-rose-200 px-3 py-1 text-xs font-medium text-rose-600"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">Original amount</label>
                      <input
                        type="number"
                        min="0"
                        value={priceEdits[item.name]?.originalPrice ?? item.originalPrice}
                        onChange={(event) => handlePriceEditChange(item.name, 'originalPrice', event.target.value)}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">Offer amount</label>
                      <input
                        type="number"
                        min="0"
                        value={priceEdits[item.name]?.price ?? item.price}
                        onChange={(event) => handlePriceEditChange(item.name, 'price', event.target.value)}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSaveMedicinePrices(item)}
                    className="mt-3 w-full rounded-2xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
                  >
                    Save prices
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Inventory summary</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-white p-3">
                  <p className="text-sm text-slate-500">Medicines</p>
                  <p className="mt-1 text-xl font-semibold text-slate-900">{totalMedicines}</p>
                </div>
                <div className="rounded-2xl bg-white p-3">
                  <p className="text-sm text-slate-500">Total units</p>
                  <p className="mt-1 text-xl font-semibold text-slate-900">{totalStockUnits}</p>
                </div>
                <div className="rounded-2xl bg-white p-3">
                  <p className="text-sm text-slate-500">Low stock</p>
                  <p className="mt-1 text-xl font-semibold text-amber-600">{lowStockItems.length}</p>
                </div>
              </div>
              {lowStockItems.length > 0 ? (
                <p className="mt-3 text-sm text-slate-600">
                  Low stock items: {lowStockItems.map((item) => item.name).join(', ')}
                </p>
              ) : (
                <p className="mt-3 text-sm text-slate-600">All medicines are comfortably stocked.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PharmacistDashboard;
