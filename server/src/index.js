import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createInvoicePDF } from './utils/invoice.js';

dotenv.config();

export const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const demoUsers = {
  'pharma@mediconnect.com': {
    role: 'pharmacist',
    password: 'pharma123',
    name: 'Dr. Amina Rao'
  },
  'supplier@mediconnect.com': {
    role: 'supplier',
    password: 'supplier123',
    name: 'Ravi Menon'
  }
};

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'MediConnect API' });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const user = demoUsers[email.toLowerCase()];
  if (!user || user.password !== password) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  return res.json({
    user: {
      id: email.toLowerCase(),
      name: user.name,
      role: user.role,
      email: email.toLowerCase()
    }
  });
});

app.post('/api/invoices/generate', async (req, res) => {
  try {
    const { customerName, items, orderId } = req.body;
    const invoiceBuffer = await createInvoicePDF({ customerName, items, orderId });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=invoice.pdf');
    res.send(invoiceBuffer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Invoice generation failed' });
  }
});

app.listen(PORT, () => {
  console.log(`MediConnect server running on port ${PORT}`);
});
