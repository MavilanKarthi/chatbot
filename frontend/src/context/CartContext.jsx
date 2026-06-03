import React, { createContext, useState, useEffect, useContext } from 'react';
import { cartAPI } from '../services/api';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [cartItems, setCartItems] = useState([]);
  const [cartSubtotal, setCartSubtotal] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [cartBounce, setCartBounce] = useState(false);

  const fetchCart = async () => {
    if (user) {
      try {
        const data = await cartAPI.getCart();
        setCartItems(data);
      } catch (error) {
        console.error("Failed to load cart items:", error);
      }
    } else {
      setCartItems([]);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  useEffect(() => {
    // Calculate total and count
    const total = cartItems.reduce((acc, item) => acc + item.food_item.price * item.quantity, 0);
    const count = cartItems.reduce((acc, item) => acc + item.quantity, 0);
    setCartSubtotal(total);
    setCartCount(count);
  }, [cartItems]);

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const triggerCartBounce = () => {
    setCartBounce(true);
    setTimeout(() => setCartBounce(false), 500);
  };

  const addToCart = async (foodItemId, quantity = 1, customizations = null) => {
    try {
      const data = await cartAPI.addCartItem(foodItemId, quantity, customizations);
      await fetchCart();
      addToast(`Added ${quantity}x to cart! 😋`);
      triggerCartBounce();
    } catch (error) {
      console.error(error);
      addToast("Failed to add item to cart", "error");
    }
  };

  const updateCartItem = async (cartItemId, quantity, customizations = null) => {
    try {
      if (quantity <= 0) {
        await cartAPI.removeCartItem(cartItemId);
        addToast("Item removed from cart");
      } else {
        await apiUpdate(cartItemId, quantity, customizations);
      }
      await fetchCart();
      triggerCartBounce();
    } catch (error) {
      console.error(error);
      addToast("Failed to update cart", "error");
    }
  };

  const apiUpdate = async (id, qty, custs) => {
    await cartAPI.updateCartItem(id, qty, custs);
  };

  const removeCartItem = async (cartItemId) => {
    try {
      await cartAPI.removeCartItem(cartItemId);
      await fetchCart();
      addToast("Item removed from cart 🗑️");
      triggerCartBounce();
    } catch (error) {
      console.error(error);
      addToast("Failed to remove item", "error");
    }
  };

  const clearCart = async () => {
    try {
      await cartAPI.clearCart();
      setCartItems([]);
      addToast("Cart cleared");
    } catch (error) {
      console.error(error);
      addToast("Failed to clear cart", "error");
    }
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      cartSubtotal,
      cartCount,
      isCartOpen,
      setIsCartOpen,
      toasts,
      cartBounce,
      addToCart,
      updateCartItem,
      removeCartItem,
      clearCart,
      addToast,
      refreshCart: fetchCart
    }}>
      {children}
    </CartContext.Provider>
  );
};
