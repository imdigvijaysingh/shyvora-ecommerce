import React, { useState } from 'react';
import { Search, Heart, ShoppingBag, ChevronDown, MessageCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { useStore } from '../context/useStore';
import logoIcon from '../assets/logo/logo_icon.webp';

export default function Header() {
  const { cart, wishlist } = useShop();
  const { cms } = useStore();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('All Categories');
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);

  const categories = ['All Categories', 'Audio', 'Laptops', 'Mobiles', 'Wearables', 'Cameras', 'Gaming'];

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const cartItemsCount = cart ? cart.reduce((acc, item) => acc + item.quantity, 0) : 0;

  return (
    <>
      {cms?.announcement?.enabled && cms.announcement.text && (
        <div className="bg-gradient-to-r from-[#1e1b4b] via-[#312e81] to-[#2563eb] text-white text-xs font-medium py-2 px-4 text-center">
          {cms.announcement.text}
        </div>
      )}
      <header className="bg-white/95 backdrop-blur-md border-b border-gray-100 py-3.5 px-6 md:px-12 flex items-center justify-between sticky top-0 z-50 transition-all">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 hover:opacity-95 transition-opacity group" title="Shyvora Technologies">
          <img src={logoIcon} alt="Shyvora Icon" className="h-9 w-auto group-hover:scale-105 transition-transform" />
          <div className="flex flex-col">
            <span className="font-extrabold text-[19px] tracking-wider text-[#1e1b4b] leading-tight font-sans">
              {cms?.brandName || 'SHYVORA'}
            </span>
            <span className="text-[8.5px] tracking-[0.26em] text-gray-500 font-semibold uppercase -mt-0.5 font-sans">
              {cms?.brandSubtitle || 'TECHNOLOGIES'}
            </span>
          </div>
        </Link>

        {/* Pill Search Bar */}
        <form onSubmit={handleSearch} className="hidden md:flex items-center flex-1 max-w-xl mx-8 bg-[#f5f6f9] hover:bg-[#f0f2f6] rounded-full pl-4 pr-1.5 py-1.5 border border-gray-200/80 focus-within:border-primary/50 focus-within:bg-white focus-within:ring-2 focus-within:ring-primary/10 transition-all relative">
          <div className="relative">
            <button 
              type="button" 
              onClick={() => setShowCategoryMenu(!showCategoryMenu)}
              className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 hover:text-primary pr-3.5 border-r border-gray-300 py-1 transition-colors whitespace-nowrap"
            >
              <span>{category}</span>
              <ChevronDown size={13} className="text-gray-500" />
            </button>

            {showCategoryMenu && (
              <div className="absolute top-9 left-0 bg-white border border-gray-100 rounded-xl shadow-xl py-2 w-44 z-50 text-xs">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setShowCategoryMenu(false);
                    }}
                    className={`w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors ${category === cat ? 'text-primary font-bold bg-primary/5' : 'text-gray-700'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for products, brands and more..." 
            className="bg-transparent border-none outline-none flex-1 px-3 text-xs md:text-sm text-gray-800 placeholder-gray-400 font-medium"
          />

          <button 
            type="submit" 
            aria-label="Search"
            className="w-9 h-9 bg-[#5835e5] hover:bg-[#4526be] active:scale-95 text-white rounded-full flex items-center justify-center shadow-md shadow-primary/25 transition-all flex-shrink-0"
          >
            <Search size={16} strokeWidth={2.5} />
          </button>
        </form>

        {/* Right Navigation Actions — Guest Pay & Go + WhatsApp Tracking */}
        <div className="flex items-center gap-5 sm:gap-7">
          {/* Wishlist */}
          <Link to="/wishlist" className="flex flex-col items-center gap-0.5 text-gray-700 hover:text-primary transition-colors group relative">
            <div className="relative">
              <Heart size={21} className="group-hover:scale-110 transition-transform stroke-[1.8]" />
              {wishlist && wishlist.length > 0 && (
                <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {wishlist.length}
                </span>
              )}
            </div>
            <span className="text-[11px] font-medium text-gray-600 group-hover:text-primary">Wishlist</span>
          </Link>

          {/* Cart */}
          <Link to="/cart" className="flex flex-col items-center gap-0.5 text-gray-700 hover:text-primary transition-colors group relative">
            <div className="relative">
              <ShoppingBag size={21} className="group-hover:scale-110 transition-transform stroke-[1.8]" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 bg-[#1e1b4b] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold ring-2 ring-white shadow-sm">
                  {cartItemsCount}
                </span>
              )}
            </div>
            <span className="text-[11px] font-medium text-gray-600 group-hover:text-primary">Cart</span>
          </Link>

          {/* Track via WhatsApp (No Sign-In Needed) */}
          <Link
            to="/track"
            className="flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100/90 text-emerald-700 border border-emerald-200/80 rounded-full px-3.5 py-2 transition-all group shadow-sm"
            title="Track Order via WhatsApp"
          >
            <MessageCircle size={17} className="text-emerald-600 group-hover:scale-110 transition-transform flex-shrink-0" />
            <div className="hidden lg:flex flex-col text-left leading-tight">
              <span className="text-[10px] text-emerald-600 font-semibold">No Login Needed</span>
              <span className="text-xs font-bold text-emerald-900">Track Order</span>
            </div>
          </Link>
        </div>
      </header>
    </>
  );
}
