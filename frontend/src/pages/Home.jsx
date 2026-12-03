import React from 'react';
import Hero from '../components/Hero';
import ShopByCategory from '../components/ShopByCategory';
import FeaturedCollection from '../components/FeaturedCollection';
import PromoBanners from '../components/PromoBanners';

export default function Home() {
  return (
    <div className="flex flex-col w-full bg-[#f8fafc]">
      {/* Full-bleed modern architectural hero banner with 4 trust badges */}
      <Hero />

      {/* Main Page Content Container */}
      <div className="max-w-[1440px] mx-auto w-full px-6 md:px-12 py-4">
        {/* Explore By Interest (Category Row) */}
        <ShopByCategory />

        {/* Featured Collection: Tech That Fits Your Story */}
        <FeaturedCollection />

        {/* Dual Bottom Banners: A Greener Tomorrow & Join Shyvora+ */}
        <PromoBanners />
      </div>
    </div>
  );
}
