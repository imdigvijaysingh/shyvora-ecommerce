import React, { useState } from 'react';
import { Monitor, Shirt, Home, Sparkles, Dumbbell, Book, Gamepad, Car, Menu, X, Filter } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function Sidebar() {
  const location = useLocation();
  const currentCategory = location.pathname.split('/products/')[1];
  const [isOpen, setIsOpen] = useState(false);

  const departments = [
    { icon: <Monitor size={20} />, name: 'Electronics' },
    { icon: <Shirt size={20} />, name: 'Fashion' },
    { icon: <Home size={20} />, name: 'Home & Kitchen' },
    { icon: <Sparkles size={20} />, name: 'Beauty' },
    { icon: <Dumbbell size={20} />, name: 'Sports & Outdoors' },
    { icon: <Book size={20} />, name: 'Books & Stationery' },
    { icon: <Gamepad size={20} />, name: 'Toys & Games' },
    { icon: <Car size={20} />, name: 'Automotive' },
  ];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button 
        className="lg:hidden fixed bottom-6 left-6 z-50 bg-blue-600 text-white p-4 rounded-full shadow-2xl shadow-blue-600/50 flex items-center justify-center hover:bg-blue-700 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={24} /> : <Filter size={24} />}
      </button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        ></div>
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed lg:sticky top-0 lg:top-24 left-0 h-screen lg:h-[calc(100vh-6rem)] w-72 bg-white/80 backdrop-blur-xl
        border-r border-gray-200 shadow-2xl lg:shadow-sm z-50 lg:z-10
        transform transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
        flex flex-col
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 h-full overflow-y-auto custom-scrollbar">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-gray-900 text-lg flex items-center gap-3">
              <Menu size={22} className="text-blue-600" /> Shop by Department
            </h3>
            <button className="lg:hidden text-gray-500 hover:text-gray-900" onClick={() => setIsOpen(false)}>
              <X size={20} />
            </button>
          </div>

          <ul className="space-y-2 mb-8">
            {departments.map((dept, idx) => {
              const isActive = currentCategory?.toLowerCase() === dept.name.toLowerCase();
              return (
                <li key={idx}>
                  <Link 
                    to={`/products/${dept.name.toLowerCase()}`}
                    onClick={() => setIsOpen(false)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      isActive 
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' 
                        : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={isActive ? 'text-white' : 'text-gray-400'}>{dept.icon}</span>
                      {dept.name}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="pt-6 border-t border-gray-100">
            <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Filter size={18} /> Filters
            </h4>
            
            {/* Price Filter */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Price Range (₹)</label>
              <input type="range" min="0" max="100000" className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>₹0</span>
                <span>₹1,00,000+</span>
              </div>
            </div>

            {/* Brands Filter */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Brands</label>
              <div className="space-y-2">
                {['Apple', 'Samsung', 'Sony', 'Nike', 'Adidas'].map(brand => (
                  <label key={brand} className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer hover:text-blue-600">
                    <input type="checkbox" className="rounded text-blue-600 focus:ring-blue-500 border-gray-300" />
                    {brand}
                  </label>
                ))}
              </div>
            </div>
            
            <button className="w-full py-3 bg-gray-900 text-white rounded-xl font-semibold text-sm hover:bg-gray-800 transition-colors">
              Apply Filters
            </button>
          </div>
        </div>
      </aside>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 20px;
        }
      `}</style>
    </>
  );
}
