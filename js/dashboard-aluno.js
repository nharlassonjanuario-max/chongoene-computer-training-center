// ============================================================
// dashboard-aluno.js — Lógica da área do aluno
// Chongoene Computer Training Center
// ============================================================
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  orderBy,
  getDocs,
  updateDoc,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import {
  ref,
  uploadBytes,
  getDownloadURL
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";
import {
  auth,
  db,
  storage
} from "./firebase.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

let dadosAluno = null;

// ──────────────────────────────────────────────
// Verificar autenticação ao carregar
// ──────────────────────────────────────────────
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "login-aluno.html";
    return;
  }
  await carregarDados(user.uid);
});

// ──────────────────────────────────────────────
// Carregar dados do aluno do Firestore
// ──────────────────────────────────────────────
async function carregarDados(uid) {
  try {
const snap = await getDoc(doc(db, "alunos", uid));

if (!snap.exists()) {

    // Ainda não foi aprovado
    await verificarInscricao(uid);

    return;
}

dadosAluno = snap.data();

preencherInterface(dadosAluno, uid);

await verificarInscricao(uid);

await carregarPagamentos(uid);
  } catch (err) {
    console.error("Erro ao carregar dados:", err);
  }
}

// ──────────────────────────────────────────────
// Preencher a interface com os dados do aluno
// ──────────────────────────────────────────────
function preencherInterface(dados, uid) {
  // Sidebar e bem-vindo
  const primeiroNome = dados.nome?.split(" ")[0] || "Aluno";
  const inicial = (dados.nome?.[0] || "A").toUpperCase();

  document.getElementById("sidebar-nome").textContent = dados.nome || "—";
  document.getElementById("avatar-inicial").textContent = inicial;
  document.getElementById("bem-vindo").textContent = `Bem-vindo, ${primeiroNome}! `;

  // Stats
  const curso = dados.inscricao?.curso || "—";
  document.getElementById("stat-curso").textContent =
    curso.length > 10 ? curso.substring(0, 10) + "…" : curso;

  // Perfil
  document.getElementById("p-nome").value = dados.nome || "";
  document.getElementById("p-email").value = dados.email || "";
  document.getElementById("p-telefone").value = dados.telefone || "";
  document.getElementById("p-morada").value = dados.morada || "";
  if (dados.nascimento) {
    document.getElementById("p-nascimento").value = dados.nascimento;
  }

  // Inscrição
  if (dados.inscricao) {
    const insc = dados.inscricao;
    document.getElementById("dados-inscricao").innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
        <div>
          <div style="font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;margin-bottom:4px;">Curso</div>
          <div style="font-size:15px;font-weight:700;color:#0D2757;">${insc.curso || "—"}</div>
        </div>
        <div>
          <div style="font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;margin-bottom:4px;">Turma</div>
          <div style="font-size:15px;font-weight:700;color:#0D2757;">${insc.turma || "—"}</div>
        </div>
        <div>
          <div style="font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;margin-bottom:4px;">Data de Início</div>
          <div style="font-size:14px;color:#374151;">${insc.dataInicio || "—"}</div>
        </div>
        <div>
          <div style="font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;margin-bottom:4px;">Duração</div>
          <div style="font-size:14px;color:#374151;">${insc.duracao || "3 meses"}</div>
        </div>
        <div>
          <div style="font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;margin-bottom:4px;">Estado</div>
          <span class="badge badge-verde">Activo</span>
        </div>
        <div>
          <div style="font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;margin-bottom:4px;">Mensalidade</div>
          <div style="font-size:15px;font-weight:700;color:#3AAA35;">${insc.mensalidade || "800"} MT</div>
        </div>
      </div>
    `;
  }
}

// ──────────────────────────────────────────────
// Carregar pagamentos do aluno
// ──────────────────────────────────────────────
async function carregarPagamentos(uid) {

  try {
    console.log("UID recebido:", uid);
    const q = query(
      collection(db, "pagamentos"),
      where("alunoUid", "==", uid),
      orderBy("criadoEm", "desc")
    );
    const snap = await getDocs(q);
    console.log("Quantidade encontrada:", snap.size);

    snap.forEach(doc => {
          console.log(doc.id, doc.data());
      });
    const pagamentos = [];
    snap.forEach(d => pagamentos.push({ id: d.id, ...d.data() }));

    // Tabela de pagamentos
    const tbody = document.getElementById("corpo-pagamentos");
    if (pagamentos.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:#9ca3af;padding:32px;">Nenhum pagamento registado.</td></tr>`;
    } else {
      tbody.innerHTML = pagamentos.map(p => `
        <tr>
          <td>${p.mes || "—"}</td>
          <td><strong>${p.valor || "—"} MT</strong></td>
          <td>${formatarData(p.criadoEm)}</td>
          <td><span class="badge badge-verde">Pago</span></td>
        </tr>
      `).join("");
    }

    // Stats
    const totalPago = pagamentos.length;
    const valorTotal = pagamentos.reduce((s, p) => s + (p.valor || 0), 0);

    // Progresso (baseado em 3 meses = 3 pagamentos esperados)
    const duracaoMeses = dadosAluno?.inscricao?.duracaoMeses || 3;
    const pct = Math.min(100, Math.round((totalPago / duracaoMeses) * 100));
    document.getElementById("stat-progresso").textContent = pct + "%";
    document.getElementById("barra-prog").style.width = pct + "%";
    document.getElementById("label-pct").textContent = pct + "%";
    document.getElementById("label-curso-prog").textContent =
      dadosAluno?.inscricao?.curso || "Curso";

    // Pagamento pendente
    const mensalidade = dadosAluno?.inscricao?.mensalidade || 800;
    const pendente = totalPago < duracaoMeses ? mensalidade + " MT" : "—";
    document.getElementById("stat-pendente").textContent = pendente;
    document.getElementById("stat-aulas").textContent =
      Math.max(0, (duracaoMeses - totalPago) * 30) + "d";

  } catch (err) {
    console.error("Erro ao carregar pagamentos:", err);
  }
}

// ──────────────────────────────────────────────
// Salvar perfil
// ──────────────────────────────────────────────
async function salvarPerfil() {
  if (!auth.currentUser) return;
  const uid = auth.currentUser.uid;
  const msg = document.getElementById("msg-perfil");

  try {
    await updateDoc(doc(db, "alunos", uid), {
      nome: document.getElementById("p-nome").value.trim(),
      telefone: document.getElementById("p-telefone").value.trim(),
      morada: document.getElementById("p-morada").value.trim(),
      nascimento: document.getElementById("p-nascimento").value,
    });
    msg.style.display = "block";
    msg.textContent = "Perfil actualizado com sucesso!";
    setTimeout(() => msg.style.display = "none", 3000);
  } catch (err) {
    msg.style.display = "block";
    msg.style.color = "#dc2626";
    msg.textContent = "Erro ao guardar. Tente novamente.";
  }
}

// ──────────────────────────────────────────────
// Formatar timestamp Firestore para data legível
// ──────────────────────────────────────────────
function formatarData(ts) {
  if (!ts) return "—";
  try {
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString("pt-MZ", { day: "2-digit", month: "2-digit", year: "numeric" });
  } catch { return "—"; }
}

// ──────────────────────────────────────────────
// Expor funções globalmente
// ──────────────────────────────────────────────
window.salvarPerfil = salvarPerfil;
// =========================================
// ENVIAR NOVA INSCRIÇÃO
// =========================================

window.enviarInscricao = async function () {
    alert("Função executou");

    const user = auth.currentUser;

    if (!user) {
        alert("Utilizador não autenticado.");
        return;
    }

    const nome = document.getElementById("i-nome").value.trim();
    const email = document.getElementById("i-email").value.trim();
    const telefone = document.getElementById("i-telefone").value.trim();

    const curso = document.getElementById("i-curso").value;
    const nivel = document.getElementById("i-nivel").value;
    const turno = document.getElementById("i-turno").value;
    const arquivo = document.getElementById("i-comprovativo").files[0];

    if(nome=="" || email=="" || telefone==""){
      alert("Preencha todos os campos.");
      return;
   }

    if(!arquivo){
        alert("Selecione o comprovativo.");
        return;
    }

try{

let comprovativoBase64 = "";

if (arquivo) {

    comprovativoBase64 = await new Promise((resolve, reject) => {

        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);

        reader.onerror = reject;

        reader.readAsDataURL(arquivo);

    });

}

    await addDoc(collection(db,"inscricoes"),{

        alunoUid:user.uid,

        nome,

        email,

        telefone,

        curso,

        nivel,

        turno,

        estado:"pendente",

        comprovativo: comprovativoBase64,

        criadoEm:serverTimestamp()

    });

    alert("Inscrição enviada com sucesso!");

    fecharModalInscricao();

    await verificarInscricao(user.uid);

}catch(e){

    console.error(e);

    alert(e.message);

}
}
async function verificarInscricao(uid){

const q = query(
    collection(db,"inscricoes"),
    where("alunoUid","==",uid),
    orderBy("criadoEm","desc")
);

    const snap = await getDocs(q);

    if(snap.empty){

        document.getElementById("dados-inscricao").innerHTML=`

            <div class="estado-vazio">

                <div class="icone-vazio"></div>

                <h3>Você ainda não possui inscrição.</h3>

                <p>
                    Clique no botão abaixo para efectuar a sua inscrição.
                </p>

                <button
                    class="btn-salvar"
                    onclick="abrirModalInscricao()">

                    Fazer Nova Inscrição

                </button>

            </div>

        `;

        return;

    }

    const dados=snap.docs[0].data();

    if(dados.estado=="pendente"){

        document.getElementById("dados-inscricao").innerHTML=`

            <div class="estado-aviso">

                <h3>Inscrição em análise</h3>

                <p>

                    Curso:
                    <strong>${dados.curso}</strong>

                </p>

                <p>

                    Turno:
                    <strong>${dados.turno}</strong>

                </p>

                <p>

                    Aguarde a confirmação da administração.

                </p>

            </div>

        `;

        return;

    }

}