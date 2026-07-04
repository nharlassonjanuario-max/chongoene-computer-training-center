// ============================================================
// register.js — Criação de conta de aluno
// Chongoene Computer Training Center
// ============================================================

import { auth, db } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { traduzirErroAuth, mostrarMsg } from "./auth.js";

// ──────────────────────────────────────────────
// Registar novo aluno
// ──────────────────────────────────────────────
async function registar() {
  const nome = document.getElementById("nome")?.value?.trim();
  const email = document.getElementById("email")?.value?.trim();
  const telefone = document.getElementById("telefone")?.value?.trim();
  const senha = document.getElementById("senha")?.value;
  const confirmar = document.getElementById("confirmarSenha")?.value;
  const msg = document.getElementById("mensagem");

  // Validações
  if (!nome || !email || !telefone || !senha || !confirmar) {
    mostrarMsg(msg, "Preencha todos os campos.", "erro");
    return;
  }

  if (senha.length < 6) {
    mostrarMsg(msg, "A senha deve ter pelo menos 6 caracteres.", "erro");
    return;
  }

  if (senha !== confirmar) {
    mostrarMsg(msg, "As senhas não coincidem.", "erro");
    return;
  }

  if (!/^8[2-7]\d{7}$/.test(telefone.replace(/\s/g, ""))) {
    mostrarMsg(msg, "Número de telefone inválido (ex: 87XXXXXXX).", "erro");
    return;
  }

  mostrarMsg(msg, "A criar a sua conta...", "");

  try {
    // Criar utilizador no Firebase Auth
    const userCred = await createUserWithEmailAndPassword(auth, email, senha);
    const user = userCred.user;

    // Actualizar nome de exibição
    await updateProfile(user, { displayName: nome });

    // Guardar dados no Firestore
    await setDoc(doc(db, "alunos", user.uid), {
      nome,
      email,
      telefone: telefone.replace(/\s/g, ""),
      uid: user.uid,
      estado: "activo",
      criadoEm: serverTimestamp(),
      pagamentos: [],
      inscricao: null
    });

    mostrarMsg(msg, "Conta criada com sucesso! A redirigir...", "sucesso");
    setTimeout(() => window.location.href = "dashboard-aluno.html", 1500);

  } catch (err) {
    console.error(err);
    if (err.code === "auth/email-already-in-use") {
      mostrarMsg(msg, "Este email já está registado. Faça login.", "erro");
    } else {
      mostrarMsg(msg, traduzirErroAuth(err.code), "erro");
    }
  }
}

// Enter para registar
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") registar();
});

// Expor globalmente
window.registar = registar;
// Compatibilidade com onclick="registrar()" no HTML original
window.registrar = registar;