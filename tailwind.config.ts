import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}'],
  corePlugins: {
    // 컴포넌트를 모두 옮긴 뒤에 켠다. 켜면 img/svg가 block이 되는 등 기존 화면이 바뀐다.
    preflight: false,
  },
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
          0: 'rgb(105, 113, 131)',
          1: 'rgb(65, 39, 118)',
          2: 'rgb(26, 112, 96)',
          3: 'rgb(207, 154, 18)',
          4: 'rgb(193, 52, 61)',
        },
      },
      fontFamily: {
        sans: ['Pretendard', 'sans-serif'],
      },
      spacing: {
        font: 'var(--font-size)',
      },
      backgroundImage: {
        'cheese-gloss':
          'linear-gradient(270deg, rgba(0, 0, 0, 0.2), transparent), linear-gradient(180deg, hsla(0, 0%, 100%, 0.1), hsla(0, 0%, 100%, 0))',
      },
      boxShadow: {
        card: 'inset 1px 1px 1px 0 hsla(0, 0%, 100%, 0.1)',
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
