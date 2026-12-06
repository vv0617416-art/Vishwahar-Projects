/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          500: "#3b5bfd",
          600: "#2f46e0",
          700: "#2536b3"
        }
      }
    },
  },
  plugins: [],
}
