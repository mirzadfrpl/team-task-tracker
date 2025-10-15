/** @type {import('tailwindcss').Config} */
export default {
  // PASTIKAN JALUR INI BENAR
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // HARUS MENCAPAI SEMUA FILE DI SRC
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}