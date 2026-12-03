import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, Truck, ShieldCheck, Headphones, Leaf } from 'lucide-react';
import { useStore } from '../context/useStore';
import heroBg from '../assets/hero-image.webp';

export default function Hero() {
  const { cms } = useStore();
  const hero = cms?.hero || {};

  return (
    <section 
      className="relative w-full overflow-hidden bg-[#edf3fa] bg-cover bg-no-repeat bg-[center_right] min-h-[480px] sm:min-h-[520px] lg:min-h-[560px] xl:min-h-[600px] flex flex-col justify-between border-b border-gray-200/60"
      style={{ backgroundImage: `url(${heroBg})` }}
    >
      {/* Soft responsive overlay for mobile screens to guarantee crisp text legibility */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-transparent md:hidden pointer-events-none z-0"></div>

      {/* Main Content Area constrained to max width */}
      <div className="max-w-[1440px] mx-auto w-full px-6 md:px-2 relative z-10 pt-6 sm:pt-9 md:pt-10 flex-1 flex flex-col justify-between">
        
        {/* Center Handwritten Script Accent & Curved Directional Arrow */}
        <div className="hidden md:block absolute top-7 lg:top-9 left-[44%] lg:left-[48%] z-20 pointer-events-none select-none text-left">
          <span className="font-script text-2xl lg:text-[28px] font-semibold text-[#475569] -rotate-6 inline-block tracking-wide leading-tight drop-shadow-sm">
            Sound <br />
            &nbsp;&nbsp;A Brighter <br />
            &nbsp;&nbsp;&nbsp;&nbsp;You
          </span>
          <svg 
            className="w-12 h-12 text-[#5835e5]/70 -rotate-12 ml-6 -mt-1" 
            viewBox="0 0 50 50" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="1.8"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              d="M 12 6 C 18 20, 26 32, 36 38 M 36 38 L 26 35 M 36 38 L 33 27" 
            />
          </svg>
        </div>

        {/* Left Column Text & Buttons */}
        <div className="max-w-xl text-left">
          <span className="inline-block text-[14px] font-bold tracking-[0.25em] text-gray-500 uppercase mb-2.5 font-sans">
            {hero.eyebrow || 'INSPIRED BY TOMORROW'}
          </span>

          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold tracking-tight text-[#0f172a] leading-[1.08] mb-3.5">
            {hero.titleLine1 || 'Everyday'} <br />
            <span className="bg-gradient-to-r from-[#4f46e5] via-[#7c3aed] to-[#a855f7] bg-clip-text text-transparent drop-shadow-sm">
              {hero.titleHighlight || 'Gets Better'}
            </span>
          </h1>

          <p className="text-gray-600 text-sm sm:text-base font-normal mb-6 max-w-lg leading-relaxed">
            {hero.description ||
              'Discover thoughtfully engineered electronics designed for a smarter, more connected lifestyle. Elevate your everyday moments with uncompromising clarity, performance, and timeless innovation.'}
          </p>

          <div className="flex flex-wrap items-center gap-3.5 mb-6 sm:mb-8">
            <Link 
              to={hero.primaryCtaLink || '/products'} 
              className="bg-[#5835e5] hover:bg-[#4723c2] active:scale-95 text-white font-semibold text-sm px-6 sm:px-7 py-3 rounded-full shadow-md shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all flex items-center gap-2 group"
            >
              <span>{hero.primaryCtaText || 'Shop Collection'}</span>
              <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link 
              to={hero.secondaryCtaLink || '/track'} 
              className="bg-white/90 hover:bg-white text-gray-800 border border-gray-200/90 font-semibold text-sm px-5 sm:px-6 py-3 rounded-full shadow-sm hover:shadow transition-all flex items-center gap-2.5 active:scale-95"
            >
              <span className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                <MessageCircle size={12} />
              </span>
              <span>{hero.secondaryCtaText || 'Track Order'}</span>
            </Link>
          </div>
        </div>

        {/* Floating Trust Features Bar */}
        <div className="self-start w-full sm:w-auto bg-white/95 backdrop-blur-md border border-gray-200/80 rounded-2xl shadow-sm py-3 px-5 sm:px-7 mb-6 sm:mb-8 md:mb-10">
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-6 sm:gap-8 lg:gap-10">
            
            {/* Free Shipping */}
            <div className="flex items-center gap-2.5">
              <Truck size={19} className="text-gray-700 stroke-[1.8] flex-shrink-0" />
              <div className="text-left">
                <h4 className="text-xs font-bold text-gray-900 leading-tight">Free Shipping</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">On orders above ₹999</p>
              </div>
            </div>

            {/* Secure Payments */}
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={19} className="text-gray-700 stroke-[1.8] flex-shrink-0" />
              <div className="text-left">
                <h4 className="text-xs font-bold text-gray-900 leading-tight">Pay & Go</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">No account needed</p>
              </div>
            </div>

            {/* 24/7 Support */}
            <div className="flex items-center gap-2.5">
              <Headphones size={19} className="text-gray-700 stroke-[1.8] flex-shrink-0" />
              <div className="text-left">
                <h4 className="text-xs font-bold text-gray-900 leading-tight">WhatsApp Tracking</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">Instant live updates</p>
              </div>
            </div>

            {/* Sustainable Choices */}
            <div className="flex items-center gap-2.5">
              <Leaf size={19} className="text-gray-700 stroke-[1.8] flex-shrink-0" />
              <div className="text-left">
                <h4 className="text-xs font-bold text-gray-900 leading-tight">Sustainable Choices</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">Tech for a better planet</p>
              </div>
            </div>

          </div>
        </div>

      </div>

    </section>
  );
}
