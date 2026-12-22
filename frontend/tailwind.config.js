/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        navy: { 950: "#061726", 900: "#0A2036", 800: "#0F2F4D", 700: "#17436A" },
        emerald: { DEFAULT: "#0FA37F", 400: "#34D3A6", 500: "#0FA37F", 600: "#0B8466", 700: "#096A53" },
        cyan2: "#5CE1E6",
        paper: "#F4F9F7",
        surface: "rgb(var(--surface) / <alpha-value>)",
        raised: "rgb(var(--raised) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        mute: "rgb(var(--mute) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        accent: "rgb(var(--accent) / <alpha-value>)",
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', "Segoe UI", "system-ui", "sans-serif"],
        sans: ['"Instrument Sans"', "Segoe UI", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
