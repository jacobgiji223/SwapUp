// FIX: The application uses the v9 modular API, which is incompatible with the 'compat'
// library. The imports have been corrected to use the standard v9 modular entry points,
// which resolves the export errors and aligns with usage in `firebaseService.ts`.
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// IMPORTANT: Replace this with your app's Firebase project configuration
// You can get this from the Firebase console.
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC-NV1zJ5ydt_lRqMU13ZgmRoHwpeeZPkk",
  authDomain: "swapup-prod.firebaseapp.com",
  projectId: "swapup-prod",
  storageBucket: "swapup-prod.firebasestorage.app",
  messagingSenderId: "608590846685",
  appId: "1:608590846685:web:fe1b002e0fba94638c1934",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Get Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);