import React from 'react';
import { Heart } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { products } from '../data/products';
import { Link } from 'react-router-dom';

export default function PopularProducts() {
  const { addToCart, toggleWishlist, isInWishlist } = useShop();
  
  // Use first 6 products for the popular section
  const popularProducts = products.slice(0, 6);

  return (
    <div className="mt-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
          <h3 className="font-bold text-gray-800 text-lg">Popular Products</h3>
          <div className="flex gap-4">
            <button className="text-primary font-semibold text-sm border-b-2 border-primary pb-1">Best Sellers</button>
            <button className="text-gray-500 hover:text-gray-800 font-medium text-sm pb-1">New Arrivals</button>
            <button className="text-gray-500 hover:text-gray-800 font-medium text-sm pb-1">Top Rated</button>
          </div>
        </div>
        <Link to="/products" className="text-primary text-sm font-medium hover:underline self-start md:self-auto">View All Products</Link>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {popularProducts.map((product) => (
          <div key={product.id} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-all group relative flex flex-col">
            {product.discount && (
              <div className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded z-10">
                -{product.discount}
              </div>
            )}
            <button 
              onClick={(e) => { e.preventDefault(); toggleWishlist(product); }}
              className={`absolute top-3 right-3 p-1.5 rounded-full z-10 transition-colors ${
                isInWishlist(product.id) ? 'bg-red-50 text-red-500' : 'bg-white/80 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100'
              }`}
            >
              <Heart size={16} fill={isInWishlist(product.id) ? "currentColor" : "none"} />
            </button>
            <div className="h-32 w-full bg-gray-50 rounded-lg mb-4 flex items-center justify-center p-2 relative overflow-hidden">
              <img src={product.img} alt={product.name} className="h-full w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300" />
              
              {/* Quick Add Overlay */}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => addToCart(product)}
                  className="bg-white text-gray-900 text-xs font-bold py-2 px-4 rounded-full shadow-lg hover:bg-primary hover:text-white transition-colors transform translate-y-4 group-hover:translate-y-0 duration-300"
                >
                  Quick Add
                </button>
              </div>
            </div>
            <h4 className="font-semibold text-gray-800 text-sm mb-1 truncate">{product.name}</h4>
            <div className="flex items-center gap-1 mb-2">
              <span className="text-yellow-400 text-xs">★ {product.rating}</span>
              <span className="text-xs text-gray-400">({product.reviews})</span>
            </div>
            <div className="flex items-center gap-2 mt-auto">
              <span className="font-bold text-gray-900">₹{product.price.toFixed(2)}</span>
              {product.oldPrice && <span className="text-xs text-gray-400 line-through">₹{product.oldPrice.toFixed(2)}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
