/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        portal: {
          bg: "#f7f8f4",
          text: "#1f2b1d",
          border: "#dce2d4",
          soft: "#edf2e8",
          accent: "#4f6f43",
        },
      },
    },
  },
  plugins: [],
};
