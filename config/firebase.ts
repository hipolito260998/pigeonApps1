import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from "firebase/app";
import * as FirebaseAuth from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";
import { Platform } from "react-native";

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain:
    process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "your-app.firebaseapp.com",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "your-project-id",
  storageBucket:
    process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "your-app.appspot.com",
  messagingSenderId:
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId:
    process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "1:123456789:web:abc123def456",
  databaseURL:
    process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL ||
    "https://your-project-id.firebaseio.com",
};

// Evitar doble inicialización en Expo Fast Refresh
export const app = !getApps().length
  ? initializeApp(firebaseConfig)
  : getApp();

// En Web usamos getAuth directamente (rápido y con persistencia nativa del navegador).
// En iOS/Android usamos initializeAuth con AsyncStorage.
let firebaseAuth: FirebaseAuth.Auth;
if (Platform.OS === "web") {
  firebaseAuth = FirebaseAuth.getAuth(app);
} else {
  try {
    const getRNPersistence = (FirebaseAuth as any).getReactNativePersistence;
    firebaseAuth = getRNPersistence
      ? FirebaseAuth.initializeAuth(app, {
          persistence: getRNPersistence(AsyncStorage),
        })
      : FirebaseAuth.getAuth(app);
  } catch {
    firebaseAuth = FirebaseAuth.getAuth(app);
  }
}

export const auth = firebaseAuth;
export const database = getDatabase(app);
export const storage = getStorage(app);
