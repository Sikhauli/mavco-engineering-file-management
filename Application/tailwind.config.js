/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        voltaic: {
          // Theme-aware tokens (driven by CSS variables in index.css)
          bg: "rgb(var(--bg-rgb) / <alpha-value>)",
          surface: "rgb(var(--surface-rgb) / <alpha-value>)",
          text: "rgb(var(--text-rgb) / <alpha-value>)",
          primary: "rgb(var(--primary-rgb) / <alpha-value>)",
          "primary-fg": "rgb(var(--primary-fg-rgb) / <alpha-value>)",
          accent: "rgb(var(--accent-rgb) / <alpha-value>)",
          border: "rgb(var(--border-rgb) / <alpha-value>)",
          // Static semantic colors (same in both themes)
          success: "#22c55e",
          warning: "#ffb800",
          danger: "#ef4444",
          purple: "#a855f7",
        },
      },
      fontFamily: {
        display: ["'Bricolage Grotesque'", "sans-serif"],
        body: ["'Manrope'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      animation: {
        "scroll-x": "scroll-x 38s linear infinite",
        "pulse-glow": "pulse-glow 2.4s ease-in-out infinite",
        rise: "rise 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) forwards",
        flicker: "flicker 4s infinite",
      },
      keyframes: {
        "scroll-x": {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "1" },
        },
        rise: {
          from: { opacity: "0", transform: "translateY(28px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        flicker: {
          "0%, 100%, 47%, 49%, 51%": { opacity: "1" },
          "48%": { opacity: "0.4" },
          "50%": { opacity: "0.6" },
        },
      },
    },
  },
  plugins: [],
};
