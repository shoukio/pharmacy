import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { app } from '../src/index.js';

test('accepts pharmacist demo credentials', async () => {
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));

  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'pharma@mediconnect.com', password: 'pharma123' })
    });

    assert.equal(response.status, 200);
    const payload = await response.json();
    assert.equal(payload.user.role, 'pharmacist');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('rejects invalid password', async () => {
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));

  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'supplier@mediconnect.com', password: 'wrong-pass' })
    });

    assert.equal(response.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
