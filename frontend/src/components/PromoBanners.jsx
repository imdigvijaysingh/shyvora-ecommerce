import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, MessageCircle } from 'lucide-react';
import { useStore } from '../context/useStore';

export default function PromoBanners() {
  const { cms } = useStore();
  const banners = cms?.promoBanners || [];
  const first = banners[0] || {
    title: 'A Greener Tomorrow',
    subtitle: 'Sustainable tech for a brighter planet.',
    ctaText: 'Learn More',
    ctaLink: '/products',
  };
  const second = banners[1] || {
    title: 'Pay & Go. Track on WhatsApp',
    subtitle: 'No login needed. Instant checkout & WhatsApp tracking.',
    ctaText: 'Track Order',
    ctaLink: '/track',
  };

  return (
    <section className="my-10 w-full grid grid-cols-1 md:grid-cols-2 gap-5">
      {/* Banner 1 */}
      <Link 
        to={first.ctaLink || '/products'} 
        className="bg-gradient-to-r from-[#edf7f1] to-[#e2f3e8] rounded-2xl p-5 sm:p-6 flex items-center justify-between border border-emerald-100/80 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group cursor-pointer"
      >
        <div className="flex-1 pr-4">
          <h3 className="font-extrabold text-base sm:text-lg text-[#0f172a] leading-tight">
            {first.title}
          </h3>
          <p className="text-xs sm:text-sm text-gray-600 mt-1 font-medium">
            {first.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-4 flex-shrink-0">
          <span className="text-xs font-bold text-gray-800 group-hover:text-emerald-800 flex items-center gap-1.5 transition-colors">
            <span>{first.ctaText || 'Learn More'}</span>
            <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
          </span>
          <div className="w-10 h-10 rounded-full bg-emerald-100/70 flex items-center justify-center text-emerald-600 shadow-sm">
            <Leaf size={20} className="fill-emerald-600/30" />
          </div>
        </div>
      </Link>

      {/* Banner 2 */}
      <Link 
        to={second.ctaLink || '/track'} 
        className="bg-gradient-to-r from-[#6b46c1] via-[#7c3aed] to-[#8b5cf6] text-white rounded-2xl p-5 sm:p-6 flex items-center justify-between shadow-lg shadow-purple-500/15 hover:shadow-purple-500/25 hover:-translate-y-0.5 transition-all duration-300 group cursor-pointer"
      >
        <div className="flex items-center gap-3.5 flex-1 pr-4">
          <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white flex-shrink-0 shadow-sm">
            <MessageCircle size={20} className="text-white" />
          </div>
          <div>
            <h3 className="font-extrabold text-base sm:text-lg text-white leading-tight">
              {second.title}
            </h3>
            <p className="text-xs sm:text-sm text-purple-100 mt-0.5 font-normal">
              {second.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-xs font-bold text-white/90 group-hover:text-white flex-shrink-0 transition-colors">
          <span>{second.ctaText || 'Track Order'}</span>
          <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
        </div>
      </Link>
    </section>
  );
}
