/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101820",
        paper: "#f8fafc",
        moss: "#557a46",
        coral: "#e76f51",
        skyglass: "#dceefb",
        primary: "#3525cd",
        "primary-container": "#4f46e5",
        "primary-fixed": "#e2dfff",
        "primary-fixed-dim": "#c3c0ff",
        secondary: "#006c49",
        "secondary-container": "#6cf8bb",
        tertiary: "#7e3000",
        "surface": "#f9f9ff",
        "surface-container-lowest": "#ffffff",
        "surface-container-low": "#f1f3ff",
        "surface-container": "#e9edff",
        "surface-container-high": "#e3e8f9",
        "surface-container-highest": "#dde2f3",
        "surface-variant": "#dde2f3",
        "on-surface": "#161c28",
        "on-surface-variant": "#464555",
        "outline": "#777587",
        "outline-variant": "#c7c4d8"
      },
      boxShadow: {
        soft: "0 18px 60px rgba(16, 24, 32, 0.12)",
        glass: "0 16px 48px rgba(79, 70, 229, 0.10)"
      }
    }
  },
  plugins: []
};
