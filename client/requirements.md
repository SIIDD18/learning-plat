## Packages
firebase | Firebase Auth + Storage + Firestore (login, upload, lessons, progress tracking)

## Notes
Set Vite env vars: VITE_FIREBASE_API_KEY, VITE_FIREBASE_APP_ID, VITE_FIREBASE_PROJECT_ID
Firestore collections used directly from client: lessons, lesson_completions
Routes from @shared/routes are implemented as hooks for parity, but MVP uses Firebase as source of truth for lessons/completions
Protect routes client-side: redirect to /login if not authenticated
