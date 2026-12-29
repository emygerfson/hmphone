/* =====================================================================
   HM STORE — Camada compartilhada de catálogo, Supabase e cache local
   Usada pelo catálogo público (index.html) e pelo painel (admin.html).
   ===================================================================== */
(function (global) {
  "use strict";

  var SUPABASE_URL = "https://jfyslplrpeadjotifrpw.supabase.co";
  var SUPABASE_KEY = "sb_publishable_ro6rtRVVCq_IBsGz3jwB-w_WFhv7KKh";
  var STORAGE_BUCKET = "product-images";

  var STORAGE_KEY = "hmphone_catalog_v2";
  var LEGACY_KEY = "hmphone_proposta_demo_v1";

  var CATEGORIES = [
    "iPhones",
    "Seminovos",
    "MacBook",
    "Apple Watch",
    "iPad",
    "AirPods",
    "Acessórios"
  ];

  var BADGES = [
    "Novo lacrado",
    "Seminovo",
    "Na loja",
    "Oferta",
    "Sob encomenda"
  ];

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

  var DEFAULT_CONFIG = {
    whatsapp: "5511999999999",
    oferta: {
      titulo: "Desconto especial de hoje na HM Phone",
      texto: "A promoção que aparece nos stories do Instagram, direto aqui: chame no WhatsApp e garanta a condição do dia antes que acabe."
    },
    produtos: [
      { id: "iphone-pro",     categoria: "iPhones",     nome: "iPhone linha Pro",              detalhe: "O topo de linha, novo lacrado com nota fiscal. Consulte cores e armazenamento.", selo: "Novo lacrado", preco: "", armazenamento: "", cor: "", bateria: "", imagem: "", esgotado: false, oculto: false, sort_order: 1 },
      { id: "iphone-atual",   categoria: "iPhones",     nome: "iPhone linha atual",            detalhe: "O modelo do momento para quem quer sair do antigo sem ir ao Pro.", selo: "Novo lacrado", preco: "", armazenamento: "", cor: "", bateria: "", imagem: "", esgotado: false, oculto: false, sort_order: 2 },
      { id: "iphone-entrada", categoria: "iPhones",     nome: "iPhone custo-benefício",        detalhe: "Para o primeiro iPhone ou para presentear, com garantia e procedência.", selo: "Novo lacrado", preco: "", armazenamento: "", cor: "", bateria: "", imagem: "", esgotado: false, oculto: false, sort_order: 3 },
      { id: "semi-premium",   categoria: "Seminovos",   nome: "iPhone seminovo premium",       detalhe: "Revisado, bateria conferida e procedência conhecida. Estoque gira rápido.", selo: "Seminovo", preco: "", armazenamento: "", cor: "", bateria: "", imagem: "", esgotado: false, oculto: false, sort_order: 4 },
      { id: "semi-entrada",   categoria: "Seminovos",   nome: "iPhone seminovo de entrada",    detalhe: "O caminho mais em conta para entrar no mundo Apple com segurança.", selo: "Seminovo", preco: "", armazenamento: "", cor: "", bateria: "", imagem: "", esgotado: false, oculto: false, sort_order: 5 },
      { id: "macbook-air",    categoria: "MacBook",     nome: "MacBook Air",                   detalhe: "Leve para estudar e trabalhar, com a bateria que dura o dia todo.", selo: "Novo lacrado", preco: "", armazenamento: "", cor: "", bateria: "", imagem: "", esgotado: false, oculto: false, sort_order: 6 },
      { id: "macbook-pro",    categoria: "MacBook",     nome: "MacBook Pro",                   detalhe: "Potência para edição, design e trabalho pesado.", selo: "Novo lacrado", preco: "", armazenamento: "", cor: "", bateria: "", imagem: "", esgotado: false, oculto: false, sort_order: 7 },
      { id: "watch-series",   categoria: "Apple Watch", nome: "Apple Watch (linha principal)", detalhe: "Saúde, treino e notificações no pulso. Consulte tamanhos e pulseiras.", selo: "Novo lacrado", preco: "", armazenamento: "", cor: "", bateria: "", imagem: "", esgotado: false, oculto: false, sort_order: 8 },
      { id: "watch-ultra",    categoria: "Apple Watch", nome: "Apple Watch Ultra / SE",        detalhe: "Do esportivo ao custo-benefício: a loja indica o ideal para você.", selo: "Novo lacrado", preco: "", armazenamento: "", cor: "", bateria: "", imagem: "", esgotado: false, oculto: false, sort_order: 9 },
      { id: "ipad",           categoria: "iPad",        nome: "iPad",                          detalhe: "Para estudo, trabalho e entretenimento da família inteira.", selo: "Novo lacrado", preco: "", armazenamento: "", cor: "", bateria: "", imagem: "", esgotado: false, oculto: false, sort_order: 10 },
      { id: "ipad-air-pro",   categoria: "iPad",        nome: "iPad Air / Pro",                detalhe: "Tela e desempenho de outro nível para quem cria e produz.", selo: "Novo lacrado", preco: "", armazenamento: "", cor: "", bateria: "", imagem: "", esgotado: false, oculto: false, sort_order: 11 },
      { id: "airpods",        categoria: "AirPods",     nome: "AirPods",                       detalhe: "Som sem fio para o dia a dia, direto da caixa lacrada.", selo: "Novo lacrado", preco: "", armazenamento: "", cor: "", bateria: "", imagem: "", esgotado: false, oculto: false, sort_order: 12 },
      { id: "airpods-pro",    categoria: "AirPods",     nome: "AirPods Pro",                   detalhe: "Cancelamento de ruído para focar no que importa.", selo: "Novo lacrado", preco: "", armazenamento: "", cor: "", bateria: "", imagem: "", esgotado: false, oculto: false, sort_order: 13 },
      { id: "airtag",         categoria: "Acessórios",  nome: "AirTag",                        detalhe: "Encontre chaves, mochila e mala pelo celular.", selo: "Novo lacrado", preco: "", armazenamento: "", cor: "", bateria: "", imagem: "", esgotado: false, oculto: false, sort_order: 14 },
      { id: "acessorios",     categoria: "Acessórios",  nome: "Capas, películas e carregadores", detalhe: "Proteção e carga rápida para sair da loja com o kit completo.", selo: "Na loja", preco: "", armazenamento: "", cor: "", bateria: "", imagem: "", esgotado: false, oculto: false, sort_order: 15 }
    ]
  };

  var sbClient = null;
  if (global.supabase && typeof global.supabase.createClient === "function") {
    sbClient = global.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function slugify(text) {
    return String(text || "produto")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "produto";
  }

  function uniqueId(baseName, existingProducts) {
    var base = slugify(baseName);
    var ids = {};
    (existingProducts || []).forEach(function (p) { ids[p.id] = true; });
    if (!ids[base]) return base;
    var n = 2;
    while (ids[base + "-" + n]) n++;
    return base + "-" + n;
  }

  function normalizeProduct(p, index) {
    var item = p && typeof p === "object" ? p : {};
    return {
      id: String(item.id || ("item-" + (index + 1))),
      categoria: CATEGORIES.indexOf(item.categoria) !== -1 ? item.categoria : (String(item.categoria || "").trim() || "iPhones"),
      nome: String(item.nome || "").trim() || "Produto sem nome",
      detalhe: String(item.detalhe || "").trim(),
      selo: String(item.selo || "").trim() || "Novo lacrado",
      preco: String(item.preco || "").trim(),
      armazenamento: String(item.armazenamento || "").trim(),
      cor: String(item.cor || "").trim(),
      bateria: String(item.bateria || "").trim(),
      imagem: String(item.imagem || "").trim(),
      esgotado: Boolean(item.esgotado),
      oculto: Boolean(item.oculto),
      sort_order: typeof item.sort_order === "number" ? item.sort_order : (index + 1)
    };
  }

  function normalizeState(raw) {
    var base = clone(DEFAULT_CONFIG);
    if (!raw || typeof raw !== "object") return base;

    var whatsapp = String(raw.whatsapp || "").replace(/\D/g, "");
    if (whatsapp.length >= 10) base.whatsapp = whatsapp;

    if (raw.oferta && typeof raw.oferta === "object") {
      if (String(raw.oferta.titulo || "").trim()) base.oferta.titulo = String(raw.oferta.titulo).trim();
      if (String(raw.oferta.texto || "").trim()) base.oferta.texto = String(raw.oferta.texto).trim();
    }

    if (Array.isArray(raw.produtos)) {
      base.produtos = raw.produtos.map(normalizeProduct);
    }

    if (Array.isArray(raw.esgotados) && raw.esgotados.length) {
      base.produtos.forEach(function (p) {
        if (raw.esgotados.indexOf(p.id) !== -1) p.esgotado = true;
      });
    }

    return base;
  }

  function loadLocalState() {
    try {
      var v2 = localStorage.getItem(STORAGE_KEY);
      if (v2) return normalizeState(JSON.parse(v2));
      var legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) {
        var migrated = normalizeState(JSON.parse(legacy));
        saveLocalState(migrated);
        return migrated;
      }
    } catch (e) { /* fallback para padrão */ }
    return clone(DEFAULT_CONFIG);
  }

  function saveLocalState(nextState) {
    var normalized = normalizeState(nextState);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    } catch (e) { /* segue sem cache */ }
    return normalized;
  }

  function translateSbError(err) {
    if (!err) return "Erro desconhecido no Supabase.";
    var msg = String(err.message || err.error_description || err);
    if (msg.indexOf("Could not find the table") !== -1 || msg.indexOf("does not exist") !== -1 || err.code === "42P01" || err.code === "PGRST205") {
      return "Tabelas não encontradas no Supabase. Execute o arquivo supabase-schema.sql no SQL Editor do seu projeto.";
    }
    if (msg.indexOf("Invalid login credentials") !== -1) {
      return "E-mail ou senha incorretos.";
    }
    if (msg.indexOf("row-level security") !== -1 || err.code === "42501") {
      return "Permissão negada (RLS). Faça login como administrador ou verifique as políticas do supabase-schema.sql.";
    }
    if (msg.indexOf("Bucket not found") !== -1) {
      return "Bucket 'product-images' não encontrado no Storage. Execute o arquivo supabase-schema.sql no Supabase.";
    }
    return msg;
  }

  function requireClient() {
    if (!sbClient) {
      throw new Error("SDK do Supabase não carregado. Verifique sua conexão com a internet.");
    }
    return sbClient;
  }

  function productToDbRow(p) {
    return {
      id: p.id,
      categoria: p.categoria,
      nome: p.nome,
      detalhe: p.detalhe,
      selo: p.selo,
      preco: p.preco,
      armazenamento: p.armazenamento,
      cor: p.cor,
      bateria: p.bateria,
      imagem: p.imagem,
      esgotado: Boolean(p.esgotado),
      oculto: Boolean(p.oculto),
      sort_order: typeof p.sort_order === "number" ? p.sort_order : 0
    };
  }

  async function syncFromCloud() {
    var client = requireClient();
    var settingsRes = await client
      .from("store_settings")
      .select("whatsapp, offer_title, offer_text")
      .eq("id", 1)
      .maybeSingle();

    if (settingsRes.error) throw new Error(translateSbError(settingsRes.error));

    var productsRes = await client
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (productsRes.error) throw new Error(translateSbError(productsRes.error));

    var current = loadLocalState();
    if (settingsRes.data) {
      current.whatsapp = String(settingsRes.data.whatsapp || current.whatsapp).replace(/\D/g, "") || current.whatsapp;
      current.oferta = {
        titulo: settingsRes.data.offer_title || current.oferta.titulo,
        texto: settingsRes.data.offer_text || current.oferta.texto
      };
    }

    current.produtos = (productsRes.data || []).map(normalizeProduct);
    return saveLocalState(current);
  }

  async function upsertProductRemote(productData) {
    var client = requireClient();
    var state = loadLocalState();
    var existingIdx = -1;
    for (var i = 0; i < state.produtos.length; i++) {
      if (state.produtos[i].id === productData.id) { existingIdx = i; break; }
    }

    var isNew = existingIdx === -1;
    var minOrder = 1;
    state.produtos.forEach(function (p) {
      if (typeof p.sort_order === "number" && p.sort_order <= minOrder) {
        minOrder = p.sort_order - 1;
      }
    });

    var clean = normalizeProduct(productData, state.produtos.length);
    if (isNew) {
      clean.id = uniqueId(productData.id || productData.nome, state.produtos);
      clean.sort_order = minOrder;
    } else {
      clean.sort_order = state.produtos[existingIdx].sort_order;
    }

    var res = await client
      .from("products")
      .upsert(productToDbRow(clean), { onConflict: "id" })
      .select()
      .single();

    if (res.error) throw new Error(translateSbError(res.error));

    var savedState = await syncFromCloud();
    return { state: savedState, product: normalizeProduct(res.data, 0), created: isNew };
  }

  async function deleteProductRemote(id) {
    var client = requireClient();
    var res = await client.from("products").delete().eq("id", id);
    if (res.error) throw new Error(translateSbError(res.error));
    return syncFromCloud();
  }

  async function duplicateProductRemote(id) {
    var state = loadLocalState();
    var src = null;
    for (var i = 0; i < state.produtos.length; i++) {
      if (state.produtos[i].id === id) { src = state.produtos[i]; break; }
    }
    if (!src) return null;

    var copy = clone(src);
    copy.nome = copy.nome + " (cópia)";
    copy.id = uniqueId(copy.nome, state.produtos);
    return upsertProductRemote(copy);
  }

  async function toggleFieldRemote(id, field) {
    var client = requireClient();
    var state = loadLocalState();
    var target = null;
    for (var i = 0; i < state.produtos.length; i++) {
      if (state.produtos[i].id === id) { target = state.produtos[i]; break; }
    }
    if (!target) return state;
    var patch = {};
    patch[field] = !Boolean(target[field]);
    var res = await client.from("products").update(patch).eq("id", id);
    if (res.error) throw new Error(translateSbError(res.error));
    return syncFromCloud();
  }

  async function moveProductRemote(id, delta) {
    var client = requireClient();
    var state = loadLocalState();
    var idx = -1;
    for (var i = 0; i < state.produtos.length; i++) {
      if (state.produtos[i].id === id) { idx = i; break; }
    }
    var targetIdx = idx + delta;
    if (idx === -1 || targetIdx < 0 || targetIdx >= state.produtos.length) return state;

    var item = state.produtos.splice(idx, 1)[0];
    state.produtos.splice(targetIdx, 0, item);

    var updates = state.produtos.map(function (p, index) {
      p.sort_order = index + 1;
      return productToDbRow(p);
    });

    var res = await client.from("products").upsert(updates, { onConflict: "id" });
    if (res.error) throw new Error(translateSbError(res.error));
    return syncFromCloud();
  }

  async function saveSettingsRemote(opts) {
    var client = requireClient();
    var current = loadLocalState();
    var payload = {
      id: 1,
      whatsapp: String(opts.whatsapp || current.whatsapp).replace(/\D/g, "") || current.whatsapp,
      offer_title: String(opts.offerTitle || current.oferta.titulo).trim(),
      offer_text: String(opts.offerText || current.oferta.texto).trim()
    };
    var res = await client.from("store_settings").upsert(payload, { onConflict: "id" });
    if (res.error) throw new Error(translateSbError(res.error));
    return syncFromCloud();
  }

  async function uploadImageBlob(blob, filenameHint) {
    var client = requireClient();
    var safeName = slugify(filenameHint || "produto");
    var ext = blob.type === "image/webp" ? "webp" : "jpg";
    var path = "products/" + safeName + "-" + Date.now() + "." + ext;

    var upRes = await client.storage.from(STORAGE_BUCKET).upload(path, blob, {
      contentType: blob.type || "image/webp",
      upsert: false
    });
    if (upRes.error) throw new Error(translateSbError(upRes.error));

    var pub = client.storage.from(STORAGE_BUCKET).getPublicUrl(path);
    return pub.data.publicUrl;
  }

  async function importJSONRemote(rawText) {
    var parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.produtos)) {
      throw new Error("Arquivo JSON inválido. É necessário conter uma lista 'produtos'.");
    }
    var client = requireClient();
    if (parsed.whatsapp || parsed.oferta) {
      await saveSettingsRemote({
        whatsapp: parsed.whatsapp,
        offerTitle: parsed.oferta && parsed.oferta.titulo,
        offerText: parsed.oferta && parsed.oferta.texto
      });
    }
    var rows = parsed.produtos.map(function (p, i) {
      var norm = normalizeProduct(p, i);
      norm.sort_order = i + 1;
      return productToDbRow(norm);
    });
    if (rows.length) {
      var res = await client.from("products").upsert(rows, { onConflict: "id" });
      if (res.error) throw new Error(translateSbError(res.error));
    }
    return syncFromCloud();
  }

  async function resetToDefaultRemote() {
    var client = requireClient();
    var delRes = await client.from("products").delete().neq("id", "__none__");
    if (delRes.error) throw new Error(translateSbError(delRes.error));

    var rows = DEFAULT_CONFIG.produtos.map(function (p, i) {
      var norm = normalizeProduct(p, i);
      norm.sort_order = i + 1;
      return productToDbRow(norm);
    });
    var insRes = await client.from("products").insert(rows);
    if (insRes.error) throw new Error(translateSbError(insRes.error));

    await saveSettingsRemote({
      whatsapp: DEFAULT_CONFIG.whatsapp,
      offerTitle: DEFAULT_CONFIG.oferta.titulo,
      offerText: DEFAULT_CONFIG.oferta.texto
    });
    return syncFromCloud();
  }

  async function createLead(data) {
    var client = requireClient();
    var payload = {
      name: String(data.name || "").trim(),
      phone: String(data.phone || "").replace(/\D/g, ""),
      interest: String(data.interest || "").trim(),
      source: String(data.source || "site").trim(),
      status: "novo",
      notes: String(data.notes || "").trim()
    };
    if (!payload.name || payload.phone.length < 10) {
      throw new Error("Informe seu nome e um telefone válido com DDD.");
    }
    var res = await client.from("leads").insert(payload).select().single();
    if (res.error) throw new Error(translateSbError(res.error));
    return res.data;
  }

  function waLink(msg, whatsappOverride) {
    var state = loadLocalState();
    var num = String(whatsappOverride || state.whatsapp || DEFAULT_CONFIG.whatsapp).replace(/\D/g, "");
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);
  }

  function formatSpecs(p) {
    var parts = [];
    if (p.armazenamento) parts.push(p.armazenamento);
    if (p.cor) parts.push(p.cor);
    if (p.bateria) parts.push("Bat. " + String(p.bateria).replace(/%$/, "") + "%");
    return parts;
  }

  global.HMStore = {
    SUPABASE_URL: SUPABASE_URL,
    STORAGE_KEY: STORAGE_KEY,
    CATEGORIES: CATEGORIES,
    BADGES: BADGES,
    ICONS: ICONS,
    WA_ICON: WA_ICON,
    DEFAULT_CONFIG: DEFAULT_CONFIG,
    client: sbClient,
    esc: esc,
    slugify: slugify,
    uniqueId: uniqueId,
    waLink: waLink,
    formatSpecs: formatSpecs,
    translateError: translateSbError,
    getState: loadLocalState,
    saveState: saveLocalState,
    syncFromCloud: syncFromCloud,
    upsertProductRemote: upsertProductRemote,
    deleteProductRemote: deleteProductRemote,
    duplicateProductRemote: duplicateProductRemote,
    toggleFieldRemote: toggleFieldRemote,
    moveProductRemote: moveProductRemote,
    saveSettingsRemote: saveSettingsRemote,
    uploadImageBlob: uploadImageBlob,
    importJSONRemote: importJSONRemote,
    resetToDefaultRemote: resetToDefaultRemote,
    createLead: createLead,
    exportJSON: function () {
      var state = loadLocalState();
      return JSON.stringify({
        app: "hmphone-catalogo",
        version: 2,
        exportedAt: new Date().toISOString(),
        whatsapp: state.whatsapp,
        oferta: state.oferta,
        produtos: state.produtos
      }, null, 2);
    }
  };
})(window);
