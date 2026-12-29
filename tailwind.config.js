/** @type {import('tailwindcss').Config} */
// Look and feel come from public/aurora.css. Tailwind is used for layout utilities only,
// and its preflight is off because aurora.css has its own reset.
const config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        fg: "var(--text)",
        muted: "var(--text-2)",
        faint: "var(--text-3)",
        line: "var(--line)"
      },
      maxWidth: { page: "72rem" }
    }
  },
  plugins: []
};

export default config;
