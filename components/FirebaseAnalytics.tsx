"use client";

import { useEffect } from "react";
import { getApps, initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyAuUZyKtlzICbx8DbdVSyPtBGAPwFbcID0",
  authDomain: "sdlogistics-4a71f.firebaseapp.com",
  projectId: "sdlogistics-4a71f",
  storageBucket: "sdlogistics-4a71f.firebasestorage.app",
  messagingSenderId: "85300983241",
  appId: "1:85300983241:web:017c41ceae9be9737fa418",
  measurementId: "G-7X7Y40D8T8",
};

export function FirebaseAnalytics() {
  useEffect(() => {
    const app =
      getApps().find((existingApp) => existingApp.name === "[DEFAULT]") ??
      initializeApp(firebaseConfig);

    void isSupported()
      .then((supported) => {
        if (supported) getAnalytics(app);
      })
      .catch((error: unknown) => {
        console.error("Firebase Analytics initialization failed.", error);
      });
  }, []);

  return null;
}
