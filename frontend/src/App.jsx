import React, { Suspense, lazy, useState, useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom';
import { ShopProvider } from './context/ShopContext';
import { StoreProvider } from './context/StoreContext';
import {
  LoadingProvider,
  RouteLoadingObserver,
  SuspenseTopLoader,
} from './context/LoadingContext';
import { useTopLoader } from './context/topLoaderContext';
import TopLoadingBar from './components/TopLoadingBar';
import CartBarOverlay from './components/CartBarOverlay';
import SessionExpiredOverlay from './components/SessionExpiredOverlay';
import Header from './components/Header';
import Breadcrumbs from './components/Breadcrumbs';
import Home from './pages/Home';
import Loader from './components/Loader';
import Footer from './components/Footer';

const Products = lazy(() => import('./pages/Products'));
const Cart = lazy(() => import('./pages/Cart'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const TrackOrder = lazy(() => import('./pages/TrackOrder'));
const AdminCMS = lazy(() => import('./pages/AdminCMS'));

function PageTransitionShell({ children }) {
  const { isPageLoading } = useTopLoader();

  return (
    <main className="w-full flex-1 relative">
      <div
        className={`transition-opacity duration-150 ${
          isPageLoading
            ? 'opacity-35 pointer-events-none select-none'
            : 'opacity-100'
        }`}
      >
        {children}
      </div>
      {isPageLoading && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[5] pointer-events-none bg-white/35 backdrop-blur-[1px] transition-opacity duration-150"
        />
      )}
    </main>
  );
}

function AppRoutes() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <Suspense fallback={<SuspenseTopLoader />}>
        <Routes>
          <Route path="/admin/*" element={<AdminCMS />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-x-hidden">
      <Header />
      <Breadcrumbs />
      <PageTransitionShell>
        <Suspense fallback={<SuspenseTopLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route
              path="/products"
              element={
                <div className="max-w-[1440px] mx-auto w-full px-4 md:px-6 py-8">
                  <Products />
                </div>
              }
            />
            <Route
              path="/products/:categoryId"
              element={
                <div className="max-w-[1440px] mx-auto w-full px-4 md:px-6 py-8">
                  <Products />
                </div>
              }
            />
            <Route
              path="/search"
              element={
                <div className="max-w-[1440px] mx-auto w-full px-4 md:px-6 py-8">
                  <Products />
                </div>
              }
            />
            <Route
              path="/cart"
              element={
                <div className="max-w-[1440px] mx-auto w-full px-4 md:px-6 py-8">
                  <Cart />
                </div>
              }
            />
            <Route
              path="/wishlist"
              element={
                <div className="max-w-[1440px] mx-auto w-full px-4 md:px-6 py-8">
                  <Wishlist />
                </div>
              }
            />
            <Route
              path="/track"
              element={
                <div className="max-w-[1440px] mx-auto w-full px-4 md:px-6 py-8">
                  <TrackOrder />
                </div>
              }
            />
            <Route path="/profile/*" element={<Navigate to="/track" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </PageTransitionShell>
      <div className="w-full">
        <Footer />
      </div>
      <CartBarOverlay />
    </div>
  );
}

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return <Loader />;
  }

  return (
    <StoreProvider>
      <ShopProvider>
        <BrowserRouter>
          <LoadingProvider>
            <TopLoadingBar />
            <SessionExpiredOverlay />
            <RouteLoadingObserver />
            <AppRoutes />
          </LoadingProvider>
        </BrowserRouter>
      </ShopProvider>
    </StoreProvider>
  );
}

export default App;
