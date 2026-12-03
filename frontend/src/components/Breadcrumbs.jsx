import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const Breadcrumbs = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  if (pathnames.length === 0) return null; // Don't show on home page

  return (
    <nav className="text-gray-500 text-sm py-3 px-4 md:px-6 w-full max-w-[1400px] mx-auto absolute top-[70px] left-0 right-0 z-10 opacity-70 hover:opacity-100 transition-opacity">
      <ol className="list-none p-0 inline-flex items-center">
        <li className="flex items-center">
          <Link to="/" className="hover:text-blue-600 flex items-center gap-1">
            <Home size={14} /> Home
          </Link>
        </li>
        {pathnames.map((value, index) => {
          const last = index === pathnames.length - 1;
          const to = `/${pathnames.slice(0, index + 1).join('/')}`;

          return (
            <li key={to} className="flex items-center">
              <ChevronRight size={14} className="mx-2" />
              {last ? (
                <span className="text-gray-900 font-medium capitalize" aria-current="page">
                  {value}
                </span>
              ) : (
                <Link to={to} className="hover:text-blue-600 capitalize">
                  {value}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
