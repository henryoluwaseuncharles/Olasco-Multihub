"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

// Held outside React so the prompt survives route changes that remount the
// button before it is tapped.
let deferredPrompt: InstallPromptEvent | null = null;

export function InstallAppButton() {
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const checkInstalled = () =>
      setIsInstalled(
        window.matchMedia("(display-mode: standalone)").matches ||
          ("standalone" in navigator && navigator.standalone === true),
      );

    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      deferredPrompt = event as InstallPromptEvent;
    };

    checkInstalled();
    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", checkInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", checkInstalled);
    };
  }, []);

  const install = () => {
    if (!deferredPrompt) return;
    void deferredPrompt.prompt();
    void deferredPrompt.userChoice.then(({ outcome }) => {
      if (outcome === "accepted") {
        deferredPrompt = null;
        setIsInstalled(true);
      }
    });
  };

  if (isInstalled) return null;

  return (
    <button type="button" className="install-app-button" onClick={install}>
      Download app
    </button>
  );
}
