import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: { 50:'#fffbea',100:'#fff4c2',200:'#ffe78a',300:'#ffd84d',400:'#fac515',500:'#d4a017',600:'#a8780f',700:'#7a570b',800:'#523a07',900:'#2e2104' },
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg,#fffbea 0%,#ffe78a 35%,#d4a017 100%)',
        'gold-shine': 'linear-gradient(120deg,#a8780f,#fac515,#fffbea,#fac515,#a8780f)',
      },
      animation: {
        shine: 'shine 6s linear infinite',
        sparkle: 'sparkle 3s ease-in-out infinite',
        float: 'float 8s ease-in-out infinite',
      },
      keyframes: {
        shine: { '0%':{backgroundPosition:'0% 50%'}, '100%':{backgroundPosition:'200% 50%'} },
        sparkle: { '0%,100%':{opacity:'0.3',transform:'scale(0.9)'},'50%':{opacity:'1',transform:'scale(1.2)'} },
        float: { '0%,100%':{transform:'translateY(0)'},'50%':{transform:'translateY(-20px)'} },
      },
    },
  },
  plugins: [],
};
export default config;
