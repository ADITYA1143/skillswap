import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

export default {
  darkMode: "class",
  content: [
    resolve(__dirname, "index.html").replace(/\\/g, "/"),
    resolve(__dirname, "src/**/*.{js,ts,jsx,tsx}").replace(/\\/g, "/"),
  ],
  theme: {
    extend: {
      colors: {
        canvas: "rgb(var(--ss-canvas) / <alpha-value>)",
        surface: {
          DEFAULT: "rgb(var(--ss-surface) / <alpha-value>)",
          muted: "rgb(var(--ss-surface-muted) / <alpha-value>)",
          elevated: "rgb(var(--ss-surface-elevated) / <alpha-value>)",
          subtle: "rgb(var(--ss-surface-subtle) / <alpha-value>)",
        },
        line: {
          DEFAULT: "rgb(var(--ss-border) / <alpha-value>)",
          strong: "rgb(var(--ss-border-strong) / <alpha-value>)",
        },
        ink: {
          DEFAULT: "rgb(var(--ss-ink) / <alpha-value>)",
          secondary: "rgb(var(--ss-ink-secondary) / <alpha-value>)",
          muted: "rgb(var(--ss-ink-muted) / <alpha-value>)",
        },
        cobalt: {
          50: "#EEF2FF",
          100: "#E0E7FF",
          200: "#C7D2FE",
          300: "#A5B4FC",
          400: "#818CF8",
          500: "#4F46E5",
          600: "#4338CA",
          700: "#3730A3",
          800: "#312E81",
          900: "#1E1B4B",
          950: "#141132",
        },
        botanical: {
          50: "#F0FDFA",
          100: "#CCFBF1",
          200: "#99F6E4",
          300: "#5EEAD4",
          400: "#2DD4BF",
          500: "#14B8A6",
          600: "#0D9488",
          700: "#0F766E",
          800: "#115E59",
          900: "#134E4A",
          950: "#042F2E",
        },
        amberwarm: {
          50: "#FFFBEB",
          100: "#FEF3C7",
          200: "#FDE68A",
          300: "#FCD34D",
          400: "#FBBF24",
          500: "#F59E0B",
          600: "#D97706",
          700: "#B45309",
          800: "#92400E",
          900: "#78350F",
          950: "#451A03",
        },
        semantic: {
          success: "#15803D",
          warning: "#B45309",
          error: "#B91C1C",
          info: "#0369A1",
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', "Inter", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgba(0, 0, 0, 0.06)",
        card: "var(--ss-shadow-card)",
        "card-hover": "var(--ss-shadow-card-hover)",
        popover: "var(--ss-shadow-popover)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "translateY(-4px) scale(0.97)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.35s cubic-bezier(0.16, 1, 0.3, 1) both",
        "scale-in": "scale-in 0.16s cubic-bezier(0.16, 1, 0.3, 1) both",
      },
    },
  },
  plugins: [],
};
