"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function InstallAppButton() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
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
      setInstallPrompt(event as InstallPromptEvent);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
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
    if (!installPrompt) {
      setShowInstructions(true);
      return;
    }

    try {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === "accepted") setInstallPrompt(null);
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
