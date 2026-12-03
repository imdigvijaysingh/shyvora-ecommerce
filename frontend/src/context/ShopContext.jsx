import React, { createContext, useContext, useState, useEffect } from 'react';

const ShopContext = createContext();

export const useShop = () => useContext(ShopContext);

export const ShopProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem('wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [isCartBarOpen, setIsCartBarOpen] = useState(false);
  const [lastAddedProduct, setLastAddedProduct] = useState(null);
  const [cartBarPulse, setCartBarPulse] = useState(0);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setLastAddedProduct(product);
    setIsCartBarOpen(true);
    setCartBarPulse((count) => count + 1);
  };

  const removeFromCart = (productId) => {
    setCart((prev) => {
      const next = prev.filter((item) => item.id !== productId);
      if (next.length === 0) {
        setIsCartBarOpen(false);
      }
      return next;
    });
  };

  const clearCart = () => {
    setCart([]);
    setIsCartBarOpen(false);
    setLastAddedProduct(null);
  };

  const dismissCartBar = () => {
    setIsCartBarOpen(false);
  };

  const updateQuantity = (productId, qty) => {
    if (qty < 1) return;
    setCart((prev) => prev.map((item) => 
      item.id === productId ? { ...item, quantity: qty } : item
    ));
  };

  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.filter((item) => item.id !== product.id);
      }
      return [...prev, product];
    });
  };

  const isInWishlist = (productId) => {
    return wishlist.some((item) => item.id === productId);
  };

  return (
    <ShopContext.Provider value={{
      cart,
      wishlist,
      isCartBarOpen,
      lastAddedProduct,
      cartBarPulse,
      addToCart,
      removeFromCart,
      clearCart,
      dismissCartBar,
      updateQuantity,
      toggleWishlist,
      isInWishlist
    }}>
      {children}
    </ShopContext.Provider>
  );
};
