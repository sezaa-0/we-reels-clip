import type { Config } from "tailwindcss";

const config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0B0D12",
        surface: "#111318",
        "surface-border": "#1E293B",
        "accent-primary": "#6366F1",
        "accent-success": "#10B981",
      },
    },
  },
  plugins: [],
} satisfies Config;

export default config;
