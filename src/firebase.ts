import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Firebase Web SDK configuration. Web API keys identify the project; access is
// protected by Firebase Authentication and the Worker verifies Firebase ID tokens.
const firebaseConfig = {
  apiKey: "AIzaSyD5YPRUSK4QaQRnCAQRLW9333dd54",
  authDomain: "lehan-studio-v2.firebaseapp.com",
  projectId: "lehan-studio-v2",
  storageBucket: "lehan-studio-v2.firebasestorage.app",
  messagingSenderId: "1018444936417",
  appId: "1:1018444936417:web:33d81049d20055fe0e73a0"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
