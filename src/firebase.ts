import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Firebase Web SDK configuration. These identifiers are public client settings;
// access control is enforced by Firebase Authentication and Firestore Security Rules.
const firebaseConfig = {
  apiKey: "AIzaSyDY_dEr5PRUSk40aQRcnCAQRlW9333dd54",
  authDomain: "lehan-studio-v2.firebaseapp.com",
  projectId: "lehan-studio-v2",
  storageBucket: "lehan-studio-v2.firebasestorage.app",
  messagingSenderId: "1018444936417",
  appId: "1:1018444936417:web:33d81049d20055fe0e73a0"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
