import React from 'react';
import logoIcon from '../assets/logo/logo_icon.webp';
import logoText from '../assets/logo/logo_text.webp';

const Loader = () => {
  return (
    <div className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center animate-pulse">
      <div className="flex items-center gap-4 animate-bounce">
        <img src={logoIcon} alt="Shyvora Technologies Icon" className="h-16 w-auto" />
        <img src={logoText} alt="Shyvora Technologies" className="h-10 w-auto" />
      </div>
    </div>
  );
};

export default Loader;
