import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import audioImg from '../assets/categories/audio_clean.png';
import laptopsImg from '../assets/categories/laptops_clean.png';
import mobilesImg from '../assets/categories/mobiles_clean.png';
import wearablesImg from '../assets/categories/wearables_clean.png';
import camerasImg from '../assets/categories/cameras_clean.png';
import gamingImg from '../assets/categories/gaming_clean.png';

export default function ShopByCategory() {
  const categories = [
    {
      id: 'audio',
      name: 'Audio',
      subtitle: 'Headphones, Speakers',
      img: audioImg,
      bg: 'bg-[#edf4fb] hover:bg-[#e3edf9]',
    },
    {
      id: 'laptops',
      name: 'Laptops',
      subtitle: 'Work, Play, Create',
      img: laptopsImg,
      bg: 'bg-[#eff3fc] hover:bg-[#e4ebf8]',
    },
    {
      id: 'mobiles',
      name: 'Mobiles',
      subtitle: 'Smartphones & Accessories',
      img: mobilesImg,
      bg: 'bg-[#edf4fb] hover:bg-[#e2ecf7]',
    },
    {
      id: 'wearables',
      name: 'Wearables',
      subtitle: 'Smart Watches & Bands',
      img: wearablesImg,
      bg: 'bg-[#f0f4fb] hover:bg-[#e5ecf7]',
    },
    {
      id: 'cameras',
      name: 'Cameras',
      subtitle: 'Capture Your World',
      img: camerasImg,
      bg: 'bg-[#edf4fb] hover:bg-[#e2ecf7]',
    },
    {
      id: 'gaming',
      name: 'Gaming',
      subtitle: 'Consoles & Accessories',
      img: gamingImg,
      bg: 'bg-[#edf8f6] hover:bg-[#e0f1ee]',
    },
  ];

  return (
    <section className="my-10 w-full">
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5 items-stretch">
        
        {/* Lead Card: Explore By Interest */}
        <div className="bg-transparent rounded-2xl p-4 flex flex-col justify-center text-left col-span-2 sm:col-span-2 lg:col-span-1">
          <h2 className="text-xl sm:text-[22px] font-extrabold text-[#0f172a] leading-tight tracking-tight">
            Explore <br />
            By Interest
          </h2>
          <p className="text-xs text-gray-500 mt-2 mb-4 leading-normal">
            Find what fits your world.
          </p>
          <Link 
            to="/products" 
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5835e5] hover:text-[#4723c2] transition-colors group w-fit"
          >
            <span>View All</span>
            <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* 6 Category Cards */}
        {categories.map((cat) => (
          <Link
            key={cat.id}
            to={`/products?category=${cat.id}`}
            className={`${cat.bg} rounded-2xl p-3 sm:p-3.5 border border-white/80 shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-between text-center group cursor-pointer`}
          >
            <div className="w-full h-20 sm:h-24 flex items-center justify-center p-1 overflow-hidden mb-2">
              <img 
                src={cat.img} 
                alt={cat.name} 
                className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300 ease-out drop-shadow-sm" 
              />
            </div>
            <div>
              <h3 className="text-xs sm:text-[13px] font-bold text-[#0f172a] group-hover:text-[#5835e5] transition-colors">
                {cat.name}
              </h3>
              <p className="text-[10px] sm:text-[11px] text-gray-500 font-medium mt-0.5 whitespace-nowrap">
                {cat.subtitle}
              </p>
            </div>
          </Link>
        ))}

        {/* Trailing Card: More Categories */}
        <Link
          to="/products"
          className="bg-[#f5f8fc] hover:bg-[#ebf0f7] rounded-2xl p-3 sm:p-3.5 border border-white/80 shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center text-center group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-full bg-white border border-gray-200/90 group-hover:border-[#5835e5] group-hover:bg-[#5835e5] group-hover:text-white flex items-center justify-center text-gray-700 transition-all mb-2.5 shadow-sm">
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </div>
          <span className="text-xs sm:text-[13px] font-bold text-[#0f172a] group-hover:text-[#5835e5] transition-colors leading-tight">
            More <br />
            Categories
          </span>
        </Link>

      </div>
    </section>
  );
}
