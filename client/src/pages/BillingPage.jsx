import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { addBill, emitCartUpdate } from '../utils/sharedState';

const defaultItems = [
  { name: 'Paracetamol 500mg', qty: 2, unitPrice: 25, discount: 5, gst: 12, seller: 'MediCare Pharmacy' },
  { name: 'Vitamin D3', qty: 1, unitPrice: 180, discount: 10, gst: 18, seller: 'HealthLane' }
];

function BillingPage() {
  const location = useLocation();
  const cartItems = location.state?.cartItems || JSON.parse(localStorage.getItem('mediconnect-cart') || 'null') || defaultItems;
  const [items, setItems] = useState(cartItems.map((item) => ({
    ...item,
    unitPrice: item.price || 0,
    discount: item.discount || 5,
    gst: item.gst || 12,
    seller: item.seller || 'MediCare Pharmacy'
  })));
  const [customer, setCustomer] = useState({
    name: 'Aarav Nair',
    place: '12, Green Park, Bengaluru',
    mobile: '+91 98765 43210'
  });
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [paymentStatus, setPaymentStatus] = useState('Pending');

  const handleItemChange = (name, field, value) => {
    setItems((current) =>
      current.map((item) =>
        item.name === name
          ? { ...item, [field]: field === 'unitPrice' || field === 'discount' ? Number(value) : value }
          : item
      )
    );
  };

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
    const discount = items.reduce((sum, item) => sum + (item.qty * item.unitPrice * item.discount) / 100, 0);
    const taxable = subtotal - discount;
    const cgst = taxable * 0.09;
    const sgst = taxable * 0.09;
    const igst = 0;
    const deliveryCharge = 40;
    const grandTotal = taxable + cgst + sgst + igst + deliveryCharge;

    return { subtotal, discount, cgst, sgst, igst, deliveryCharge, grandTotal, taxable };
  }, [items]);

  const handleSaveBill = (nextPaymentMode = paymentMode, nextPaymentStatus = paymentStatus) => {
    setSaveMessage('');

    try {
      setPaymentMode(nextPaymentMode);
      setPaymentStatus(nextPaymentStatus);

      const now = new Date();
      const bill = {
        id: `bill-${now.getTime()}`,
        billNo: `INV-${now.toISOString().slice(0, 10).replace(/-/g, '')}-${String(now.getTime()).slice(-4)}`,
        createdAt: now.toISOString(),
        customerName: customer.name,
        customerPlace: customer.place,
        mobile: customer.mobile,
        paymentMode: nextPaymentMode,
        paymentStatus: nextPaymentStatus,
        grandTotal: totals.grandTotal,
        subtotal: totals.subtotal,
        discount: totals.discount,
        items: items.map((item) => ({
          medicineName: item.name,
          qty: item.qty,
          unitPrice: item.unitPrice,
          discount: item.discount,
          gst: item.gst
        }))
      };

      addBill(bill);
      localStorage.removeItem('mediconnect-cart');
      emitCartUpdate();
      setSaveMessage(`Saved successfully at ${now.toLocaleString()}`);
    } catch (error) {
      setSaveMessage('Unable to save the bill right now.');
    }
  };

  const handleMarkPaidOffline = () => {
    handleSaveBill('Offline', 'Paid');
  };

  const handleCompleteBilling = () => {
    handleSaveBill(paymentMode, 'Paid');
  };

  const handleDownloadInvoice = async () => {
    setDownloadError('');
    setDownloading(true);

    try {
      const response = await fetch('/api/invoices/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customer.name,
          orderId: location.state?.orderId || `ORD-${Date.now()}`,
          items: items.map((item) => ({ name: item.name, qty: item.qty, unitPrice: item.unitPrice }))
        })
      });

      if (!response.ok) {
        throw new Error('Invoice request failed');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      const fallbackContent = [
        'MediConnect Pharmacy Invoice',
        `Customer: ${customer.name}`,
        `Mobile: ${customer.mobile}`,
        `Grand Total: ₹${totals.grandTotal.toFixed(2)}`,
        ...items.map((item) => `${item.name} x ${item.qty} @ ₹${item.unitPrice}`)
      ].join('\n');

      const fallbackBlob = new Blob([fallbackContent], { type: 'text/plain' });
      const url = URL.createObjectURL(fallbackBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${Date.now()}.txt`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setDownloadError('Invoice service was unavailable, so a text invoice was downloaded instead.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-600">Billing</p>
        <h1 className="text-3xl font-semibold text-slate-900">Professional invoice and payment summary</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-start justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Invoice #INV-20260710-001</h2>
              <p className="text-sm text-slate-500">Issued on 10 July 2026 • Order ID #ORD-4821</p>
            </div>
            <div className="rounded-full bg-brand-50 px-3 py-2 text-sm font-medium text-brand-700">
              {paymentStatus === 'Paid' ? `Paid via ${paymentMode}` : `Payment: ${paymentStatus}`}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Customer</p>
              <input
                value={customer.name}
                onChange={(event) => setCustomer((current) => ({ ...current, name: event.target.value }))}
                className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                placeholder="Buyer name"
              />
              <input
                value={customer.place}
                onChange={(event) => setCustomer((current) => ({ ...current, place: event.target.value }))}
                className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                placeholder="Place"
              />
              <input
                value={customer.mobile}
                onChange={(event) => setCustomer((current) => ({ ...current, mobile: event.target.value }))}
                className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                placeholder="Mobile number"
              />
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Seller</p>
              <p className="font-semibold text-slate-900">MediCare Pharmacy</p>
              <p className="text-sm text-slate-600">GSTIN: 29ABCDE1234F1Z5</p>
              <p className="text-sm text-slate-600">Digital signature enabled</p>
            </div>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Medicine</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Unit</th>
                  <th className="px-4 py-3">Discount</th>
                  <th className="px-4 py-3">GST</th>
                  <th className="px-4 py-3">Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.name} className="border-t border-slate-200">
                    <td className="px-4 py-3">{item.name}</td>
                    <td className="px-4 py-3">{item.qty}</td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min="0"
                        value={item.unitPrice}
                        onChange={(event) => handleItemChange(item.name, 'unitPrice', event.target.value)}
                        className="w-24 rounded-lg border border-slate-200 px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min="0"
                        value={item.discount}
                        onChange={(event) => handleItemChange(item.name, 'discount', event.target.value)}
                        className="w-20 rounded-lg border border-slate-200 px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-3">{item.gst}%</td>
                    <td className="px-4 py-3">₹{item.qty * item.unitPrice}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Billing summary</h2>
          <div className="mt-6 space-y-3 text-sm text-slate-600">
            <div className="flex justify-between"><span>Subtotal</span><span>₹{totals.subtotal}</span></div>
            <div className="flex justify-between"><span>Discount</span><span>-₹{totals.discount.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Taxable Amount</span><span>₹{totals.taxable.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>CGST</span><span>₹{totals.cgst.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>SGST</span><span>₹{totals.sgst.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>IGST</span><span>₹{totals.igst.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>₹{totals.deliveryCharge}</span></div>
            <div className="mt-4 flex justify-between border-t border-slate-200 pt-4 text-base font-semibold text-slate-900">
              <span>Grand Total</span>
              <span>₹{totals.grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-slate-900 p-4 text-sm text-slate-200">
            <p className="font-semibold text-white">Invoice actions</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={handleMarkPaidOffline} className="rounded-full bg-emerald-700 px-3 py-2 text-sm font-medium text-white">
                Mark paid (Offline)
              </button>
              <button onClick={handleDownloadInvoice} disabled={downloading} className="rounded-full bg-white px-3 py-2 text-sm font-medium text-slate-900">
                {downloading ? 'Downloading…' : 'Download PDF'}
              </button>
              <button onClick={() => window.print()} className="rounded-full border border-slate-700 px-3 py-2 text-sm font-medium text-slate-100">Print</button>
              <button disabled className="rounded-full border border-slate-700 px-3 py-2 text-sm font-medium text-slate-100 opacity-50">Email invoice</button>
            </div>
            {saveMessage ? <p className="mt-3 text-sm text-emerald-500">{saveMessage}</p> : null}
            {downloadError ? <p className="mt-3 text-sm text-rose-600">{downloadError}</p> : null}
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button onClick={handleCompleteBilling} className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm">
          Complete
        </button>
      </div>
    </section>
  );
}

export default BillingPage;
