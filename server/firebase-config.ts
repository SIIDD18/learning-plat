import admin from 'firebase-admin';
import type { ServiceAccount } from 'firebase-admin';

// Initialize Firebase Admin SDK
let firebaseApp: admin.app.App | undefined;

export function initializeFirebase() {
  if (firebaseApp) {
    return firebaseApp;
  }

  // Check if credentials are available
  if (!process.env.FIREBASE_SERVICE_ACCOUNT && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    console.warn('⚠️  No Firebase credentials found. Skipping Firebase initialization.');
    return undefined;
  }

  try {
    // Check if running in Firebase environment (Cloud Functions, App Engine, etc.)
    // or if service account credentials are provided
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
      // Load service account from environment variable (JSON string)
      const serviceAccount = JSON.parse(
        process.env.FIREBASE_SERVICE_ACCOUNT
      ) as ServiceAccount;

      firebaseApp = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
      });
    } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      // Use default credentials from file path
      firebaseApp = admin.initializeApp({
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
      });
    }

    console.log('Firebase Admin SDK initialized successfully');
    return firebaseApp;
  } catch (error) {
    console.error('Failed to initialize Firebase:', error);
    return undefined;
  }
}

// Get Firestore instance
export function getFirestore() {
  if (!firebaseApp) {
    initializeFirebase();
  }
  return admin.firestore();
}

// Get Storage instance
export function getStorage() {
  if (!firebaseApp) {
    initializeFirebase();
  }
  return admin.storage();
}

// Get Auth instance
export function getAuth() {
  if (!firebaseApp) {
    initializeFirebase();
  }
  return admin.auth();
}

export { admin };
