"use client";

import { useEffect } from "react";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getFirebaseClientApp } from "@/lib/firebase-client";

export function FirebaseAnalytics() {
  useEffect(() => {
    const app = getFirebaseClientApp();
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
