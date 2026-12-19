
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.praveenkanthg.pockettools',
  appName: 'PocketTools',
  webDir: 'dist',
  plugins: {
    CapacitorUpdater: {
      autoUpdate: 'off',
      statsUrl: '',
    },
  },
};

export default config;
