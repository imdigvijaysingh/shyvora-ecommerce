import React from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useStore } from '../context/useStore';
import Sidebar from '../components/Sidebar';

const CATEGORY_ALIASES = {
  home: 'Home & Kitchen',
};

const QUERY_CATEGORY_KEYWORDS = {
  audio: ['speaker', 'headphone', 'earbud', 'audio', 'sound'],
  laptops: ['laptop', 'macbook', 'novabook', 'notebook', 'computer'],
  mobiles: ['iphone', 'phone', 'mobile', 'smartphone'],
  wearables: ['watch', 'band', 'wearable'],
  cameras: ['camera', 'lens', 'dslr'],
  gaming: ['gaming', 'console', 'controller'],
};

export default function Products() {
  const { categoryId } = useParams();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q');
  const categoryQuery = searchParams.get('category');
  const { addToCart, toggleWishlist, isInWishlist } = useShop();
  const { products } = useStore();

  const resolvedCategory = categoryId
    ? CATEGORY_ALIASES[categoryId.toLowerCase()] || categoryId
    : categoryQuery
      ? CATEGORY_ALIASES[categoryQuery.toLowerCase()] || categoryQuery
      : null;

  let filteredProducts = products;

  if (resolvedCategory) {
    const targetLower = resolvedCategory.toLowerCase();
    const directMatches = products.filter(
      (p) => p.category.toLowerCase() === targetLower
    );

    if (directMatches.length > 0) {
      filteredProducts = directMatches;
    } else if (QUERY_CATEGORY_KEYWORDS[targetLower]) {
      const keywords = QUERY_CATEGORY_KEYWORDS[targetLower];
      const keywordMatches = products.filter((p) => {
        const haystack = `${p.name} ${p.description || ''} ${p.category}`.toLowerCase();
        return keywords.some((kw) => haystack.includes(kw));
      });
      filteredProducts = keywordMatches.length > 0 ? keywordMatches : products;
    } else {
      filteredProducts = directMatches;
    }
  }

  if (query) {
    filteredProducts = filteredProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase())
    );
  }

  return (
    <div className="flex gap-6 relative">
      <div className="hidden lg:block w-72 flex-shrink-0 sticky top-24 h-max">
        <Sidebar />
      </div>
      <div className="flex-1 bg-white rounded-xl p-6 border border-gray-100 shadow-sm min-h-[500px]">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No products found matching your criteria.</p>
            <Link to="/products" className="text-blue-600 hover:underline mt-4 inline-block font-medium">
              Clear Filters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group relative flex flex-col h-full">
                {product.discount && (
                  <div className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded z-10 shadow-sm">
                    -{product.discount}
                  </div>
                )}
                <button 
                  onClick={() => toggleWishlist(product)}
                  className={`absolute top-3 right-3 p-2 rounded-full z-10 transition-colors ${
                    isInWishlist(product.id) ? 'bg-red-50 text-red-500 shadow-sm' : 'bg-white/80 backdrop-blur text-gray-400 hover:text-red-500 hover:bg-white shadow-sm opacity-0 group-hover:opacity-100'
                  }`}
                >
                  <Heart size={16} fill={isInWishlist(product.id) ? "currentColor" : "none"} />
                </button>
                <div className="h-48 w-full bg-gray-50 rounded-lg mb-4 flex items-center justify-center p-4 overflow-hidden group-hover:bg-gray-100 transition-colors">
                  <img src={product.img} alt={product.name} className="h-full w-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500" />
                </div>
                <div className="flex-1 flex flex-col">
                  <h4 className="font-bold text-gray-800 text-sm mb-2 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors">{product.name}</h4>
                  <div className="flex items-center gap-1 mb-3">
                    <span className="text-yellow-400 text-xs font-bold">★ {product.rating}</span>
                    <span className="text-xs text-gray-400">({product.reviews} reviews)</span>
                  </div>
                  <div className="flex items-center gap-2 mt-auto mb-4">
                    <span className="font-extrabold text-lg text-gray-900">₹{product.price.toFixed(2)}</span>
                    {product.oldPrice && <span className="text-xs text-gray-400 line-through">₹{product.oldPrice.toFixed(2)}</span>}
                  </div>
                </div>
                <button 
                  onClick={() => addToCart(product)}
                  className="w-full bg-blue-50 text-blue-700 py-2.5 rounded-lg text-sm font-bold hover:bg-blue-600 hover:text-white hover:shadow-lg hover:shadow-blue-600/30 transition-all active:scale-95"
                >
                  Add to Cart
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
