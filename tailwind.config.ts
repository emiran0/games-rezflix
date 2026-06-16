import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Near-black surfaces with a cool indigo undertone.
        ink: {
          950: "#060609",
          900: "#0b0b11",
          850: "#101018",
          800: "#181821",
          700: "#26262f",
        },
        // Neutral whites/grays for text.
        sand: {
          50: "#ffffff",
          100: "#ededf1",
          200: "#d4d4dd",
          300: "#aeaeba",
          400: "#7e7e8c",
          500: "#56565f",
        },
        // Indigo accent.
        accent: {
          400: "#8b95ff",
          500: "#6366f1",
          600: "#4f46e5",
        },
        // Clue states — clean and legible (no neon).
        clue: {
          green: "#2f9c6a",
          greenDark: "#1d6b48",
          yellow: "#c6973a",
          yellowDark: "#946c22",
          red: "#d2544a",
          redDark: "#9c3a33",
          gray: "#1b1b23",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(0,0,0,0.3), 0 4px 16px rgba(0,0,0,0.25)",
        lift: "0 8px 30px rgba(0,0,0,0.4)",
      },
      keyframes: {
        "flip-in": {
          "0%": { transform: "rotateX(-90deg)", opacity: "0" },
          "100%": { transform: "rotateX(0deg)", opacity: "1" },
        },
        "fade-up": {
          "0%": { transform: "translateY(8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
      animation: {
        "flip-in": "flip-in 0.45s ease both",
        "fade-up": "fade-up 0.4s ease both",
      },
    },
  },
  plugins: [],
};

export default config;
