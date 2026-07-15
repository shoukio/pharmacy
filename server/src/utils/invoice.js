import PDFDocument from 'pdfkit';
import { PassThrough } from 'node:stream';
import { v4 as uuidv4 } from 'uuid';

export function createInvoicePDF({ customerName = 'Guest', items = [], orderId = uuidv4() }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    const stream = new PassThrough();
    const chunks = [];

    stream.on('data', (chunk) => chunks.push(chunk));
    stream.on('end', () => resolve(Buffer.concat(chunks)));
    stream.on('error', reject);

    doc.on('error', reject);
    doc.pipe(stream);

    doc.fontSize(24).text('MediConnect Pharmacy Invoice', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12);
    doc.text(`Invoice #: INV-${Date.now()}`);
    doc.text(`Order ID: ${orderId}`);
    doc.text(`Customer: ${customerName}`);
    doc.moveDown();
    doc.text('Items');
    items.forEach((item, index) => {
      doc.text(`${index + 1}. ${item.name} | Qty: ${item.qty} | Price: ₹${item.unitPrice}`);
    });
    doc.moveDown();
    const subtotal = items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
    doc.text(`Subtotal: ₹${subtotal}`);
    doc.text('Payment Method: UPI');
    doc.text('Status: Paid');
    doc.end();
  });
}
