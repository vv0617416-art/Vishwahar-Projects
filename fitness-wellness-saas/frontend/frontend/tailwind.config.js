/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#161D1B",
        "ink-soft": "#232C29",
        paper: "#FAF8F3",
        panel: "#FFFFFF",
        line: "#E4E0D4",
        chalk: "#E8B923",
        "chalk-dark": "#C79A15",
        coral: "#E85C33",
        sage: "#5F8465",
        "sage-soft": "#E7EEE4",
        ink2: "#5B655F",
      },
      fontFamily: {
        display: ["'Barlow Condensed'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      borderRadius: {
        sm: "3px",
        DEFAULT: "4px",
      },
    },
  },
  plugins: [],
};
