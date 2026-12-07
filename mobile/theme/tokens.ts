export const colors = {
  dark: {
    primary: "#B3FF47",
    background: "#0D0D0D",
    surface: "#1A1A1A",
    text: "#FFFFFF",
    textSecondary: "#A0A0A0",
    border: "#2A2A2A",
  },
  light: {
    primary: "#558B2F",
    background: "#FFFFFF",
    surface: "#F5F5F5",
    text: "#0D0D0D",
    textSecondary: "#6B6B6B",
    border: "#E0E0E0",
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;
