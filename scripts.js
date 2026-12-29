/* =====================================================================
   SCRIPTS.JS — Lógica do catálogo público HM Phone (integrado ao Supabase)
   Os dados e a sincronização ficam em catalog-store.js (HMStore).
   ===================================================================== */
(function () {
  "use strict";

  var esc = HMStore.esc;
  var ICONS = HMStore.ICONS;
  var WA_ICON = HMStore.WA_ICON;
  var pendingWhatsAppUrl = "";
  var leadModal = document.getElementById("leadModal");
  var leadForm = document.getElementById("leadCaptureForm");

  function openLeadCapture(url, interest, source) {
    pendingWhatsAppUrl = url;
    document.getElementById("leadInterest").value = interest || "";
    document.getElementById("leadSource").value = source || "site";
    leadModal.hidden = false;
    document.getElementById("leadName").focus();
  }

  function closeLeadCapture() {
    leadModal.hidden = true;
  }

  document.getElementById("leadModalClose").addEventListener("click", closeLeadCapture);
  leadModal.addEventListener("click", function (ev) {
    if (ev.target === leadModal) closeLeadCapture();
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && !leadModal.hidden) closeLeadCapture();
  });

  leadForm.addEventListener("submit", async function (ev) {
    ev.preventDefault();
    var submit = document.getElementById("leadSubmit");
    submit.disabled = true;
    submit.textContent = "Salvando contato…";
    try {
      await HMStore.createLead({
        name: document.getElementById("leadName").value,
        phone: document.getElementById("leadPhone").value,
        interest: document.getElementById("leadInterest").value,
        source: document.getElementById("leadSource").value
      });
      closeLeadCapture();
      leadForm.reset();
      window.open(pendingWhatsAppUrl, "_blank", "noopener");
    } catch (err) {
      window.alert(err.message || "Não foi possível registrar seu contato.");
    } finally {
      submit.disabled = false;
      submit.textContent = "Salvar contato e continuar no WhatsApp";
    }
  });

  document.addEventListener("click", function (ev) {
    var link = ev.target.closest("[data-wa], .card > a[href*='wa.me']");
    if (!link || ev.defaultPrevented) return;
    ev.preventDefault();
    var message = link.getAttribute("data-wa") || "";
    var interest = link.closest(".card") ? link.closest(".card").querySelector("h3").textContent : message;
    openLeadCapture(link.href, interest, link.closest(".card") ? "catalogo" : "whatsapp");
  });

  function waLink(msg) {
    return HMStore.waLink(msg);
  }

  function refreshStaticWhatsAppLinks() {
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      a.href = waLink(a.getAttribute("data-wa"));
    });
  }

  /* ---------- Oferta do dia ---------- */
  function renderOffer() {
    var state = HMStore.getState();
    document.getElementById("offerTitle").textContent = state.oferta.titulo;
    document.getElementById("offerText").textContent = state.oferta.texto;
    document.getElementById("offerCta").href = waLink(
      'Olá, HM Phone! Vi a oferta do dia na página: "' + state.oferta.titulo + '". Quero garantir essa condição. Podem me passar os detalhes?'
    );
  }

  /* ---------- Catálogo: filtros, busca e cards ---------- */
  var CATEGORIES = ["Todos"].concat(HMStore.CATEGORIES);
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
    var state = HMStore.getState();
    var q = document.getElementById("searchInput").value.trim().toLowerCase();
    var grid = document.getElementById("productGrid");
    grid.innerHTML = "";
    var visible = 0;

    state.produtos.forEach(function (p) {
      if (p.oculto) return;
      if (activeCategory !== "Todos" && p.categoria !== activeCategory) return;

      var hay = [p.nome, p.categoria, p.detalhe, p.armazenamento, p.cor, p.selo].join(" ").toLowerCase();
      if (q && hay.indexOf(q) === -1) return;

      visible++;
      var out = Boolean(p.esgotado);
      var card = document.createElement("article");
      card.className = "card" + (out ? " is-out" : "");

      var tagClass = out ? "card-tag out" : (p.selo === "Seminovo" ? "card-tag semi" : "card-tag");
      var tagText = out ? "Esgotado no momento" : (p.selo || "Disponível");

      var specs = HMStore.formatSpecs(p);
      var specsText = specs.length ? " (" + specs.join(" · ") + ")" : "";
      var msg = out
        ? "Olá, HM Phone! Vi que o " + p.nome + specsText + " está esgotado na página. Podem me avisar quando chegar de novo?"
        : "Olá, HM Phone! Tenho interesse no " + p.nome + " (" + p.categoria + ")" + specsText + ". Podem me passar " + (p.preco ? "disponibilidade e condições?" : "preço, cores/armazenamento e estoque?");

      var hasImg = Boolean(p.imagem);
      var visualContent = hasImg
        ? '<img src="' + esc(p.imagem) + '" alt="' + esc(p.nome) + '" loading="lazy" />'
        : (ICONS[p.categoria] || ICONS["Acessórios"]);

      var specsHtml = specs.length
        ? '<div class="card-specs">' + specs.map(function (sp) { return '<span class="card-spec">' + esc(sp) + "</span>"; }).join("") + "</div>"
        : "";

      var priceHtml = p.preco
        ? '<p class="card-price">' + esc(p.preco) + "<span>Condição sujeita à disponibilidade na loja</span></p>"
        : '<p class="card-price">Consultar preço e estoque<span>Resposta direto no WhatsApp da loja</span></p>';

      card.innerHTML =
        '<div class="card-visual' + (hasImg ? " has-img" : "") + '"><span class="' + tagClass + '">' + esc(tagText) + "</span>" + visualContent + "</div>" +
        '<div class="card-body"><small>' + esc(p.categoria) + "</small><h3>" + esc(p.nome) + "</h3>" +
        (p.detalhe ? "<p>" + esc(p.detalhe) + "</p>" : "<p></p>") +
        specsHtml +
        priceHtml +
        "</div>" +
        '<a class="btn ' + (out ? "btn-ghost" : "btn-wa") + ' btn-sm" target="_blank" rel="noopener" href="' + waLink(msg) + '">' +
        WA_ICON + (out ? "Avise-me quando chegar" : "Consultar no WhatsApp") + "</a>";

      if (hasImg) {
        var imgEl = card.querySelector(".card-visual img");
        if (imgEl) {
          imgEl.addEventListener("error", function () {
            var vis = card.querySelector(".card-visual");
            vis.classList.remove("has-img");
            imgEl.remove();
            vis.insertAdjacentHTML("beforeend", ICONS[p.categoria] || ICONS["Acessórios"]);
          });
        }
      }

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
    openLeadCapture(waLink(upgradeMessage()), "Upgrade com troca", "upgrade");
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
    openLeadCapture(waLink(repairMessage()), "Assistência técnica", "assistencia");
  });

  /* ---------- Sincronização com Supabase e entre abas ---------- */
  function refreshAllViews() {
    refreshStaticWhatsAppLinks();
    renderOffer();
    renderProducts();
  }

  async function syncCloud() {
    try {
      await HMStore.syncFromCloud();
      refreshAllViews();
    } catch (err) {
      if (window.console && console.warn) {
        console.warn("[HMStore] Usando cache local:", err.message);
      }
    }
  }

  window.addEventListener("storage", function (ev) {
    if (ev.key === HMStore.STORAGE_KEY) {
      refreshAllViews();
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) {
      syncCloud();
    }
  });

  /* ---------- Início ---------- */
  renderFilters();
  refreshAllViews();
  refreshUpgrade();
  refreshRepair();
  syncCloud();
})();
