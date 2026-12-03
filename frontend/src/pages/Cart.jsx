import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { useStore } from '../context/useStore';
import { Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR } from '../utils/whatsapp';
import GuestCheckoutModal from '../components/GuestCheckoutModal';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity } = useShop();
  const { cms } = useStore();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const gstRate = Number(cms?.gstRate ?? 18);
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const gstAmount = Math.round(subtotal * (gstRate / 100) * 100) / 100;
  const total = Math.round((subtotal + gstAmount) * 100) / 100;

  return (
    <div className="bg-white rounded-xl p-6 md:p-8 border border-gray-100 shadow-sm min-h-[500px]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800">Your Shopping Cart</h2>
        <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full w-fit">
          Express Pay &amp; Go — No Sign-In Required
        </span>
      </div>

      {cart.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trash2 size={32} className="text-gray-300" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Your cart is empty</h3>
          <p className="text-gray-500 mb-6">Looks like you haven&apos;t added anything to your cart yet.</p>
          <Link to="/products" className="inline-block bg-primary text-white px-6 py-3 rounded-lg font-semibold shadow-md hover:bg-primary/90 transition-colors">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1">
            <div className="space-y-4">
              {cart.map((item) => (
                <div key={item.id} className="flex flex-col sm:flex-row items-center gap-4 p-4 border border-gray-100 rounded-xl hover:shadow-sm transition-shadow">
                  <div className="w-24 h-24 bg-gray-50 rounded-lg p-2 flex-shrink-0">
                    <img src={item.img} alt={item.name} className="w-full h-full object-contain mix-blend-multiply" />
                  </div>
                  <div className="flex-1 w-full text-center sm:text-left">
                    <h4 className="font-semibold text-gray-800 mb-1">{item.name}</h4>
                    <p className="text-xs text-gray-500 mb-2">{item.category}</p>
                    <p className="font-bold text-gray-900">₹{formatINR(item.price)}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center bg-gray-50 rounded-lg border border-gray-200">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-2 text-gray-600 hover:text-primary transition-colors disabled:opacity-50"
                        disabled={item.quantity <= 1}
                      >
                        <Minus size={16} />
                      </button>
                      <span className="w-8 text-center font-medium text-sm">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-2 text-gray-600 hover:text-primary transition-colors"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remove Item"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="w-full lg:w-[350px]">
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 sticky top-24">
              <h3 className="font-bold text-gray-800 text-lg mb-4 pb-4 border-b border-gray-200">Order Summary</h3>
              <div className="space-y-3 mb-4 pb-4 border-b border-gray-200">
                <div className="flex justify-between text-gray-600 text-sm">
                  <span>Subtotal ({totalItems} {totalItems === 1 ? 'item' : 'items'})</span>
                  <span>₹{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600 text-sm">
                  <span>GST ({gstRate}%)</span>
                  <span>₹{formatINR(gstAmount)}</span>
                </div>
                <div className="flex justify-between text-emerald-600 text-sm font-medium">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
              </div>
              <div className="flex justify-between font-bold text-gray-900 text-lg mb-6">
                <span>Total</span>
                <span>₹{formatINR(total)}</span>
              </div>
              <button 
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="w-full bg-gradient-to-r from-[#2563eb] to-[#5835e5] hover:from-[#1d4ed8] hover:to-[#4723c2] text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20 active:scale-95"
              >
                Pay &amp; Place Order <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      <GuestCheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cartItems={cart}
      />
    </div>
  );
}
