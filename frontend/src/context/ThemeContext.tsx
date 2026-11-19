
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type PropsWithChildren,
  type ReactElement,
  type Dispatch,
  type SetStateAction,
} from "react";

// Define the allowed theme values
type Theme = "light" | "dark";

// Define the data and functions provided by ThemeContext
interface ThemeContextValue {
  theme: Theme;
  setTheme: Dispatch<SetStateAction<Theme>>;
  toggle: () => void;
}

// Create ThemeContext with an undefined default value
const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

// Key used to store the selected theme in localStorage
const STORAGE_KEY = "arr-theme";

// Get the initial theme from localStorage or system preferences
function resolveInitial(): Theme {
  if (typeof window === "undefined") return "light";

  const stored = localStorage.getItem(STORAGE_KEY);

  if (stored === "light" || stored === "dark") {
    return stored;
  }

  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

// Provide theme state and functions to child components
export function ThemeProvider({
  children,
}: PropsWithChildren): ReactElement {
  const [theme, setTheme] = useState<Theme>(resolveInitial);

  // Update the HTML attribute and save the selected theme
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  // Switch between light and dark themes
  const toggle = useCallback((): void => {
    setTheme((currentTheme) =>
      currentTheme === "light" ? "dark" : "light"
    );
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Custom hook to access the theme context
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);

  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return ctx;
}