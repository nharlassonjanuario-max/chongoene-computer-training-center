import { db } from "./firebase.js";
import {
  addDoc,
  collection,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

async function inscrever() {

  const nome = document.getElementById("nome").value.trim();
  const telefone = document.getElementById("telefone").value.trim();
  const curso = document.getElementById("curso").value;
  const nivel = document.getElementById("nivel").value;

  const resposta = document.getElementById("resposta");

  if (!nome || !telefone || !curso) {
    resposta.innerHTML = "<p style='color:red'>Preencha todos os campos.</p>";
    return;
  }

  try {

    await addDoc(collection(db, "inscricoes"), {
      nome,
      telefone,
      curso,
      nivel,
      estado: "Pendente",
      criadoEm: serverTimestamp()
    });

    resposta.innerHTML =
      "<p style='color:green'>Inscrição realizada com sucesso!</p>";

    document.getElementById("nome").value = "";
    document.getElementById("telefone").value = "";
    document.getElementById("curso").value = "";
    document.getElementById("nivel").value = "";

  } catch (erro) {

    console.error(erro);

    resposta.innerHTML =
      "<p style='color:red'>" + erro.message + "</p>";

  }

}

window.inscrever = inscrever;