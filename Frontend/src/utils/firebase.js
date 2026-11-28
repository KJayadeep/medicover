// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "medicover-bbc76.firebaseapp.com",
  projectId: "medicover-bbc76",
  storageBucket: "medicover-bbc76.firebasestorage.app",
  messagingSenderId: "649569478022",
  appId: "1:649569478022:web:e7968cbb4057d73a703807"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();