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
        canvas: "var(--color-canvas)",
        surface: "var(--color-surface)",
        "surface-subtle": "var(--color-surface-subtle)",
        ink: "var(--color-ink)",
        "ink-muted": "var(--color-ink-muted)",
        "ink-subtle": "var(--color-ink-subtle)",
        accent: "var(--color-accent)",
        "accent-hover": "var(--color-accent-hover)",
        "accent-soft": "var(--color-accent-soft)",
        "accent-ink": "var(--color-accent-ink)",
        border: "var(--color-border)",
        "border-strong": "var(--color-border-strong)",
        pass: "var(--color-pass)",
        "pass-soft": "var(--color-pass-soft)",
        like: "var(--color-like)",
        "like-soft": "var(--color-like-soft)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
      },
      borderRadius: {
        card: "var(--radius-card)",
        pill: "9999px",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        "card-elevated": "var(--shadow-card-elevated)",
        nav: "var(--shadow-nav)",
        button: "var(--shadow-button)",
      },
    },
  },
  plugins: [],
};

export default config;
