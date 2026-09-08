import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: "#0B0D0F",
          secondary: "#101214",
        },
        card: {
          DEFAULT: "#15181B",
          hover: "#1B1F23",
        },
        border: {
          DEFAULT: "#292D31",
          subtle: "#1F2327",
        },
        accent: {
          lime: "#B8F500",
          hover: "#C7FF33",
          muted: "rgba(184, 245, 0, 0.12)",
        },
        text: {
          primary: "#F5F5F5",
          secondary: "#9A9FA5",
          muted: "#666B70",
        },
        status: {
          bug: "#FF5C5C",
          warning: "#F5C451",
          success: "#72E06A",
          feature: "#8BB8FF",
          enhancement: "#C49AFF",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "JetBrains Mono", "monospace"],
      },
      boxShadow: {
        'glow-lime': '0 0 20px rgba(184, 245, 0, 0.15)',
        'card': '0 4px 20px rgba(0, 0, 0, 0.35)',
      },
    },
  },
  plugins: [],
};

export default config;
