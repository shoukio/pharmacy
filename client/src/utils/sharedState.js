const STORAGE_KEY = 'mediconnect-pharmacy-state';

const initialState = {
  inventory: [
    {
      id: 'med-001',
      name: 'Paracetamol 500mg',
      composition: 'Paracetamol',
      category: 'Pain Relief',
      brand: 'MediCare',
      batchNo: 'BATCH-101',
      expiryDate: '2025-12-31',
      mrp: 30,
      sellingPrice: 25,
      taxPercent: 12,
      stockQty: 120,
      lowStockThreshold: 20,
      unit: 'strip',
      manufacturer: 'MediCare Pharma',
      isActive: true
    },
    {
      id: 'med-002',
      name: 'Amoxicillin 250mg',
      composition: 'Amoxicillin',
      category: 'Antibiotics',
      brand: 'LifeWell',
      batchNo: 'BATCH-202',
      expiryDate: '2025-07-15',
      mrp: 100,
      sellingPrice: 89,
      taxPercent: 12,
      stockQty: 48,
      lowStockThreshold: 10,
      unit: 'strip',
      manufacturer: 'LifeWell Labs',
      isActive: true
    },
    {
      id: 'med-003',
      name: 'Vitamin D3',
      composition: 'Cholecalciferol',
      category: 'Supplements',
      brand: 'HealthLane',
      batchNo: 'BATCH-303',
      expiryDate: '2026-03-20',
      mrp: 220,
      sellingPrice: 180,
      taxPercent: 5,
      stockQty: 65,
      lowStockThreshold: 15,
      unit: 'bottle',
      manufacturer: 'HealthLane Labs',
      isActive: true
    }
  ],
  profile: {
    name: 'MediCare Pharmacy',
    address: '12, Green Park, Bengaluru',
    phone: '+91 98765 43210',
    license: 'PH-2026-001'
  },
  settings: {
    taxPercent: 12,
    lowStockDefault: 10,
    expiryAlertDays: 30
  },
  bills: [],
  staff: [
    { id: 'user-001', name: 'Dr. Amina Rao', email: 'pharma@mediconnect.com', role: 'admin' },
    { id: 'user-002', name: 'Ravi Menon', email: 'supplier@mediconnect.com', role: 'cashier' }
  ]
};

function normalizeState(state) {
  const base = state && typeof state === 'object' ? state : {};

  return {
    ...initialState,
    ...base,
    inventory: Array.isArray(base.inventory) ? base.inventory : initialState.inventory,
    profile: { ...initialState.profile, ...(base.profile || {}) },
    settings: { ...initialState.settings, ...(base.settings || {}) },
    bills: Array.isArray(base.bills) ? base.bills : [],
    staff: Array.isArray(base.staff) ? base.staff : initialState.staff
  };
}

export function getSharedState() {
  if (typeof window === 'undefined') {
    return initialState;
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? normalizeState(JSON.parse(saved)) : initialState;
  } catch {
    return initialState;
  }
}

export function saveSharedState(state) {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeState(state)));
  } catch {
    // Ignore storage errors so the app can keep running.
  }
}

export function updateSharedState(updater) {
  const current = getSharedState();
  const nextState = updater(current);
  saveSharedState(nextState);
  return nextState;
}

export function updateSharedInventory(updater) {
  return updateSharedState((current) => ({ ...current, inventory: updater(current.inventory) }));
}

export function updateSharedProfile(updater) {
  return updateSharedState((current) => ({ ...current, profile: updater(current.profile) }));
}

export function updateSharedSettings(updater) {
  return updateSharedState((current) => ({ ...current, settings: updater(current.settings) }));
}

export function addBill(bill) {
  return updateSharedState((current) => ({
    ...normalizeState(current),
    bills: [bill, ...(Array.isArray(current?.bills) ? current.bills : [])]
  }));
}

export function emitCartUpdate() {
  if (typeof window === 'undefined') {
    return;
  }
  window.dispatchEvent(new Event('mediconnect-cart-updated'));
}

export function getCartItems() {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const saved = localStorage.getItem('mediconnect-cart');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}
