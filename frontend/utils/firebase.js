// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import {getAuth, GoogleAuthProvider} from "firebase/auth"
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "cortexai-96211.firebaseapp.com",
  projectId: "cortexai-96211",
  storageBucket: "cortexai-96211.firebasestorage.app",
  messagingSenderId: "13724520209",
  appId: "1:13724520209:web:f95c62c701383ac84b86b0",
  measurementId: "G-PYT0JF5G7D"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export  const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()