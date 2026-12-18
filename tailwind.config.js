/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "#FAFAFA",
          secondary: "#FFFFFF",
          tertiary: "#F5F5F5",
          darkPrimary: "#0C0C14",
          darkSecondary: "#16161F",
          darkTertiary: "#1E1E2A",
        },
        ink: {
          primary: "#1A1A2E",
          secondary: "#4A4A68",
          muted: "#8E8E9E",
        },
        accent: {
          primary: "#0066FF",
          secondary: "#00D4AA",
          warning: "#FFB800",
          danger: "#FF3B30",
        },
      },
      fontFamily: {
        sans: ["IBM Plex Sans Arabic", "Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
