/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        night: "#07070c",
        panel: "#0f0f18",
        raised: "#16161f",
        edge: "#25253a",
        mist: "#a3a3b8",
        violet: { DEFAULT: "#8b5cf6", soft: "#a78bfa" },
        fuchsia: { DEFAULT: "#d946ef" },
      },
      fontFamily: {
        display: ['"Inter Tight"', "Inter", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(139,92,246,0.35), 0 10px 40px -10px rgba(139,92,246,0.55)",
      },
    },
  },
  plugins: [],
};