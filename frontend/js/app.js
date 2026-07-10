/* ==========================================================
   Kaynak (tablo) tanımları
   Her kaynak; alanlarını, tipini ve varsa yabancı anahtar
   referansını tanımlar. Generic renderer bu tanımdan tablo,
   form ve seçim kutularını otomatik üretir.
   ========================================================== */
const RESOURCES = {
  gardens: {
    title: "Çay Bahçeleri",
    subtitle: "Bahçe bilgileri, alan ve verim varsayımları",
    fields: [
      { key: "name", label: "Bahçe Adı", type: "text", required: true },
      { key: "area", label: "Alan (dönüm)", type: "number", step: "0.1", required: true },
      { key: "avg_yield_per_donum", label: "Ort. Yaş Çay Verimi (kg/dönüm)", type: "number" },
      { key: "pruning_ratio", label: "Yıllık Budama Oranı", type: "number", step: "0.01", default: 0.1 },
      { key: "shoot_count", label: "Sürgün Sayısı", type: "number", default: 3 },
      { key: "location", label: "Konum", type: "text" },
      { key: "notes", label: "Notlar", type: "textarea" },
    ],
  },
  personnel: {
    title: "Personel",
    subtitle: "Toplayıcılar, budama işçileri ve nakliyeciler",
    fields: [
      { key: "name", label: "Ad Soyad", type: "text", required: true },
      { key: "phone", label: "Telefon", type: "text" },
      { key: "payment_type", label: "Ücret Tipi", type: "select", options: [["ton", "Tonaj bazlı"], ["day", "Günlük"]], required: true },
      { key: "unit_price", label: "Birim Ücret (TL)", type: "number", required: true },
      { key: "equipment_type", label: "Ekipman", type: "select", options: [["electric", "Elektrikli makine"], ["traditional", "Geleneksel makas"]] },
      { key: "is_active", label: "Aktif mi?", type: "checkbox", default: true },
    ],
  },
  companies: {
    title: "Alım Evleri",
    subtitle: "Çaykur, Tarım Kredi Kooperatifi ve özel alım noktaları",
    fields: [
      { key: "name", label: "Ad", type: "text", required: true },
      { key: "type", label: "Tip", type: "select", options: [["Caykur", "Çaykur"], ["TarimKredi", "Tarım Kredi Kooperatifi"], ["Ozel", "Özel"]], required: true },
      { key: "address", label: "Adres", type: "text" },
    ],
  },
  harvest_seasons: {
    title: "Hasat Dönemleri",
    subtitle: "Yıl ve sürgün (1-4) bazlı dönem tanımları",
    fields: [
      { key: "year", label: "Yıl", type: "number", required: true, default: new Date().getFullYear() },
      { key: "season_number", label: "Sürgün No", type: "select", options: [["1", "1. Sürgün"], ["2", "2. Sürgün"], ["3", "3. Sürgün"], ["4", "4. Sürgün"]], required: true },
      { key: "start_date", label: "Başlangıç", type: "date" },
      { key: "end_date", label: "Bitiş", type: "date" },
      { key: "notes", label: "Notlar", type: "textarea" },
    ],
  },
  garden_seasons: {
    title: "Bahçe – Dönem İlişkisi",
    subtitle: "Hangi bahçe, hangi dönemde hasat edilecek",
    fields: [
      { key: "garden_id", label: "Bahçe", type: "select", refTable: "gardens", refLabel: "name", required: true },
      { key: "season_id", label: "Dönem", type: "select", refTable: "harvest_seasons", refLabel: (r) => `${r.year} - ${r.season_number}. Sürgün`, required: true },
      { key: "estimated_yield_kg", label: "Tahmini Verim (kg)", type: "number" },
      { key: "actual_yield_kg", label: "Gerçekleşen Verim (kg)", type: "number" },
      { key: "is_completed", label: "Tamamlandı mı?", type: "checkbox" },
    ],
  },
  tasks: {
    title: "Görev Atamaları",
    subtitle: "Personelin hangi bahçe-dönemde çalıştığı ve topladığı miktar",
    fields: [
      { key: "garden_season_id", label: "Bahçe-Dönem", type: "select", refTable: "garden_seasons", refLabel: (r, refs) => gsLabel(r, refs) },
      { key: "personnel_id", label: "Personel", type: "select", refTable: "personnel", refLabel: "name" },
      { key: "task_date", label: "Tarih", type: "date", default: () => new Date().toISOString().slice(0, 10) },
      { key: "quantity_harvested_kg", label: "Toplanan Miktar (kg)", type: "number" },
      { key: "work_duration_hours", label: "Çalışma Süresi (saat)", type: "number" },
      { key: "equipment_used", label: "Kullanılan Ekipman", type: "select", options: [["electric", "Elektrikli"], ["traditional", "Geleneksel"]] },
      { key: "status", label: "Durum", type: "select", options: [["pending", "Bekliyor"], ["in_progress", "Devam Ediyor"], ["completed", "Tamamlandı"]], default: "pending" },
    ],
  },
  transport: {
    title: "Nakliye",
    subtitle: "Bahçeden alım evine taşıma kayıtları",
    fields: [
      { key: "task_id", label: "İlgili Görev (opsiyonel)", type: "select", refTable: "tasks", refLabel: (r) => `Görev #${r.id?.slice(0, 8)}` },
      { key: "from_garden_id", label: "Bahçe", type: "select", refTable: "gardens", refLabel: "name" },
      { key: "to_company_id", label: "Alım Evi", type: "select", refTable: "companies", refLabel: "name" },
      { key: "distance_km", label: "Mesafe (km)", type: "number" },
      { key: "cost_per_km", label: "Km Başına Ücret (TL)", type: "number" },
      { key: "total_cost", label: "Toplam Nakliye Ücreti (TL)", type: "number" },
      { key: "transport_date", label: "Tarih", type: "date" },
    ],
  },
  sales: {
    title: "Satışlar",
    subtitle: "Yaş çay satış kayıtları",
    fields: [
      { key: "garden_season_id", label: "Bahçe-Dönem", type: "select", refTable: "garden_seasons", refLabel: (r, refs) => gsLabel(r, refs) },
      { key: "company_id", label: "Alım Evi", type: "select", refTable: "companies", refLabel: "name" },
      { key: "sale_date", label: "Tarih", type: "date" },
      { key: "quantity_kg", label: "Miktar (kg)", type: "number", required: true },
      { key: "price_per_kg", label: "Kg Başına Fiyat (TL)", type: "number", required: true },
    ],
  },
  expenses: {
    title: "Giderler",
    subtitle: "Gübre, işçilik, nakliye ve diğer giderler",
    fields: [
      { key: "category", label: "Kategori", type: "select", options: [["fertilizer", "Gübre"], ["pruning_labor", "Budama İşçiliği"], ["transport", "Nakliye"], ["harvest_labor", "Toplama İşçiliği"], ["other", "Diğer"]], required: true },
      { key: "amount", label: "Tutar (TL)", type: "number", required: true },
      { key: "date", label: "Tarih", type: "date" },
      { key: "description", label: "Açıklama", type: "text" },
    ],
  },
  incomes: {
    title: "Diğer Gelirler",
    subtitle: "Satış dışı gelirler (budama artığı vb.)",
    fields: [
      { key: "source", label: "Kaynak", type: "select", options: [["pruning_sale", "Budama Artığı Satışı"], ["other", "Diğer"]], required: true },
      { key: "amount", label: "Tutar (TL)", type: "number", required: true },
      { key: "date", label: "Tarih", type: "date" },
      { key: "description", label: "Açıklama", type: "text" },
    ],
  },
  pruning_activities: {
    title: "Budama Faaliyetleri",
    subtitle: "Yıllık budama işlemleri ve maliyetleri",
    fields: [
      { key: "garden_id", label: "Bahçe", type: "select", refTable: "gardens", refLabel: "name" },
      { key: "year", label: "Yıl", type: "number", default: new Date().getFullYear() },
      { key: "pruned_area", label: "Budanan Alan (dönüm)", type: "number" },
      { key: "labor_cost", label: "İşçilik Maliyeti (TL)", type: "number" },
      { key: "pruning_date", label: "Tarih", type: "date" },
      { key: "personnel_id", label: "Personel", type: "select", refTable: "personnel", refLabel: "name" },
      { key: "notes", label: "Notlar", type: "textarea" },
    ],
  },
};

function gsLabel(row, refs) {
  const gardens = refs.gardens || [];
  const seasons = refs.harvest_seasons || [];
  const g = gardens.find((x) => x.id === row.garden_id);
  const s = seasons.find((x) => x.id === row.season_id);
  return `${g ? g.name : "?"} · ${s ? `${s.year}/${s.season_number}` : "?"}`;
}

/* ==========================================================
   Genel durum
   ========================================================== */
const state = {
  currentView: "dashboard",
  refCache: {}, // { tableName: [rows...] } - select kutuları ve etiketler için
  editing: null, // { resourceKey, id } düzenleme modundaysa
};

const viewRoot = document.getElementById("viewRoot");
const viewTitle = document.getElementById("viewTitle");
const viewSubtitle = document.getElementById("viewSubtitle");

/* ==========================================================
   Yardımcılar
   ========================================================== */
function showToast(message, isError = false) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = "toast show" + (isError ? " error" : "");
  setTimeout(() => (toast.className = "toast"), 2800);
}

async function ensureRef(table) {
  if (!state.refCache[table]) {
    try {
      state.refCache[table] = await Api.get(`/api/${table}`);
    } catch (e) {
      state.refCache[table] = [];
    }
  }
  return state.refCache[table];
}

function fmtNum(n) {
  if (n === null || n === undefined || n === "") return "—";
  const num = Number(n);
  if (Number.isNaN(num)) return n;
  return num.toLocaleString("tr-TR", { maximumFractionDigits: 2 });
}

/* ==========================================================
   Navigasyon
   ========================================================== */
document.querySelectorAll(".step").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".step").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.currentView = btn.dataset.view;
    document.getElementById("terraceNav").classList.remove("open");
    renderView();
  });
});

document.getElementById("hamburgerBtn").addEventListener("click", () => {
  document.getElementById("terraceNav").classList.toggle("open");
});

/* ==========================================================
   Görünüm yönlendirme
   ========================================================== */
async function renderView() {
  const view = state.currentView;
  viewRoot.innerHTML = `<div class="card">Yükleniyor…</div>`;

  if (view === "dashboard") return renderDashboard();
  if (view === "reports") return renderReports();
  if (view === "excel") return renderExcel();
  return renderResourceView(view);
}

/* ==========================================================
   PANORAMA (Dashboard)
   ========================================================== */
async function renderDashboard() {
  viewTitle.textContent = "Panorama";
  viewSubtitle.textContent = "Tüm bahçelerin ve sezonun genel görünümü";

  try {
    const summary = await Api.get("/api/reports/dashboard-summary");
    const yieldData = await Api.get("/api/reports/garden-yield");

    viewRoot.innerHTML = `
      <div class="summary-grid">
        ${summaryCard("Toplam Bahçe", summary.total_gardens)}
        ${summaryCard("Toplam Alan (dönüm)", fmtNum(summary.total_area))}
        ${summaryCard("Aktif Personel", summary.active_personnel)}
        ${summaryCard("Açık Görev", summary.open_tasks)}
        ${summaryCard("Toplam Gelir (TL)", fmtNum(summary.total_revenue))}
        ${summaryCard("Toplam Gider (TL)", fmtNum(summary.total_expenses))}
      </div>
      <div class="charts-row">
        <div class="chart-card"><h3>Bahçe Bazında Tahmini vs Gerçekleşen Verim (kg)</h3><canvas id="yieldChart" height="220"></canvas></div>
        <div class="chart-card"><h3>Gelir / Gider Dengesi</h3><canvas id="balanceChart" height="220"></canvas></div>
      </div>
    `;

    new Chart(document.getElementById("yieldChart"), {
      type: "bar",
      data: {
        labels: yieldData.map((d) => d.name),
        datasets: [
          { label: "Tahmini (kg)", data: yieldData.map((d) => d.estimated_yield_kg), backgroundColor: "#C89B3C" },
          { label: "Gerçekleşen (kg)", data: yieldData.map((d) => d.actual_yield_kg), backgroundColor: "#1F4D3A" },
        ],
      },
      options: { responsive: true, plugins: { legend: { position: "bottom" } } },
    });

    new Chart(document.getElementById("balanceChart"), {
      type: "doughnut",
      data: {
        labels: ["Gelir", "Gider"],
        datasets: [{ data: [summary.total_revenue, summary.total_expenses], backgroundColor: ["#1F4D3A", "#B4483A"] }],
      },
      options: { responsive: true, plugins: { legend: { position: "bottom" } } },
    });
  } catch (e) {
    viewRoot.innerHTML = errorCard(e);
  }
}

function summaryCard(label, value) {
  return `<div class="summary-card"><div class="label">${label}</div><div class="value">${value ?? "—"}</div></div>`;
}

function errorCard(e) {
  return `<div class="card" style="border-left:4px solid var(--danger)">
    <strong>Bir sorun oluştu:</strong> ${e.message || e}
    <p style="color:var(--ink-soft);font-size:12.5px;margin-top:8px">
      API adresinin (js/api.js içindeki API_BASE) doğru ve backend'in çalışır durumda olduğundan emin olun.
    </p>
  </div>`;
}

/* ==========================================================
   GENEL KAYNAK (CRUD) GÖRÜNÜMÜ
   ========================================================== */
async function renderResourceView(key) {
  const resource = RESOURCES[key];
  viewTitle.textContent = resource.title;
  viewSubtitle.textContent = resource.subtitle;

  try {
    // Referans tabloları önceden yükle (select kutuları + etiketler için)
    for (const f of resource.fields) {
      if (f.refTable) await ensureRef(f.refTable);
    }
    const rows = await Api.get(`/api/${key}`);

    viewRoot.innerHTML = `
      <div class="resource-toolbar">
        <button class="btn secondary" onclick="renderView()"><i class="fa-solid fa-rotate"></i> Yenile</button>
        <button class="btn" id="addBtn"><i class="fa-solid fa-plus"></i> Yeni Kayıt</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr>${resource.fields.map((f) => `<th>${f.label}</th>`).join("")}<th>İşlem</th></tr></thead>
          <tbody>
            ${
              rows.length
                ? rows.map((row) => renderRow(key, resource, row)).join("")
                : `<tr class="empty-row"><td colspan="${resource.fields.length + 1}">Henüz kayıt yok. "Yeni Kayıt" ile ekleyin.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    `;

    document.getElementById("addBtn").addEventListener("click", () => openModal(key, null));
  } catch (e) {
    viewRoot.innerHTML = errorCard(e);
  }
}

function renderRow(key, resource, row) {
  const cells = resource.fields
    .map((f) => {
      let display = row[f.key];
      if (f.type === "select" && f.refTable) {
        const refs = state.refCache;
        const list = refs[f.refTable] || [];
        const match = list.find((r) => r.id === row[f.key]);
        display = match ? (typeof f.refLabel === "function" ? f.refLabel(match, refs) : match[f.refLabel]) : "—";
      } else if (f.type === "select" && f.options) {
        const opt = f.options.find((o) => o[0] === row[f.key]);
        display = opt ? opt[1] : row[f.key] ?? "—";
        if (["status", "is_active", "is_completed"].includes(f.key)) {
          display = `<span class="badge ${row[f.key]}">${display}</span>`;
        }
      } else if (f.type === "checkbox") {
        display = `<span class="badge ${row[f.key]}">${row[f.key] ? "Evet" : "Hayır"}</span>`;
      } else if (f.type === "number") {
        display = `<span class="num-cell">${fmtNum(row[f.key])}</span>`;
      } else {
        display = row[f.key] ?? "—";
      }
      return `<td>${display}</td>`;
    })
    .join("");

  return `<tr>
    ${cells}
    <td>
      <button class="btn small secondary" onclick='openModal("${key}", ${JSON.stringify(row.id)})'><i class="fa-solid fa-pen"></i></button>
      <button class="btn small danger" onclick='deleteRecord("${key}", ${JSON.stringify(row.id)})'><i class="fa-solid fa-trash"></i></button>
    </td>
  </tr>`;
}

/* ==========================================================
   MODAL FORM (ekle / düzenle)
   ========================================================== */
const modalBackdrop = document.getElementById("modalBackdrop");
const modalForm = document.getElementById("modalForm");
const modalTitle = document.getElementById("modalTitle");
document.getElementById("modalClose").addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (e) => { if (e.target === modalBackdrop) closeModal(); });

async function openModal(key, id) {
  const resource = RESOURCES[key];
  state.editing = { key, id };
  modalTitle.textContent = id ? `${resource.title} - Düzenle` : `${resource.title} - Yeni Kayıt`;

  let existing = {};
  if (id) {
    existing = await Api.get(`/api/${key}/${id}`);
  }

  modalForm.innerHTML =
    resource.fields
      .map((f) => {
        const value = existing[f.key] ?? (typeof f.default === "function" ? f.default() : f.default) ?? "";
        return `<div class="field" data-key="${f.key}">
          <label>${f.label}${f.required ? " *" : ""}</label>
          ${renderInput(f, value)}
        </div>`;
      })
      .join("") +
    `<div class="modal-actions">
      <button type="button" class="btn secondary" onclick="closeModal()">Vazgeç</button>
      <button type="submit" class="btn">${id ? "Güncelle" : "Kaydet"}</button>
    </div>`;

  // select kutularını doldur (refTable olanlar)
  resource.fields.forEach((f) => {
    if (f.refTable) {
      const select = modalForm.querySelector(`[data-key="${f.key}"] select`);
      const list = state.refCache[f.refTable] || [];
      select.innerHTML =
        `<option value="">— Seçiniz —</option>` +
        list
          .map((r) => {
            const label = typeof f.refLabel === "function" ? f.refLabel(r, state.refCache) : r[f.refLabel];
            const selected = existing[f.key] === r.id ? "selected" : "";
            return `<option value="${r.id}" ${selected}>${label}</option>`;
          })
          .join("");
    }
  });

  modalBackdrop.classList.add("open");
}

function renderInput(f, value) {
  if (f.type === "select" && f.refTable) return `<select></select>`; // openModal içinde doldurulur
  if (f.type === "select") {
    return `<select>${["", ...f.options].map((o) => {
      if (o === "") return `<option value="">— Seçiniz —</option>`;
      const selected = o[0] === value ? "selected" : "";
      return `<option value="${o[0]}" ${selected}>${o[1]}</option>`;
    }).join("")}</select>`;
  }
  if (f.type === "checkbox") return `<input type="checkbox" ${value ? "checked" : ""} style="width:18px;height:18px" />`;
  if (f.type === "textarea") return `<textarea rows="2">${value ?? ""}</textarea>`;
  return `<input type="${f.type}" ${f.step ? `step="${f.step}"` : ""} value="${value ?? ""}" />`;
}

function closeModal() {
  modalBackdrop.classList.remove("open");
  state.editing = null;
}

modalForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const { key, id } = state.editing;
  const resource = RESOURCES[key];
  const payload = {};

  resource.fields.forEach((f) => {
    const container = modalForm.querySelector(`[data-key="${f.key}"]`);
    if (f.type === "checkbox") {
      payload[f.key] = container.querySelector("input").checked;
    } else {
      const raw = container.querySelector("input,select,textarea").value;
      if (raw === "") {
        payload[f.key] = null;
      } else if (f.type === "number") {
        payload[f.key] = Number(raw);
      } else {
        payload[f.key] = raw;
      }
    }
  });

  try {
    if (id) {
      await Api.put(`/api/${key}/${id}`, payload);
      showToast("Kayıt güncellendi.");
    } else {
      await Api.post(`/api/${key}`, payload);
      showToast("Kayıt eklendi.");
    }
    closeModal();
    state.refCache = {}; // referans önbelleğini sıfırla, taze veri gelsin
    renderView();
  } catch (err) {
    showToast(err.message, true);
  }
});

async function deleteRecord(key, id) {
  if (!confirm("Bu kaydı silmek istediğinize emin misiniz?")) return;
  try {
    await Api.del(`/api/${key}/${id}`);
    showToast("Kayıt silindi.");
    renderView();
  } catch (err) {
    showToast(err.message, true);
  }
}

/* ==========================================================
   RAPORLAR
   ========================================================== */
async function renderReports() {
  viewTitle.textContent = "Raporlar ve Analiz";
  viewSubtitle.textContent = "Kâr-zarar, bahçe verimi ve personel verimliliği";

  try {
    const [pl, gy, pp] = await Promise.all([
      Api.get("/api/reports/profit-loss"),
      Api.get("/api/reports/garden-yield"),
      Api.get("/api/reports/personnel-productivity"),
    ]);

    viewRoot.innerHTML = `
      <div class="summary-grid">
        ${summaryCard("Toplam Gelir (TL)", fmtNum(pl.total_income))}
        ${summaryCard("Toplam Gider (TL)", fmtNum(pl.total_expenses))}
        ${summaryCard("Net Kâr (TL)", fmtNum(pl.net_profit))}
      </div>

      <h3 style="margin:22px 0 10px;color:var(--tea-deep)">Kategoriye Göre Giderler</h3>
      <div class="table-wrap" style="margin-bottom:24px">
        <table>
          <thead><tr><th>Kategori</th><th>Tutar (TL)</th></tr></thead>
          <tbody>
            ${Object.entries(pl.expense_by_category).map(([k, v]) => `<tr><td>${k}</td><td class="num-cell">${fmtNum(v)}</td></tr>`).join("") || `<tr class="empty-row"><td colspan="2">Veri yok</td></tr>`}
          </tbody>
        </table>
      </div>

      <h3 style="margin:22px 0 10px;color:var(--tea-deep)">Bahçe Verimi (Tahmini vs Gerçekleşen)</h3>
      <div class="table-wrap" style="margin-bottom:24px">
        <table>
          <thead><tr><th>Bahçe</th><th>Tahmini (kg)</th><th>Gerçekleşen (kg)</th><th>Fark (kg)</th><th>Fark (%)</th></tr></thead>
          <tbody>
            ${gy.map((r) => `<tr><td>${r.name}</td><td class="num-cell">${fmtNum(r.estimated_yield_kg)}</td><td class="num-cell">${fmtNum(r.actual_yield_kg)}</td><td class="num-cell">${fmtNum(r.variance_kg)}</td><td class="num-cell">${fmtNum(r.variance_pct)}%</td></tr>`).join("") || `<tr class="empty-row"><td colspan="5">Veri yok</td></tr>`}
          </tbody>
        </table>
      </div>

      <h3 style="margin:22px 0 10px;color:var(--tea-deep)">Personel Verimliliği</h3>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Personel</th><th>Toplam (kg)</th><th>Görev Sayısı</th><th>Tamamlanan</th><th>Tahmini Kazanç (TL)</th></tr></thead>
          <tbody>
            ${pp.map((r) => `<tr><td>${r.name}</td><td class="num-cell">${fmtNum(r.total_kg_harvested)}</td><td class="num-cell">${r.total_tasks}</td><td class="num-cell">${r.completed_tasks}</td><td class="num-cell">${fmtNum(r.estimated_earning)}</td></tr>`).join("") || `<tr class="empty-row"><td colspan="5">Veri yok</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  } catch (e) {
    viewRoot.innerHTML = errorCard(e);
  }
}

/* ==========================================================
   EXCEL İÇE / DIŞA AKTARIM
   ========================================================== */
const EXPORTABLE_TABLES = [
  "gardens", "personnel", "companies", "harvest_seasons", "garden_seasons",
  "tasks", "transport", "sales", "expenses", "incomes", "pruning_activities",
];

function renderExcel() {
  viewTitle.textContent = "Excel İçe / Dışa Aktarım";
  viewSubtitle.textContent = "Tabloları Excel olarak indirin veya Excel'den veri yükleyin";

  viewRoot.innerHTML = `<div class="excel-grid">
    ${EXPORTABLE_TABLES.map((t) => `
      <div class="excel-card">
        <h4>${RESOURCES[t]?.title || t}</h4>
        <button class="btn secondary small" onclick="exportTable('${t}')"><i class="fa-solid fa-download"></i> Excel olarak indir</button>
        <div class="row">
          <input type="file" accept=".xlsx" id="file-${t}" />
          <button class="btn small" onclick="importTable('${t}')"><i class="fa-solid fa-upload"></i> Yükle</button>
        </div>
      </div>
    `).join("")}
  </div>`;
}

function exportTable(table) {
  window.open(`${API_BASE}/api/excel/export/${table}`, "_blank");
}

async function importTable(table) {
  const input = document.getElementById(`file-${table}`);
  if (!input.files.length) { showToast("Önce bir dosya seçin.", true); return; }
  const formData = new FormData();
  formData.append("file", input.files[0]);
  try {
    const res = await fetch(`${API_BASE}/api/excel/import/${table}`, { method: "POST", body: formData });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || "Yükleme başarısız");
    showToast(`${body.inserted} kayıt eklendi.`);
    input.value = "";
  } catch (err) {
    showToast(err.message, true);
  }
}

/* ==========================================================
   BAŞLANGIÇ
   ========================================================== */
async function checkHealth() {
  const dot = document.getElementById("apiStatusDot");
  const text = document.getElementById("apiStatusText");
  try {
    await Api.health();
    dot.className = "status-dot ok";
    text.textContent = "API bağlantısı aktif";
  } catch (e) {
    dot.className = "status-dot err";
    text.textContent = "API'ye ulaşılamıyor";
  }
}

checkHealth();
renderView();
