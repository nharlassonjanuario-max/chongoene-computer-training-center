// ============================================================
// auth.js — Autenticação partilhada
// Chongoene Computer Training Center
// ============================================================

import { auth, db } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";


// ============================================================
// LOGIN ADMIN
// ============================================================

async function loginAdmin() {

    const email = document.getElementById("email")?.value.trim();
    const senha = document.getElementById("senha")?.value.trim();
    const msg = document.getElementById("mensagem");

    if (!email || !senha) {
        mostrarMsg(msg, "Preencha todos os campos.", "erro");
        return;
    }

    mostrarMsg(msg, "A verificar credenciais...", "");

    try {

        const userCred = await signInWithEmailAndPassword(
            auth,
            email,
            senha
        );

        const user = userCred.user;

        // Verificar se existe na coleção admins
        const adminRef = doc(db, "admins", user.uid);
        const adminSnap = await getDoc(adminRef);

        if (!adminSnap.exists()) {

            await signOut(auth);

            mostrarMsg(
                msg,
                "Acesso negado. Este utilizador não é administrador.",
                "erro"
            );

            return;
        }

        mostrarMsg(
            msg,
            "Login efectuado com sucesso!",
            "sucesso"
        );

        setTimeout(() => {

            window.location.href = "admin.html";

        }, 1000);

    }
    catch (err) {

        console.error(err);

        mostrarMsg(
            msg,
            traduzirErroAuth(err.code),
            "erro"
        );

    }

}


// ============================================================
// VERIFICAR ADMIN
// ============================================================

function verificarAdmin(callback) {

    onAuthStateChanged(auth, async (user) => {

        if (!user) {

            window.location.href = "login.html";
            return;

        }

        try {

            const adminRef = doc(db, "admins", user.uid);

            const adminSnap = await getDoc(adminRef);

            if (!adminSnap.exists()) {

                await signOut(auth);

                window.location.href = "login.html";

                return;

            }

            callback(user, adminSnap.data());

        }

        catch (err) {

            console.error(err);

            window.location.href = "login.html";

        }

    });

}


// ============================================================
// LOGOUT
// ============================================================

async function logout() {

    try {

        await signOut(auth);

        window.location.href = "login.html";

    }
    catch (err) {

        console.error(err);

    }

}


// ============================================================
// TRADUÇÃO DOS ERROS
// ============================================================

function traduzirErroAuth(code) {

    const erros = {

        "auth/user-not-found":
            "Utilizador não encontrado.",

        "auth/wrong-password":
            "Senha incorreta.",

        "auth/invalid-email":
            "Email inválido.",

        "auth/invalid-credential":
            "Email ou senha incorretos.",

        "auth/too-many-requests":
            "Muitas tentativas. Aguarde alguns minutos.",

        "auth/network-request-failed":
            "Sem ligação à Internet.",

        "auth/user-disabled":
            "Esta conta foi desativada."

    };

    return erros[code] || "Ocorreu um erro ao iniciar sessão.";

}


// ============================================================
// MOSTRAR MENSAGENS
// ============================================================

function mostrarMsg(el, texto, tipo) {

    if (!el) return;

    el.textContent = texto;
    el.className = "mensagem-auth " + tipo;
    el.style.display = texto ? "block" : "none";

}


// ============================================================
// ENTER PARA FAZER LOGIN
// ============================================================

window.addEventListener("DOMContentLoaded", () => {

    const senha = document.getElementById("senha");

    senha?.addEventListener("keydown", (e) => {

        if (e.key === "Enter") {

            loginAdmin();

        }

    });

});


// ============================================================
// DISPONIBILIZAR FUNÇÕES GLOBALMENTE
// ============================================================

window.loginAdmin = loginAdmin;
window.logout = logout;


// ============================================================
// EXPORTAR (caso outros ficheiros precisem)
// ============================================================

export {
    loginAdmin,
    logout,
    verificarAdmin,
    mostrarMsg,
    traduzirErroAuth
};