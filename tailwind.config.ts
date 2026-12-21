import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Required design tokens
        maroon: {
          DEFAULT: "#5A0F24",
          dark: "#3B0A18",
        },
        gold: {
          DEFAULT: "#D4A64A",
          light: "#F0BF60",
          pale: "#FFDEA5",
        },
        cream: "#FBF3E4",
        // Stitch design system aliases
        "deep-maroon": "#5A0F24",
        "midnight-maroon": "#3B0A18",
        "metallic-gold": "#D4A64A",
        "light-gold": "#F0BF60",
        "pale-gold": "#FFDEA5",
        "warm-cream": "#FBF3E4",
        primary: "#5A0F24",
        "on-primary": "#FBF3E4",
        secondary: "#D4A64A",
        "on-secondary": "#271900",
        surface: "#FBF3E4",
        "surface-container": "#F8F0E1",
        "on-surface": "#26181A",
        "on-surface-muted": "#544244",
        outline: "#D4A64A",
        "outline-variant": "#E9E2D3",
        "surface-white": "#FFFFFF",
        success: "#1F7A4C",
        "on-success": "#FFFFFF",
        warning: "#B45309",
        "on-warning": "#FFFFFF",
        error: "#B91C1C",
        "on-error": "#FFFFFF",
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
