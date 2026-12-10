/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
      "bg-soft": "var(--bg-soft)",
      "lavender-calm": "var(--lavender-calm)",
      "mint-fresh": "var(--mint-fresh)",
      "text-dark": "var(--text-dark)",
    },
      fontFamily: {}
    },
  },
  plugins: [],
}
