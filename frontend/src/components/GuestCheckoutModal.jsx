import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Truck,
  X,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useStore } from '../context/useStore';
import {
  buildGuestTrackMessage,
  buildWhatsAppUrl,
  formatINR,
} from '../utils/whatsapp';

const PAYMENT_OPTIONS = [
  { id: 'UPI', label: 'UPI / QR Pay', sub: 'Instant Pay', icon: Smartphone },
  { id: 'Card', label: 'Credit / Debit Card', sub: 'Visa, MC, RuPay', icon: CreditCard },
  { id: 'COD', label: 'Cash on Delivery', sub: 'Pay at doorstep', icon: Truck },
];

export default function GuestCheckoutModal({ isOpen, onClose, cartItems = [] }) {
  const { clearCart } = useShop();
  const { cms, placeGuestOrder } = useStore();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  if (!isOpen && !placedOrder) return null;

  const gstRate = Number(cms?.gstRate ?? 18);
  const totalItems = cartItems.reduce(
    (sum, item) => sum + Number(item.quantity || item.qty || 1),
    0
  );
  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || item.qty || 1),
    0
  );
  const gstAmount = Math.round(subtotal * (gstRate / 100) * 100) / 100;
  const totalWithGst = Math.round((subtotal + gstAmount) * 100) / 100;

  const handleClose = () => {
    setPlacedOrder(null);
    setError('');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const digits = whatsappNumber.replace(/\D/g, '');
    if (!customerName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit WhatsApp number for order tracking.');
      return;
    }
    if (!address.trim() || !city.trim() || !postalCode.trim()) {
      setError('Please enter your delivery address, city, and pincode.');
      return;
    }

    setSubmitting(true);
    try {
      const { order } = await placeGuestOrder({
        customerName: customerName.trim(),
        whatsappNumber: whatsappNumber.trim(),
        shippingAddress: {
          address: address.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
          country: 'India',
        },
        paymentMethod,
        cartItems,
      });

      clearCart();
      setPlacedOrder(order);
    } catch (err) {
      setError(err.message || 'Unable to place order right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const whatsappUrl = placedOrder
    ? buildWhatsAppUrl(
        cms?.whatsappNumber || '919876543210',
        buildGuestTrackMessage(placedOrder, origin)
      )
    : '#';

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-lg overflow-hidden my-auto">
        {placedOrder ? (
          <div className="p-6 sm:p-8 text-center relative">
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close order confirmation"
              className="absolute top-4 right-4 p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <X size={18} />
            </button>

            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={34} />
            </div>

            <span className="inline-block bg-emerald-100 text-emerald-700 text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2">
              Pay &amp; Go Confirmed
            </span>
            <h3 className="text-2xl font-extrabold text-gray-900">
              Order Placed Successfully!
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Order ID:{' '}
              <span className="font-extrabold text-gray-900">
                #{placedOrder.orderNumber}
              </span>
            </p>

            <div className="mt-5 bg-gray-50 rounded-xl p-4 border border-gray-100 text-sm space-y-2 text-left">
              <div className="flex justify-between text-gray-600">
                <span>Customer</span>
                <span className="font-semibold text-gray-900">
                  {placedOrder.customerName}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>WhatsApp Updates</span>
                <span className="font-semibold text-emerald-700">
                  {placedOrder.whatsappNumber}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Payment</span>
                <span className="font-semibold text-gray-900">
                  {placedOrder.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{formatINR(placedOrder.itemsPrice)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>GST ({gstRate}%)</span>
                <span>₹{formatINR(placedOrder.taxPrice)}</span>
              </div>
              <div className="pt-2 border-t border-gray-200 flex justify-between font-extrabold text-gray-900 text-base">
                <span>Total Paid</span>
                <span>₹{formatINR(placedOrder.totalPrice)}</span>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full bg-[#16a34a] hover:bg-[#15803d] text-white font-bold py-3.5 px-5 rounded-xl shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <MessageCircle size={19} />
                <span>Track via WhatsApp Message</span>
              </a>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const ordId = placedOrder.orderNumber;
                    handleClose();
                    navigate(`/track?orderId=${encodeURIComponent(ordId)}`);
                  }}
                  className="w-full border border-gray-200 hover:border-gray-300 bg-gray-50 hover:bg-gray-100 text-gray-800 font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors"
                >
                  Open Live Tracker
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="px-6 py-4 bg-gradient-to-r from-[#0f172a] to-[#1e1b4b] text-white flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck size={17} className="text-sky-400" />
                  <h3 className="font-bold text-base">Express Pay &amp; Go Checkout</h3>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  No sign-in or account required — track instantly on WhatsApp
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close checkout"
                className="p-1.5 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rahul Verma"
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full border border-emerald-200 bg-emerald-50/30 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1 text-xs font-semibold text-gray-700 mb-1">
                  <MapPin size={13} className="text-blue-600" /> Delivery Address
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Flat No., Street, Landmark"
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Bengaluru"
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Pincode
                  </label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="560001"
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = paymentMethod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPaymentMethod(opt.id)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          active
                            ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20'
                            : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                      >
                        <Icon
                          size={17}
                          className={active ? 'text-blue-600' : 'text-gray-500'}
                        />
                        <p className="text-xs font-bold text-gray-900 mt-1.5 leading-tight">
                          {opt.label}
                        </p>
                        <p className="text-[10px] text-gray-500 mt-0.5">{opt.sub}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/70 text-sm space-y-1.5">
                <div className="flex justify-between text-gray-600">
                  <span>
                    Subtotal ({totalItems} {totalItems === 1 ? 'Item' : 'Items'})
                  </span>
                  <span>₹{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>GST ({gstRate}%)</span>
                  <span>₹{formatINR(gstAmount)}</span>
                </div>
                <div className="flex justify-between text-emerald-600 text-xs font-semibold">
                  <span>Express Shipping</span>
                  <span>Free</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between font-extrabold text-gray-900 text-base">
                  <span>Total Payable</span>
                  <span>₹{formatINR(totalWithGst)}</span>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-200/70 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-gradient-to-r from-[#2563eb] to-[#5835e5] hover:from-[#1d4ed8] hover:to-[#4723c2] text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-70"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  <span>
                    {paymentMethod === 'COD'
                      ? `Place Order (₹${formatINR(totalWithGst)})`
                      : `Pay ₹${formatINR(totalWithGst)} & Go`}
                  </span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
