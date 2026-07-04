// ============================================================
// login-aluno.js — Login da área do aluno
// Chongoene Computer Training Center
// ============================================================

import { auth } from "./firebase.js";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { traduzirErroAuth, mostrarMsg } from "./auth.js";

// Redirigir se já está autenticado
onAuthStateChanged(auth, (user) => {
  if (user) {
    window.location.href = "dashboard-aluno.html";
  }
});

// ──────────────────────────────────────────────
// Fazer login
// ──────────────────────────────────────────────
async function fazerLogin() {
  const email = document.getElementById("email")?.value?.trim();
  const senha = document.getElementById("senha")?.value?.trim();
  const msg = document.getElementById("mensagem");

  if (!email || !senha) {
    mostrarMsg(msg, "Preencha o email e a senha.", "erro");
    return;
  }

  mostrarMsg(msg, "A entrar...", "");

  try {
    await signInWithEmailAndPassword(auth, email, senha);
    mostrarMsg(msg, "Bem-vindo! A redirigir...", "sucesso");
    setTimeout(() => window.location.href = "dashboard-aluno.html", 1000);
  } catch (err) {
    console.error(err);
    mostrarMsg(msg, traduzirErroAuth(err.code), "erro");
  }
}

// Permitir login com Enter
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") fazerLogin();
});

// Expor globalmente
window.fazerLogin = fazerLogin;