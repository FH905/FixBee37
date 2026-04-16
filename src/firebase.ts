import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDIjXrqdQH2jrag5iNx0y8br_h6I_jTPko",
  authDomain: "fixbee37.firebaseapp.com",
  projectId: "fixbee37",
  storageBucket: "fixbee37.firebasestorage.app",
  messagingSenderId: "79007031925",
  appId: "1:79007031925:web:081129fca68d2d82afce3c"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
