import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(20, 21, 23)',
        surface: 'rgb(31, 31, 35)',
        danger: '#ff5454',
        chzzk: '#00ffa3',
        twitch: '#bf94ff',
        afreecatv: '#6694ff',
        youtube: '#ff0000',
        tier: {
          0: 'rgb(131, 131, 131)',
          1: 'rgb(87, 79, 168)',
          2: 'rgb(45, 123, 139)',
          3: 'rgb(207, 154, 18)',
          4: 'rgb(193, 52, 61)',
        },
        'soop-card': 'rgb(16, 48, 84)',
        'soop-accent': 'rgb(1, 130, 255)',
      },
      fontFamily: {
        sans: ['Pretendard', 'sans-serif'],
        mono: ['"Roboto Mono"', 'monospace'],
      },
      spacing: {
        font: 'var(--font-size)',
      },
      boxShadow: {
        bar: 'inset 0 1px 1px 0 hsla(0, 0%, 100%, 0.1)',
        popover:
          'inset 0 1px 1px 0 hsla(0, 0%, 100%, 0.1), 0 0 1px 0 rgba(0, 0, 0, 0.7), 0 8px 20px 0 rgba(0, 0, 0, 0.5)',
      },
      keyframes: {
        fadeout: {
          '0%, 90%': { opacity: '1' },
          '100%': { opacity: '0.4' },
        },
      },
      animation: {
        fadeout: 'fadeout 20s linear',
      },
    },
  },
};

export default config;
