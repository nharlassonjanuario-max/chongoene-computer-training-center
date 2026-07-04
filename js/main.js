// ============================================================
// main.js — Scripts do index.html (página principal)
// Chongoene Computer Training Center
// ============================================================

// ──────────────────────────────────────────────
// Menu lateral (sidebar mobile)
// ──────────────────────────────────────────────
const btnMenu = document.getElementById("btn-menu");
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");

function abrirMenu() {
  sidebar?.classList.add("aberta");
  overlay?.classList.add("ativo");
  document.body.style.overflow = "hidden";
}

function fecharMenu() {
  sidebar?.classList.remove("aberta");
  overlay?.classList.remove("ativo");
  document.body.style.overflow = "";
}

btnMenu?.addEventListener("click", () => {
  sidebar?.classList.contains("aberta") ? fecharMenu() : abrirMenu();
});

overlay?.addEventListener("click", fecharMenu);

// Fechar com tecla ESC
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") fecharMenu();
});

// ──────────────────────────────────────────────
// Navegação suave com link activo
// ──────────────────────────────────────────────
const navLinks = document.querySelectorAll(".nav-link[href^='#']");

navLinks.forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const alvo = document.querySelector(link.getAttribute("href"));
    if (alvo) {
      alvo.scrollIntoView({ behavior: "smooth", block: "start" });
      fecharMenu();
    }
  });
});

// Actualizar link activo ao fazer scroll
const seccoes = document.querySelectorAll("section[id]");

function actualizarNavActivo() {
  let actual = "";
  seccoes.forEach(s => {
    if (window.scrollY >= s.offsetTop - 100) {
      actual = s.id;
    }
  });
  navLinks.forEach(link => {
    link.classList.toggle("ativo", link.getAttribute("href") === "#" + actual);
  });
}

window.addEventListener("scroll", actualizarNavActivo, { passive: true });

// ──────────────────────────────────────────────
// Validação e envio do formulário de inscrição
// ──────────────────────────────────────────────
const formInscricao = document.getElementById("form-inscricao");

if (formInscricao) {
  formInscricao.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nome = document.getElementById("f-nome")?.value?.trim();
    const telefone = document.getElementById("f-telefone")?.value?.trim();
    const curso = document.getElementById("f-curso")?.value;
    const turma = document.getElementById("f-turma")?.value;
    const msgEl = document.getElementById("f-msg");

    if (!nome || !telefone || !curso) {
      mostrarMsgForm(msgEl, "Preencha pelo menos nome, telefone e curso.", "erro");
      return;
    }

    if (!/^8[2-7]\d{7}$/.test(telefone.replace(/\s/g, ""))) {
      mostrarMsgForm(msgEl, " Número de telefone inválido.", "erro");
      return;
    }

    // Tentar guardar no Firebase se disponível
    try {
      const { db } = await import("./firebase.js");
      const { addDoc, collection, serverTimestamp } = await import(
        "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"
      );
      await addDoc(collection(db, "pedidos_inscricao"), {
        nome, telefone,
        email: document.getElementById("f-email")?.value?.trim() || "",
        curso, turma,
        mensagem: document.getElementById("f-mensagem")?.value?.trim() || "",
        estado: "pendente",
        criadoEm: serverTimestamp(),
      });
      mostrarMsgForm(msgEl, "Inscrição enviada com sucesso! Entraremos em contacto em breve.", "sucesso");
      formInscricao.reset();
    } catch (err) {
      console.warn("Firebase indisponível, a enviar WhatsApp:", err);
      // Fallback: abrir WhatsApp com os dados
      const msg = encodeURIComponent(
        `*Nova Inscrição — CCTC*\n\n` +
        `Nome: ${nome}\nTelefone: ${telefone}\nCurso: ${curso}\nTurma: ${turma}`
      );
      window.open(`https://wa.me/258870569900?text=${msg}`, "_blank");
      mostrarMsgForm(msgEl, "A abrir WhatsApp com os seus dados. Aguarde o nosso contacto!", "sucesso");
    }
  });
}

function mostrarMsgForm(el, texto, tipo) {
  if (!el) return;
  el.textContent = texto;
  el.style.display = "block";
  el.style.background = tipo === "erro" ? "#fff5f5" : "#f0fff4";
  el.style.color = tipo === "erro" ? "#dc2626" : "#15803d";
  el.style.border = `1px solid ${tipo === "erro" ? "#fecaca" : "#9ae6b4"}`;
  el.style.padding = "12px 16px";
  el.style.borderRadius = "8px";
  el.style.marginTop = "12px";
  el.style.fontSize = "13px";
  el.style.fontWeight = "600";
  if (tipo === "sucesso") {
    setTimeout(() => { el.style.display = "none"; }, 5000);
  }
}

// ──────────────────────────────────────────────
// Animações de entrada ao fazer scroll
// ──────────────────────────────────────────────
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visivel");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll(".animar").forEach(el => observer.observe(el));
}

// ──────────────────────────────────────────────
// Botão de WhatsApp flutuante — comportamento
// ──────────────────────────────────────────────
const btnWhatsapp = document.getElementById("btn-whatsapp");
if (btnWhatsapp) {
  window.addEventListener("scroll", () => {
    btnWhatsapp.style.opacity = window.scrollY > 200 ? "1" : "0.7";
  }, { passive: true });
}