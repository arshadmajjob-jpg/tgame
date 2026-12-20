import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Table Champions Android app.
 *
 * The APK starts on a local server-setup screen (capacitor-www/index.html).
 * The user types the server address once (for example https://your-app.vercel.app
 * or http://192.168.1.20:3000 on a school network). No rebuild is needed to change it.
 */
const config: CapacitorConfig = {
  appId: "com.tablechampions.app",
  appName: "Table Champions",
  webDir: "capacitor-www",
  server: {
    androidScheme: "https",
    // Allows a local school server such as http://192.168.x.x:3000
    cleartext: true,
  },
  android: {
    allowMixedContent: false,
    backgroundColor: "#fff7e6",
  },
};

export default config;
