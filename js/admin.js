// ============================================================
// admin.js — Lógica completa do painel de administração
// Chongoene Computer Training Center
// ============================================================

import { auth, db, secondaryAuth } from "./firebase.js";
import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  collection, 
  getDocs,
  addDoc, 
  setDoc,  
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy, 
  where, 
  serverTimestamp,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

let todosAlunos = [];
let todosPagamentos = [];
let todasInscricoes = [];

// ──────────────────────────────────────────────
// Verificar autenticação de administrador
// ──────────────────────────────────────────────
onAuthStateChanged(auth, async (user) => {

  if (!user) {
    window.location.href = "login.html";
    return;
  }

  console.log("=================================");
  console.log("UID do utilizador:", user.uid);

  const adminSnap = await getDoc(doc(db, "admins", user.uid));

  console.log("É administrador?", adminSnap.exists());
  console.log("=================================");

  if (!adminSnap.exists()) {
    alert("Acesso negado.");
    window.location.href = "login.html";
    return;
  }
  // Carregar todos os dados
await Promise.all([
    carregarAlunos(),
    carregarPagamentos(),
    carregarInscricoes()
]);
  actualizarDashboard();
});

// ──────────────────────────────────────────────
// Carregar alunos do Firestore
// ──────────────────────────────────────────────
async function carregarAlunos() {
  try {
    const q = query(collection(db, "alunos"), orderBy("criadoEm", "desc"));
    const snap = await getDocs(q);
    todosAlunos = [];
    snap.forEach(d => todosAlunos.push({ id: d.id, ...d.data() }));
    renderizarAlunos(todosAlunos);
    preencherSelectAlunos();
  } catch (err) {
    console.error("Erro ao carregar alunos:", err);
  }
}

// ──────────────────────────────────────────────
// Carregar pagamentos do Firestore
// ──────────────────────────────────────────────
async function carregarPagamentos() {
  try {
    const q = query(collection(db, "pagamentos"), orderBy("criadoEm", "desc"));
    const snap = await getDocs(q);
    todosPagamentos = [];
    snap.forEach(d => todosPagamentos.push({ id: d.id, ...d.data() }));
    renderizarPagamentos(todosPagamentos);
  } catch (err) {
    console.error("Erro ao carregar pagamentos:", err);
  }
}
async function carregarInscricoes() {

    console.log("=== CARREGANDO INSCRIÇÕES ===");

    try {

        const q = query(
            collection(db, "inscricoes"),
            orderBy("criadoEm", "desc")
        );

        const snap = await getDocs(q);

        console.log("Quantidade de inscrições:", snap.size);

        todasInscricoes = [];

        snap.forEach(docu => {

            console.log("Documento:", docu.id);
            console.log("Dados:", docu.data());

            todasInscricoes.push({
                id: docu.id,
                ...docu.data()
            });

        });

        console.log("Array todasInscricoes:", todasInscricoes);

        renderizarInscricoes();

    } catch (err) {

        console.error("Erro ao carregar inscrições:", err);

    }

}
// ──────────────────────────────────────────────
// Actualizar dashboard com estatísticas
// ──────────────────────────────────────────────
function actualizarDashboard() {
  const activos = todosAlunos.filter(a => a.estado === "activo").length;
  document.getElementById("total-alunos").textContent = activos;
  document.getElementById("total-inscricoes").textContent = todosAlunos.length;

  const agora = new Date();
  const mesActual = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}`;
  const pagsMes = todosPagamentos.filter(p => (p.mes || "").startsWith(mesActual));
  const totalMes = pagsMes.reduce((s, p) => s + (p.valor || 0), 0);

  document.getElementById("total-recebido").textContent = totalMes.toLocaleString() + " MT";

  const pendentes = activos - new Set(pagsMes.map(p => p.alunoUid)).size;
  document.getElementById("total-pendente").textContent = Math.max(0, pendentes);

  // Últimas inscrições
  const ul = document.getElementById("ultimas-inscricoes");
  const ultimos = todosAlunos.slice(0, 5);
  if (ultimos.length > 0) {
    ul.innerHTML = ultimos.map(a => `
      <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #f3f4f6;">
        <div style="width:36px;height:36px;border-radius:50%;background:#0D2757;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;flex-shrink:0;">
          ${(a.nome?.[0] || "A").toUpperCase()}
        </div>
        <div>
          <div style="font-size:13px;font-weight:700;color:#1f2937;">${a.nome || "—"}</div>
          <div style="font-size:11px;color:#9ca3af;">${a.inscricao?.curso || "Sem curso"}</div>
        </div>
        <span class="badge badge-verde" style="margin-left:auto;">Activo</span>
      </div>
    `).join("");
  }

  // Pagamentos recentes
  const pr = document.getElementById("pagamentos-recentes");
  const recentes = todosPagamentos.slice(0, 5);
  if (recentes.length > 0) {
    pr.innerHTML = recentes.map(p => `
      <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #f3f4f6;">
        <div style="font-size:20px;"></div>
        <div>
          <div style="font-size:13px;font-weight:700;color:#1f2937;">${p.alunoNome || "Aluno"}</div>
          <div style="font-size:11px;color:#9ca3af;">${p.mes || "—"} · ${p.metodo || "E-Mola"}</div>
        </div>
        <strong style="margin-left:auto;color:#3AAA35;font-size:14px;">${(p.valor || 0).toLocaleString()} MT</strong>
      </div>
    `).join("");
  }

  // Relatórios
  const totalGeral = todosPagamentos.reduce((s, p) => s + (p.valor || 0), 0);
  document.getElementById("rel-total").textContent = totalGeral.toLocaleString() + " MT";
  document.getElementById("rel-mes").textContent = totalMes.toLocaleString() + " MT";
  const taxaPag = activos > 0 ? Math.round((new Set(pagsMes.map(p => p.alunoUid)).size / activos) * 100) : 0;
  document.getElementById("rel-taxa").textContent = taxaPag + "%";
  const emFalta = Math.max(0, pendentes) * 800;
  document.getElementById("rel-pendente").textContent = emFalta.toLocaleString() + " MT";
}

// ──────────────────────────────────────────────
// Renderizar tabela de alunos
// ──────────────────────────────────────────────
function renderizarAlunos(lista) {
  const tbody = document.getElementById("tbody-alunos");
  if (!tbody) return;
  if (lista.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#9ca3af;padding:40px;">Nenhum aluno encontrado.</td></tr>`;
    return;
  }
  tbody.innerHTML = lista.map((a, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>
        <div style="font-weight:700;color:#1f2937;">${a.nome || "—"}</div>
        <div style="font-size:11px;color:#9ca3af;">${a.email || ""}</div>
      </td>
      <td>${a.telefone || "—"}</td>
      <td>${a.inscricao?.curso || "—"}</td>
      <td><span class="badge badge-${a.estado === 'activo' ? 'verde' : 'vermelho'}">${a.estado === 'activo' ? 'Activo' : ' Inactivo'}</span></td>
      <td>${formatarData(a.criadoEm)}</td>
      <td style="display:flex;gap:6px;">
        <button class="btn-pequeno" onclick="editarAluno('${a.id}')"></button>
        <button class="btn-vermelho" onclick="toggleEstadoAluno('${a.id}', '${a.estado}')">
          ${a.estado === 'activo' ? 'Desactivar' : 'Activar'}
        </button>
      </td>
    </tr>
  `).join("");
}

// ──────────────────────────────────────────────
// Renderizar tabela de pagamentos
// ──────────────────────────────────────────────
function renderizarPagamentos(lista) {
  const tbody = document.getElementById("tbody-pagamentos");
  if (!tbody) return;
  if (lista.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#9ca3af;padding:40px;">Nenhum pagamento registado.</td></tr>`;
    return;
  }
  tbody.innerHTML = lista.map(p => `
    <tr>
      <td><strong>${p.alunoNome || "—"}</strong></td>
      <td>${p.mes || "—"}</td>
      <td><strong style="color:#3AAA35;">${(p.valor || 0).toLocaleString()} MT</strong></td>
      <td><span class="badge badge-azul">${p.metodo || "E-Mola"}</span></td>
      <td>${formatarData(p.criadoEm)}</td>
      <td>
        <button class="btn-vermelho" onclick="apagarPagamento('${p.id}')"></button>
      </td>
    </tr>
  `).join("");
}
function renderizarInscricoes() {

    const tbody = document.getElementById("tbody-inscricoes");

    if (!tbody) return;

    if (todasInscricoes.length === 0) {

        tbody.innerHTML = `
        <tr>
            <td colspan="6" style="text-align:center;padding:40px;">
                Nenhuma inscrição registada.
            </td>
        </tr>
        `;

        return;

    }

    tbody.innerHTML = todasInscricoes.map(i => `

<tr>

<td>${i.nome}</td>

<td>${i.curso}</td>

<td>${i.nivel || "-"}</td>

<td>${formatarData(i.criadoEm)}</td>

<td>${i.estado || "Pendente"}</td>

<td>

<button onclick="confirmarInscricao('${i.id}')">

Confirmar

</button>

<button onclick="removerInscricao('${i.id}')">

Remover

</button>

</td>

</tr>

`).join("");

}
// ──────────────────────────────────────────────
// Preencher select de alunos nos pagamentos
// ──────────────────────────────────────────────
function preencherSelectAlunos() {
  const sel = document.getElementById("pag-aluno");
  if (!sel) return;
  sel.innerHTML = `<option value="">Seleccionar aluno...</option>` +
    todosAlunos.map(a => `<option value="${a.id}" data-nome="${a.nome}">${a.nome} — ${a.telefone || ""}</option>`).join("");
}

// ──────────────────────────────────────────────
// Registar pagamento
// ──────────────────────────────────────────────
async function registarPagamento() {
  const select = document.getElementById("pag-aluno");
  const alunoId = select?.value;
  const alunoNome = select?.selectedOptions[0]?.dataset?.nome;
  const mes = document.getElementById("pag-mes")?.value;
  const valor = parseFloat(document.getElementById("pag-valor")?.value) || 800;
  const metodo = document.getElementById("pag-metodo")?.value;
  const obs = document.getElementById("pag-obs")?.value;
  const msg = document.getElementById("msg-pag");

  if (!alunoId || !mes) {
    msg.style.display = "block";
    msg.style.color = "#dc2626";
    msg.textContent = "Seleccione o aluno e o mês de referência.";
    return;
  }

  try {
    // Verificar se já existe pagamento para este mês
    const q = query(
      collection(db, "pagamentos"),
      where("alunoUid", "==", alunoId),
      where("mes", "==", mes)
    );
    const existente = await getDocs(q);
    if (!existente.empty) {
      msg.style.display = "block";
      msg.style.color = "#b45309";
      msg.textContent = "Este aluno já tem pagamento registado para este mês.";
      return;
    }
    console.log("Vai gravar pagamento...");
    console.log("UID autenticado:", auth.currentUser.uid);
    console.log("Aluno:", alunoId);
    console.log("Mês:", mes);
    await addDoc(collection(db, "pagamentos"), {
      alunoUid: alunoId,
      alunoNome,
      mes,
      valor,
      metodo,
      obs: obs || "",
      criadoEm: serverTimestamp(),
      registadoPor: auth.currentUser?.uid
    });

    msg.style.display = "block";
    msg.style.color = "#3AAA35";
    msg.textContent = "Pagamento registado com sucesso!";

    // Limpar e recarregar
    document.getElementById("pag-aluno").value = "";
    document.getElementById("pag-mes").value = "";
    document.getElementById("pag-obs").value = "";
    await carregarPagamentos();
    actualizarDashboard();
    setTimeout(() => { msg.style.display = "none"; }, 3000);

  } catch (err) {
    console.error(err);
    msg.style.display = "block";
    msg.style.color = "#dc2626";
    msg.textContent = "Erro ao registar pagamento.";
  }
}

// ──────────────────────────────────────────────
// Registar novo aluno
// ──────────────────────────────────────────────
async function salvarAluno() {

    const nome = document.getElementById("a-nome").value.trim();
    const email = document.getElementById("a-email").value.trim();
    const telefone = document.getElementById("a-telefone").value.trim();
    const curso = document.getElementById("a-curso").value;
    const turma = document.getElementById("a-turma").value;

    if (!nome || !email || !telefone) {
        alert("Preencha todos os campos obrigatórios.");
        return;
    }

    // Senha temporária
    const password = "Aluno@123";

    try {

        // Cria a conta do aluno na instância secundária
        const cred = await createUserWithEmailAndPassword(
            secondaryAuth,
            email,
            password
        );

        const uid = cred.user.uid;

       await updateDoc(doc(db, "alunos", uid), {

    estado: "activo",

    inscricao: {

        curso: dados.curso,
        nivel: dados.nivel || "",
        turno: dados.turno || "",
        dataInicio: new Date().toLocaleDateString("pt-MZ"),
        mensalidade: 800

    }

});
        // Fecha a sessão da instância secundária
        await signOut(secondaryAuth);

        alert(
            "Aluno criado com sucesso!\n\nSenha temporária: " +
            password
        );

        fecharModal("modal-aluno");

        carregarAlunos();

        actualizarDashboard();

    } catch (erro) {

        console.error(erro);

        alert(erro.message);

    }

}

// ──────────────────────────────────────────────
// Filtrar alunos na busca
// ──────────────────────────────────────────────
function filtrarAlunos() {
  const termo = document.getElementById("busca-aluno")?.value?.toLowerCase();
  const filtrados = todosAlunos.filter(a =>
    (a.nome || "").toLowerCase().includes(termo) ||
    (a.email || "").toLowerCase().includes(termo) ||
    (a.telefone || "").includes(termo)
  );
  renderizarAlunos(filtrados);
}

// ──────────────────────────────────────────────
// Toggle estado do aluno
// ──────────────────────────────────────────────
async function toggleEstadoAluno(id, estadoActual) {
  const novoEstado = estadoActual === "activo" ? "inactivo" : "activo";
  if (!confirm(`${novoEstado === "activo" ? "Activar" : "Desactivar"} este aluno?`)) return;
  try {
    await updateDoc(doc(db, "alunos", id), { estado: novoEstado });
    await carregarAlunos();
    actualizarDashboard();
  } catch (err) {
    alert("Erro ao actualizar estado.");
  }
}

// ──────────────────────────────────────────────
// Editar aluno (simplificado)
// ──────────────────────────────────────────────
function editarAluno(id) {
  const aluno = todosAlunos.find(a => a.id === id);
  if (!aluno) return;
  document.getElementById("a-nome").value = aluno.nome || "";
  document.getElementById("a-email").value = aluno.email || "";
  document.getElementById("a-telefone").value = aluno.telefone || "";
  document.getElementById("modal-aluno").classList.add("ativo");
}

// ──────────────────────────────────────────────
// Apagar pagamento
// ──────────────────────────────────────────────
async function apagarPagamento(id) {
  if (!confirm("Apagar este pagamento? Esta acção não pode ser desfeita.")) return;
  try {
    await deleteDoc(doc(db, "pagamentos", id));
    await carregarPagamentos();
    actualizarDashboard();
  } catch (err) {
    alert("Erro ao apagar pagamento.");
  }
}
async function confirmarInscricao(id) {

    const ref = doc(db,"inscricoes",id);

    const snap = await getDoc(ref);

    const dados = snap.data();

    const uid = dados.alunoUid;

    await setDoc(doc(db,"alunos",uid),{

        nome:dados.nome,
        email:dados.email,
        telefone:dados.telefone,

        estado:"activo",

        inscricao:{
            curso:dados.curso,
            nivel:dados.nivel,
            turma:dados.turma || "",
            dataInicio:new Date().toLocaleDateString("pt-MZ"),
            mensalidade:800
        },

        criadoEm:serverTimestamp()

    });

    await deleteDoc(ref);

    await carregarInscricoes();
    await carregarAlunos();

    alert("Inscrição confirmada com sucesso.");

}
async function removerInscricao(id){

    if(!confirm("Deseja remover esta inscrição?"))
        return;

    try{

        await deleteDoc(doc(db,"inscricoes",id));

        await carregarInscricoes();

    }

    catch(err){

        console.error(err);

    }

}
// ──────────────────────────────────────────────
// Exportar alunos para CSV
// ──────────────────────────────────────────────
function exportarCSV() {
  const cabecalho = ["Nome","Email","Telefone","Curso","Nível","Estado","Data de Inscrição"];
  const linhas = todosAlunos.map(a => [
    a.nome || "",
    a.email || "",
    a.telefone || "",
    a.inscricao?.curso || "",
    a.inscricao?.nivel || "",
    a.estado || "",
    formatarData(a.criadoEm)
  ]);
  descarregarCSV("alunos_cctc.csv", [cabecalho, ...linhas]);
}

function exportarPagamentos() {
  const cabecalho = ["Aluno","Mês","Valor (MT)","Método","Data"];
  const linhas = todosPagamentos.map(p => [
    p.alunoNome || "",
    p.mes || "",
    p.valor || "",
    p.metodo || "",
    formatarData(p.criadoEm)
  ]);
  descarregarCSV("pagamentos_cctc.csv", [cabecalho, ...linhas]);
}

function descarregarCSV(nome, linhas) {
  const conteudo = linhas.map(l => l.map(c => `"${c}"`).join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + conteudo], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = nome; a.click();
  URL.revokeObjectURL(url);
}

// ──────────────────────────────────────────────
// Formatar timestamp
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
window.salvarAluno = salvarAluno;
window.registarPagamento = registarPagamento;
window.filtrarAlunos = filtrarAlunos;
window.filtrarPagamentos = () => {};
window.toggleEstadoAluno = toggleEstadoAluno;
window.editarAluno = editarAluno;
window.apagarPagamento = apagarPagamento;
window.exportarCSV = exportarCSV;
window.exportarPagamentos = exportarPagamentos;
window.enviarMensagem = () => alert("Integrar com Firebase para enviar notificações.");
window.abrirModalCurso = () => alert("Modal de curso — adicionar conforme necessário.");
window.abrirModalInscricao = () => alert("Modal de inscrição — adicionar conforme necessário.");
window.confirmarInscricao = confirmarInscricao;
window.removerInscricao = removerInscricao;
window.sair = async function () {
    await auth.signOut();
    window.location.href = "login.html";
};