/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "surface-variant": "#2d3449",
        "on-primary-fixed-variant": "#004f53",
        "inverse-surface": "#dae2fd",
        "secondary-fixed-dim": "#ecb1ff",
        "tertiary": "#fafaff",
        "error-container": "#93000a",
        "on-tertiary-container": "#576276",
        "on-error-container": "#ffdad6",
        "on-error": "#690005",
        "secondary": "#ecb1ff",
        "outline": "#849495",
        "background": "#0b1326",
        "surface-container-highest": "#2d3449",
        "on-tertiary": "#263143",
        "on-surface-variant": "#b9caca",
        "surface-bright": "#31394d",
        "on-secondary-container": "#480063",
        "surface-container": "#171f33",
        "primary": "#e9feff",
        "on-secondary-fixed": "#320046",
        "primary-fixed": "#63f7ff",
        "on-tertiary-fixed": "#111c2d",
        "on-primary-container": "#006c71",
        "on-primary-fixed": "#002021",
        "surface-container-lowest": "#060e20",
        "on-primary": "#003739",
        "surface-tint": "#00dce5",
        "on-surface": "#dae2fd",
        "surface-container-low": "#131b2e",
        "primary-fixed-dim": "#00dce5",
        "inverse-on-surface": "#283044",
        "secondary-fixed": "#f9d8ff",
        "inverse-primary": "#00696e",
        "primary-container": "#00f5ff",
        "surface-container-high": "#222a3d",
        "on-secondary-fixed-variant": "#75009e",
        "on-tertiary-fixed-variant": "#3c475a",
        "surface": "#0b1326",
        "tertiary-fixed": "#d8e3fb",
        "surface-dim": "#0b1326",
        "secondary-container": "#d05bff",
        "tertiary-fixed-dim": "#bcc7de",
        "outline-variant": "#3a494a",
        "tertiary-container": "#d3def6",
        "on-background": "#dae2fd",
        "on-secondary": "#520070",
        "error": "#ffb4ab"
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "full": "9999px"
      },
      spacing: {
        "section-gap-desktop": "160px",
        "container-max": "1440px",
        "section-gap-mobile": "80px",
        "gutter": "32px",
        "base": "8px"
      },
      fontFamily: {
        "display-lg": ["Outfit", "sans-serif"],
        "body-lg": ["Plus Jakarta Sans", "sans-serif"],
        "headline-lg": ["Outfit", "sans-serif"],
        "headline-md": ["Outfit", "sans-serif"],
        "label-code": ["JetBrains Mono", "monospace"],
        "body-md": ["Plus Jakarta Sans", "sans-serif"],
        "headline-lg-mobile": ["Outfit", "sans-serif"]
      },
      fontSize: {
        "display-lg": ["96px", { "lineHeight": "1.05", "letterSpacing": "-0.05em", "fontWeight": "800" }],
        "body-lg": ["20px", { "lineHeight": "1.6", "fontWeight": "400" }],
        "headline-lg": ["56px", { "lineHeight": "1.1", "letterSpacing": "-0.02em", "fontWeight": "700" }],
        "headline-md": ["36px", { "lineHeight": "1.2", "fontWeight": "600" }],
        "label-code": ["16px", { "lineHeight": "1.4", "letterSpacing": "0.05em", "fontWeight": "500" }],
        "body-md": ["18px", { "lineHeight": "1.5", "fontWeight": "400" }],
        "headline-lg-mobile": ["40px", { "lineHeight": "1.2", "fontWeight": "700" }]
      }
    },
  },
  safelist: [
    {
      pattern: /bg-(primary|secondary)(\/[0-9]+)?/
    },
    {
      pattern: /text-(primary|secondary)/
    },
    {
      pattern: /border-(primary|secondary)(\/[0-9]+)?/
    }
  ],
  plugins: [],
}
