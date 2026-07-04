// ============================================================
// firebase.js — Configuração e inicialização do Firebase
// Chongoene Computer Training Center
// ============================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getStorage } from"https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyBy6GQ4W1UKs_P2PT3-vjWSA8YS73x77HU",
  authDomain: "chongoene-training.firebaseapp.com",
  projectId: "chongoene-training",
  storageBucket: "chongoene-training.firebasestorage.app",
  messagingSenderId: "967322901657",
  appId: "1:967322901657:web:db95285ae5f0422c1a2c08",
  measurementId: "G-Q85ZMVPXWG"
};

// Aplicação principal
export const app = initializeApp(firebaseConfig);

// Segunda aplicação para criar utilizadores
const secondaryApp = initializeApp(firebaseConfig, "Secondary");

// Exportações
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Auth secundário
export const secondaryAuth = getAuth(secondaryApp);

export default app;