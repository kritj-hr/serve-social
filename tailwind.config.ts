import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fdf6f6",
          100: "#f9e6e6",
          200: "#f2c4c4",
          300: "#eaa1a1",
          400: "#d65b5b",
          500: "#b93a3a",
          600: "#8B2323",
          700: "#741f1f",
          800: "#5c1818",
          900: "#451212"
        },
        surface: {
          1: "#f5f6f7",
          2: "#eef0f2",
          3: "#e6e9ed"
        },
        success: "#16a34a",
        warning: "#f97316",
        danger: "#dc2626"
      },
      boxShadow: {
        soft: "0 10px 30px rgba(16, 24, 40, 0.08)",
        card: "0 8px 24px rgba(16, 24, 40, 0.10)"
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem"
      }
    }
  },
  plugins: []
} satisfies Config;

