"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

// Keep the prompt outside React state so it survives route changes that
// remount this button before the user taps it.
let deferredPrompt: InstallPromptEvent | null = null;

export function InstallAppButton() {
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setIsIOS(/iphone|ipad|ipod/i.test(navigator.userAgent));
    setIsInstalled(
      window.matchMedia("(display-mode: standalone)").matches ||
        ("standalone" in navigator && navigator.standalone === true),
    );

    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      deferredPrompt = event as InstallPromptEvent;
    };
    const handleInstalled = () => {
      deferredPrompt = null;
      setIsInstalled(true);
    };

    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const install = async () => {
    setError("");
    const prompt = deferredPrompt;
    if (!prompt) {
      // Browsers without a native install prompt (notably iOS Safari) can only
      // install through their own menu.
      setShowInstructions(true);
      return;
    }

    try {
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;
      if (outcome === "accepted") {
        deferredPrompt = null;
        setIsInstalled(true);
      }
    } catch {
      setError("The install prompt could not be opened. Try your browser's Install app option.");
    }
  };

  if (isInstalled) return null;

  return (
    <>
      <button type="button" className="install-app-button" onClick={install}>
        Download app
      </button>
      {error ? <span className="install-app-error" role="status">{error}</span> : null}
      {showInstructions ? (
        <div className="install-dialog-backdrop" onClick={() => setShowInstructions(false)}>
          <section
            className="install-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="install-dialog-title">Install Olasco Multi Hub</h2>
            {isIOS ? (
              <p>
                In Safari, tap <b>Share</b>, then choose <b>Add to Home Screen</b>.
              </p>
            ) : (
              <p>
                Open your browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>.
              </p>
            )}
            <button type="button" className="btn btn-primary" onClick={() => setShowInstructions(false)}>
              Got it
            </button>
          </section>
        </div>
      ) : null}
    </>
  );
}
