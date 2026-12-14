import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.vercel.muhurtmate.twa',
  appName: 'MuhurtMate',
  webDir: 'dist',
  server: {
    url: 'https://muhurtmate.vercel.app',
    cleartext: false,
  },
};

export default config;
