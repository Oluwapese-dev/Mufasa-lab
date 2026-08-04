import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.oluwapese.mufasalab',
  appName: 'MufasaLab',
  webDir: 'www',
  server: {
    url: 'https://mufasa-lab.vercel.app',
    cleartext: true
  }
};

export default config;
