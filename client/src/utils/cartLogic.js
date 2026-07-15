export function addItemToCart(cartItems, inventoryItems, medicineName, quantity) {
  const medicine = inventoryItems.find((item) => item.name === medicineName);
  const requestedQuantity = Number(quantity) || 0;

  if (!medicine) {
    return { cartItems, inventoryItems, error: 'Medicine not found.' };
  }

  if (requestedQuantity < 1) {
    return { cartItems, inventoryItems, error: 'Please choose a quantity greater than zero.' };
  }

  const availableStock = medicine.stock;

  if (requestedQuantity > availableStock) {
    return {
      cartItems,
      inventoryItems,
      error: `Only ${availableStock} unit${availableStock === 1 ? '' : 's'} available in stock.`
    };
  }

  const existingIndex = cartItems.findIndex((item) => item.name === medicineName);
  const updatedCart = [...cartItems];

  if (existingIndex >= 0) {
    updatedCart[existingIndex] = {
      ...updatedCart[existingIndex],
      qty: updatedCart[existingIndex].qty + requestedQuantity
    };
  } else {
    updatedCart.push({ ...medicine, qty: requestedQuantity });
  }

  const updatedInventory = inventoryItems.map((item) =>
    item.name === medicineName ? { ...item, stock: item.stock - requestedQuantity } : item
  );

  return { cartItems: updatedCart, inventoryItems: updatedInventory, error: null };
}

export function updateCartItemQuantity(cartItems, inventoryItems, medicineName, nextQuantity) {
  const itemInCart = cartItems.find((item) => item.name === medicineName);
  if (!itemInCart) {
    return { cartItems, inventoryItems, error: 'Item not found in cart.' };
  }

  const normalizedQuantity = Math.max(1, Number(nextQuantity) || 1);
  const previousQuantity = itemInCart.qty;
  const delta = normalizedQuantity - previousQuantity;
  const medicine = inventoryItems.find((item) => item.name === medicineName);

  if (!medicine) {
    return { cartItems, inventoryItems, error: 'Medicine not found.' };
  }

  const availableStock = medicine.stock + previousQuantity;
  if (normalizedQuantity > availableStock) {
    return {
      cartItems,
      inventoryItems,
      error: `Only ${availableStock} unit${availableStock === 1 ? '' : 's'} available in stock.`
    };
  }

  const updatedCart = cartItems.map((item) =>
    item.name === medicineName ? { ...item, qty: normalizedQuantity } : item
  );

  const updatedInventory = inventoryItems.map((item) => {
    if (item.name !== medicineName) {
      return item;
    }
    return { ...item, stock: item.stock - delta };
  });

  return { cartItems: updatedCart, inventoryItems: updatedInventory, error: null };
}

export function removeItemFromCart(cartItems, inventoryItems, medicineName) {
  const cartItem = cartItems.find((item) => item.name === medicineName);
  const updatedInventory = inventoryItems.map((item) => {
    if (item.name !== medicineName || !cartItem) {
      return item;
    }
    return { ...item, stock: item.stock + cartItem.qty };
  });

  return { cartItems: cartItems.filter((item) => item.name !== medicineName), inventoryItems: updatedInventory };
}

export function completeSale(cartItems, inventoryItems) {
  // Inventory is already updated as items are added or adjusted in the cart.
  return { cartItems: [], inventoryItems };
}
