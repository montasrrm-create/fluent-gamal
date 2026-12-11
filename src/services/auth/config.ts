// Firebase project "gamalwebsite" (Auth only, Google provider): the same public values as js/cloud.js, safe to ship.
// Google's sign-in window names the authDomain ("continue to …"). On our own sites the auth helper pages are served
// from the site itself (functions/_middleware.js proxies /__/auth/* to Firebase); anywhere else (localhost) → Firebase's.

export interface FirebaseConfig { apiKey: string; authDomain: string; projectId: string; appId: string; messagingSenderId: string }

const FIREBASE_DOMAIN = "gamalwebsite.firebaseapp.com";
const OWN_SITES = /^(dev\.)?fluent-gamal\.pages\.dev$/;

/** the site itself on fluent-gamal.pages.dev and dev.fluent-gamal.pages.dev, Firebase's domain elsewhere */
export function authDomain(hostname: string): string {
  return OWN_SITES.test(hostname) ? hostname : FIREBASE_DOMAIN;
}

export function firebaseConfig(hostname: string): FirebaseConfig {
  return {
    apiKey: "AIzaSyC-7LdRq7zS9702NUwzy3picTAHnlS7E6g",
    authDomain: authDomain(hostname),
    projectId: "gamalwebsite",
    appId: "1:938952471982:web:c7d63c134a65e6b042043f",
    messagingSenderId: "938952471982",
  };
}
