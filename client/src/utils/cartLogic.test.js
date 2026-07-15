import test from 'node:test';
import assert from 'node:assert/strict';
import { addItemToCart, completeSale, removeItemFromCart, updateCartItemQuantity } from './cartLogic.js';

test('adds medicine to cart without exceeding stock', () => {
  const initialInventory = [{ name: 'Paracetamol 500mg', stock: 10 }];
  const result = addItemToCart([], initialInventory, 'Paracetamol 500mg', 3);

  assert.equal(result.error, null);
  assert.equal(result.cartItems[0].qty, 3);
  assert.equal(result.cartItems[0].stock, 10);
});

test('prevents adding more than available stock', () => {
  const initialInventory = [{ name: 'Paracetamol 500mg', stock: 0 }];
  const result = addItemToCart([], initialInventory, 'Paracetamol 500mg', 1);

  assert.match(result.error, /Only 0 units available/);
});

test('removes an item from the cart', () => {
  const result = removeItemFromCart([
    { name: 'Paracetamol 500mg', qty: 2 },
    { name: 'Vitamin D3', qty: 1 }
  ], [{ name: 'Paracetamol 500mg', stock: 8 }, { name: 'Vitamin D3', stock: 9 }], 'Paracetamol 500mg');

  assert.equal(result.cartItems.length, 1);
  assert.equal(result.cartItems[0].name, 'Vitamin D3');
  assert.equal(result.inventoryItems[0].stock, 10);
});

test('updates cart quantity and adjusts stock', () => {
  const result = updateCartItemQuantity(
    [{ name: 'Paracetamol 500mg', qty: 2 }],
    [{ name: 'Paracetamol 500mg', stock: 8 }],
    'Paracetamol 500mg',
    4
  );

  assert.equal(result.cartItems[0].qty, 4);
  assert.equal(result.inventoryItems[0].stock, 6);
});

test('respects remaining stock when item is already in cart', () => {
  const initialInventory = [{ name: 'Paracetamol 500mg', stock: 7 }];
  const result = addItemToCart([{ name: 'Paracetamol 500mg', qty: 3 }], initialInventory, 'Paracetamol 500mg', 5);

  assert.equal(result.error, null);
  assert.equal(result.cartItems[0].qty, 8);
  assert.equal(result.inventoryItems[0].stock, 2);
});

test('clears cart after sale completion without altering inventory', () => {
  const inventory = [{ name: 'Paracetamol 500mg', stock: 6 }];
  const result = completeSale([{ name: 'Paracetamol 500mg', qty: 4 }], inventory);

  assert.equal(result.inventoryItems[0].stock, 6);
  assert.deepEqual(result.cartItems, []);
});
