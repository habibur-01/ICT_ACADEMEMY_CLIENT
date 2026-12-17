import { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [dk, setDk] = useState(
    () => document.documentElement.dataset.theme === "dark",
  );

  useEffect(() => {
    document.documentElement.dataset.theme = dk ? "dark" : "light";
    try {
      localStorage.theme = dk ? "dark" : "light";
    } catch {}
  }, [dk]);

  const tog = () => {
    const r = document.documentElement;
    r.classList.add("tt");
    setDk((prev) => !prev);
    setTimeout(() => r.classList.remove("tt"), 500);
  };

  return (
    <ThemeContext.Provider value={{ dk, tog }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
