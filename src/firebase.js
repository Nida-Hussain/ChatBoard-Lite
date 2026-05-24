import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDedwWvyPlJfbXhaH4eXLNYiCxpsxAgkwQ",
  authDomain: "chatboard-lite-d7be8.firebaseapp.com",
  projectId: "chatboard-lite-d7be8",
  storageBucket: "chatboard-lite-d7be8.firebasestorage.app",
  messagingSenderId: "611407641869",
  appId: "1:611407641869:web:2d409bbdaaf4c7377d4444",
  measurementId: "G-RM93EHJGY1"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
