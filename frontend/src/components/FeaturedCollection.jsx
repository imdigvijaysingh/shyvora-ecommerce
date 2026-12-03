import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/useStore';

export default function FeaturedCollection() {
  const { cms } = useStore();
  const featured = cms?.featuredSection || {};
  const collection = featured.items || [];

  return (
    <section className="my-14 w-full">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-[0.25em] text-gray-400 uppercase font-sans">
            {featured.eyebrow || 'FEATURED COLLECTION'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] tracking-tight mt-1">
            {featured.title || 'Tech That Fits Your Story.'}
          </h2>
        </div>

        <div className="flex items-center gap-6 self-start md:self-auto">
          <p className="hidden md:block text-xs text-gray-400 font-medium max-w-[280px] text-right leading-relaxed">
            {featured.subtitle || 'Carefully selected products to elevate your everyday life.'}
          </p>
          <Link
            to="/products"
            className="border border-gray-300 hover:border-gray-900 bg-white hover:bg-gray-50 text-gray-900 text-xs font-bold px-5 py-2.5 rounded-full shadow-sm transition-all flex items-center gap-2 group whitespace-nowrap"
          >
            <span>View All Products</span>
            <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Featured Product Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {collection.map((item) => (
          <div
            key={item.id}
            className={`${item.bgColor || 'bg-[#f4f1fb]'} rounded-3xl p-7 relative overflow-hidden flex flex-col justify-between group hover:shadow-lg hover:-translate-y-1 transition-all duration-500 border border-black/5 min-h-[340px]`}
          >
            {/* Top Text Content */}
            <div className="relative z-10">
              <span className={`inline-block ${item.badgeColor || 'bg-[#ede9fe] text-[#6d28d9]'} text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4 shadow-sm`}>
                {item.badge}
              </span>

              <h3 className="text-2xl font-extrabold text-[#0f172a] tracking-tight leading-tight">
                {item.title}
              </h3>
              <p className="text-xs font-semibold text-gray-700 mt-1">
                {item.subtitle}
              </p>
              <p className="text-[11px] text-gray-500 mt-2 max-w-[190px] leading-relaxed">
                {item.description}
              </p>

              <div className="text-xl font-extrabold text-[#0f172a] mt-4">
                {item.price}
              </div>

              <Link
                to="/products"
                className="mt-4 inline-flex items-center gap-2 bg-[#0f172a] hover:bg-[#1e293b] text-white text-xs font-semibold px-5 py-2.5 rounded-full shadow transition-all hover:scale-105 active:scale-100"
              >
                <span>Shop Now</span>
                <ArrowRight size={12} />
              </Link>
            </div>

            {/* Product Image & Cursive Handwritten Note */}
            <div className="absolute right-0 bottom-0 w-[55%] h-[85%] flex items-end justify-end pointer-events-none p-2">
              <div className="absolute top-2 right-4 z-20 text-right">
                <span className="font-script text-xl sm:text-2xl text-indigo-900/70 -rotate-6 inline-block tracking-wide">
                  {item.note}
                </span>
                <svg className="w-6 h-6 text-indigo-400/50 -rotate-45 ml-auto" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5L12 3m0 0l7.5 7.5M12 3v18" />
                </svg>
              </div>

              <img
                src={item.img}
                alt={item.title}
                className="max-h-full max-w-full object-contain drop-shadow-[0_15px_20px_rgba(0,0,0,0.15)] group-hover:scale-105 transition-transform duration-500 ease-out"
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
