import test from 'node:test';
import assert from 'node:assert/strict';
import { createInvoicePDF } from '../src/utils/invoice.js';

test('creates a pdf buffer for an invoice', async () => {
  const buffer = await createInvoicePDF({
    customerName: 'Aarav',
    orderId: 'ORD-1001',
    items: [{ name: 'Paracetamol', qty: 2, unitPrice: 25 }]
  });

  assert.ok(Buffer.isBuffer(buffer));
  assert.ok(buffer.length > 0);
});
