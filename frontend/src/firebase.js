import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  signOut,
  onAuthStateChanged 
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDe0ZPxHw0Gqcu2mA94PpVHsQZqItY6WB0",
  authDomain: "sistema-de-medidas.firebaseapp.com",
  projectId: "sistema-de-medidas",
  storageBucket: "sistema-de-medidas.firebasestorage.app",
  messagingSenderId: "809856717772",
  appId: "1:809856717772:web:d53570bc372989511bc369",
  measurementId: "G-VVFPX62HSD"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export function logout() {
  return signOut(auth);
}

// LOGIN
export function login(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

// OBSERVADOR DE LOGIN
export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}