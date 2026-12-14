/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#166534",
        "primary-dark": "#14532D",
        "primary-soft": "#E8F5EC",
        accent: "#9A6700",
        "accent-soft": "#FEF3C7",
        canvas: "#F6F4EE",
        surface: "#FFFFFF",
        "surface-muted": "#EFECE3",
        ink: "#1C1917",
        "ink-secondary": "#44403C",
        "border-strong": "#D6D1C4",
        "male-bg": "#DBEAFE",
        "male-ink": "#1E40AF",
        "female-bg": "#FCE7F3",
        "female-ink": "#9D174D",
        danger: "#B91C1C",
        "danger-soft": "#FEE2E2",
      },
    },
  },
  plugins: [],
};
