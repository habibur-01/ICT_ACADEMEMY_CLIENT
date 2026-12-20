import { createContext, useContext, useEffect, useState, } from 'react';


const CartContext = createContext(undefined);

const CART_KEY = 'ictacademyyy-cart';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch {
      // ignore parse errors
    }
    return [];
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const addToCart = (course) => {
    setItems((prev) => {
      if (prev.some((i) => i.courseId === course.id)) return prev;
      return [
        ...prev,
        {
          courseId: course.id,
          title: course.title,
          track: course.track,
          price: course.price,
          originalPrice: course.originalPrice,
          gradientClass: course.gradientClass,
        },
      ];
    });
    setIsOpen(true);
  };

  const removeFromCart = (courseId) => {
    setItems((prev) => prev.filter((i) => i.courseId !== courseId));
  };

  const clearCart = () => setItems([]);

  const totalPrice = items.reduce((sum, i) => sum + i.price, 0);
  const totalOriginalPrice = items.reduce((sum, i) => sum + i.originalPrice, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addToCart,
        removeFromCart,
        clearCart,
        totalPrice,
        totalOriginalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
