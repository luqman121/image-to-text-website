import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: "#182132",
        electric: "#2f6bff",
        cyanSoft: "#8cecff",
      },
      boxShadow: {
        glow: "0 18px 60px rgba(47, 107, 255, 0.18)",
      },
      backgroundImage: {
        "hero-radial":
          "radial-gradient(circle at top left, rgba(140,236,255,0.45), transparent 32%), radial-gradient(circle at top right, rgba(47,107,255,0.22), transparent 28%)",
      },
    },
  },
  plugins: [],
};

export default config;
