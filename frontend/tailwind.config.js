/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "#0077FF",
        secondary: "#792EC0",
        accent: "#FF6B00",
        success: "#4CD964",
        danger: "#FF3B30",
        dark: "#1C1C1E",
        night: "#0F0F1A",
        panel: "#1A1A2E",
      },
      boxShadow: {
        glow: "0 20px 40px rgba(0, 119, 255, 0.25)",
        glass: "0 20px 50px rgba(0, 0, 0, 0.35)",
      },
      borderRadius: {
        xl: "1rem",
        '2xl': "1.5rem",
      },
    },
  },
  plugins: [],
}

