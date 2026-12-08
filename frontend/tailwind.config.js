/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#f7f1e8',
        stone: {
          DEFAULT: '#4a4741',
          light: '#5e5a53',
          dark: '#393630',
        },
        action: {
          DEFAULT: '#2a72de',
          hover: '#205ec0',
        },
        hairline: '#e1dcd3',
        clay: {
          DEFAULT: '#6b443d',
          espresso: '#39221e',
        },
        gold: {
          DEFAULT: '#af751b',
          ochre: '#bc924c',
          soft: '#ddaa61',
          pale: '#ddbe78',
          deep: '#684d07',
        },
        forest: {
          DEFAULT: '#224228',
          olive: '#5c6f5d',
          sage: '#849671',
          pale: '#ced4b8',
        },
        ash: '#838280',
        mute: '#a8a5a0',
        surfaceGrey: '#ececec',
        silver: '#cccac7',
        brand: {
          DEFAULT: '#7132f5', // Kraken Purple
          dark: '#5741d8',    // Purple Dark
          deep: '#5b1ecf',    // Purple Deep
          subtle: 'rgba(133, 91, 251, 0.16)',
          hover: '#5741d8',
          50: '#f8f5ff',
          100: '#f0ebfe',
          200: '#e3d7fd',
          500: '#7132f5',
          600: '#5741d8',
          700: '#5b1ecf',
        },
        ink: {
          DEFAULT: '#101114', // Near Black
          soft: '#262935',
          muted: '#686b82',   // Cool Gray
          silver: '#9497a9',  // Silver Blue
          border: '#dedee5',  // Border Gray
        },
        surface: {
          page: '#ffffff',
          card: '#ffffff',
          subtle: '#fafafc',
          muted: 'rgba(148, 151, 169, 0.08)',
          border: '#dedee5',
          dark: '#101114',
          darkCard: '#181a20',
          darkElevated: '#21242c',
        },
        semantic: {
          green: '#149e61',
          greenDark: '#026b3f',
          greenSubtle: 'rgba(20, 158, 97, 0.16)',
          red: '#dc2626',
          redSubtle: 'rgba(220, 38, 38, 0.10)',
        },
      },
      fontFamily: {
        serif: [
          '"Fraunces"',
          '"Newsreader"',
          '"Editorial New"',
          'Georgia',
          'serif',
        ],
        display: [
          '"Fraunces"',
          '"Newsreader"',
          '"Editorial New"',
          'Georgia',
          'serif',
        ],
        sans: [
          '"IBM Plex Sans"',
          '"Inter"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      borderRadius: {
        btn: '12px',
        card: '14px',
        badge: '6px',
        neutralBadge: '8px',
      },
      boxShadow: {
        subtle: '0px 4px 24px rgba(0, 0, 0, 0.03)',
        micro: '0px 1px 4px rgba(16, 24, 40, 0.04)',
        card: '0px 2px 12px rgba(16, 17, 20, 0.04), 0px 1px 3px rgba(16, 17, 20, 0.02)',
        dropdown: '0px 12px 32px rgba(16, 17, 20, 0.08), 0px 2px 6px rgba(16, 17, 20, 0.04)',
      },
      letterSpacing: {
        tighter: '-1px',
        tight: '-0.5px',
      },
    },
  },
  plugins: [],
}
