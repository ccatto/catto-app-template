import type { CapacitorConfig } from '@capacitor/cli';

// Set to true for local development, false for production builds
const isDevelopment = false;

const config: CapacitorConfig = {
  appId: 'com.example.myapp',
  appName: 'MyApp',
  webDir: 'www',
  // Paint the WebView this color while the (remote-loaded) site first paints, so
  // there's no black flash between the splash dismissing and the app rendering —
  // on every launch. Set this to match your SplashScreen backgroundColor / theme.
  backgroundColor: '#ffffff',
  bundledWebRuntime: false,
  server: isDevelopment
    ? {
        // Development: point to local dev server
        url: 'http://localhost:3000',
        cleartext: true,
      }
    : {
        // Production: point to your live website
        url: 'https://www.example.com',
        // Allow navigation within your app domain
        allowNavigation: ['*.example.com'],
      },
  ios: {
    contentInset: 'automatic',
    scheme: 'MyApp',
  },
  plugins: {
    SplashScreen: {
      // Keep the splash (image + spinner) up during the whole remote load — the
      // web app calls SplashScreen.hide() when content is ready (see
      // SplashScreenReady). launchShowDuration is a safety ceiling if the remote
      // site never loads (offline / cold-start timeout).
      launchShowDuration: 8000,
      launchAutoHide: true,
      backgroundColor: '#ffffffff',
      showSpinner: true,
      spinnerColor: '#333333',
      androidSpinnerStyle: 'large',
      iosSpinnerStyle: 'large',
    },
    StatusBar: {
      style: 'default',
      backgroundColor: '#ffffff',
    },
    PushNotifications: {
      // Show notifications when app is in foreground
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
};

export default config;
