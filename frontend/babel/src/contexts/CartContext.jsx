import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function useCart() {
  return useContext(CartContext);
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    const storedCart = localStorage.getItem('cart');
    return storedCart ? JSON.parse(storedCart) : [];
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Add book or pack only if not already in cart
  const addToCart = (product) => {
    setCart((prevCart) => {
      if (prevCart.some(item => item.product._id === product._id)) {
        return prevCart;
      }
      return [...prevCart, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter(item => item.product._id !== productId));
  };

  const clearCart = () => setCart([]);

  // Calculate total price considering discounts
  const getCartTotal = () => {
    return cart.reduce((total, item) => {
      const product = item.product;
      const price = product.discountPrice || product.price || 0;
      return total + (price * item.quantity);
    }, 0);
  };

  // Get total items count
  const getCartItemsCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  // Check if cart has both books and packs (for shipping calculation)
  const getCartInfo = () => {
    const books = cart.filter(item => item.product.productType !== 'pack');
    const packs = cart.filter(item => item.product.productType === 'pack');
    
    return {
      hasBooks: books.length > 0,
      hasPacks: packs.length > 0,
      bookCount: books.length,
      packCount: packs.length,
      totalItems: cart.length
    };
  };

  return (
    <CartContext.Provider value={{ 
      cart, 
      addToCart, 
      removeFromCart, 
      clearCart, 
      getCartTotal, 
      getCartItemsCount, 
      getCartInfo 
    }}>
      {children}
    </CartContext.Provider>
  );
}
