import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "var(--font-heritage)", "serif"],
        heritage: ["var(--font-heritage)", "serif"],
        sans: ["var(--font-sans-bn)", "system-ui", "sans-serif"],
      },
      colors: {
        cream: {
          50: "#FCFBF8",
          100: "#F7F3EC",
          200: "#EFE8DC",
          300: "#E6DDD0",
        },
        terracotta: {
          500: "#B8562E",
          600: "#9E4522",
          700: "#7F3518",
          800: "#5E2610",
          900: "#2F160C",
        },
        caramel: {
          400: "#D99B43",
          500: "#C28229",
          600: "#A3681B",
        },
      },
    },
  },
  plugins: [],
};

export default config;
