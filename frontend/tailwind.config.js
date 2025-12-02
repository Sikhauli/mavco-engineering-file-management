/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
    theme: {
      extend: {
        fontFamily: {
          roboto: ['Roboto', 'sans-serif'],
        },
        colors: {
          primary: {
            DEFAULT: '#16a34a', // green-600
            foreground: '#ffffff',
          },
          secondary: {
            DEFAULT: '#f8fafc', // gray-50
            foreground: '#0f172a', // gray-900
          },
        },
      },
    },
    darkMode: "class",
  }
  