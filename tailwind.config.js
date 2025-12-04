/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["Playfair Display", "serif"],
        sans: ["Inter", "sans-serif"],
      },
      colors: {
        // Backgrounds
        "parchment-bg": "#fdfaf4",
        "aged-border": "#d7ccc8",
        "aged-gray": "#8d847b",

        // Text
        "sepia-ink": "#4b382a",

        // Buttons/accents
        "book-accent": "#7c3aed",

        // Extra soft UI
        "soft-paper": "#faf3e0",
      },
      boxShadow: {
        card: "0 4px 12px rgba(0,0,0,0.15)",
        subtle: "0 2px 6px rgba(0,0,0,0.06)",
      },
    },
  },
  plugins: [],
};
