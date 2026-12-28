import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        gold: {
          50: "#fffaf0",
          100: "#fff1b2",
          200: "#f9d86a",
          300: "#f3c347",
          400: "#efbb41",
          500: "#e3b629",
          600: "#ec9802",
          700: "#c77900",
          800: "#8a5300",
          900: "#4a2d00",
        },
        ink: {
          950: "#000000",
          900: "#080808",
          800: "#121212",
          700: "#1c1c1c",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        display: ["Georgia", "Times New Roman", "serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.03)",
        gold: "0 6px 18px rgba(227, 182, 41, 0.25)",
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(180deg, #f3c347 0%, #e3b629 100%)",
        "gold-gradient-soft": "linear-gradient(180deg, #f9d86a 0%, #efbb41 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
