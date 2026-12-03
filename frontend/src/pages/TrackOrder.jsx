import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Package,
  Search,
  ShoppingBag,
  Truck,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/useStore';
import {
  buildGuestTrackMessage,
  buildWhatsAppUrl,
  formatINR,
} from '../utils/whatsapp';

const ORDER_STEPS = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered'];

const STATUS_BADGE = {
  Placed: 'bg-blue-50 text-blue-700 border-blue-200',
  Confirmed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Packed: 'bg-amber-50 text-amber-700 border-amber-200',
  Shipped: 'bg-sky-50 text-sky-700 border-sky-200',
  Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
};

export default function TrackOrder() {
  const [searchParams] = useSearchParams();
  const initialOrderId = searchParams.get('orderId') || '';
  const { orders, cms, lookupOrders } = useStore();

  const [orderQuery, setOrderQuery] = useState(initialOrderId);
  const [whatsappQuery, setWhatsappQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const runSearch = useCallback(
    async (ordId, phone) => {
      if (!String(ordId || '').trim() && !String(phone || '').trim()) return;
      setSearching(true);
      setHasSearched(true);
      try {
        const found = await lookupOrders({
          orderNumber: ordId,
          whatsapp: phone,
        });
        setResults(found);
        setSelectedOrder(found[0] || null);
      } finally {
        setSearching(false);
      }
    },
    [lookupOrders]
  );

  useEffect(() => {
    if (initialOrderId) {
      setOrderQuery(initialOrderId);
      runSearch(initialOrderId, '');
    } else if (orders.length > 0 && !hasSearched) {
      setSelectedOrder(orders[0]);
    }
  }, [initialOrderId, orders, hasSearched, runSearch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(orderQuery, whatsappQuery);
  };

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const whatsappTrackHref = selectedOrder
    ? buildWhatsAppUrl(
        cms?.whatsappNumber || '919876543210',
        buildGuestTrackMessage(selectedOrder, origin)
      )
    : buildWhatsAppUrl(
        cms?.whatsappNumber || '919876543210',
        'Hi Shyvora Support! I want to track my order.'
      );

  const currentStepIdx = selectedOrder
    ? ORDER_STEPS.indexOf(selectedOrder.status)
    : -1;

  return (
    <div className="space-y-6">
      {/* Top Banner & Search Card */}
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-gray-100">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-2">
              <MessageCircle size={13} /> Zero Sign-In • Track via WhatsApp
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900">
              Track Your Pay &amp; Go Order
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Enter your Order ID or the WhatsApp number used at checkout to see live progress or chat on WhatsApp.
            </p>
          </div>
          <a
            href={whatsappTrackHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-sm px-5 py-3 rounded-xl shadow-md shadow-emerald-600/20 transition-all active:scale-95 whitespace-nowrap"
          >
            <MessageCircle size={18} />
            <span>Message on WhatsApp</span>
          </a>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-3"
        >
          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Order ID
            </label>
            <input
              type="text"
              value={orderQuery}
              onChange={(e) => setOrderQuery(e.target.value)}
              placeholder="e.g. SHY-104829"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
            />
          </div>
          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              WhatsApp Number (Optional)
            </label>
            <input
              type="tel"
              value={whatsappQuery}
              onChange={(e) => setWhatsappQuery(e.target.value)}
              placeholder="e.g. 9876543210"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
            />
          </div>
          <div className="md:col-span-2 flex items-end">
            <button
              type="submit"
              disabled={searching}
              className="w-full bg-gradient-to-r from-[#2563eb] to-[#5835e5] hover:from-[#1d4ed8] hover:to-[#4723c2] text-white font-bold py-2.5 px-5 rounded-xl shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <Search size={16} />
              <span>{searching ? 'Finding...' : 'Track'}</span>
            </button>
          </div>
        </form>

        {/* Recent Guest Orders Quick Pills */}
        {orders.length > 0 && (
          <div className="mt-5 pt-4 border-t border-gray-100 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-gray-500">
              Recent orders on this device:
            </span>
            {orders.slice(0, 5).map((ord) => {
              const active = selectedOrder?.orderNumber === ord.orderNumber;
              return (
                <button
                  key={ord.orderNumber}
                  type="button"
                  onClick={() => {
                    setOrderQuery(ord.orderNumber);
                    setSelectedOrder(ord);
                    setResults([ord]);
                  }}
                  className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-colors ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  #{ord.orderNumber} ({ord.status})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Multiple Results Selector */}
      {results.length > 1 && (
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-gray-500 mr-1">
            Matching orders:
          </span>
          {results.map((ord) => (
            <button
              key={ord.orderNumber}
              type="button"
              onClick={() => setSelectedOrder(ord)}
              className={`text-xs font-bold px-3 py-1.5 rounded-lg border ${
                selectedOrder?.orderNumber === ord.orderNumber
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-gray-50 text-gray-700 border-gray-200'
              }`}
            >
              #{ord.orderNumber} • ₹{formatINR(ord.totalPrice)}
            </button>
          ))}
        </div>
      )}

      {/* Selected Order Status Card */}
      {selectedOrder ? (
        <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-100">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-extrabold text-gray-900">
                  Order #{selectedOrder.orderNumber}
                </h2>
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    STATUS_BADGE[selectedOrder.status] || STATUS_BADGE.Placed
                  }`}
                >
                  {selectedOrder.status}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Placed for <span className="font-semibold text-gray-800">{selectedOrder.customerName}</span> • WhatsApp:{' '}
                <span className="font-semibold text-emerald-700">{selectedOrder.whatsappNumber}</span>
              </p>
            </div>

            <a
              href={whatsappTrackHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-colors"
            >
              <MessageCircle size={16} className="text-emerald-600" />
              <span>Track This Order on WhatsApp</span>
            </a>
          </div>

          {/* Visual Progress Stepper */}
          {selectedOrder.status === 'Cancelled' ? (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-700">
              <XCircle size={22} className="flex-shrink-0" />
              <div>
                <p className="font-bold text-sm">This order was cancelled</p>
                {selectedOrder.trackingNote && (
                  <p className="text-xs mt-0.5">{selectedOrder.trackingNote}</p>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {ORDER_STEPS.map((step, index) => {
                const done = currentStepIdx >= index;
                const active = currentStepIdx === index;
                const StepIcon =
                  index === 0
                    ? ShoppingBag
                    : index === 1
                      ? CheckCircle2
                      : index === 2
                        ? Package
                        : index === 3
                          ? Truck
                          : CheckCircle2;

                return (
                  <div
                    key={step}
                    className={`rounded-xl p-3.5 border transition-all ${
                      active
                        ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-500/15'
                        : done
                          ? 'border-emerald-200 bg-emerald-50/50'
                          : 'border-gray-100 bg-gray-50/60 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <StepIcon
                        size={18}
                        className={
                          active
                            ? 'text-blue-600'
                            : done
                              ? 'text-emerald-600'
                              : 'text-gray-400'
                        }
                      />
                      <span className="text-[10px] font-bold text-gray-400">
                        0{index + 1}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-gray-900">{step}</p>
                  </div>
                );
              })}
            </div>
          )}

          {selectedOrder.trackingNote && (
            <div className="bg-sky-50/70 border border-sky-200/80 rounded-xl px-4 py-3 flex items-start gap-3">
              <Clock size={17} className="text-sky-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-bold text-sky-900">Latest Update</p>
                <p className="text-xs text-sky-800 mt-0.5">
                  {selectedOrder.trackingNote}
                </p>
              </div>
            </div>
          )}

          {/* Details Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-sm font-bold text-gray-900">Items Ordered</h3>
              {(selectedOrder.orderItems || []).map((item, idx) => (
                <div
                  key={`${item.name}_${idx}`}
                  className="flex items-center gap-4 p-3.5 rounded-xl border border-gray-100 bg-gray-50/60"
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-14 h-14 rounded-lg object-contain bg-white p-1.5 border border-gray-100"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-gray-900 truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      Qty: {item.qty || item.quantity || 1} × ₹{formatINR(item.price)}
                    </p>
                  </div>
                  <p className="font-bold text-sm text-gray-900">
                    ₹{formatINR(Number(item.price) * Number(item.qty || item.quantity || 1))}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 text-sm space-y-2">
                <h3 className="font-bold text-gray-900 mb-2">Payment Summary</h3>
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{formatINR(selectedOrder.itemsPrice)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>GST (18%)</span>
                  <span>₹{formatINR(selectedOrder.taxPrice)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Method</span>
                  <span className="font-semibold text-gray-800">
                    {selectedOrder.paymentMethod}
                  </span>
                </div>
                <div className="pt-2 border-t border-gray-200 flex justify-between font-extrabold text-gray-900 text-base">
                  <span>Total</span>
                  <span>₹{formatINR(selectedOrder.totalPrice)}</span>
                </div>
              </div>

              {selectedOrder.shippingAddress && (
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 text-xs text-gray-600 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-gray-900 text-sm mb-1">
                    <MapPin size={14} className="text-blue-600" /> Delivery Address
                  </div>
                  <p>{selectedOrder.shippingAddress.address}</p>
                  <p>
                    {selectedOrder.shippingAddress.city} -{' '}
                    {selectedOrder.shippingAddress.postalCode}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-12 border border-gray-100 shadow-sm text-center">
          <Package size={40} className="text-gray-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-gray-800">
            {hasSearched ? 'No matching order found' : 'No recent orders on this device yet'}
          </h3>
          <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">
            {hasSearched
              ? 'Check your Order ID or WhatsApp number, or reach out directly on WhatsApp support.'
              : 'Shop any product using Pay & Go checkout and track every delivery update via WhatsApp.'}
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              to="/products"
              className="bg-primary text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-primary/90 transition-colors"
            >
              Browse Products
            </Link>
            <a
              href={whatsappTrackHref}
              target="_blank"
              rel="noreferrer"
              className="bg-emerald-600 text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-emerald-700 transition-colors inline-flex items-center gap-1.5"
            >
              <MessageCircle size={15} /> WhatsApp Support
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
