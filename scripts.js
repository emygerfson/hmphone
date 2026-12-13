/* =====================================================================
   CONFIG — PERSONALIZE AQUI (é só trocar os valores abaixo)
   ---------------------------------------------------------------------
   whatsapp : número OFICIAL da loja, só dígitos com DDI+DDD.
              Hoje está um número de EXEMPLO (demonstração).
              Troque por ex.: "5511995443396" quando o dono confirmar.
   oferta   : título e texto da faixa "Oferta do dia" (a dos stories).
   produtos : linhas exemplificativas do catálogo. Sem preço de
              propósito: o cliente consulta preço e estoque no WhatsApp.
   ===================================================================== */
var CONFIG = {
  whatsapp: "5511999999999", // <-- TROCAR pelo WhatsApp oficial da HM Phone
  oferta: {
    titulo: "Desconto especial de hoje na HM Phone",
    texto: "A promoção que aparece nos stories do Instagram, direto aqui: chame no WhatsApp e garanta a condição do dia antes que acabe."
  },
  produtos: [
    { id:"iphone-pro",    categoria:"iPhones",     nome:"iPhone linha Pro",            detalhe:"O topo de linha, novo lacrado com nota fiscal. Consulte cores e armazenamento.", selo:"Novo lacrado" },
    { id:"iphone-atual",  categoria:"iPhones",     nome:"iPhone linha atual",          detalhe:"O modelo do momento para quem quer sair do antigo sem ir ao Pro.", selo:"Novo lacrado" },
    { id:"iphone-entrada",categoria:"iPhones",     nome:"iPhone custo-benefício",      detalhe:"Para o primeiro iPhone ou para presentear, com garantia e procedência.", selo:"Novo lacrado" },
    { id:"semi-premium",  categoria:"Seminovos",   nome:"iPhone seminovo premium",     detalhe:"Revisado, bateria conferida e procedência conhecida. Estoque gira rápido.", selo:"Seminovo" },
    { id:"semi-entrada",  categoria:"Seminovos",   nome:"iPhone seminovo de entrada",  detalhe:"O caminho mais em conta para entrar no mundo Apple com segurança.", selo:"Seminovo" },
    { id:"macbook-air",   categoria:"MacBook",     nome:"MacBook Air",                 detalhe:"Leve para estudar e trabalhar, com a bateria que dura o dia todo.", selo:"Novo lacrado" },
    { id:"macbook-pro",   categoria:"MacBook",     nome:"MacBook Pro",                 detalhe:"Potência para edição, design e trabalho pesado.", selo:"Novo lacrado" },
    { id:"watch-series",  categoria:"Apple Watch", nome:"Apple Watch (linha principal)", detalhe:"Saúde, treino e notificações no pulso. Consulte tamanhos e pulseiras.", selo:"Novo lacrado" },
    { id:"watch-ultra",   categoria:"Apple Watch", nome:"Apple Watch Ultra / SE",      detalhe:"Do esportivo ao custo-benefício: a loja indica o ideal para você.", selo:"Novo lacrado" },
    { id:"ipad",          categoria:"iPad",        nome:"iPad",                        detalhe:"Para estudo, trabalho e entretenimento da família inteira.", selo:"Novo lacrado" },
    { id:"ipad-air-pro",  categoria:"iPad",        nome:"iPad Air / Pro",              detalhe:"Tela e desempenho de outro nível para quem cria e produz.", selo:"Novo lacrado" },
    { id:"airpods",       categoria:"AirPods",     nome:"AirPods",                     detalhe:"Som sem fio para o dia a dia, direto da caixa lacrada.", selo:"Novo lacrado" },
    { id:"airpods-pro",   categoria:"AirPods",     nome:"AirPods Pro",                 detalhe:"Cancelamento de ruído para focar no que importa.", selo:"Novo lacrado" },
    { id:"airtag",        categoria:"Acessórios",  nome:"AirTag",                      detalhe:"Encontre chaves, mochila e mala pelo celular.", selo:"Novo lacrado" },
    { id:"acessorios",    categoria:"Acessórios",  nome:"Capas, películas e carregadores", detalhe:"Proteção e carga rápida para sair da loja com o kit completo.", selo:"Na loja" }
  ]
};

/* ---------- Ícones por categoria (SVG simples, sem logotipo) ---------- */
var ICONS = {
  "iPhones": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M10.5 5h3"/></svg>',
  "Seminovos": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="m9.8 12.2 1.7 1.7 3-3.2"/></svg>',
  "MacBook": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4.5" width="14" height="10.5" rx="1.6"/><path d="M3 19.5h18l-1.6-2.5H4.6L3 19.5Z"/></svg>',
  "Apple Watch": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><rect x="7" y="6.5" width="10" height="11" rx="3"/><path d="M10 6.5 10.6 2.8h2.8L14 6.5M10 17.5l.6 3.7h2.8l.6-3.7M12 9.5V12l1.8 1.2"/></svg>',
  "iPad": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><rect x="4.5" y="3" width="15" height="18" rx="2.2"/><path d="M10.8 18.2h2.4"/></svg>',
  "AirPods": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4a3 3 0 0 1 3 3v6.5a2.5 2.5 0 1 1-5 0V9a5 5 0 0 1 2-5Z"/><path d="M17 4a3 3 0 0 0-3 3v6.5a2.5 2.5 0 1 0 5 0V9a5 5 0 0 0-2-5Z"/></svg>',
  "Acessórios": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/></svg>'
};
var WA_ICON = '<svg class="wa-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3Z"/></svg>';

/* ---------- Estado da demonstração (área do dono) ---------- */
var STORE_KEY = "hmphone_proposta_demo_v1";
var state = { oferta: null, esgotados: [] };
try {
  var saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
  if (saved && typeof saved === "object") state = saved;
} catch (e) { /* sem armazenamento: segue com o padrão */ }
if (!state.oferta) state.oferta = { titulo: CONFIG.oferta.titulo, texto: CONFIG.oferta.texto };
if (!Array.isArray(state.esgotados)) state.esgotados = [];

function waLink(msg) {
  return "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(msg);
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c];
  });
}

/* Links genéricos de WhatsApp (data-wa) */
document.querySelectorAll("[data-wa]").forEach(function (a) {
  a.href = waLink(a.getAttribute("data-wa"));
});

/* ---------- Oferta do dia ---------- */
function renderOffer() {
  document.getElementById("offerTitle").textContent = state.oferta.titulo;
  document.getElementById("offerText").textContent = state.oferta.texto;
  document.getElementById("offerCta").href = waLink(
    "Olá, HM Phone! Vi a oferta do dia na página: \"" + state.oferta.titulo + "\". Quero garantir essa condição. Podem me passar os detalhes?"
  );
}

/* ---------- Catálogo: filtros, busca e cards ---------- */
var CATEGORIES = ["Todos", "iPhones", "Seminovos", "MacBook", "Apple Watch", "iPad", "AirPods", "Acessórios"];
var activeCategory = "Todos";

function renderFilters() {
  var box = document.getElementById("filters");
  box.innerHTML = "";
  CATEGORIES.forEach(function (cat) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.textContent = cat;
    b.setAttribute("aria-pressed", cat === activeCategory ? "true" : "false");
    b.addEventListener("click", function () {
      activeCategory = cat;
      renderFilters();
      renderProducts();
    });
    box.appendChild(b);
  });
}

function renderProducts() {
  var q = document.getElementById("searchInput").value.trim().toLowerCase();
  var grid = document.getElementById("productGrid");
  grid.innerHTML = "";
  var visible = 0;
  CONFIG.produtos.forEach(function (p) {
    if (activeCategory !== "Todos" && p.categoria !== activeCategory) return;
    var hay = (p.nome + " " + p.categoria + " " + p.detalhe).toLowerCase();
    if (q && hay.indexOf(q) === -1) return;
    visible++;
    var out = state.esgotados.indexOf(p.id) !== -1;
    var card = document.createElement("article");
    card.className = "card" + (out ? " is-out" : "");
    var tagClass = out ? "card-tag out" : (p.selo === "Seminovo" ? "card-tag semi" : "card-tag");
    var tagText = out ? "Esgotado no momento" : p.selo;
    var msg = out
      ? "Olá, HM Phone! Vi que o " + p.nome + " está esgotado na página. Podem me avisar quando chegar de novo?"
      : "Olá, HM Phone! Tenho interesse no " + p.nome + " (" + p.categoria + "). Podem me passar preço, cores/armazenamento e estoque?";
    card.innerHTML =
      '<div class="card-visual"><span class="' + tagClass + '">' + esc(tagText) + "</span>" + (ICONS[p.categoria] || ICONS["Acessórios"]) + "</div>" +
      '<div class="card-body"><small>' + esc(p.categoria) + "</small><h3>" + esc(p.nome) + "</h3><p>" + esc(p.detalhe) + "</p>" +
      '<p class="card-price">Consultar preço e estoque<span>Resposta direto no WhatsApp da loja</span></p></div>' +
      '<a class="btn ' + (out ? "btn-ghost" : "btn-wa") + ' btn-sm" target="_blank" rel="noopener" href="' + waLink(msg) + '">' +
      WA_ICON + (out ? "Avise-me quando chegar" : "Consultar no WhatsApp") + "</a>";
    grid.appendChild(card);
  });
  document.getElementById("emptyState").classList.toggle("show", visible === 0);
}
document.getElementById("searchInput").addEventListener("input", renderProducts);

/* ---------- Pills de seleção única ---------- */
function pillGroup(id) {
  var box = document.getElementById(id);
  box.addEventListener("click", function (ev) {
    var btn = ev.target.closest(".pill");
    if (!btn) return;
    box.querySelectorAll(".pill").forEach(function (p) { p.setAttribute("aria-pressed", "false"); });
    btn.setAttribute("aria-pressed", "true");
    box.dispatchEvent(new Event("change", { bubbles: true }));
  });
  return function () {
    var sel = box.querySelector('.pill[aria-pressed="true"]');
    return sel ? sel.textContent.trim() : "";
  };
}

/* ---------- Simulador de upgrade ---------- */
var getCondition = pillGroup("upCondition");
function upgradeMessage() {
  return "Olá, HM Phone! Quero simular um upgrade com troca.\n" +
    "• Meu aparelho atual: " + document.getElementById("upCurrent").value + " (" + document.getElementById("upStorage").value + ")\n" +
    "• Saúde da bateria: " + document.getElementById("upBattery").value + "%\n" +
    "• Estado: " + getCondition() + "\n" +
    "• Modelo que eu quero: " + document.getElementById("upDesired").value + "\n" +
    "Podem avaliar e me passar uma proposta? Sei que o valor final depende da avaliação presencial.";
}
function refreshUpgrade() {
  document.getElementById("upBatteryOut").textContent = document.getElementById("upBattery").value + "%";
  document.getElementById("upPreview").textContent = upgradeMessage();
}
["upCurrent", "upStorage", "upDesired", "upBattery"].forEach(function (id) {
  document.getElementById(id).addEventListener("input", refreshUpgrade);
  document.getElementById(id).addEventListener("change", refreshUpgrade);
});
document.getElementById("upCondition").addEventListener("change", refreshUpgrade);
document.getElementById("upgradeForm").addEventListener("submit", function (ev) {
  ev.preventDefault();
  window.open(waLink(upgradeMessage()), "_blank", "noopener");
});

/* ---------- Assistência técnica ---------- */
var getProblem = pillGroup("repairProblem");
function repairMessage() {
  var model = document.getElementById("repairModel").value.trim() || "(modelo a informar)";
  var notes = document.getElementById("repairNotes").value.trim();
  var msg = "Olá, HM Phone! Preciso de orçamento da assistência técnica.\n" +
    "• Problema: " + getProblem() + "\n" +
    "• Aparelho: " + model + "\n" +
    "• Urgência: " + document.getElementById("repairUrgency").value;
  if (notes) msg += "\n• Detalhes: " + notes;
  msg += "\nPodem me passar o orçamento e os próximos passos?";
  return msg;
}
function refreshRepair() {
  document.getElementById("repairPreview").textContent = repairMessage();
}
["repairModel", "repairUrgency", "repairNotes"].forEach(function (id) {
  document.getElementById(id).addEventListener("input", refreshRepair);
  document.getElementById(id).addEventListener("change", refreshRepair);
});
document.getElementById("repairProblem").addEventListener("change", refreshRepair);
document.getElementById("repairForm").addEventListener("submit", function (ev) {
  ev.preventDefault();
  window.open(waLink(repairMessage()), "_blank", "noopener");
});

/* ---------- Área do dono (demonstração, senha 1234) ---------- */
var ownerMsg = document.getElementById("ownerMsg");
function setOwnerMsg(text, kind) {
  ownerMsg.textContent = text;
  ownerMsg.className = "owner-msg " + kind;
}
function buildSoldoutList() {
  var list = document.getElementById("soldoutList");
  list.innerHTML = "";
  CONFIG.produtos.forEach(function (p) {
    var label = document.createElement("label");
    var cb = document.createElement("input");
    cb.type = "checkbox";
    cb.value = p.id;
    cb.setAttribute("aria-label", "Marcar " + p.nome + " como esgotado");
    cb.checked = state.esgotados.indexOf(p.id) !== -1;
    label.appendChild(cb);
    label.appendChild(document.createTextNode(p.nome));
    var span = document.createElement("span");
    span.textContent = p.categoria;
    label.appendChild(span);
    list.appendChild(label);
  });
}
document.getElementById("ownerLogin").addEventListener("submit", function (ev) {
  ev.preventDefault();
  var pass = document.getElementById("ownerPass").value.trim();
  if (pass !== "1234") {
    setOwnerMsg("Senha incorreta. Na demonstração, a senha é 1234.", "err");
    return;
  }
  document.getElementById("editOfferTitle").value = state.oferta.titulo;
  document.getElementById("editOfferText").value = state.oferta.texto;
  buildSoldoutList();
  document.getElementById("ownerPanel").classList.add("show");
  document.getElementById("ownerLogin").style.display = "none";
  setOwnerMsg("Você entrou na área do dono (demonstração). Faça as alterações e clique em salvar.", "ok");
});
document.getElementById("ownerSave").addEventListener("click", function () {
  var titulo = document.getElementById("editOfferTitle").value.trim();
  var texto = document.getElementById("editOfferText").value.trim();
  if (titulo) state.oferta.titulo = titulo;
  if (texto) state.oferta.texto = texto;
  state.esgotados = Array.prototype.slice
    .call(document.querySelectorAll("#soldoutList input:checked"))
    .map(function (cb) { return cb.value; });
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* segue sem salvar */ }
  renderOffer();
  renderProducts();
  setOwnerMsg("Alterações salvas nesta demonstração. Role até a oferta e o catálogo para ver o resultado.", "ok");
});
document.getElementById("ownerReset").addEventListener("click", function () {
  state = { oferta: { titulo: CONFIG.oferta.titulo, texto: CONFIG.oferta.texto }, esgotados: [] };
  try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ok */ }
  document.getElementById("editOfferTitle").value = state.oferta.titulo;
  document.getElementById("editOfferText").value = state.oferta.texto;
  buildSoldoutList();
  renderOffer();
  renderProducts();
  setOwnerMsg("Demonstração restaurada para o padrão.", "ok");
});

/* ---------- Início ---------- */
function syncBarHeight() {
  var bar = document.getElementById("proposalBar");
  document.documentElement.style.setProperty("--bar-h", bar.offsetHeight + "px");
}
syncBarHeight();
window.addEventListener("resize", syncBarHeight);
renderOffer();
renderFilters();
renderProducts();
refreshUpgrade();
refreshRepair();
