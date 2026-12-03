import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ShoppingBag, X } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useStore } from '../context/useStore';
import { formatINR } from '../utils/whatsapp';
import GuestCheckoutModal from './GuestCheckoutModal';

export default function CartBarOverlay() {
  const {
    cart,
    isCartBarOpen,
    lastAddedProduct,
    cartBarPulse,
    dismissCartBar,
  } = useShop();
  const { cms } = useStore();
  const location = useLocation();

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isHighlighting, setIsHighlighting] = useState(false);
  const pulseTimerRef = useRef(null);

  useEffect(() => {
    if (cartBarPulse === 0) return undefined;
    setIsHighlighting(true);
    if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = setTimeout(() => {
      setIsHighlighting(false);
    }, 300);
    return () => {
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    };
  }, [cartBarPulse]);

  const gstRate = Number(cms?.gstRate ?? 18);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const gstAmount = Math.round(subtotal * (gstRate / 100) * 100) / 100;
  const totalWithGst = Math.round((subtotal + gstAmount) * 100) / 100;

  const isStorefront = !location.pathname.startsWith('/admin');
  const showBar =
    isStorefront &&
    isCartBarOpen &&
    totalItems > 0 &&
    location.pathname !== '/cart';

  return (
    <>
      {showBar && (
        <div
          role="region"
          aria-label="Cart summary bar"
          className="fixed bottom-0 inset-x-0 sm:bottom-5 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-[calc(100%-2rem)] sm:max-w-4xl z-[60]"
        >
          <div
            className={`cart-bar-enter relative overflow-hidden bg-[#0f172a]/95 backdrop-blur-xl text-white rounded-t-2xl sm:rounded-2xl border transition-all duration-200 shadow-[0_16px_48px_rgba(15,23,42,0.34)] ${
              isHighlighting
                ? 'border-sky-400/70 ring-2 ring-sky-400/35'
                : 'border-white/15'
            }`}
          >
            {/* Top accent line */}
            <div className="h-[2px] w-full bg-gradient-to-r from-[#2563eb] via-[#38bdf8] to-[#5835e5]" />

            <div className="px-4 py-3.5 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-5">
              {/* Left: Item Count & Last Added */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 text-sky-300 flex items-center justify-center flex-shrink-0">
                  <ShoppingBag size={19} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm sm:text-base font-bold text-white">
                      {totalItems} {totalItems === 1 ? 'Item' : 'Items'}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/25">
                      Added
                    </span>
                  </div>
                  {lastAddedProduct && (
                    <p className="text-xs text-slate-300 truncate max-w-[230px] sm:max-w-[250px] mt-0.5">
                      {lastAddedProduct.name}
                    </p>
                  )}
                </div>
              </div>

              {/* Middle: Subtotal + 18% GST + Total */}
              <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 border-t border-white/10 pt-2.5 sm:border-t-0 sm:pt-0">
                <div className="text-left sm:text-right">
                  <p className="text-[11px] text-slate-300 font-medium">
                    ₹{formatINR(subtotal)}{' '}
                    <span className="text-sky-300">
                      + {gstRate}% GST (₹{formatINR(gstAmount)})
                    </span>
                  </p>
                  <div className="flex items-baseline sm:justify-end gap-1.5 mt-0.5">
                    <span className="text-xs text-slate-400 font-medium">
                      Total:
                    </span>
                    <span className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                      ₹{formatINR(totalWithGst)}
                    </span>
                  </div>
                </div>

                {/* Right: View Cart, Place Order, Dismiss */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    to="/cart"
                    onClick={dismissCartBar}
                    className="hidden md:inline-flex items-center px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:text-white bg-white/10 hover:bg-white/15 border border-white/10 transition-colors"
                  >
                    View Cart
                  </Link>

                  <button
                    type="button"
                    onClick={() => setIsCheckoutOpen(true)}
                    className="bg-gradient-to-r from-[#2563eb] to-[#5835e5] hover:from-[#1d4ed8] hover:to-[#4723c2] text-white text-xs sm:text-sm font-bold px-4 sm:px-5 py-2.5 rounded-xl shadow-lg shadow-blue-600/30 transition-all active:scale-95 flex items-center gap-2 whitespace-nowrap"
                  >
                    <span>Place Order</span>
                    <ArrowRight size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={dismissCartBar}
                    aria-label="Dismiss cart bar"
                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <GuestCheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cart}
      />
    </>
  );
}
