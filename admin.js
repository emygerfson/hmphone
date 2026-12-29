/* =====================================================================
   ADMIN.JS — Painel administrativo HM Phone conectado ao Supabase
   ===================================================================== */
(function () {
  "use strict";

  var esc = HMStore.esc;
  var editingId = "";
  var isUploadingImage = false;
  var toastTimer = null;
  var dashboardLeads = [];
  var dashboardSales = [];

  var els = {
    cloudStatusBadge: document.getElementById("cloudStatusBadge"),
    adminUserEmail: document.getElementById("adminUserEmail"),
    setupBanner: document.getElementById("setupBanner"),
    setupBannerText: document.getElementById("setupBannerText"),
    loginView: document.getElementById("adminLoginView"),
    loginForm: document.getElementById("adminLoginForm"),
    loginEmail: document.getElementById("loginEmail"),
    loginPassword: document.getElementById("loginPassword"),
    btnLoginSubmit: document.getElementById("btnLoginSubmit"),
    loginError: document.getElementById("loginError"),
    dashboard: document.getElementById("adminDashboard"),
    btnLogout: document.getElementById("btnLogout"),
    btnRefreshCloud: document.getElementById("btnRefreshCloud"),
    btnNewProduct: document.getElementById("btnNewProduct"),
    dashboardPeriod: document.getElementById("dashboardPeriod"),
    btnRefreshDashboard: document.getElementById("btnRefreshDashboard"),
    dashRevenue: document.getElementById("dashRevenue"),
    dashProfit: document.getElementById("dashProfit"),
    dashLeads: document.getElementById("dashLeads"),
    dashConversion: document.getElementById("dashConversion"),
    dashPhones: document.getElementById("dashPhones"),
    dashAccessories: document.getElementById("dashAccessories"),
    dashTicket: document.getElementById("dashTicket"),
    dashMargin: document.getElementById("dashMargin"),
    businessHealthText: document.getElementById("businessHealthText"),
    healthMeterFill: document.getElementById("healthMeterFill"),
    categoryBars: document.getElementById("categoryBars"),
    leadSearch: document.getElementById("leadSearch"),
    leadStatusFilter: document.getElementById("leadStatusFilter"),
    leadList: document.getElementById("leadList"),
    leadEmpty: document.getElementById("leadEmpty"),
    btnRefreshLeads: document.getElementById("btnRefreshLeads"),
    saleForm: document.getElementById("saleForm"),
    saleDate: document.getElementById("saleDate"),
    saleCategory: document.getElementById("saleCategory"),
    saleItem: document.getElementById("saleItem"),
    saleQuantity: document.getElementById("saleQuantity"),
    salePrice: document.getElementById("salePrice"),
    saleCost: document.getElementById("saleCost"),
    saleNotes: document.getElementById("saleNotes"),
    btnSaveSale: document.getElementById("btnSaveSale"),
    salesList: document.getElementById("salesList"),
    salesEmpty: document.getElementById("salesEmpty"),
    kpiTotal: document.getElementById("kpiTotal"),
    kpiAvail: document.getElementById("kpiAvail"),
    kpiOut: document.getElementById("kpiOut"),
    kpiHidden: document.getElementById("kpiHidden"),
    productForm: document.getElementById("productForm"),
    formHeading: document.getElementById("formHeading"),
    formModePill: document.getElementById("formModePill"),
    prodId: document.getElementById("prodId"),
    prodName: document.getElementById("prodName"),
    prodCategory: document.getElementById("prodCategory"),
    prodBadge: document.getElementById("prodBadge"),
    prodPrice: document.getElementById("prodPrice"),
    prodStorage: document.getElementById("prodStorage"),
    prodColor: document.getElementById("prodColor"),
    prodBattery: document.getElementById("prodBattery"),
    prodDetail: document.getElementById("prodDetail"),
    prodImageUrl: document.getElementById("prodImageUrl"),
    prodImageFile: document.getElementById("prodImageFile"),
    imgDropzone: document.getElementById("imgDropzone"),
    btnPickImage: document.getElementById("btnPickImage"),
    imgUploadStatus: document.getElementById("imgUploadStatus"),
    imgPreviewBox: document.getElementById("imgPreviewBox"),
    btnRemoveImage: document.getElementById("btnRemoveImage"),
    prodOut: document.getElementById("prodOut"),
    prodHidden: document.getElementById("prodHidden"),
    btnSaveProduct: document.getElementById("btnSaveProduct"),
    btnCancelEdit: document.getElementById("btnCancelEdit"),
    admSearch: document.getElementById("admSearch"),
    admCatFilter: document.getElementById("admCatFilter"),
    admStatusFilter: document.getElementById("admStatusFilter"),
    admCountLabel: document.getElementById("admCountLabel"),
    admProductList: document.getElementById("admProductList"),
    admEmpty: document.getElementById("admEmpty"),
    offerSettingsForm: document.getElementById("offerSettingsForm"),
    setOfferTitle: document.getElementById("setOfferTitle"),
    setOfferText: document.getElementById("setOfferText"),
    btnSaveOffer: document.getElementById("btnSaveOffer"),
    storeSettingsForm: document.getElementById("storeSettingsForm"),
    setWhatsapp: document.getElementById("setWhatsapp"),
    waPreviewHelp: document.getElementById("waPreviewHelp"),
    setNewPassword: document.getElementById("setNewPassword"),
    btnSaveStore: document.getElementById("btnSaveStore"),
    btnExportJson: document.getElementById("btnExportJson"),
    importJsonFile: document.getElementById("importJsonFile"),
    btnResetCatalog: document.getElementById("btnResetCatalog"),
    exportCodeBox: document.getElementById("exportCodeBox"),
    btnCopyExport: document.getElementById("btnCopyExport"),
    btnRefreshExport: document.getElementById("btnRefreshExport"),
    toast: document.getElementById("adminToast")
  };

  function showToast(msg, kind) {
    els.toast.textContent = msg;
    els.toast.className = "toast show " + (kind || "ok");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.classList.remove("show");
    }, 3800);
  }

  function setCloudBadge(text, kind) {
    els.cloudStatusBadge.textContent = text;
    els.cloudStatusBadge.className = "admin-badge" + (kind ? " " + kind : "");
  }

  function populateSelects() {
    els.prodCategory.innerHTML = "";
    HMStore.CATEGORIES.forEach(function (cat) {
      var opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      els.prodCategory.appendChild(opt);
    });

    els.prodBadge.innerHTML = "";
    HMStore.BADGES.forEach(function (badge) {
      var opt = document.createElement("option");
      opt.value = badge;
      opt.textContent = badge;
      els.prodBadge.appendChild(opt);
    });

    els.admCatFilter.innerHTML = '<option value="all">Todas as categorias</option>';
    HMStore.CATEGORIES.forEach(function (cat) {
      var opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      els.admCatFilter.appendChild(opt);
    });
  }

  function setUploadStatus(text, kind) {
    els.imgUploadStatus.textContent = text;
    els.imgUploadStatus.className = kind ? "is-" + kind : "";
  }

  function renderImagePreview(overrideSrc) {
    var src = overrideSrc || els.prodImageUrl.value.trim();
    var cat = els.prodCategory.value || "iPhones";
    if (src) {
      els.imgPreviewBox.innerHTML = '<img src="' + esc(src) + '" alt="Prévia do produto" />';
      var img = els.imgPreviewBox.querySelector("img");
      img.addEventListener("error", function () {
        els.imgPreviewBox.innerHTML = HMStore.ICONS[cat] || HMStore.ICONS["Acessórios"];
      });
      els.btnRemoveImage.hidden = false;
    } else {
      els.imgPreviewBox.innerHTML = HMStore.ICONS[cat] || HMStore.ICONS["Acessórios"];
      els.btnRemoveImage.hidden = true;
    }
  }

  function resetProductForm() {
    editingId = "";
    els.prodId.value = "";
    els.productForm.reset();
    els.prodCategory.value = HMStore.CATEGORIES[0];
    els.prodBadge.value = HMStore.BADGES[0];
    els.prodImageUrl.value = "";
    els.prodImageFile.value = "";
    els.formHeading.textContent = "Novo produto";
    els.formModePill.textContent = "Cadastro";
    els.formModePill.classList.remove("is-edit");
    els.btnSaveProduct.textContent = "Cadastrar produto";
    els.btnCancelEdit.hidden = true;
    setUploadStatus("Clique aqui ou arraste uma imagem (JPG, PNG ou WebP)", "");
    renderImagePreview();
    highlightEditingRow();
  }

  function startEditProduct(id) {
    var state = HMStore.getState();
    var found = null;
    for (var i = 0; i < state.produtos.length; i++) {
      if (state.produtos[i].id === id) { found = state.produtos[i]; break; }
    }
    if (!found) return;

    editingId = found.id;
    els.prodId.value = found.id;
    els.prodName.value = found.nome;
    els.prodCategory.value = found.categoria;
    if (HMStore.BADGES.indexOf(found.selo) === -1 && found.selo) {
      var customOpt = document.createElement("option");
      customOpt.value = found.selo;
      customOpt.textContent = found.selo;
      els.prodBadge.appendChild(customOpt);
    }
    els.prodBadge.value = found.selo || HMStore.BADGES[0];
    els.prodPrice.value = found.preco || "";
    els.prodStorage.value = found.armazenamento || "";
    els.prodColor.value = found.cor || "";
    els.prodBattery.value = found.bateria || "";
    els.prodDetail.value = found.detalhe || "";
    els.prodImageUrl.value = found.imagem || "";
    els.prodOut.checked = Boolean(found.esgotado);
    els.prodHidden.checked = Boolean(found.oculto);

    els.formHeading.textContent = "Editar produto";
    els.formModePill.textContent = "Editando";
    els.formModePill.classList.add("is-edit");
    els.btnSaveProduct.textContent = "Salvar alterações";
    els.btnCancelEdit.hidden = false;

    setUploadStatus(
      found.imagem
        ? "Foto atual carregada (clique para trocar por outra do computador)"
        : "Clique aqui ou arraste uma imagem (JPG, PNG ou WebP)",
      found.imagem ? "ok" : ""
    );
    renderImagePreview();
    highlightEditingRow();
    els.productForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
    els.prodName.focus();
  }

  function highlightEditingRow() {
    els.admProductList.querySelectorAll(".adm-item").forEach(function (el) {
      el.classList.toggle("is-editing", el.getAttribute("data-id") === editingId);
    });
  }

  function renderKPIs(state) {
    var total = state.produtos.length;
    var hidden = 0;
    var out = 0;
    var avail = 0;
    state.produtos.forEach(function (p) {
      if (p.oculto) hidden++;
      else if (p.esgotado) out++;
      else avail++;
    });
    els.kpiTotal.textContent = total;
    els.kpiAvail.textContent = avail;
    els.kpiOut.textContent = out;
    els.kpiHidden.textContent = hidden;
  }

  function renderProductList() {
    var state = HMStore.getState();
    renderKPIs(state);

    var q = els.admSearch.value.trim().toLowerCase();
    var catFilter = els.admCatFilter.value;
    var statusFilter = els.admStatusFilter.value;

    var filtered = state.produtos.filter(function (p) {
      if (catFilter !== "all" && p.categoria !== catFilter) return false;
      if (statusFilter === "available" && (p.esgotado || p.oculto)) return false;
      if (statusFilter === "out" && (!p.esgotado || p.oculto)) return false;
      if (statusFilter === "hidden" && !p.oculto) return false;
      if (q) {
        var hay = [p.nome, p.categoria, p.detalhe, p.cor, p.armazenamento, p.selo].join(" ").toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    els.admCountLabel.textContent = filtered.length + (filtered.length === 1 ? " item" : " itens");
    els.admProductList.innerHTML = "";
    els.admEmpty.classList.toggle("show", filtered.length === 0);

    var totalCount = state.produtos.length;

    filtered.forEach(function (p) {
      var globalIndex = -1;
      for (var i = 0; i < totalCount; i++) {
        if (state.produtos[i].id === p.id) { globalIndex = i; break; }
      }

      var item = document.createElement("article");
      item.className = "adm-item" + (p.oculto ? " is-hidden" : "") + (p.id === editingId ? " is-editing" : "");
      item.setAttribute("data-id", p.id);

      var thumbHtml = p.imagem
        ? '<img src="' + esc(p.imagem) + '" alt="' + esc(p.nome) + '" loading="lazy" />'
        : (HMStore.ICONS[p.categoria] || HMStore.ICONS["Acessórios"]);

      var statusBadge = p.oculto
        ? '<span class="pill-tag hid">Oculto</span>'
        : (p.esgotado
          ? '<span class="pill-tag out">Esgotado</span>'
          : '<span class="pill-tag ok">Disponível</span>');

      var specs = HMStore.formatSpecs(p);
      var priceLabel = p.preco ? esc(p.preco) : "Consultar no WhatsApp";

      item.innerHTML =
        '<div class="adm-thumb">' + thumbHtml + "</div>" +
        '<div class="adm-info">' +
          '<div class="adm-badges">' +
            '<span class="pill-tag cat">' + esc(p.categoria) + "</span>" +
            '<span class="pill-tag">' + esc(p.selo) + "</span>" +
            statusBadge +
          "</div>" +
          "<h3>" + esc(p.nome) + "</h3>" +
          (p.detalhe ? '<p class="desc">' + esc(p.detalhe) + "</p>" : "") +
          '<div class="adm-meta">' +
            "<span>" + priceLabel + "</span>" +
            (specs.length ? '<span class="spec">' + esc(specs.join(" · ")) + "</span>" : "") +
          "</div>" +
        "</div>" +
        '<div class="adm-actions">' +
          '<button type="button" class="icon-btn' + (p.esgotado ? " is-active" : "") + '" data-act="toggle-out">' + (p.esgotado ? "Repor" : "Esgotar") + "</button>" +
          '<button type="button" class="icon-btn' + (p.oculto ? " is-hidden-btn" : "") + '" data-act="toggle-hide">' + (p.oculto ? "Exibir" : "Ocultar") + "</button>" +
          '<button type="button" class="icon-btn" data-act="up" title="Mover para cima"' + (globalIndex <= 0 ? " disabled" : "") + ">↑</button>" +
          '<button type="button" class="icon-btn" data-act="down" title="Mover para baixo"' + (globalIndex >= totalCount - 1 ? " disabled" : "") + ">↓</button>" +
          '<button type="button" class="icon-btn" data-act="edit">Editar</button>' +
          '<button type="button" class="icon-btn" data-act="dup">Duplicar</button>' +
          '<button type="button" class="icon-btn danger" data-act="del">Excluir</button>' +
        "</div>";

      var thumbImg = item.querySelector(".adm-thumb img");
      if (thumbImg) {
        thumbImg.addEventListener("error", function () {
          item.querySelector(".adm-thumb").innerHTML = HMStore.ICONS[p.categoria] || HMStore.ICONS["Acessórios"];
        });
      }

      els.admProductList.appendChild(item);
    });
  }

  function refreshSettingsForms() {
    var state = HMStore.getState();
    els.setOfferTitle.value = state.oferta.titulo;
    els.setOfferText.value = state.oferta.texto;
    els.setWhatsapp.value = state.whatsapp;
    updateWaPreview();
    els.exportCodeBox.value = HMStore.exportJSON();
  }

  function money(value) {
    return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function inPeriod(dateValue) {
    var period = els.dashboardPeriod.value;
    if (period === "all") return true;
    var limit = new Date();
    limit.setHours(0, 0, 0, 0);
    limit.setDate(limit.getDate() - Number(period));
    return new Date(String(dateValue).slice(0, 10) + "T00:00:00") >= limit;
  }

  async function loadCRM() {
    if (!HMStore.client) return;
    var leadRes = await HMStore.client.from("leads").select("*").order("created_at", { ascending: false });
    var saleRes = await HMStore.client.from("sales").select("*").order("sold_at", { ascending: false });
    if (leadRes.error) throw new Error(HMStore.translateError ? HMStore.translateError(leadRes.error) : leadRes.error.message);
    if (saleRes.error) throw new Error(HMStore.translateError ? HMStore.translateError(saleRes.error) : saleRes.error.message);
    dashboardLeads = leadRes.data || [];
    dashboardSales = saleRes.data || [];
  }

  function renderDashboard() {
    var sales = dashboardSales.filter(function (sale) { return inPeriod(sale.sold_at); });
    var leads = dashboardLeads.filter(function (lead) { return inPeriod(lead.created_at); });
    var revenue = 0;
    var cost = 0;
    var phones = 0;
    var accessories = 0;
    var categories = {};
    sales.forEach(function (sale) {
      var quantity = Number(sale.quantity || 0);
      revenue += quantity * Number(sale.unit_price || 0);
      cost += quantity * Number(sale.unit_cost || 0);
      var category = String(sale.category || "Outros");
      categories[category] = (categories[category] || 0) + quantity;
      if (/iPhone|celular/i.test(category + " " + sale.item)) phones += quantity;
      if (/acess/i.test(category + " " + sale.item)) accessories += quantity;
    });
    var profit = revenue - cost;
    var margin = revenue ? (profit / revenue) * 100 : 0;
    var soldLeads = leads.filter(function (lead) { return lead.status === "vendido"; }).length;
    var conversion = leads.length ? (soldLeads / leads.length) * 100 : 0;
    els.dashRevenue.textContent = money(revenue);
    els.dashProfit.textContent = money(profit);
    els.dashLeads.textContent = leads.length;
    els.dashConversion.textContent = conversion.toFixed(1).replace(".", ",") + "%";
    els.dashPhones.textContent = phones;
    els.dashAccessories.textContent = accessories;
    els.dashTicket.textContent = money(sales.length ? revenue / sales.reduce(function (n, sale) { return n + Number(sale.quantity || 0); }, 0) : 0);
    els.dashMargin.textContent = margin.toFixed(1).replace(".", ",") + "%";

    var health = 50;
    var healthMessage = "Cadastre vendas e custos para acompanhar a saúde financeira.";
    if (sales.length) {
      health = Math.max(10, Math.min(100, 50 + margin / 2 + (conversion - 10)));
      healthMessage = margin >= 25
        ? "Negócio saudável no período: margem positiva e vendas acima do custo."
        : margin > 0
          ? "Negócio operando com lucro, mas há espaço para melhorar margem e conversão."
          : "Atenção: o custo está igual ou acima do faturamento no período.";
    }
    els.businessHealthText.textContent = healthMessage;
    els.healthMeterFill.style.width = health + "%";

    var categoryEntries = Object.keys(categories).sort(function (a, b) { return categories[b] - categories[a]; });
    var maxCategory = categoryEntries.length ? categories[categoryEntries[0]] : 1;
    els.categoryBars.innerHTML = categoryEntries.length
      ? categoryEntries.map(function (category) {
          var width = Math.max(4, (categories[category] / maxCategory) * 100);
          return '<div class="category-bar-row"><span>' + esc(category) + '</span><div class="category-bar-track"><div class="category-bar-fill" style="width:' + width + '%"></div></div><b>' + categories[category] + '</b></div>';
        }).join("")
      : '<p>Nenhuma venda no período.</p>';

    renderLeads();
    renderSales();
  }

  function renderLeads() {
    var query = els.leadSearch.value.trim().toLowerCase();
    var status = els.leadStatusFilter.value;
    var filtered = dashboardLeads.filter(function (lead) {
      if (status !== "all" && lead.status !== status) return false;
      var hay = [lead.name, lead.phone, lead.interest, lead.notes].join(" ").toLowerCase();
      return !query || hay.indexOf(query) !== -1;
    });
    els.leadEmpty.classList.toggle("show", filtered.length === 0);
    els.leadList.innerHTML = filtered.map(function (lead) {
      var date = lead.created_at ? new Date(lead.created_at).toLocaleDateString("pt-BR") : "";
      return '<article class="crm-card"><div><h3>' + esc(lead.name) + '</h3><p>' + esc(lead.interest || "Sem interesse informado") + '</p><div class="crm-meta"><span>' + esc(lead.phone) + '</span><span>' + esc(lead.source) + '</span><span>' + esc(date) + '</span></div></div><div class="crm-actions"><select data-lead-status="' + esc(lead.id) + '"><option value="novo"' + (lead.status === "novo" ? " selected" : "") + '>Novo</option><option value="contato"' + (lead.status === "contato" ? " selected" : "") + '>Em contato</option><option value="vendido"' + (lead.status === "vendido" ? " selected" : "") + '>Vendido</option><option value="perdido"' + (lead.status === "perdido" ? " selected" : "") + '>Perdido</option></select><a class="btn btn-ghost btn-sm" href="https://wa.me/' + esc(String(lead.phone).replace(/\D/g, "")) + '" target="_blank" rel="noopener">WhatsApp</a></div></article>';
    }).join("");
  }

  function renderSales() {
    els.salesEmpty.classList.toggle("show", dashboardSales.length === 0);
    els.salesList.innerHTML = dashboardSales.map(function (sale) {
      var total = Number(sale.quantity || 0) * Number(sale.unit_price || 0);
      var profit = total - Number(sale.quantity || 0) * Number(sale.unit_cost || 0);
      return '<article class="crm-card"><div><h3>' + esc(sale.item) + '</h3><p>' + esc(sale.category) + ' · ' + esc(sale.quantity) + ' unidade(s) · ' + esc(sale.sold_at) + '</p><div class="crm-meta"><span>Faturamento: ' + money(total) + '</span><span>Lucro: ' + money(profit) + '</span></div></div><div class="crm-actions"><button type="button" class="icon-btn danger" data-delete-sale="' + esc(sale.id) + '">Excluir</button></div></article>';
    }).join("");
  }

  async function refreshCRM(silent) {
    try {
      await loadCRM();
      renderDashboard();
      if (!silent) showToast("Dados de leads e vendas atualizados.", "ok");
    } catch (err) {
      showToast(err.message || "Não foi possível carregar leads e vendas.", "err");
    }
  }

  function updateWaPreview() {
    var digits = els.setWhatsapp.value.replace(/\D/g, "");
    els.waPreviewHelp.textContent = digits
      ? "Link gerado: https://wa.me/" + digits
      : "Digite apenas números com DDI + DDD (ex.: 5511995443396)";
  }

  function compressImageToBlob(file, callback) {
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var maxSide = 900;
        var w = img.width;
        var h = img.height;
        if (w > maxSide || h > maxSide) {
          if (w >= h) {
            h = Math.round((h * maxSide) / w);
            w = maxSide;
          } else {
            w = Math.round((w * maxSide) / h);
            h = maxSide;
          }
        }
        var canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        canvas.toBlob(function (blob) {
          if (blob) {
            callback(null, blob);
            return;
          }
          canvas.toBlob(function (jpgBlob) {
            if (!jpgBlob) {
              callback(new Error("Falha ao processar a imagem."));
              return;
            }
            callback(null, jpgBlob);
          }, "image/jpeg", 0.85);
        }, "image/webp", 0.85);
      };
      img.onerror = function () {
        callback(new Error("Não foi possível ler a imagem selecionada."));
      };
      img.src = ev.target.result;
    };
    reader.onerror = function () {
      callback(new Error("Erro ao abrir o arquivo de imagem."));
    };
    reader.readAsDataURL(file);
  }

  async function refreshFromCloud(silent) {
    try {
      await HMStore.syncFromCloud();
      els.setupBanner.hidden = true;
      setCloudBadge("Supabase conectado", "ok");
      renderProductList();
      refreshSettingsForms();
      if (!silent) showToast("Catálogo sincronizado com o Supabase.", "ok");
    } catch (err) {
      setCloudBadge("Setup pendente", "warn");
      els.setupBanner.hidden = false;
      els.setupBannerText.textContent = err.message;
      renderProductList();
      refreshSettingsForms();
    }
  }

  async function showDashboard(user) {
    els.loginView.hidden = true;
    els.dashboard.hidden = false;
    els.btnLogout.hidden = false;
    els.adminUserEmail.hidden = false;
    els.adminUserEmail.textContent = user && user.email ? user.email : "";
    await refreshFromCloud(true);
    await refreshCRM(true);
  }

  function showLoginView() {
    els.dashboard.hidden = true;
    els.btnLogout.hidden = true;
    els.adminUserEmail.hidden = true;
    els.adminUserEmail.textContent = "";
    els.loginView.hidden = false;
    els.loginPassword.value = "";
  }

  /* ---------- Autenticação Supabase ---------- */
  els.loginForm.addEventListener("submit", async function (ev) {
    ev.preventDefault();
    if (!HMStore.client) {
      els.loginError.textContent = "SDK do Supabase não carregado.";
      els.loginError.className = "owner-msg err";
      return;
    }

    var email = els.loginEmail.value.trim();
    var password = els.loginPassword.value;
    els.btnLoginSubmit.disabled = true;
    els.btnLoginSubmit.textContent = "Entrando…";
    els.loginError.className = "owner-msg";

    try {
      var res = await HMStore.client.auth.signInWithPassword({ email: email, password: password });
      if (res.error) throw new Error(HMStore.translateError(res.error));
      await showDashboard(res.data.user);
    } catch (err) {
      els.loginError.textContent = err.message || "Não foi possível entrar.";
      els.loginError.className = "owner-msg err";
    } finally {
      els.btnLoginSubmit.disabled = false;
      els.btnLoginSubmit.textContent = "Entrar no painel";
    }
  });

  els.btnLogout.addEventListener("click", async function () {
    if (HMStore.client) {
      await HMStore.client.auth.signOut();
    }
    setCloudBadge("Supabase", "");
    showLoginView();
  });

  els.btnRefreshCloud.addEventListener("click", function () {
    refreshFromCloud(false);
  });

  /* ---------- Abas ---------- */
  document.querySelectorAll(".tab-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.getAttribute("data-tab");
      document.querySelectorAll(".tab-btn").forEach(function (b) {
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      ["overview", "leads", "sales", "products", "settings", "backup"].forEach(function (panel) {
        document.getElementById("tab" + panel.charAt(0).toUpperCase() + panel.slice(1)).classList.toggle("active", target === panel);
      });
      if (target === "backup") {
        els.exportCodeBox.value = HMStore.exportJSON();
      }
      if (target === "overview" || target === "leads" || target === "sales") {
        refreshCRM(true);
      }
    });
  });

  els.btnRefreshDashboard.addEventListener("click", function () { refreshCRM(false); });
  els.btnRefreshLeads.addEventListener("click", function () { refreshCRM(false); });
  els.dashboardPeriod.addEventListener("change", renderDashboard);
  els.leadSearch.addEventListener("input", renderLeads);
  els.leadStatusFilter.addEventListener("change", renderLeads);

  els.leadList.addEventListener("change", async function (ev) {
    var select = ev.target.closest("[data-lead-status]");
    if (!select) return;
    try {
      var res = await HMStore.client.from("leads").update({ status: select.value }).eq("id", select.getAttribute("data-lead-status"));
      if (res.error) throw new Error(res.error.message);
      await refreshCRM(true);
      showToast("Status do lead atualizado.", "ok");
    } catch (err) {
      showToast(err.message || "Não foi possível atualizar o lead.", "err");
    }
  });

  els.saleCategory.innerHTML = HMStore.CATEGORIES.map(function (category) {
    return '<option value="' + esc(category) + '">' + esc(category) + "</option>";
  }).join("") + '<option value="Outros">Outros</option>';
  els.saleDate.value = new Date().toISOString().slice(0, 10);

  els.saleForm.addEventListener("submit", async function (ev) {
    ev.preventDefault();
    els.btnSaveSale.disabled = true;
    try {
      var res = await HMStore.client.from("sales").insert({
        sold_at: els.saleDate.value,
        category: els.saleCategory.value,
        item: els.saleItem.value.trim(),
        quantity: Number(els.saleQuantity.value),
        unit_price: Number(els.salePrice.value),
        unit_cost: Number(els.saleCost.value),
        notes: els.saleNotes.value.trim()
      });
      if (res.error) throw new Error(res.error.message);
      els.saleForm.reset();
      els.saleDate.value = new Date().toISOString().slice(0, 10);
      els.saleQuantity.value = "1";
      await refreshCRM(true);
      showToast("Venda registrada.", "ok");
    } catch (err) {
      showToast(err.message || "Não foi possível registrar a venda.", "err");
    } finally {
      els.btnSaveSale.disabled = false;
    }
  });

  els.salesList.addEventListener("click", async function (ev) {
    var button = ev.target.closest("[data-delete-sale]");
    if (!button || !window.confirm("Excluir esta venda?")) return;
    try {
      var res = await HMStore.client.from("sales").delete().eq("id", button.getAttribute("data-delete-sale"));
      if (res.error) throw new Error(res.error.message);
      await refreshCRM(true);
      showToast("Venda excluída.", "ok");
    } catch (err) {
      showToast(err.message || "Não foi possível excluir.", "err");
    }
  });

  /* ---------- Formulário de Produto ---------- */
  els.btnNewProduct.addEventListener("click", function () {
    document.getElementById("tabBtnProducts").click();
    resetProductForm();
    els.productForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
    els.prodName.focus();
  });

  els.btnCancelEdit.addEventListener("click", resetProductForm);
  els.prodCategory.addEventListener("change", function () { renderImagePreview(); });
  els.prodImageUrl.addEventListener("input", function () {
    setUploadStatus(els.prodImageUrl.value.trim() ? "URL externa informada" : "Clique aqui ou arraste uma imagem (JPG, PNG ou WebP)", "");
    renderImagePreview();
  });

  function handleSelectedImageFile(file) {
    if (!file) return;
    if (!file.type || file.type.indexOf("image/") !== 0) {
      showToast("Selecione um arquivo de imagem válido (JPG, PNG ou WebP).", "err");
      return;
    }

    var localPreviewUrl = URL.createObjectURL(file);
    renderImagePreview(localPreviewUrl);
    isUploadingImage = true;
    els.btnPickImage.disabled = true;
    els.btnPickImage.textContent = "Enviando…";
    els.btnSaveProduct.disabled = true;
    setUploadStatus("Otimizando e enviando " + file.name + "…", "");

    compressImageToBlob(file, async function (err, blob) {
      if (err) {
        URL.revokeObjectURL(localPreviewUrl);
        isUploadingImage = false;
        els.btnPickImage.disabled = false;
        els.btnPickImage.textContent = "Escolher do computador";
        els.btnSaveProduct.disabled = false;
        setUploadStatus(err.message, "err");
        renderImagePreview();
        showToast(err.message, "err");
        return;
      }
      try {
        var hint = els.prodName.value.trim() || file.name.replace(/\.[^.]+$/, "");
        var publicUrl = await HMStore.uploadImageBlob(blob, hint);
        els.prodImageUrl.value = publicUrl;
        renderImagePreview();
        setUploadStatus("Foto salva no Supabase Storage: " + file.name, "ok");
        showToast("Foto enviada do computador com sucesso!", "ok");
      } catch (uploadErr) {
        setUploadStatus(uploadErr.message, "err");
        renderImagePreview();
        showToast(uploadErr.message, "err");
      } finally {
        URL.revokeObjectURL(localPreviewUrl);
        isUploadingImage = false;
        els.btnPickImage.disabled = false;
        els.btnPickImage.textContent = "Escolher do computador";
        els.btnSaveProduct.disabled = false;
        els.prodImageFile.value = "";
      }
    });
  }

  els.btnPickImage.addEventListener("click", function (ev) {
    ev.stopPropagation();
    els.prodImageFile.click();
  });

  els.imgDropzone.addEventListener("click", function (ev) {
    if (ev.target.closest("button")) return;
    els.prodImageFile.click();
  });

  els.imgDropzone.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      els.prodImageFile.click();
    }
  });

  els.imgDropzone.addEventListener("dragover", function (ev) {
    ev.preventDefault();
    els.imgDropzone.classList.add("is-dragover");
  });

  els.imgDropzone.addEventListener("dragleave", function () {
    els.imgDropzone.classList.remove("is-dragover");
  });

  els.imgDropzone.addEventListener("drop", function (ev) {
    ev.preventDefault();
    els.imgDropzone.classList.remove("is-dragover");
    var file = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
    if (file) handleSelectedImageFile(file);
  });

  els.prodImageFile.addEventListener("change", function () {
    var file = els.prodImageFile.files && els.prodImageFile.files[0];
    if (file) handleSelectedImageFile(file);
  });

  els.btnRemoveImage.addEventListener("click", function (ev) {
    ev.stopPropagation();
    els.prodImageUrl.value = "";
    els.prodImageFile.value = "";
    setUploadStatus("Clique aqui ou arraste uma imagem (JPG, PNG ou WebP)", "");
    renderImagePreview();
  });

  els.productForm.addEventListener("submit", async function (ev) {
    ev.preventDefault();
    if (isUploadingImage) {
      showToast("Aguarde o envio da foto terminar antes de salvar.", "err");
      return;
    }
    var nome = els.prodName.value.trim();
    if (!nome) {
      showToast("Informe o nome do produto.", "err");
      els.prodName.focus();
      return;
    }

    var prevBtnText = els.btnSaveProduct.textContent;
    els.btnSaveProduct.disabled = true;
    els.btnSaveProduct.textContent = "Salvando…";

    try {
      var res = await HMStore.upsertProductRemote({
        id: editingId || undefined,
        nome: nome,
        categoria: els.prodCategory.value,
        selo: els.prodBadge.value,
        preco: els.prodPrice.value.trim(),
        armazenamento: els.prodStorage.value.trim(),
        cor: els.prodColor.value.trim(),
        bateria: els.prodBattery.value.trim(),
        detalhe: els.prodDetail.value.trim(),
        imagem: els.prodImageUrl.value.trim(),
        esgotado: els.prodOut.checked,
        oculto: els.prodHidden.checked
      });
      resetProductForm();
      renderProductList();
      refreshSettingsForms();
      showToast(res.created ? "Produto cadastrado no Supabase!" : "Produto atualizado no Supabase!", "ok");
    } catch (err) {
      showToast(err.message || "Erro ao salvar produto.", "err");
    } finally {
      els.btnSaveProduct.disabled = false;
      els.btnSaveProduct.textContent = editingId ? "Salvar alterações" : "Cadastrar produto";
      if (!editingId && prevBtnText === "Salvando…") {
        els.btnSaveProduct.textContent = "Cadastrar produto";
      }
    }
  });

  /* ---------- Ações na Lista de Produtos ---------- */
  els.admProductList.addEventListener("click", async function (ev) {
    var btn = ev.target.closest("button[data-act]");
    if (!btn) return;
    var row = btn.closest(".adm-item");
    if (!row) return;
    var id = row.getAttribute("data-id");
    var act = btn.getAttribute("data-act");

    if (act === "edit") {
      startEditProduct(id);
      return;
    }

    btn.disabled = true;
    try {
      if (act === "toggle-out") {
        await HMStore.toggleFieldRemote(id, "esgotado");
        renderProductList();
        showToast("Estoque atualizado.", "ok");
      } else if (act === "toggle-hide") {
        await HMStore.toggleFieldRemote(id, "oculto");
        renderProductList();
        showToast("Visibilidade atualizada.", "ok");
      } else if (act === "up") {
        await HMStore.moveProductRemote(id, -1);
        renderProductList();
      } else if (act === "down") {
        await HMStore.moveProductRemote(id, 1);
        renderProductList();
      } else if (act === "dup") {
        var dupRes = await HMStore.duplicateProductRemote(id);
        renderProductList();
        if (dupRes && dupRes.product) {
          startEditProduct(dupRes.product.id);
          showToast("Produto duplicado no Supabase.", "ok");
        }
      } else if (act === "del") {
        var titleEl = row.querySelector("h3");
        var prodTitle = titleEl ? titleEl.textContent : "este produto";
        if (!window.confirm('Excluir "' + prodTitle + '" do banco de dados?')) {
          btn.disabled = false;
          return;
        }
        await HMStore.deleteProductRemote(id);
        if (editingId === id) resetProductForm();
        renderProductList();
        refreshSettingsForms();
        showToast("Produto excluído.", "ok");
      }
    } catch (err) {
      showToast(err.message || "Erro ao executar ação.", "err");
      btn.disabled = false;
    }
  });

  [els.admSearch, els.admCatFilter, els.admStatusFilter].forEach(function (input) {
    input.addEventListener("input", renderProductList);
    input.addEventListener("change", renderProductList);
  });

  /* ---------- Configurações da Loja e Oferta ---------- */
  els.setWhatsapp.addEventListener("input", updateWaPreview);

  els.offerSettingsForm.addEventListener("submit", async function (ev) {
    ev.preventDefault();
    els.btnSaveOffer.disabled = true;
    els.btnSaveOffer.textContent = "Salvando…";
    try {
      await HMStore.saveSettingsRemote({
        offerTitle: els.setOfferTitle.value.trim(),
        offerText: els.setOfferText.value.trim()
      });
      refreshSettingsForms();
      showToast("Oferta do dia salva no Supabase!", "ok");
    } catch (err) {
      showToast(err.message, "err");
    } finally {
      els.btnSaveOffer.disabled = false;
      els.btnSaveOffer.textContent = "Salvar oferta do dia";
    }
  });

  els.storeSettingsForm.addEventListener("submit", async function (ev) {
    ev.preventDefault();
    var digits = els.setWhatsapp.value.replace(/\D/g, "");
    if (digits.length < 10) {
      showToast("Informe um WhatsApp válido com DDI + DDD + número.", "err");
      els.setWhatsapp.focus();
      return;
    }
    var newPwd = els.setNewPassword.value;
    if (newPwd && newPwd.length < 6) {
      showToast("A nova senha deve ter pelo menos 6 caracteres.", "err");
      els.setNewPassword.focus();
      return;
    }

    els.btnSaveStore.disabled = true;
    els.btnSaveStore.textContent = "Salvando…";
    try {
      await HMStore.saveSettingsRemote({ whatsapp: digits });
      if (newPwd && HMStore.client) {
        var pwdRes = await HMStore.client.auth.updateUser({ password: newPwd });
        if (pwdRes.error) throw new Error(HMStore.translateError(pwdRes.error));
        els.setNewPassword.value = "";
      }
      refreshSettingsForms();
      showToast("Configurações atualizadas!", "ok");
    } catch (err) {
      showToast(err.message, "err");
    } finally {
      els.btnSaveStore.disabled = false;
      els.btnSaveStore.textContent = "Salvar configurações";
    }
  });

  /* ---------- Backup & Exportação ---------- */
  els.btnExportJson.addEventListener("click", function () {
    var content = HMStore.exportJSON();
    var blob = new Blob([content], { type: "application/json;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    var today = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = "hmphone-catalogo-" + today + ".json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Backup JSON baixado.", "ok");
  });

  els.importJsonFile.addEventListener("change", function () {
    var file = els.importJsonFile.files && els.importJsonFile.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = async function (ev) {
      try {
        await HMStore.importJSONRemote(ev.target.result);
        resetProductForm();
        renderProductList();
        refreshSettingsForms();
        showToast("Catálogo importado para o Supabase!", "ok");
      } catch (err) {
        showToast(err.message || "Falha ao importar JSON.", "err");
      }
      els.importJsonFile.value = "";
    };
    reader.readAsText(file);
  });

  els.btnResetCatalog.addEventListener("click", async function () {
    if (!window.confirm("Substituir todos os produtos no Supabase pelos 15 itens iniciais?")) return;
    els.btnResetCatalog.disabled = true;
    try {
      await HMStore.resetToDefaultRemote();
      resetProductForm();
      renderProductList();
      refreshSettingsForms();
      showToast("Catálogo padrão restaurado no Supabase!", "ok");
    } catch (err) {
      showToast(err.message, "err");
    } finally {
      els.btnResetCatalog.disabled = false;
    }
  });

  els.btnRefreshExport.addEventListener("click", function () {
    els.exportCodeBox.value = HMStore.exportJSON();
    showToast("Visualização atualizada.", "ok");
  });

  els.btnCopyExport.addEventListener("click", function () {
    var text = els.exportCodeBox.value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast("JSON copiado.", "ok");
      }, function () {
        els.exportCodeBox.select();
        document.execCommand("copy");
        showToast("JSON copiado.", "ok");
      });
    } else {
      els.exportCodeBox.select();
      document.execCommand("copy");
      showToast("JSON copiado.", "ok");
    }
  });

  /* ---------- Inicialização ---------- */
  populateSelects();
  resetProductForm();

  (async function initAuth() {
    if (!HMStore.client) {
      setCloudBadge("Offline", "warn");
      showLoginView();
      return;
    }
    try {
      var sessionRes = await HMStore.client.auth.getSession();
      if (sessionRes.data && sessionRes.data.session && sessionRes.data.session.user) {
        await showDashboard(sessionRes.data.session.user);
      } else {
        setCloudBadge("Supabase", "");
        showLoginView();
      }
    } catch (e) {
      setCloudBadge("Supabase", "");
      showLoginView();
    }
  })();
})();
