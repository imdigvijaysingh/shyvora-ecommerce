import React from 'react';
import { Heart } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { products } from '../data/products';

export default function Deals() {
  const { addToCart, toggleWishlist, isInWishlist } = useShop();
  
  // Find the smart watch product from our data
  const dealProduct = products.find(p => p.name.includes('Smart Watch')) || products[6];

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex flex-col h-full hover:shadow-md transition-shadow group relative">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-bold text-gray-800 text-lg">Deals of the Day</h3>
        <div className="flex gap-2 text-center text-xs">
          <div className="bg-red-50 text-red-600 font-bold px-2 py-1 rounded">
            08<span className="block text-[10px] font-normal text-gray-500">Hrs</span>
          </div>
          <div className="bg-red-50 text-red-600 font-bold px-2 py-1 rounded">
            45<span className="block text-[10px] font-normal text-gray-500">Mins</span>
          </div>
          <div className="bg-red-50 text-red-600 font-bold px-2 py-1 rounded">
            30<span className="block text-[10px] font-normal text-gray-500">Secs</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-6 relative">
        <button 
          onClick={() => toggleWishlist(dealProduct)}
          className={`absolute top-0 right-0 p-1.5 rounded-full transition-colors z-10 ${
            isInWishlist(dealProduct.id) ? 'bg-red-50 text-red-500' : 'bg-gray-50 text-gray-400 hover:text-red-500'
          }`}
        >
          <Heart size={16} fill={isInWishlist(dealProduct.id) ? "currentColor" : "none"} />
        </button>
        <img 
          src={dealProduct.img} 
          alt={dealProduct.name} 
          className="w-24 h-24 object-contain rounded-lg bg-gray-50 mix-blend-multiply group-hover:scale-105 transition-transform"
        />
        <div>
          <h4 className="font-semibold text-gray-800 text-sm mb-1 line-clamp-2">{dealProduct.name}</h4>
          <div className="flex items-center gap-1 mb-2">
            <span className="text-yellow-400 text-xs">★ {dealProduct.rating}</span>
            <span className="text-xs text-gray-400">({dealProduct.reviews})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-900">₹{dealProduct.price.toFixed(2)}</span>
            {dealProduct.oldPrice && <span className="text-xs text-gray-400 line-through">₹{dealProduct.oldPrice.toFixed(2)}</span>}
            {dealProduct.discount && <span className="text-[10px] font-bold text-green-600 bg-green-50 px-1.5 py-0.5 rounded">-{dealProduct.discount}</span>}
          </div>
        </div>
      </div>
      
      <button 
        onClick={() => addToCart(dealProduct)}
        className="w-full bg-primary text-white py-2.5 rounded-lg font-medium hover:bg-primary/90 transition-colors mt-auto shadow-sm"
      >
        Add to Cart
      </button>
    </div>
  );
}
