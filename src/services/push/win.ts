// The real browser behind PushWin: service worker, notification permission, Firebase Cloud Messaging, install offer.
import { firebaseConfig } from "../auth/config";
import type { PushWin } from "./types";

// Web Push certificate (public half of the VAPID pair) from Firebase console → Cloud Messaging
const VAPID_KEY = "BCFeqkT5k71z-mkFpdvBK99Ossgu3l7SsjiSqc_bINgDX9YNxef8OucuslVfI7K6xZtS5HBThZLOJ_1U9w9VRRo";

interface InstallEvent extends Event { prompt(): Promise<void>; userChoice: Promise<unknown> }

async function messaging() {
  const [{ initializeApp, getApps, getApp }, M] = await Promise.all([import("firebase/app"), import("firebase/messaging")]);
  if (!(await M.isSupported())) throw new Error("unsupported");
  return { M, m: M.getMessaging(getApps().length ? getApp() : initializeApp(firebaseConfig(location.hostname))) };
}

export function browserPush(): PushWin {
  const hasWorker = "serviceWorker" in navigator, supported = hasWorker && "Notification" in window && "PushManager" in window;
  const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
  return {
    supported,
    permission: () => Notification.permission,
    ask: () => Notification.requestPermission(),
    needsInstall: /iPhone|iPad|iPod/.test(navigator.userAgent) && !standalone,   // iOS allows web push only from the home-screen app
    timeZone: () => Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Cairo",
    async register() { if (hasWorker && import.meta.env.PROD) await navigator.serviceWorker.register("/sw.js"); },
    async token() {
      const { M, m } = await messaging();
      return M.getToken(m, { vapidKey: VAPID_KEY, serviceWorkerRegistration: await navigator.serviceWorker.ready });
    },
    async dropToken() { const { M, m } = await messaging(); await M.deleteToken(m); },
    onInstallOffer(fn) {
      addEventListener("beforeinstallprompt", e => {
        const offer = e as InstallEvent;
        offer.preventDefault();
        fn(() => { void offer.prompt(); void offer.userChoice.finally(() => fn(null)); });
      });
      addEventListener("appinstalled", () => fn(null));
    },
  };
}
