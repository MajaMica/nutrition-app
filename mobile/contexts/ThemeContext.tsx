import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { vars } from "nativewind";
import { colors } from "../theme/tokens";

type Theme = "dark" | "light";

function hexToRgb(hex: string): string {
  const value = parseInt(hex.slice(1), 16);

  return [
    (value >> 16) & 255,
    (value >> 8) & 255,
    value & 255,
  ].join(" ");
}

function createThemeStyles(theme: Theme) {
  const palette = colors[theme];

  return vars({
    "--color-primary": hexToRgb(palette.primary),
    "--color-background": hexToRgb(palette.background),
    "--color-surface": hexToRgb(palette.surface),
    "--color-text": hexToRgb(palette.text),
    "--color-text-secondary": hexToRgb(palette.textSecondary),
    "--color-border": hexToRgb(palette.border),
  });
}

export const themeStyles = {
  dark: createThemeStyles("dark"),
  light: createThemeStyles("light"),
};

type ThemeContextType = {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (t: Theme) => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = "@chef_nemanja_theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((val) => {
      if (val === "light" || val === "dark") setThemeState(val);
    });
  }, []);

  const setTheme = async (t: Theme) => {
    setThemeState(t);
    await AsyncStorage.setItem(STORAGE_KEY, t);
  };

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme mora biti unutar ThemeProvider");
  return ctx;
}