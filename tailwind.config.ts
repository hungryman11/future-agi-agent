import type { Config } from "tailwindcss";

// Same shell pattern as Gatekeeper, distinct citation-amber/violet palette.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#120e1f",
        panel: "#1b1530",
        panel2: "#241b40",
        line: "#3a2d63",
        accent: "#fbbf24",
        violet2: "#a78bfa",
      },
    },
  },
  plugins: [],
};
export default config;
