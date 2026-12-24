import type { Config } from "tailwindcss";
import colors from "tailwindcss/colors";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand palette tokens (CSS variables defined in src/app/globals.css)
        midnight: "rgb(var(--color-midnight-rgb) / <alpha-value>)",
        wine: "rgb(var(--color-wine-rgb) / <alpha-value>)",
        rose: "rgb(var(--color-rose-rgb) / <alpha-value>)",
        terracotta: "rgb(var(--color-terracotta-rgb) / <alpha-value>)",
        amber: {
          ...colors.amber,
          DEFAULT: "rgb(var(--color-amber-rgb) / <alpha-value>)",
          soft: "var(--color-amber-soft)",
        },
        ivory: {
          DEFAULT: "rgb(var(--color-ivory-rgb) / <alpha-value>)",
          50: "rgb(var(--color-ivory-50-rgb) / <alpha-value>)",
        },
      },
      backgroundImage: {
        "hero-gradient":
          "linear-gradient(135deg, var(--color-midnight), var(--color-wine) 55%, var(--color-rose))",
        "footer-gradient":
          "linear-gradient(180deg, var(--color-wine), var(--color-midnight))",
        "page-gradient":
          "linear-gradient(180deg, var(--color-wine), var(--color-midnight))",
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "8px",
        md: "12px",
        lg: "16px",
        xl: "24px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "56px",
        "page-margin": "24px",
      },
      fontFamily: {
        display: ["var(--font-cormorant)", '"Cormorant Garamond"', "Georgia", "serif"],
        headline: ["var(--font-cormorant)", '"Cormorant Garamond"', "Georgia", "serif"],
        title: ["var(--font-cormorant)", '"Cormorant Garamond"', "Georgia", "serif"],
        script: ["var(--font-great-vibes)", '"Great Vibes"', "cursive"],
        telugu: ["var(--font-telugu)", '"Noto Serif Telugu"', "serif"],
        body: ["var(--font-lato)", '"Lato"', "system-ui", "sans-serif"],
        label: ["var(--font-lato)", '"Lato"', "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-lg": ["56px", { lineHeight: "64px", letterSpacing: "0px", fontWeight: "700" }],
        "display-lg-mobile": ["36px", { lineHeight: "46px", letterSpacing: "0px", fontWeight: "700" }],
        "script-lg": ["40px", { lineHeight: "48px", letterSpacing: "0.5px", fontWeight: "400" }],
        "script-lg-mobile": ["28px", { lineHeight: "36px", letterSpacing: "0.25px", fontWeight: "400" }],
        "headline-lg": ["36px", { lineHeight: "44px", letterSpacing: "0px", fontWeight: "700" }],
        "headline-lg-mobile": ["26px", { lineHeight: "32px", letterSpacing: "0px", fontWeight: "700" }],
        "headline-md": ["28px", { lineHeight: "34px", letterSpacing: "0px", fontWeight: "700" }],
        "title-lg": ["20px", { lineHeight: "28px", letterSpacing: "0px", fontWeight: "600" }],
        "body-lg": ["16px", { lineHeight: "26px", letterSpacing: "0px", fontWeight: "400" }],
        "body-md": ["14px", { lineHeight: "22px", letterSpacing: "0.2px", fontWeight: "400" }],
        "label-lg": ["15px", { lineHeight: "20px", letterSpacing: "0.3px", fontWeight: "700" }],
        "label-sm": ["12px", { lineHeight: "16px", letterSpacing: "2.5px", fontWeight: "600" }],
      },
      transitionDuration: {
        "state-change": "150ms",
        "surface-enter": "300ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
