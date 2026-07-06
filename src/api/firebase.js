// src/api/firebase.js
import Constants from "expo-constants";
import { initializeApp } from "firebase/app";

const fb = Constants.manifest?.extra?.firebase ?? {};

if (!fb.apiKey) {
  console.warn("⚠️ Firebase config missing – Firebase will not work.");
}

export const firebaseApp = initializeApp({
  apiKey: fb.apiKey || "",
  authDomain: fb.authDomain || "",
  projectId: fb.projectId || "",
  storageBucket: fb.storageBucket || "",
  messagingSenderId: fb.messagingSenderId || "",
  appId: fb.appId || "",
});
