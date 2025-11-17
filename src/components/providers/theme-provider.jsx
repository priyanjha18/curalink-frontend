import { createContext, useContext, useEffect, useState } from "react";

// ----------------------------------------------------
// 1️⃣ Create a Context to hold our theme state globally
// ----------------------------------------------------
// Context is like a global variable for React components.
// It lets any component read/update the theme without prop drilling.
const ThemeProviderContext = createContext({
  theme: "system", // default theme when app first loads
  setTheme: () => null, // placeholder for the function that will update theme
});

// ----------------------------------------------------
// 2️⃣ Create the ThemeProvider component
// ----------------------------------------------------
// This component wraps the whole app and gives all components access to theme data.
export function ThemeProvider({
  children, // everything inside ThemeProvider
  defaultTheme = "system", // if no theme is stored, use system preference
  storageKey = "vite-ui-theme", // key name for localStorage
}) {
  // ----------------------------------------------------
  // 3️⃣ useState to hold current theme value in memory
  // ----------------------------------------------------
  const [theme, setTheme] = useState(
    // On initial load, check if there's a saved theme in localStorage
    () => localStorage.getItem(storageKey) || defaultTheme
  );

  // ----------------------------------------------------
  // 4️⃣ useEffect to apply theme to HTML <html> tag
  // ----------------------------------------------------
  // Every time the theme changes, this code runs.
  // It updates the document’s root class so Tailwind can react to it.
  useEffect(() => {
    const root = window.document.documentElement; // the <html> tag
    root.classList.remove("light", "dark"); // clear any old theme classes

    // If user chose "system", detect OS-level preference
    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light";
      root.classList.add(systemTheme);
      return; // exit early since we already set it
    }

    // Otherwise, apply user's chosen theme directly
    root.classList.add(theme);
  }, [theme]); // re-run this effect whenever 'theme' changes

  // ----------------------------------------------------
  // 5️⃣ Prepare the context value (shared data)
  // ----------------------------------------------------
  const value = {
    theme, // current theme: 'light', 'dark', or 'system'
    setTheme: (newTheme) => {
      // Save new theme to localStorage (so it persists on refresh)
      localStorage.setItem(storageKey, newTheme);
      // Update state (and trigger re-render + effect)
      setTheme(newTheme);
    },
  };

  // ----------------------------------------------------
  // 6️⃣ Provide theme data to all child components
  // ----------------------------------------------------
  return (
    <ThemeProviderContext.Provider value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

// ----------------------------------------------------
// 7️⃣ Custom hook to use theme anywhere easily
// ----------------------------------------------------
// Instead of manually importing the context each time,
// we make a simple hook: useTheme()
export function useTheme() {
  const context = useContext(ThemeProviderContext);

  // Safety check — ensures hook is used correctly
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }

  // Return the shared theme data + setter
  return context;
}
