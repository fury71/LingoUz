// Capacitor configuration for packaging LingoUz as an Android (.aab / .apk) app
const config = {
  appId: 'uz.lingouz.app',
  appName: 'LingoUz',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#131F24',
    allowMixedContent: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: '#131F24',
      showSpinner: false,
    },
  },
};

export default config;
