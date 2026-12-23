import { createContext, useContext, useEffect, useState, } from 'react';
import { useAuth } from "./AuthContext";
import { addCourseToCart, clearStudentCart, getStudentCart, removeCourseFromCart } from "../services/lmsService";


const CartContext = createContext(undefined);

const CART_KEY = 'ictacademyyy-cart';

export function CartProvider({ children }) {
  const { user, authReady } = useAuth();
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
  const [cartError, setCartError] = useState("");

  useEffect(() => {
    if (!authReady || user?.role !== "student") return;
    let active = true;
    const savedItems = (() => {
      try {
        const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
        return Array.isArray(saved) ? saved : [];
      } catch {
        return [];
      }
    })();
    getStudentCart().then(async (cart) => {
      if (!active) return;
      let serverCourses = cart?.items || [];
      const existingIds = new Set(serverCourses.map((course) => String(course.id)));
      const pendingGuestItems = savedItems.filter((item) =>
        Number.isSafeInteger(Number(item.courseId)) &&
        Number(item.courseId) > 0 &&
        !existingIds.has(String(item.courseId))
      );
      for (const item of pendingGuestItems) {
        try { await addCourseToCart(Number(item.courseId)); } catch { /* Keep server cart authoritative. */ }
      }
      if (pendingGuestItems.length) {
        const refreshed = await getStudentCart();
        serverCourses = refreshed?.items || serverCourses;
      }
      const serverItems = serverCourses.map((course) => ({
        courseId: course.id,
        title: course.title,
        track: course.level,
        price: course.price || 0,
        originalPrice: course.old || course.price || 0,
        gradientClass: "",
        image: course.image,
      }));
      setItems(serverItems);
      setCartError("");
    }).catch((error) => {
      if (active) setCartError(error.response?.data?.message || "Could not load your cart.");
    });
    return () => { active = false; };
  }, [authReady, user?.id, user?.role]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const addToCart = async (course) => {
    setCartError("");
    if (user?.role === "student") {
      try {
        const cart = await addCourseToCart(course.id);
        setItems((cart?.items || []).map((item) => ({
          courseId: item.id,
          title: item.title,
          track: item.level,
          price: item.price || 0,
          originalPrice: item.old || item.price || 0,
          gradientClass: "",
          image: item.image,
        })));
      } catch (error) {
        setCartError(error.response?.data?.message || "Could not add this course to your cart.");
      }
    } else {
      setItems((prev) => {
        if (prev.some((i) => String(i.courseId) === String(course.id))) return prev;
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
    }
    setIsOpen(true);
  };

  const removeFromCart = async (courseId) => {
    setCartError("");
    if (user?.role === "student") {
      try {
        const cart = await removeCourseFromCart(courseId);
        setItems((cart?.items || []).map((item) => ({
          courseId: item.id,
          title: item.title,
          track: item.level,
          price: item.price || 0,
          originalPrice: item.old || item.price || 0,
          gradientClass: "",
          image: item.image,
        })));
      } catch (error) {
        setCartError(error.response?.data?.message || "Could not remove this course.");
      }
      return;
    }
    setItems((prev) => prev.filter((i) => String(i.courseId) !== String(courseId)));
  };

  const clearCart = async () => {
    if (user?.role === "student") {
      try { await clearStudentCart(); } catch (error) {
        setCartError(error.response?.data?.message || "Could not clear your cart.");
      }
    }
    setItems([]);
  };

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
        cartError,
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
