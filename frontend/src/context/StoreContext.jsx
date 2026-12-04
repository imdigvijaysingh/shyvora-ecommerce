import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { products as fallbackCatalog } from '../data/products';
import { defaultCmsContent } from '../data/defaultCms';
import { ADMIN_SESSION_DURATION_MS, StoreContext } from './useStore';

const PRODUCTS_STORAGE_KEY = 'shyvora_cms_products';
const CMS_STORAGE_KEY = 'shyvora_cms_content';
const ORDERS_STORAGE_KEY = 'shyvora_guest_orders';
const LOCAL_ADMIN_STORAGE_KEY = 'shyvora_local_admin';
const ADMIN_EXPIRES_STORAGE_KEY = 'shyvora_admin_expires_at';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getInitialAdminState() {
  const localAdmin = readJson(LOCAL_ADMIN_STORAGE_KEY, null);
  const rawExp =
    typeof window !== 'undefined'
      ? localStorage.getItem(ADMIN_EXPIRES_STORAGE_KEY)
      : null;
  const storedExp = rawExp
    ? Number(rawExp)
    : Number(localAdmin?.sessionExpiresAt || 0);

  if (storedExp && Date.now() >= storedExp) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(LOCAL_ADMIN_STORAGE_KEY);
      localStorage.removeItem(ADMIN_EXPIRES_STORAGE_KEY);
    }
    const onAdminRoute =
      typeof window !== 'undefined' &&
      window.location.pathname.startsWith('/admin');
    return { user: null, expiredOnLoad: onAdminRoute };
  }

  if (localAdmin) {
    return {
      user: {
        ...localAdmin,
        sessionExpiresAt: storedExp || Date.now() + ADMIN_SESSION_DURATION_MS,
      },
      expiredOnLoad: false,
    };
  }

  return { user: null, expiredOnLoad: false };
}

function normalizeProduct(item) {
  return {
    ...item,
    id: String(item.id || item._id || `p_${Date.now()}`),
    img: item.img || item.image,
    image: item.image || item.img,
    brand: item.brand || 'Shyvora',
    countInStock: item.countInStock ?? 25,
    reviews: item.reviews ?? item.numReviews ?? 0,
    numReviews: item.numReviews ?? item.reviews ?? 0,
    rating: Number(item.rating ?? 4.5),
    price: Number(item.price ?? 0),
    oldPrice:
      item.oldPrice !== null && item.oldPrice !== undefined && item.oldPrice !== ''
        ? Number(item.oldPrice)
        : null,
    isActive: item.isActive !== false,
  };
}

function mergeCmsWithDefault(data) {
  if (!data) return defaultCmsContent;
  return {
    ...defaultCmsContent,
    ...data,
    announcement: {
      ...defaultCmsContent.announcement,
      ...(data.announcement || {}),
    },
    hero: {
      ...defaultCmsContent.hero,
      ...(data.hero || {}),
    },
    featuredSection: {
      ...defaultCmsContent.featuredSection,
      ...(data.featuredSection || {}),
      items:
        Array.isArray(data.featuredSection?.items) &&
        data.featuredSection.items.length > 0
          ? data.featuredSection.items
          : defaultCmsContent.featuredSection.items,
    },
    promoBanners:
      Array.isArray(data.promoBanners) && data.promoBanners.length > 0
        ? data.promoBanners
        : defaultCmsContent.promoBanners,
  };
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() =>
    readJson(PRODUCTS_STORAGE_KEY, fallbackCatalog).map(normalizeProduct)
  );
  const [cms, setCms] = useState(() =>
    mergeCmsWithDefault(readJson(CMS_STORAGE_KEY, defaultCmsContent))
  );
  const [orders, setOrders] = useState(() => readJson(ORDERS_STORAGE_KEY, []));
  const [backendLive, setBackendLive] = useState(false);
  const [initialAdmin] = useState(getInitialAdminState);
  const [adminUser, setAdminUser] = useState(initialAdmin.user);
  const [sessionExpired, setSessionExpired] = useState(initialAdmin.expiredOnLoad);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(
    initialAdmin.expiredOnLoad
  );
  const revokingRef = useRef(false);

  const revokeExpiredSession = useCallback(async () => {
    if (revokingRef.current) return;
    revokingRef.current = true;
    localStorage.removeItem(LOCAL_ADMIN_STORAGE_KEY);
    localStorage.removeItem(ADMIN_EXPIRES_STORAGE_KEY);
    setAdminUser(null);
    setSessionExpired(true);
    setSessionExpiredNotice(true);
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        skipTopLoader: true,
      });
    } catch {
      // Ignore offline errors
    } finally {
      revokingRef.current = false;
    }
  }, []);

  const dismissSessionExpired = useCallback(() => {
    setSessionExpired(false);
  }, []);

  const clearSessionExpiredNotice = useCallback(() => {
    setSessionExpiredNotice(false);
  }, []);

  const persistProducts = useCallback((nextList) => {
    const normalized = nextList.map(normalizeProduct);
    setProducts(normalized);
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(normalized));
    return normalized;
  }, []);

  const persistCms = useCallback((nextCms) => {
    const merged = mergeCmsWithDefault(nextCms);
    setCms(merged);
    localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(merged));
    return merged;
  }, []);

  const persistOrders = useCallback((nextOrders) => {
    setOrders(nextOrders);
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextOrders));
    return nextOrders;
  }, []);

  // Hydrate live catalog & CMS silently on initial mount; falls back seamlessly if DB is offline.
  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      try {
        const healthRes = await fetch('/api/health', { skipTopLoader: true });
        if (!healthRes.ok) return;
        const health = await healthRes.json();
        const isLive = Boolean(health.dbConnected);
        if (!cancelled) setBackendLive(isLive);

        if (!isLive) return;

        const [prodRes, cmsRes] = await Promise.all([
          fetch('/api/products', { skipTopLoader: true }),
          fetch('/api/cms', { skipTopLoader: true }),
        ]);

        if (!cancelled && prodRes.ok) {
          const prodData = await prodRes.json();
          if (Array.isArray(prodData)) {
            persistProducts(prodData);
          }
        }
        if (!cancelled && cmsRes.ok) {
          const cmsData = await cmsRes.json();
          persistCms(cmsData);
        }

        const hadLiveMeta = Boolean(localStorage.getItem(ADMIN_EXPIRES_STORAGE_KEY));
        const profileRes = await fetch('/api/auth/profile', {
          credentials: 'include',
          skipTopLoader: true,
        });
        if (!cancelled && profileRes.ok) {
          const user = await profileRes.json();
          if (user?.isAdmin) {
            const expiresAt =
              Number(user.sessionExpiresAt || 0) ||
              Number(localStorage.getItem(ADMIN_EXPIRES_STORAGE_KEY) || 0) ||
              Date.now() + ADMIN_SESSION_DURATION_MS;

            if (Date.now() >= expiresAt) {
              await revokeExpiredSession();
            } else {
              localStorage.setItem(ADMIN_EXPIRES_STORAGE_KEY, String(expiresAt));
              setAdminUser({ ...user, mode: 'live', sessionExpiresAt: expiresAt });
            }
          }
        } else if (!cancelled && profileRes.status === 401 && hadLiveMeta) {
          if (window.location.pathname.startsWith('/admin')) {
            await revokeExpiredSession();
          } else {
            localStorage.removeItem(ADMIN_EXPIRES_STORAGE_KEY);
          }
        }
      } catch {
        if (!cancelled) setBackendLive(false);
      }
    }

    hydrate();
    return () => {
      cancelled = true;
    };
  }, [persistCms, persistProducts, revokeExpiredSession]);

  // Enforce automatic 2-hour session revocation (including after system sleep/tab backgrounding).
  useEffect(() => {
    if (!adminUser) return undefined;

    const expiresAt = Number(adminUser.sessionExpiresAt || 0);
    if (!expiresAt) return undefined;

    const checkExpiry = () => {
      if (Date.now() >= expiresAt) {
        revokeExpiredSession();
        return true;
      }
      return false;
    };

    if (checkExpiry()) return undefined;

    const remainingMs = Math.max(0, expiresAt - Date.now());
    const timer = setTimeout(() => {
      revokeExpiredSession();
    }, remainingMs);

    const onFocusOrVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkExpiry();
      }
    };

    window.addEventListener('focus', onFocusOrVisibility);
    document.addEventListener('visibilitychange', onFocusOrVisibility);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('focus', onFocusOrVisibility);
      document.removeEventListener('visibilitychange', onFocusOrVisibility);
    };
  }, [adminUser, revokeExpiredSession]);

  // Guest Pay & Go Order Placement (no sign-in required)
  const placeGuestOrder = useCallback(
    async ({ customerName, whatsappNumber, shippingAddress, paymentMethod, cartItems }) => {
      const gstRate = Number(cms.gstRate ?? 18);
      const normalizedItems = cartItems.map((item) => ({
        productId: String(item.id || item._id || ''),
        name: item.name,
        qty: Number(item.quantity || item.qty || 1),
        image: item.img || item.image || '',
        price: Number(item.price || 0),
        category: item.category || '',
      }));

      try {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customerName,
            whatsappNumber,
            shippingAddress,
            paymentMethod,
            orderItems: normalizedItems,
          }),
        });

        if (res.ok) {
          const created = await res.json();
          persistOrders([created, ...orders.filter((o) => o.orderNumber !== created.orderNumber)]);
          // Refresh catalog stock
          fetch('/api/products', { skipTopLoader: true })
            .then((r) => (r.ok ? r.json() : null))
            .then((list) => {
              if (Array.isArray(list)) persistProducts(list);
            })
            .catch(() => {});
          return { order: created, syncedToDb: true };
        }
      } catch {
        // Fallback to local persistence below
      }

      const itemsPrice =
        Math.round(
          normalizedItems.reduce((sum, item) => sum + item.price * item.qty, 0) * 100
        ) / 100;
      const taxPrice = Math.round(itemsPrice * (gstRate / 100) * 100) / 100;
      const totalPrice = Math.round((itemsPrice + taxPrice) * 100) / 100;

      const localOrder = {
        _id: `local_${Date.now()}`,
        orderNumber: `SHY-${Math.floor(100000 + Math.random() * 900000)}`,
        customerName: String(customerName).trim(),
        whatsappNumber: String(whatsappNumber).trim(),
        shippingAddress: {
          address: shippingAddress?.address || '',
          city: shippingAddress?.city || '',
          postalCode: shippingAddress?.postalCode || '',
          country: shippingAddress?.country || 'India',
        },
        paymentMethod: paymentMethod || 'UPI',
        orderItems: normalizedItems,
        itemsPrice,
        taxPrice,
        shippingPrice: 0,
        totalPrice,
        status: 'Placed',
        trackingNote: 'Order received via Pay & Go checkout.',
        statusHistory: [
          {
            status: 'Placed',
            note: 'Order received via Pay & Go checkout.',
            updatedAt: new Date().toISOString(),
          },
        ],
        isPaid: paymentMethod !== 'COD',
        createdAt: new Date().toISOString(),
      };

      persistOrders([localOrder, ...orders]);

      // Update local stock counts
      const updatedProducts = products.map((p) => {
        const bought = normalizedItems.find((i) => i.productId === String(p.id));
        if (!bought) return p;
        return {
          ...p,
          countInStock: Math.max(0, Number(p.countInStock ?? 25) - bought.qty),
        };
      });
      persistProducts(updatedProducts);

      return { order: localOrder, syncedToDb: false };
    },
    [cms.gstRate, orders, persistOrders, persistProducts, products]
  );

  // Public Guest Order Lookup
  const lookupOrders = useCallback(
    async ({ orderNumber, whatsapp }) => {
      const cleanOrder = String(orderNumber || '').trim().replace(/^#/, '');
      const cleanDigits = String(whatsapp || '').replace(/\D/g, '');

      try {
        const params = new URLSearchParams();
        if (cleanOrder) params.set('orderNumber', cleanOrder);
        if (cleanDigits) params.set('whatsapp', cleanDigits);
        const res = await fetch(`/api/orders/lookup?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            return data;
          }
        }
      } catch {
        // Fallback to local orders below
      }

      return orders.filter((ord) => {
        const matchOrder = cleanOrder
          ? String(ord.orderNumber || '').toLowerCase() === cleanOrder.toLowerCase()
          : true;
        const ordDigits = String(ord.whatsappNumber || '').replace(/\D/g, '');
        const matchPhone = cleanDigits
          ? ordDigits.endsWith(cleanDigits.slice(-10)) || ordDigits.includes(cleanDigits)
          : true;
        return matchOrder && matchPhone;
      });
    },
    [orders]
  );

  // Admin Login
  const loginAdmin = useCallback(async ({ email, password, localDemo = false }) => {
    if (!localDemo) {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email, password }),
        });

        if (res.ok) {
          const user = await res.json();
          if (!user.isAdmin) {
            throw new Error('This account does not have Admin CMS access.');
          }
          const sessionExpiresAt =
            Number(user.sessionExpiresAt || 0) ||
            Date.now() + ADMIN_SESSION_DURATION_MS;
          const session = { ...user, mode: 'live', sessionExpiresAt };
          localStorage.setItem(ADMIN_EXPIRES_STORAGE_KEY, String(sessionExpiresAt));
          localStorage.removeItem(LOCAL_ADMIN_STORAGE_KEY);
          setSessionExpired(false);
          setSessionExpiredNotice(false);
          setAdminUser(session);
          setBackendLive(true);
          return session;
        }

        if (res.status === 401) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Invalid email or password');
        }
      } catch (err) {
        if (
          err.message &&
          !err.message.toLowerCase().includes('fetch') &&
          !err.message.toLowerCase().includes('network')
        ) {
          throw err;
        }
      }
    }

    // Local CMS fallback when backend/MongoDB is offline
    const validDemo =
      localDemo ||
      (email === 'admin@shyvora.com' && password === 'password123');
    if (!validDemo) {
      throw new Error(
        'Backend/MongoDB is offline. Use admin@shyvora.com / password123 or Local CMS Mode.'
      );
    }

    const sessionExpiresAt = Date.now() + ADMIN_SESSION_DURATION_MS;
    const localSession = {
      _id: 'local-admin',
      name: 'Shyvora Admin',
      email: 'admin@shyvora.com',
      isAdmin: true,
      mode: 'local',
      sessionExpiresAt,
    };
    localStorage.setItem(ADMIN_EXPIRES_STORAGE_KEY, String(sessionExpiresAt));
    localStorage.setItem(LOCAL_ADMIN_STORAGE_KEY, JSON.stringify(localSession));
    setSessionExpired(false);
    setSessionExpiredNotice(false);
    setAdminUser(localSession);
    return localSession;
  }, []);

  const logoutAdmin = useCallback(async () => {
    localStorage.removeItem(LOCAL_ADMIN_STORAGE_KEY);
    localStorage.removeItem(ADMIN_EXPIRES_STORAGE_KEY);
    setAdminUser(null);
    setSessionExpired(false);
    setSessionExpiredNotice(false);
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        skipTopLoader: true,
      });
    } catch {
      // Ignore offline errors
    }
  }, []);

  const refreshAdminData = useCallback(async () => {
    if (!adminUser || adminUser.mode !== 'live') return;
    try {
      const [prodRes, ordRes, cmsRes] = await Promise.all([
        fetch('/api/products/all', { credentials: 'include' }),
        fetch('/api/orders', { credentials: 'include' }),
        fetch('/api/cms'),
      ]);
      if (prodRes.status === 401 || ordRes.status === 401) {
        await revokeExpiredSession();
        return;
      }
      if (prodRes.ok) {
        const list = await prodRes.json();
        if (Array.isArray(list)) persistProducts(list);
      }
      if (ordRes.ok) {
        const ordList = await ordRes.json();
        if (Array.isArray(ordList)) persistOrders(ordList);
      }
      if (cmsRes.ok) {
        const cmsDoc = await cmsRes.json();
        persistCms(cmsDoc);
      }
    } catch {
      // Keep cached data if network drops
    }
  }, [adminUser, persistCms, persistOrders, persistProducts, revokeExpiredSession]);

  // Admin Product CRUD
  const addProduct = useCallback(
    async (draft) => {
      if (adminUser?.mode === 'live') {
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(draft),
        });
        if (res.status === 401) {
          await revokeExpiredSession();
          return null;
        }
        if (res.ok) {
          const created = normalizeProduct(await res.json());
          persistProducts([created, ...products]);
          return created;
        }
      }

      const created = normalizeProduct({
        ...draft,
        id: `p_${Date.now()}`,
        createdAt: new Date().toISOString(),
      });
      persistProducts([created, ...products]);
      return created;
    },
    [adminUser, persistProducts, products, revokeExpiredSession]
  );

  const updateProduct = useCallback(
    async (id, patch) => {
      if (adminUser?.mode === 'live') {
        const res = await fetch(`/api/products/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(patch),
        });
        if (res.status === 401) {
          await revokeExpiredSession();
          return null;
        }
        if (res.ok) {
          const updated = normalizeProduct(await res.json());
          persistProducts(products.map((p) => (p.id === String(id) ? updated : p)));
          return updated;
        }
      }

      const next = products.map((p) =>
        p.id === String(id) ? normalizeProduct({ ...p, ...patch }) : p
      );
      persistProducts(next);
      return next.find((p) => p.id === String(id));
    },
    [adminUser, persistProducts, products, revokeExpiredSession]
  );

  const deleteProduct = useCallback(
    async (id) => {
      if (adminUser?.mode === 'live') {
        const res = await fetch(`/api/products/${id}`, {
          method: 'DELETE',
          credentials: 'include',
        }).catch(() => null);
        if (res?.status === 401) {
          await revokeExpiredSession();
          return;
        }
      }
      persistProducts(products.filter((p) => p.id !== String(id)));
    },
    [adminUser, persistProducts, products, revokeExpiredSession]
  );

  // Admin Order Status Update
  const updateOrderStatus = useCallback(
    async (orderId, { status, trackingNote }) => {
      if (adminUser?.mode === 'live') {
        const res = await fetch(`/api/orders/${orderId}/status`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ status, trackingNote }),
        });
        if (res.status === 401) {
          await revokeExpiredSession();
          return null;
        }
        if (res.ok) {
          const updated = await res.json();
          persistOrders(
            orders.map((o) =>
              String(o._id || o.orderNumber) === String(orderId) ? updated : o
            )
          );
          return updated;
        }
      }

      const updatedOrders = orders.map((o) => {
        if (
          String(o._id) !== String(orderId) &&
          String(o.orderNumber) !== String(orderId)
        ) {
          return o;
        }
        const nextStatus = status || o.status;
        const nextNote = trackingNote !== undefined ? trackingNote : o.trackingNote;
        return {
          ...o,
          status: nextStatus,
          trackingNote: nextNote,
          isDelivered: nextStatus === 'Delivered' ? true : o.isDelivered,
          statusHistory: [
            ...(o.statusHistory || []),
            {
              status: nextStatus,
              note: nextNote || `Status updated to ${nextStatus}`,
              updatedAt: new Date().toISOString(),
            },
          ],
        };
      });
      persistOrders(updatedOrders);
      return updatedOrders.find(
        (o) =>
          String(o._id) === String(orderId) ||
          String(o.orderNumber) === String(orderId)
      );
    },
    [adminUser, orders, persistOrders, revokeExpiredSession]
  );

  // Admin Storefront CMS Save
  const saveCms = useCallback(
    async (nextCms) => {
      if (adminUser?.mode === 'live') {
        const res = await fetch('/api/cms', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(nextCms),
        });
        if (res.status === 401) {
          await revokeExpiredSession();
          return null;
        }
        if (res.ok) {
          return persistCms(await res.json());
        }
      }
      return persistCms(nextCms);
    },
    [adminUser, persistCms, revokeExpiredSession]
  );

  const resetCms = useCallback(
    async () => saveCms(defaultCmsContent),
    [saveCms]
  );

  const activeProducts = useMemo(
    () => products.filter((p) => p.isActive !== false),
    [products]
  );

  const value = useMemo(
    () => ({
      products: activeProducts,
      allProducts: products,
      cms,
      orders,
      backendLive,
      adminUser,
      sessionExpired,
      sessionExpiredNotice,
      dismissSessionExpired,
      clearSessionExpiredNotice,
      placeGuestOrder,
      lookupOrders,
      loginAdmin,
      logoutAdmin,
      refreshAdminData,
      addProduct,
      updateProduct,
      deleteProduct,
      updateOrderStatus,
      saveCms,
      resetCms,
    }),
    [
      activeProducts,
      products,
      cms,
      orders,
      backendLive,
      adminUser,
      sessionExpired,
      sessionExpiredNotice,
      dismissSessionExpired,
      clearSessionExpiredNotice,
      placeGuestOrder,
      lookupOrders,
      loginAdmin,
      logoutAdmin,
      refreshAdminData,
      addProduct,
      updateProduct,
      deleteProduct,
      updateOrderStatus,
      saveCms,
      resetCms,
    ]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}
