import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAuUZyKtlzICbx8DbdVSyPtBGAPwFbcID0",
  authDomain: "sdlogistics-4a71f.firebaseapp.com",
  projectId: "sdlogistics-4a71f",
  storageBucket: "sdlogistics-4a71f.firebasestorage.app",
  messagingSenderId: "85300983241",
  appId: "1:85300983241:web:017c41ceae9be9737fa418",
  measurementId: "G-7X7Y40D8T8",
};

export function getFirebaseClientApp() {
  return getApps().length ? getApp() : initializeApp(firebaseConfig);
}

export function getFirebaseClientAuth() {
  return getAuth(getFirebaseClientApp());
}
