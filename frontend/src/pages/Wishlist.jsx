import React from 'react';
import { useShop } from '../context/ShopContext';
import { Trash2, HeartOff, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Wishlist() {
  const { wishlist, toggleWishlist, addToCart } = useShop();

  return (
    <div className="bg-white rounded-xl p-6 md:p-8 border border-gray-100 shadow-sm min-h-[500px]">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800">Your Wishlist</h2>
        <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-semibold">
          {wishlist.length} Items
        </span>
      </div>

      {wishlist.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <HeartOff size={32} className="text-gray-300" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Your wishlist is empty</h3>
          <p className="text-gray-500 mb-6">Save your favorite items here to buy them later.</p>
          <Link to="/products" className="inline-block bg-primary text-white px-6 py-3 rounded-lg font-semibold shadow-md hover:bg-primary/90 transition-colors">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {wishlist.map((item) => (
            <div key={item.id} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-all group relative flex flex-col h-full">
              <button 
                onClick={() => toggleWishlist(item)}
                className="absolute top-3 right-3 p-1.5 bg-red-50 text-red-500 rounded-full z-10 hover:bg-red-100 transition-colors"
                title="Remove from Wishlist"
              >
                <Trash2 size={16} />
              </button>
              <div className="h-40 w-full bg-gray-50 rounded-lg mb-4 flex items-center justify-center p-4">
                <img src={item.img} alt={item.name} className="h-full w-full object-contain mix-blend-multiply" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800 text-sm mb-1 line-clamp-2">{item.name}</h4>
                <div className="flex items-center gap-2 mb-4">
                  <span className="font-bold text-gray-900">₹{item.price.toFixed(2)}</span>
                </div>
              </div>
              <button 
                onClick={() => {
                  addToCart(item);
                  toggleWishlist(item); // Optional: remove from wishlist after adding to cart
                }}
                className="w-full bg-primary text-white py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors mt-auto"
              >
                <ShoppingCart size={16} /> Move to Cart
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
