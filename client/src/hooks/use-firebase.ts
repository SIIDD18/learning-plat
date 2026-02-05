import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

function getFirebaseConfig() {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY as string | undefined;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID as string | undefined;

  if (!apiKey || !projectId || !appId) {
    // Keep app bootable; UI will show helpful config error.
    console.warn(
      "[Firebase] Missing VITE_FIREBASE_API_KEY / VITE_FIREBASE_PROJECT_ID / VITE_FIREBASE_APP_ID",
    );
  }

  return {
    apiKey,
    authDomain: projectId ? `${projectId}.firebaseapp.com` : undefined,
    projectId,
    storageBucket: projectId ? `${projectId}.appspot.com` : undefined,
    appId,
  };
}

export function getFirebaseApp() {
  if (getApps().length) return getApps()[0]!;
  const cfg = getFirebaseConfig();
  // If config is missing, don't crash the whole app.
  // Pages will show a helpful message instead.
  if (!cfg.apiKey || !cfg.projectId || !cfg.appId) return initializeApp({} as any);
  return initializeApp(cfg);
}

export function firebaseAuth() {
  return getAuth(getFirebaseApp());
}

export function firebaseDb() {
  return getFirestore(getFirebaseApp());
}

export function firebaseStorage() {
  return getStorage(getFirebaseApp());
}
