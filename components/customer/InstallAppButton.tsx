"use client";

import { useEffect, useState } from "react";
import type { PublicSettings } from "@/lib/types";

const APP_URL = "https://olascomultihub.vercel.app/";

function startDownload(url: string, filename: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function InstallAppButton({ settings }: { settings: PublicSettings }) {
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const checkInstalled = () =>
      setIsInstalled(
        window.matchMedia("(display-mode: standalone)").matches ||
          ("standalone" in navigator && navigator.standalone === true),
      );
    checkInstalled();
    window.addEventListener("appinstalled", checkInstalled);
    return () => window.removeEventListener("appinstalled", checkInstalled);
  }, []);

  const download = () => {
    const url = settings.appDownloadUrl?.trim();
    if (url) {
      startDownload(url, "Olasco-Multi-Hub.apk");
      return;
    }

    // No app file configured yet: download a small shortcut that opens the
    // web app. This still starts immediately, with no prompt or dialog.
    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="refresh" content="0;url=${APP_URL}">
<link rel="manifest" href="${APP_URL}manifest.webmanifest">
<title>Olasco Multi Hub</title>
</head>
<body style="font-family:Arial,sans-serif;padding:24px;color:#127a3c">
Opening Olasco Multi Hub… <a href="${APP_URL}">Tap here if it doesn't open</a>
</body>
</html>`;
    const objectUrl = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    startDownload(objectUrl, "Olasco-Multi-Hub.html");
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
  };

  if (isInstalled) return null;

  return (
    <button type="button" className="install-app-button" onClick={download}>
      Download app
    </button>
  );
}
