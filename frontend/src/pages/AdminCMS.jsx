import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Database,
  Edit3,
  ExternalLink,
  FileEdit,
  IndianRupee,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShoppingCart,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/useStore';
import {
  buildAdminStatusWhatsAppMessage,
  buildWhatsAppUrl,
  formatINR,
} from '../utils/whatsapp';
import logoIcon from '../assets/logo/logo_icon.webp';

const ORDER_STATUSES = [
  'Placed',
  'Confirmed',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const CATEGORIES = [
  'Electronics',
  'Fashion',
  'Home & Kitchen',
  'Beauty',
  'Sports & Outdoors',
];

const EMPTY_PRODUCT_FORM = {
  name: '',
  category: 'Electronics',
  brand: 'Shyvora',
  price: '',
  oldPrice: '',
  discount: '',
  countInStock: 20,
  rating: 4.6,
  image: '',
  description: '',
  featured: false,
  isActive: true,
};

export default function AdminCMS() {
  const {
    allProducts,
    cms,
    orders,
    backendLive,
    adminUser,
    sessionExpired,
    sessionExpiredNotice,
    clearSessionExpiredNotice,
    loginAdmin,
    logoutAdmin,
    refreshAdminData,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    saveCms,
    resetCms,
  } = useStore();
  const location = useLocation();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('admin@shyvora.com');
  const [loginPassword, setLoginPassword] = useState('password123');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [nowTick, setNowTick] = useState(() => Date.now());

  // Products CMS state
  const [productSearch, setProductSearch] = useState('');
  const [productCatFilter, setProductCatFilter] = useState('All');
  const [editingProduct, setEditingProduct] = useState(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [savingProduct, setSavingProduct] = useState(false);

  // Orders CMS state
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [orderDrafts, setOrderDrafts] = useState({});
  const [toast, setToast] = useState('');

  // Storefront CMS Content state
  const [cmsDraft, setCmsDraft] = useState(cms);
  const [savingCms, setSavingCms] = useState(false);

  useEffect(() => {
    setCmsDraft(cms);
  }, [cms]);

  useEffect(() => {
    if (adminUser?.mode === 'live') {
      refreshAdminData();
    }
  }, [adminUser, refreshAdminData]);

  useEffect(() => {
    if (!adminUser?.sessionExpiresAt) return undefined;
    setNowTick(Date.now());
    const id = setInterval(() => {
      setNowTick(Date.now());
    }, 30000);
    return () => clearInterval(id);
  }, [adminUser]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  // Analytics metrics
  const analytics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = validOrders.reduce(
      (sum, o) => sum + Number(o.totalPrice || 0),
      0
    );
    const totalGst = validOrders.reduce(
      (sum, o) => sum + Number(o.taxPrice || 0),
      0
    );
    const lowStock = allProducts.filter(
      (p) => Number(p.countInStock ?? 0) <= 5
    );
    const statusCounts = ORDER_STATUSES.reduce((acc, st) => {
      acc[st] = orders.filter((o) => o.status === st).length;
      return acc;
    }, {});

    return {
      totalRevenue,
      totalGst,
      totalOrders: orders.length,
      deliveredCount: statusCounts.Delivered || 0,
      pendingCount:
        (statusCounts.Placed || 0) +
        (statusCounts.Confirmed || 0) +
        (statusCounts.Packed || 0) +
        (statusCounts.Shipped || 0),
      lowStock,
      statusCounts,
    };
  }, [allProducts, orders]);

  const filteredProducts = useMemo(() => {
    return allProducts.filter((p) => {
      const catMatch =
        productCatFilter === 'All' ||
        p.category.toLowerCase() === productCatFilter.toLowerCase();
      const q = productSearch.trim().toLowerCase();
      const searchMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [allProducts, productCatFilter, productSearch]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'All') return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const handleLoginSubmit = async (e, localDemo = false) => {
    if (e) e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      await loginAdmin({
        email: loginEmail.trim(),
        password: loginPassword,
        localDemo,
      });
      navigate('/admin', { replace: true });
    } catch (err) {
      setLoginError(err.message || 'Sign-in failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const openCreateProduct = () => {
    setEditingProduct(null);
    setProductForm(EMPTY_PRODUCT_FORM);
    setProductModalOpen(true);
  };

  const openEditProduct = (prod) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name || '',
      category: prod.category || 'Electronics',
      brand: prod.brand || 'Shyvora',
      price: prod.price ?? '',
      oldPrice: prod.oldPrice ?? '',
      discount: prod.discount || '',
      countInStock: prod.countInStock ?? 25,
      rating: prod.rating ?? 4.5,
      image: prod.img || prod.image || '',
      description: prod.description || '',
      featured: Boolean(prod.featured),
      isActive: prod.isActive !== false,
    });
    setProductModalOpen(true);
  };

  const handleProductSave = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const payload = {
        ...productForm,
        price: Number(productForm.price),
        oldPrice:
          productForm.oldPrice !== '' && productForm.oldPrice !== null
            ? Number(productForm.oldPrice)
            : null,
        discount: productForm.discount ? productForm.discount.trim() : null,
        countInStock: Number(productForm.countInStock),
        rating: Number(productForm.rating),
      };

      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
        showToast('Product updated in CMS catalog');
      } else {
        await addProduct(payload);
        showToast('New product published to storefront');
      }
      setProductModalOpen(false);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleSaveOrderUpdate = async (order) => {
    const id = order._id || order.orderNumber;
    const draft = orderDrafts[id] || {};
    await updateOrderStatus(id, {
      status: draft.status ?? order.status,
      trackingNote: draft.trackingNote ?? order.trackingNote,
    });
    showToast(`Order #${order.orderNumber} updated`);
  };

  const handleSaveCms = async (e) => {
    e.preventDefault();
    setSavingCms(true);
    try {
      await saveCms(cmsDraft);
      showToast('Storefront CMS content published');
    } finally {
      setSavingCms(false);
    }
  };

  const isLoginRoute = location.pathname === '/admin/login';

  if (adminUser && isLoginRoute) {
    return <Navigate to="/admin" replace />;
  }

  // Redirect unauthenticated requests to /admin/login unless the Session Expired overlay is counting down.
  if (!adminUser && !sessionExpired && !isLoginRoute) {
    return <Navigate to="/admin/login" replace />;
  }

  // Admin Sign-In Gate (storefront users never sign in; only CMS admins do)
  if (!adminUser) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.22),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(88,53,229,0.2),transparent_45%)] pointer-events-none" />
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-7 sm:p-8 relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <img src={logoIcon} alt="Shyvora" className="h-9 w-auto" />
              <div>
                <h1 className="font-extrabold text-lg text-slate-900 leading-tight">
                  Shyvora CMS
                </h1>
                <p className="text-[11px] text-slate-500 font-medium">
                  Admin Content &amp; Order Portal
                </p>
              </div>
            </div>
            <Link
              to="/"
              className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
            >
              Storefront <ExternalLink size={12} />
            </Link>
          </div>

          {sessionExpiredNotice && (
            <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start justify-between gap-2 text-xs font-medium text-amber-800">
              <span className="flex items-center gap-1.5">
                <Clock size={14} className="text-amber-600 flex-shrink-0" />
                Your previous 2-hour session expired and was revoked. Please sign in again.
              </span>
              <button
                type="button"
                onClick={clearSessionExpiredNotice}
                aria-label="Dismiss notice"
                className="text-amber-700 hover:text-amber-900"
              >
                <X size={14} />
              </button>
            </div>
          )}

          <div className="mb-5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-slate-700">
              <Database size={14} className={backendLive ? 'text-emerald-600' : 'text-amber-500'} />
              {backendLive ? 'Backend & MongoDB Live' : 'Backend Offline (Local Sync Ready)'}
            </span>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-200 text-slate-700">
              2h Session
            </span>
          </div>

          {loginError && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {loginError}
            </div>
          )}

          <form onSubmit={(e) => handleLoginSubmit(e, false)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full bg-gradient-to-r from-[#2563eb] to-[#5835e5] hover:from-[#1d4ed8] hover:to-[#4723c2] text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-70"
            >
              <Lock size={15} />
              <span>{loggingIn ? 'Signing in...' : 'Sign In to CMS Portal'}</span>
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={() => handleLoginSubmit(null, true)}
              className="text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors"
            >
              Open Local CMS Mode without Database →
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'overview', label: 'Dashboard Analytics', icon: LayoutDashboard },
    { id: 'products', label: 'Products & Inventory', icon: Package },
    { id: 'orders', label: 'Orders & WhatsApp', icon: ShoppingCart },
    { id: 'cms', label: 'Storefront Content CMS', icon: FileEdit },
  ];

  const remainingMs = Math.max(
    0,
    Number(adminUser.sessionExpiresAt || 0) - nowTick
  );
  const remainingTotalMins = Math.ceil(remainingMs / 60000);
  const remHours = Math.floor(remainingTotalMins / 60);
  const remMins = remainingTotalMins % 60;
  const sessionTimerLabel =
    remHours > 0 ? `${remHours}h ${remMins}m left` : `${remMins}m left`;

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <div className="min-h-screen bg-[#f4f6fb]">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Fixed Left CMS Sidebar (Desktop fixed, Mobile slide-out hamburger drawer) */}
      <aside
        aria-label="CMS Navigation"
        className={`fixed inset-y-0 left-0 z-50 w-72 lg:w-64 bg-[#0f172a] text-slate-300 flex flex-col transform transition-transform duration-300 ease-out shadow-2xl lg:shadow-none ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center gap-3">
            <img src={logoIcon} alt="Shyvora" className="h-8 w-auto" />
            <div>
              <span className="font-extrabold text-sm tracking-wider text-white block">
                SHYVORA CMS
              </span>
              <span className="text-[10px] text-sky-400 font-semibold">
                Content &amp; Commerce
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="p-3 flex flex-col gap-1.5 overflow-y-auto flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                  window.scrollTo(0, 0);
                }}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#2563eb] to-[#5835e5] text-white shadow-md shadow-blue-600/20'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2.5 flex-shrink-0">
          <div className="flex items-center justify-between gap-2 text-xs px-2.5 py-2 rounded-lg bg-white/5 border border-white/10">
            <span className="flex items-center gap-1.5 font-medium text-slate-300">
              <Clock size={13} className="text-sky-400" />
              Session
            </span>
            <span className="font-bold text-sky-300">{sessionTimerLabel}</span>
          </div>

          <div className="flex items-center gap-2 text-xs px-2.5 py-2 rounded-lg bg-white/5 border border-white/10">
            <span
              className={`w-2 h-2 rounded-full ${
                adminUser.mode === 'live' ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <span className="truncate font-medium text-slate-200">
              {adminUser.mode === 'live' ? 'MongoDB Synced' : 'Local CMS Sync'}
            </span>
          </div>

          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 text-white transition-colors"
          >
            <ExternalLink size={14} /> View Storefront
          </Link>
          <button
            type="button"
            onClick={async () => {
              setMobileMenuOpen(false);
              await logoutAdmin();
              navigate('/admin/login', { replace: true });
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-red-300 hover:bg-red-500/15 transition-colors"
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Right Scrollable CMS Workspace */}
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0">
        {/* Top CMS Workspace Header */}
        <header className="bg-white border-b border-slate-200/80 px-4 sm:px-6 py-3.5 sm:py-4 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors flex-shrink-0"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-extrabold text-slate-900 truncate">
                {navItems.find((i) => i.id === activeTab)?.label}
              </h1>
              <p className="hidden sm:block text-xs text-slate-500 truncate">
                Manage Shyvora storefront content, inventory, 18% GST guest orders, and WhatsApp tracking
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {toast && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-full">
                <CheckCircle2 size={14} /> {toast}
              </span>
            )}
            {adminUser.mode === 'live' && (
              <button
                type="button"
                onClick={refreshAdminData}
                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                title="Refresh from MongoDB"
              >
                <RefreshCw size={16} />
              </button>
            )}
          </div>
        </header>

        <main className="p-5 sm:p-7 flex-1 space-y-6 max-w-[1400px] w-full">
          {/* TAB 1: DASHBOARD ANALYTICS */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Total Revenue
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <IndianRupee size={18} />
                    </div>
                  </div>
                  <p className="text-2xl font-extrabold text-slate-900 mt-3">
                    ₹{formatINR(analytics.totalRevenue)}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Includes {cms.gstRate || 18}% GST on pay &amp; go orders
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      18% GST Collected
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <BarChart3 size={18} />
                    </div>
                  </div>
                  <p className="text-2xl font-extrabold text-slate-900 mt-3">
                    ₹{formatINR(analytics.totalGst)}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Auto-calculated across all checkouts
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Guest Orders
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <ShoppingCart size={18} />
                    </div>
                  </div>
                  <p className="text-2xl font-extrabold text-slate-900 mt-3">
                    {analytics.totalOrders}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {analytics.pendingCount} active • {analytics.deliveredCount} delivered
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Low Stock Alerts
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <AlertTriangle size={18} />
                    </div>
                  </div>
                  <p className="text-2xl font-extrabold text-slate-900 mt-3">
                    {analytics.lowStock.length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Products with ≤ 5 units left ({allProducts.length} total)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Order Pipeline */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
                  <h2 className="font-bold text-slate-900 text-base">
                    Order Status Breakdown
                  </h2>
                  <div className="space-y-3">
                    {ORDER_STATUSES.map((st) => {
                      const count = analytics.statusCounts[st] || 0;
                      const pct =
                        analytics.totalOrders > 0
                          ? Math.round((count / analytics.totalOrders) * 100)
                          : 0;
                      return (
                        <div key={st}>
                          <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                            <span>{st}</span>
                            <span>{count}</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-[#2563eb] to-[#5835e5] rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Low Stock Products */}
                <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-bold text-slate-900 text-base">
                      Low Stock Inventory Alerts
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('products')}
                      className="text-xs font-bold text-blue-600 hover:underline"
                    >
                      Manage Catalog →
                    </button>
                  </div>

                  {analytics.lowStock.length === 0 ? (
                    <p className="text-sm text-slate-500 py-8 text-center">
                      All products are well stocked!
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {analytics.lowStock.map((prod) => (
                        <div
                          key={prod.id}
                          className="py-3 flex items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={prod.img}
                              alt={prod.name}
                              className="w-10 h-10 rounded-lg object-contain bg-slate-50 p-1 border border-slate-100"
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 truncate">
                                {prod.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {prod.category} • ₹{formatINR(prod.price)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                              {prod.countInStock} left
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveTab('products');
                                openEditProduct(prod);
                              }}
                              className="text-xs font-bold text-blue-600 hover:underline"
                            >
                              Restock
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* TAB 2: PRODUCTS & INVENTORY CMS */}
          {activeTab === 'products' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 flex-1">
                  <div className="relative flex-1 min-w-[200px] max-w-sm">
                    <Search
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Search products, brand, category..."
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <select
                    value={productCatFilter}
                    onChange={(e) => setProductCatFilter(e.target.value)}
                    className="border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 bg-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="All">All Categories</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={openCreateProduct}
                  className="bg-gradient-to-r from-[#2563eb] to-[#5835e5] hover:from-[#1d4ed8] hover:to-[#4723c2] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/20 flex items-center gap-2 whitespace-nowrap"
                >
                  <Plus size={16} /> Add Product
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-5">Product</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Price</th>
                      <th className="py-3.5 px-4">Stock</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredProducts.map((prod) => (
                      <tr key={prod.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <img
                              src={prod.img}
                              alt={prod.name}
                              className="w-11 h-11 rounded-lg object-contain bg-slate-50 p-1 border border-slate-100 flex-shrink-0"
                            />
                            <div>
                              <p className="font-bold text-slate-900">
                                {prod.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {prod.brand || 'Shyvora'} • ★ {prod.rating}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs font-semibold text-slate-700">
                          {prod.category}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-slate-900">
                            ₹{formatINR(prod.price)}
                          </span>
                          {prod.discount && (
                            <span className="ml-2 text-[10px] font-bold bg-red-50 text-red-600 px-1.5 py-0.5 rounded">
                              -{prod.discount}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                              prod.countInStock <= 0
                                ? 'bg-red-50 text-red-700'
                                : prod.countInStock <= 5
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {prod.countInStock} units
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() =>
                              updateProduct(prod.id, { isActive: !prod.isActive })
                            }
                            className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                              prod.isActive
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                          >
                            {prod.isActive ? 'Published' : 'Draft'}
                          </button>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditProduct(prod)}
                              className="p-2 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                              title="Edit product"
                            >
                              <Edit3 size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                deleteProduct(prod.id);
                                showToast('Product deleted');
                              }}
                              className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                              title="Delete product"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: GUEST ORDERS & WHATSAPP TRACKING */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-wrap items-center gap-2">
                {['All', ...ORDER_STATUSES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderStatusFilter(st)}
                    className={`text-xs font-bold px-3.5 py-1.5 rounded-full border transition-colors ${
                      orderStatusFilter === st
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              {filteredOrders.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 border border-slate-200/80 text-center text-slate-500 text-sm">
                  No orders in this status yet. Guest orders placed via Pay &amp; Go checkout appear here automatically.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((order) => {
                    const key = order._id || order.orderNumber;
                    const draft = orderDrafts[key] || {
                      status: order.status,
                      trackingNote: order.trackingNote || '',
                    };
                    const previewOrder = {
                      ...order,
                      status: draft.status,
                      trackingNote: draft.trackingNote,
                    };
                    const waLink = buildWhatsAppUrl(
                      order.whatsappNumber,
                      buildAdminStatusWhatsAppMessage(previewOrder, origin)
                    );

                    return (
                      <div
                        key={key}
                        className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                          <div>
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span className="font-extrabold text-base text-slate-900">
                                #{order.orderNumber}
                              </span>
                              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                                {order.status}
                              </span>
                              <span className="text-xs font-semibold text-slate-500">
                                {order.paymentMethod}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-1">
                              <strong>{order.customerName}</strong> • WhatsApp:{' '}
                              <span className="text-emerald-700 font-semibold">
                                {order.whatsappNumber}
                              </span>{' '}
                              • {order.shippingAddress?.address},{' '}
                              {order.shippingAddress?.city} -{' '}
                              {order.shippingAddress?.postalCode}
                            </p>
                          </div>

                          <div className="text-left md:text-right">
                            <p className="text-xs text-slate-500">
                              Subtotal ₹{formatINR(order.itemsPrice)} + 18% GST ₹
                              {formatINR(order.taxPrice)}
                            </p>
                            <p className="text-lg font-extrabold text-slate-900">
                              ₹{formatINR(order.totalPrice)}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {(order.orderItems || []).map((it, i) => (
                            <span
                              key={`${it.name}_${i}`}
                              className="text-xs bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 py-1 text-slate-700 font-medium"
                            >
                              {it.qty || it.quantity || 1}× {it.name}
                            </span>
                          ))}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2">
                          <div className="md:col-span-3">
                            <select
                              value={draft.status}
                              onChange={(e) =>
                                setOrderDrafts((prev) => ({
                                  ...prev,
                                  [key]: { ...draft, status: e.target.value },
                                }))
                              }
                              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-white focus:outline-none focus:border-blue-500"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="md:col-span-5">
                            <input
                              type="text"
                              value={draft.trackingNote}
                              onChange={(e) =>
                                setOrderDrafts((prev) => ({
                                  ...prev,
                                  [key]: {
                                    ...draft,
                                    trackingNote: e.target.value,
                                  },
                                }))
                              }
                              placeholder="Tracking note / courier AWB..."
                              className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-blue-500"
                            />
                          </div>
                          <div className="md:col-span-4 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveOrderUpdate(order)}
                              className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 px-3 rounded-xl transition-colors"
                            >
                              Save Status
                            </button>
                            <a
                              href={waLink}
                              target="_blank"
                              rel="noreferrer"
                              className="flex-1 bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-bold py-2.5 px-3 rounded-xl inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                            >
                              <MessageCircle size={14} /> WhatsApp Update
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: STOREFRONT CONTENT CMS */}
          {activeTab === 'cms' && (
            <form onSubmit={handleSaveCms} className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Sparkles size={17} className="text-blue-600" />
                  Live Storefront CMS Controls
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={async () => {
                      const reset = await resetCms();
                      setCmsDraft(reset);
                      showToast('Reset CMS content to defaults');
                    }}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
                  >
                    <RotateCcw size={14} /> Reset Defaults
                  </button>
                  <button
                    type="submit"
                    disabled={savingCms}
                    className="bg-gradient-to-r from-[#2563eb] to-[#5835e5] hover:from-[#1d4ed8] hover:to-[#4723c2] text-white text-xs sm:text-sm font-bold px-5 py-2 rounded-xl shadow-md shadow-blue-600/20 inline-flex items-center gap-1.5"
                  >
                    <Save size={15} /> {savingCms ? 'Saving...' : 'Publish Changes'}
                  </button>
                </div>
              </div>

              {/* Brand & WhatsApp Settings */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900">
                  Brand, GST &amp; WhatsApp Support Settings
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Brand Name
                    </label>
                    <input
                      type="text"
                      value={cmsDraft.brandName || ''}
                      onChange={(e) =>
                        setCmsDraft({ ...cmsDraft, brandName: e.target.value })
                      }
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Brand Subtitle
                    </label>
                    <input
                      type="text"
                      value={cmsDraft.brandSubtitle || ''}
                      onChange={(e) =>
                        setCmsDraft({
                          ...cmsDraft,
                          brandSubtitle: e.target.value,
                        })
                      }
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Store WhatsApp Number
                    </label>
                    <input
                      type="text"
                      value={cmsDraft.whatsappNumber || ''}
                      onChange={(e) =>
                        setCmsDraft({
                          ...cmsDraft,
                          whatsappNumber: e.target.value,
                        })
                      }
                      className="w-full border border-emerald-200 bg-emerald-50/30 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      GST Rate (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={cmsDraft.gstRate ?? 18}
                      onChange={(e) =>
                        setCmsDraft({
                          ...cmsDraft,
                          gstRate: Number(e.target.value),
                        })
                      }
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(cmsDraft.announcement?.enabled)}
                      onChange={(e) =>
                        setCmsDraft({
                          ...cmsDraft,
                          announcement: {
                            ...cmsDraft.announcement,
                            enabled: e.target.checked,
                          },
                        })
                      }
                      className="rounded text-blue-600"
                    />
                    Show Top Announcement Bar
                  </label>
                  <input
                    type="text"
                    value={cmsDraft.announcement?.text || ''}
                    onChange={(e) =>
                      setCmsDraft({
                        ...cmsDraft,
                        announcement: {
                          ...cmsDraft.announcement,
                          text: e.target.value,
                        },
                      })
                    }
                    placeholder="Announcement banner message..."
                    className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Hero Section CMS */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900">Hero Section</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Eyebrow Tag
                    </label>
                    <input
                      type="text"
                      value={cmsDraft.hero?.eyebrow || ''}
                      onChange={(e) =>
                        setCmsDraft({
                          ...cmsDraft,
                          hero: { ...cmsDraft.hero, eyebrow: e.target.value },
                        })
                      }
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Title Line 1
                    </label>
                    <input
                      type="text"
                      value={cmsDraft.hero?.titleLine1 || ''}
                      onChange={(e) =>
                        setCmsDraft({
                          ...cmsDraft,
                          hero: { ...cmsDraft.hero, titleLine1: e.target.value },
                        })
                      }
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Highlighted Title
                    </label>
                    <input
                      type="text"
                      value={cmsDraft.hero?.titleHighlight || ''}
                      onChange={(e) =>
                        setCmsDraft({
                          ...cmsDraft,
                          hero: {
                            ...cmsDraft.hero,
                            titleHighlight: e.target.value,
                          },
                        })
                      }
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Hero Description
                  </label>
                  <textarea
                    rows={2}
                    value={cmsDraft.hero?.description || ''}
                    onChange={(e) =>
                      setCmsDraft({
                        ...cmsDraft,
                        hero: { ...cmsDraft.hero, description: e.target.value },
                      })
                    }
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Primary CTA Label
                    </label>
                    <input
                      type="text"
                      value={cmsDraft.hero?.primaryCtaText || ''}
                      onChange={(e) =>
                        setCmsDraft({
                          ...cmsDraft,
                          hero: {
                            ...cmsDraft.hero,
                            primaryCtaText: e.target.value,
                          },
                        })
                      }
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Secondary CTA Label
                    </label>
                    <input
                      type="text"
                      value={cmsDraft.hero?.secondaryCtaText || ''}
                      onChange={(e) =>
                        setCmsDraft({
                          ...cmsDraft,
                          hero: {
                            ...cmsDraft.hero,
                            secondaryCtaText: e.target.value,
                          },
                        })
                      }
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Featured Section & Promo Banners CMS */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900">
                  Featured Collection &amp; Promo Banners
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Section Eyebrow
                    </label>
                    <input
                      type="text"
                      value={cmsDraft.featuredSection?.eyebrow || ''}
                      onChange={(e) =>
                        setCmsDraft({
                          ...cmsDraft,
                          featuredSection: {
                            ...cmsDraft.featuredSection,
                            eyebrow: e.target.value,
                          },
                        })
                      }
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={cmsDraft.featuredSection?.title || ''}
                      onChange={(e) =>
                        setCmsDraft({
                          ...cmsDraft,
                          featuredSection: {
                            ...cmsDraft.featuredSection,
                            title: e.target.value,
                          },
                        })
                      }
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Section Subtitle
                    </label>
                    <input
                      type="text"
                      value={cmsDraft.featuredSection?.subtitle || ''}
                      onChange={(e) =>
                        setCmsDraft({
                          ...cmsDraft,
                          featuredSection: {
                            ...cmsDraft.featuredSection,
                            subtitle: e.target.value,
                          },
                        })
                      }
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  {(cmsDraft.featuredSection?.items || []).map((card, idx) => (
                    <div
                      key={card.id || idx}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5"
                    >
                      <p className="text-xs font-bold text-slate-500 uppercase">
                        Featured Card #{idx + 1}
                      </p>
                      <input
                        type="text"
                        value={card.title || ''}
                        onChange={(e) => {
                          const items = [...cmsDraft.featuredSection.items];
                          items[idx] = { ...card, title: e.target.value };
                          setCmsDraft({
                            ...cmsDraft,
                            featuredSection: {
                              ...cmsDraft.featuredSection,
                              items,
                            },
                          });
                        }}
                        placeholder="Title"
                        className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={card.badge || ''}
                          onChange={(e) => {
                            const items = [...cmsDraft.featuredSection.items];
                            items[idx] = { ...card, badge: e.target.value };
                            setCmsDraft({
                              ...cmsDraft,
                              featuredSection: {
                                ...cmsDraft.featuredSection,
                                items,
                              },
                            });
                          }}
                          placeholder="Badge"
                          className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                        />
                        <input
                          type="text"
                          value={card.price || ''}
                          onChange={(e) => {
                            const items = [...cmsDraft.featuredSection.items];
                            items[idx] = { ...card, price: e.target.value };
                            setCmsDraft({
                              ...cmsDraft,
                              featuredSection: {
                                ...cmsDraft.featuredSection,
                                items,
                              },
                            });
                          }}
                          placeholder="Price label"
                          className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                        />
                      </div>
                      <input
                        type="text"
                        value={card.subtitle || ''}
                        onChange={(e) => {
                          const items = [...cmsDraft.featuredSection.items];
                          items[idx] = { ...card, subtitle: e.target.value };
                          setCmsDraft({
                            ...cmsDraft,
                            featuredSection: {
                              ...cmsDraft.featuredSection,
                              items,
                            },
                          });
                        }}
                        placeholder="Subtitle"
                        className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {(cmsDraft.promoBanners || []).map((banner, idx) => (
                    <div
                      key={banner.id || idx}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5"
                    >
                      <p className="text-xs font-bold text-slate-500 uppercase">
                        Promo Banner #{idx + 1}
                      </p>
                      <input
                        type="text"
                        value={banner.title || ''}
                        onChange={(e) => {
                          const next = [...cmsDraft.promoBanners];
                          next[idx] = { ...banner, title: e.target.value };
                          setCmsDraft({ ...cmsDraft, promoBanners: next });
                        }}
                        placeholder="Banner Title"
                        className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                      />
                      <input
                        type="text"
                        value={banner.subtitle || ''}
                        onChange={(e) => {
                          const next = [...cmsDraft.promoBanners];
                          next[idx] = { ...banner, subtitle: e.target.value };
                          setCmsDraft({ ...cmsDraft, promoBanners: next });
                        }}
                        placeholder="Banner Subtitle"
                        className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </form>
          )}
        </main>
      </div>

      {/* Product Editor Modal */}
      {productModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto"
        >
          <form
            onSubmit={handleProductSave}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden my-auto"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm({ ...productForm, name: e.target.value })
                  }
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={productForm.category}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        category: e.target.value,
                      })
                    }
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Brand
                  </label>
                  <input
                    type="text"
                    value={productForm.brand}
                    onChange={(e) =>
                      setProductForm({ ...productForm, brand: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm({ ...productForm, price: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Old Price (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={productForm.oldPrice}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        oldPrice: e.target.value,
                      })
                    }
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Discount Tag
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 15%"
                    value={productForm.discount}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        discount: e.target.value,
                      })
                    }
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Stock Units
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={productForm.countInStock}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        countInStock: e.target.value,
                      })
                    }
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Rating
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    value={productForm.rating}
                    onChange={(e) =>
                      setProductForm({ ...productForm, rating: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  value={productForm.image}
                  onChange={(e) =>
                    setProductForm({ ...productForm, image: e.target.value })
                  }
                  placeholder="https://images.unsplash.com/..."
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={productForm.description}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      description: e.target.value,
                    })
                  }
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200/70"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingProduct}
                className="bg-gradient-to-r from-[#2563eb] to-[#5835e5] text-white text-xs sm:text-sm font-bold px-5 py-2 rounded-xl shadow"
              >
                {savingProduct
                  ? 'Saving...'
                  : editingProduct
                    ? 'Save Changes'
                    : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
