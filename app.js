const LS_DRAFT = "tymm_mobil_draft_v2";
const LS_SAVED = "tymm_mobil_saved_v2";
const LS_PREFS = "tymm_mobil_prefs_v2";

const GOOGLE_FORM_URLS = {
  "Ders Gözlem Formu": {
    "3": "https://docs.google.com/forms/d/e/1FAIpQLSf7tA6vWtbqv2cVChkIB77B7-JbdfoyiMHRK6wgiu6BFQwdVg/viewform",
    "6": "https://docs.google.com/forms/d/e/1FAIpQLSevtRmxfTVQS6Om7n9z3jm6QddqTGJl8RbQd5VN1rFxPR5y1A/viewform",
    "7": "https://docs.google.com/forms/d/e/1FAIpQLSdQnpps3ffsyk1CPHF2dkZd8r8esBVHIcPaP8zpSGahAK_pdw/viewform"
  },
  "Ünite Sonu Görüşme Formu": {
    "3": "https://docs.google.com/forms/d/e/1FAIpQLSfcRSuaWAlpSc_DLBVdezijKoFd9vPCYopLbZjRuvlVizM0Mw/viewform",
    "6": "https://docs.google.com/forms/d/e/1FAIpQLScN4ExQ0qF8cvTlyFGSgLoCFSGANsnCp9tZykaoDHGUs5YdlA/viewform",
    "7": "https://docs.google.com/forms/d/e/1FAIpQLSfVMlrXFg1GYQNTEGo6lh_-yJ4_Uwfg42PGl3WwVNz2RzAmsA/viewform"
  }
};

let aktifTab = "gozlem";
let state = {
  gozlem: {
    ust: {},
    maddeler: {},
    alt: { yorum: "", otp: "", notlar: "" }
  },
  gorusme: {
    ust: {},
    cevaplar: {}
  }
};

function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._tm);
  t._tm = setTimeout(() => t.classList.remove("show"), 2600);
}

function bugunISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const g = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${g}`;
}

function isoToTr(iso) {
  if (!iso || !iso.includes("-")) return iso || "";
  const [y, m, g] = iso.split("-");
  return `${g}.${m}.${y}`;
}

function dosyaAdiSade(s) {
  const map = { "ç":"c","Ç":"C","ğ":"g","Ğ":"G","ı":"i","İ":"I","ö":"o","Ö":"O","ş":"s","Ş":"S","ü":"u","Ü":"U" };
  return (s || "TYMM_Form")
    .replace(/[çÇğĞıİöÖşŞüÜ]/g, (c) => map[c] || c)
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "TYMM_Form";
}

function renderGozlemMaddeleri() {
  const alan = document.getElementById("gz_maddeler_alani");
  alan.innerHTML = "";
  for (const grup of GOZLEM_GRUPLARI) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `<div class="card-title"><span>c. ${grup.baslik}</span></div>`;
    for (const [no, metin] of grup.maddeler) {
      const box = document.createElement("div");
      box.className = "item-box";
      box.innerHTML = `
        <p class="item-text"><span class="item-no">${no}</span>${metin}</p>
        <div class="pill-group" data-madde="${no}">
          <button type="button" class="pill" data-val="Gözlemlendi">Gözlemlendi</button>
          <button type="button" class="pill" data-val="Kısmen Gözlemlendi">Kısmen</button>
          <button type="button" class="pill" data-val="Gözlemlenmedi">Gözlemlenmedi</button>
        </div>
        <div class="chips" data-chips="${no}">
          ${HIZLI_ACIKLAMALAR.map((h) => `<button type="button" class="chip" data-chip="${h}">+ ${h}</button>`).join("")}
        </div>
        <input type="text" data-aciklama="${no}" placeholder="Açıklama (Kısmen / Gözlemlenmedi veya not varsa)...">
      `;
      card.appendChild(box);
    }
    alan.appendChild(card);
  }
}

function renderGorusmeSorulari() {
  const alan = document.getElementById("gr_sorular_alani");
  alan.innerHTML = "";
  let idx = 0;
  function soruEkle(parent, s) {
    const id = idx++;
    const box = document.createElement("div");
    box.className = "item-box";
    if (s.tip === "eh") {
      box.innerHTML = `
        <p class="item-text">${s.metin}</p>
        <div class="pill-group" data-gr-eh="${id}">
          <button type="button" class="pill" data-val="Evet">Evet</button>
          <button type="button" class="pill" data-val="Hayır">Hayır</button>
        </div>
      `;
    } else {
      box.innerHTML = `
        <p class="item-text">${s.metin}</p>
        <textarea data-gr-metin="${id}" placeholder="Öğretmenin görüşünü buraya yazın veya mikrofonla dikte edin..."></textarea>
      `;
    }
    parent.appendChild(box);
  }
  for (const bolum of GORUSME_BOLUMLERI) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `<div class="card-title"><span>${bolum.baslik}</span></div>`;
    if (bolum.sorular) {
      for (const s of bolum.sorular) soruEkle(card, s);
    }
    if (bolum.altlar) {
      for (const alt of bolum.altlar) {
        const sub = document.createElement("div");
        sub.className = "sec-sub";
        sub.textContent = alt.alt;
        card.appendChild(sub);
        for (const s of alt.sorular) soruEkle(card, s);
      }
    }
    alan.appendChild(card);
  }
}

function saveDraft() {
  try {
    localStorage.setItem(LS_DRAFT, JSON.stringify(state));
    const prefs = {
      gozlemci: state.gozlem.ust.gozlemci || state.gorusme.ust.gozlemci || "",
      okul_adi: state.gozlem.ust.okul_adi || "",
      il: state.gorusme.ust.il || "",
      gr_okul_adi: state.gorusme.ust.okul_adi || ""
    };
    localStorage.setItem(LS_PREFS, JSON.stringify(prefs));
  } catch (e) {}
  updateProgress();
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(LS_DRAFT);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.gozlem && parsed.gorusme) state = parsed;
    }
    const prefs = JSON.parse(localStorage.getItem(LS_PREFS) || "{}");
    if (!state.gozlem.ust.gozlemci && prefs.gozlemci) state.gozlem.ust.gozlemci = prefs.gozlemci;
    if (!state.gorusme.ust.gozlemci && prefs.gozlemci) state.gorusme.ust.gozlemci = prefs.gozlemci;
    if (!state.gozlem.ust.okul_adi && prefs.okul_adi) state.gozlem.ust.okul_adi = prefs.okul_adi;
    if (!state.gorusme.ust.il && prefs.il) state.gorusme.ust.il = prefs.il;
    if (!state.gozlem.ust.tarih_bas) state.gozlem.ust.tarih_bas = bugunISO();
    if (!state.gozlem.ust.tarih_bit) state.gozlem.ust.tarih_bit = bugunISO();
    if (!state.gorusme.ust.tarih) state.gorusme.ust.tarih = bugunISO();
  } catch (e) {}
}

function syncUI() {
  const gzFields = ["gozlemci","okul_adi","ogretmen_adi","unite","cikti_no","tarih_bas","tarih_bit","ders_saati","ayrilan_saat"];
  for (const k of gzFields) {
    const el = document.getElementById("gz_" + k);
    if (el) el.value = state.gozlem.ust[k] || "";
  }
  const gzRadios = ["sinif","kidem","bolge","okul_turu","egitim","egitim_kimden"];
  for (const k of gzRadios) {
    const val = state.gozlem.ust[k] || "";
    document.querySelectorAll(`[data-radio="gz_${k}"] .pill`).forEach((b) => {
      b.classList.toggle("sel", b.dataset.val === val);
    });
  }
  for (let no = 1; no <= 24; no++) {
    const m = state.gozlem.maddeler[no] || { secim: "", aciklama: "" };
    document.querySelectorAll(`[data-madde="${no}"] .pill`).forEach((b) => {
      b.classList.remove("sel-green", "sel-amber", "sel-red");
      if (b.dataset.val === m.secim) {
        if (m.secim === "Gözlemlendi") b.classList.add("sel-green");
        else if (m.secim === "Kısmen Gözlemlendi") b.classList.add("sel-amber");
        else b.classList.add("sel-red");
      }
    });
    const inp = document.querySelector(`[data-aciklama="${no}"]`);
    if (inp) inp.value = m.aciklama || "";
  }
  document.getElementById("gz_yorum").value = state.gozlem.alt.yorum || "";
  document.getElementById("gz_otp").value = state.gozlem.alt.otp || "";
  document.getElementById("gz_notlar").value = state.gozlem.alt.notlar || "";

  const grFields = ["tarih","saat_bas","saat_bit","gozlemci","il","okul_adi","ogretmen_adi","unite","hizmet_bolge","hizmet_alan"];
  for (const k of grFields) {
    const el = document.getElementById("gr_" + k);
    if (el) el.value = state.gorusme.ust[k] || "";
  }
  const grRadios = ["sinif","kidem","bolge","okul_turu","egitim","egitim_kimden"];
  for (const k of grRadios) {
    const val = state.gorusme.ust[k] || "";
    document.querySelectorAll(`[data-radio="gr_${k}"] .pill`).forEach((b) => {
      b.classList.toggle("sel", b.dataset.val === val);
    });
  }
  document.querySelectorAll("[data-gr-eh]").forEach((grp) => {
    const id = grp.dataset.grEh;
    const val = state.gorusme.cevaplar[id] || "";
    grp.querySelectorAll(".pill").forEach((b) => {
      b.classList.remove("sel-green", "sel-red");
      if (b.dataset.val === val) b.classList.add(val === "Evet" ? "sel-green" : "sel-red");
    });
  });
  document.querySelectorAll("[data-gr-metin]").forEach((ta) => {
    ta.value = state.gorusme.cevaplar[ta.dataset.grMetin] || "";
  });

  updateProgress();
  renderSavedList();
}

function updateProgress() {
  const badge = document.getElementById("statusBadge");
  const bar = document.getElementById("progressBar");
  if (aktifTab === "gozlem") {
    let done = 0;
    for (let i = 1; i <= 24; i++) if (state.gozlem.maddeler[i] && state.gozlem.maddeler[i].secim) done++;
    badge.textContent = `${done} / 24 madde`;
    bar.style.width = `${Math.round((done / 24) * 100)}%`;
  } else if (aktifTab === "gorusme") {
    const total = document.querySelectorAll("[data-gr-eh], [data-gr-metin]").length;
    let done = 0;
    for (const k of Object.keys(state.gorusme.cevaplar)) {
      if ((state.gorusme.cevaplar[k] || "").trim()) done++;
    }
    badge.textContent = `${done} / ${total} soru`;
    bar.style.width = `${total ? Math.round((done / total) * 100) : 0}%`;
  } else {
    badge.textContent = "Kayıtlar";
    bar.style.width = "100%";
  }
}

function buildPayload() {
  if (aktifTab === "gorusme") {
    const u = state.gorusme.ust;
    const ust = {
      "Görüşme Tarihi": isoToTr(u.tarih),
      "Görüşme Başlangıç Saati": u.saat_bas || "",
      "Görüşme Bitiş Saati": u.saat_bit || "",
      "Görüşme Yapan (Formu Dolduran) Görevli Öğretmen Adı": u.gozlemci || "",
      "Görüşme Yapılan İl": u.il || "",
      "Görüşme Yapılan Okul Adı": u.okul_adi || "",
      "Görüşme Yapılan Öğretmenin Adı Soyadı": u.ogretmen_adi || "",
      "Görev Yaptığınız Sınıf Seviyesi": u.sinif || "",
      "Görüşme Yapılan Ünite Adı": u.unite || "",
      "Görüşme Yapılan Öğretmenin Mesleki Kıdemi": u.kidem || "",
      "Okulun Bulunduğu Bölge": u.bolge || "",
      "Görüşme yapılan okulun hizmet bölgesi": u.hizmet_bolge || "",
      "Okulun Hizmet Alanı": u.hizmet_alan || "",
      "Görüşülen Öğretmenin Görev Yaptığı Okul Türü": u.okul_turu || "",
      "Görüşülen Öğretmen TYMM hakkında eğitim aldı mı?": u.egitim || "",
      "Görüşülen Öğretmen TYMM eğitimini kimden aldı?": u.egitim_kimden || ""
    };
    const bolumler = [];
    let idx = 0;
    for (const b of GORUSME_BOLUMLERI) {
      const bObj = { baslik: b.baslik, sorular: [], altlar: [] };
      if (b.sorular) {
        for (const s of b.sorular) {
          const val = (state.gorusme.cevaplar[idx++] || "").trim();
          bObj.sorular.push({ tip: s.tip, soru: s.metin, cevap: val });
        }
      }
      if (b.altlar) {
        for (const a of b.altlar) {
          const aObj = { alt: a.alt, sorular: [] };
          for (const s of a.sorular) {
            const val = (state.gorusme.cevaplar[idx++] || "").trim();
            aObj.sorular.push({ tip: s.tip, soru: s.metin, cevap: val });
          }
          bObj.altlar.push(aObj);
        }
      }
      bolumler.push(bObj);
    }
    return {
      surum: 2,
      form_turu: "Ünite Sonu Görüşme Formu",
      olusturma: new Date().toISOString(),
      gozlemci: u.gozlemci || "",
      sinif: (u.sinif || "").replace(/\D/g, ""),
      ust,
      bolumler
    };
  }
  const u = state.gozlem.ust;
  const maddeler = {};
  for (let i = 1; i <= 24; i++) {
    const m = state.gozlem.maddeler[i] || {};
    maddeler[String(i)] = {
      secim: m.secim || "",
      aciklama: (m.aciklama || "").trim()
    };
  }
  return {
    surum: 2,
    form_turu: "Ders Gözlem Formu",
    olusturma: new Date().toISOString(),
    gozlemci: u.gozlemci || "",
    sinif: u.sinif || "",
    ust: {
      okul_adi: (u.okul_adi || "").trim(),
      ogretmen_adi: (u.ogretmen_adi || "").trim(),
      sinif: u.sinif || "",
      unite: (u.unite || "").trim(),
      cikti_no: (u.cikti_no || "").trim(),
      tarih_bas: isoToTr(u.tarih_bas),
      tarih_bit: isoToTr(u.tarih_bit || u.tarih_bas),
      ders_saati: (u.ders_saati || "").trim(),
      ayrilan_saat: (u.ayrilan_saat || "").trim(),
      kidem: u.kidem || "",
      bolge: u.bolge || "",
      okul_turu: u.okul_turu || "",
      egitim: u.egitim || "",
      egitim_kimden: u.egitim_kimden || "",
      yorum: (state.gozlem.alt.yorum || "").trim(),
      otp: (state.gozlem.alt.otp || "").trim(),
      notlar: (state.gozlem.alt.notlar || "").trim()
    },
    maddeler
  };
}

function payloadDosyaAdi(payload, ext = ".tymm.json") {
  const ogretmen = payload.form_turu === "Ders Gözlem Formu"
    ? payload.ust.ogretmen_adi
    : payload.ust["Görüşme Yapılan Öğretmenin Adı Soyadı"];
  const ek = payload.form_turu === "Ders Gözlem Formu" ? "Ders_Gozlem_Formu" : "Unite_Sonu_Gorusme_Formu";
  return `${dosyaAdiSade(ogretmen || "TYMM")}_${ek}${ext}`;
}

async function shareOrDownload(blob, dosyaAdi, mime, shareText) {
  const file = new File([blob], dosyaAdi, { type: mime });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ title: dosyaAdi, text: shareText, files: [file] });
      toast("Paylaşım penceresi açıldı.");
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = dosyaAdi;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast(`İndirildi: ${dosyaAdi}`);
}

async function exportPayload(payload) {
  const dosyaAdi = payloadDosyaAdi(payload, ".tymm.json");
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
  await shareOrDownload(blob, dosyaAdi, "application/json", "TYMM Form dosyası (VeriAktarici_v2 ile açın)");
}

async function exportDocx(payload) {
  const dosyaAdi = payloadDosyaAdi(payload, ".docx");
  const bytes = window.TYMMDocx.buildBytes(payload);
  const mime = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  const blob = new Blob([bytes], { type: mime });
  await shareOrDownload(blob, dosyaAdi, mime, "TYMM Resmi Word Formu");
}

async function copyTextSafe(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {}
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch (e) {
    return false;
  }
}

async function openGoogleForm(payload) {
  const encoded = window.TYMMAutoFill.encodePayload(payload);
  await copyTextSafe(encoded);
  const url = window.TYMMAutoFill.buildPrefilledGoogleFormUrl(payload);
  toast("1. sayfa dolu açılıyor! Sonraki sayfalar için yer iminden 'TYMM Doldur'u çalıştırın.");
  window.open(url, "_blank", "noopener");
}

async function openMebbis(payload) {
  const encoded = window.TYMMAutoFill.encodePayload(payload);
  const copied = await copyTextSafe(encoded);
  toast(copied
    ? "MEBBİS verisi kopyalandı! Giriş yapıp formu açınca yer iminden 'TYMM Doldur'u çalıştırın."
    : "MEBBİS açılıyor. Kısayol çalıştırıldığında veriyi yapıştırabilirsiniz.");
  window.open(window.TYMMAutoFill.MEB_URL, "_blank", "noopener");
}

function getSaved() {
  try { return JSON.parse(localStorage.getItem(LS_SAVED) || "[]"); }
  catch (e) { return []; }
}

function setSaved(list) {
  try { localStorage.setItem(LS_SAVED, JSON.stringify(list)); } catch (e) {}
  renderSavedList();
}

function saveToDeviceList() {
  const payload = buildPayload();
  const list = getSaved();
  const ogretmen = payload.form_turu === "Ders Gözlem Formu"
    ? (payload.ust.ogretmen_adi || "İsimsiz Öğretmen")
    : (payload.ust["Görüşme Yapılan Öğretmenin Adı Soyadı"] || "İsimsiz Öğretmen");
  const rec = {
    id: Date.now(),
    baslik: `${ogretmen} — ${payload.form_turu}`,
    tarih: new Date().toLocaleString("tr-TR"),
    tab: aktifTab,
    snapshot: JSON.parse(JSON.stringify(aktifTab === "gozlem" ? state.gozlem : state.gorusme)),
    payload
  };
  list.unshift(rec);
  setSaved(list);
  toast("Form bu cihaza kaydedildi.");
}

function renderSavedList() {
  const list = getSaved();
  document.getElementById("savedCount").textContent = list.length;
  const box = document.getElementById("savedList");
  if (!list.length) {
    box.innerHTML = `<p class="hint">Henüz kayıtlı form yok. Formu doldurup <b>Cihaza Kaydet</b> diyerek burada biriktirebilirsiniz.</p>`;
    return;
  }
  box.innerHTML = "";
  for (const item of list) {
    const row = document.createElement("div");
    row.className = "saved-row";
    row.innerHTML = `
      <div>
        <div style="font-weight:700;font-size:0.9rem">${item.baslik}</div>
        <div class="saved-meta">${item.tarih}</div>
      </div>
      <div class="saved-actions">
        <button type="button" class="btn-sm" style="background:#e8f0fe;color:#1443ad" data-open="${item.id}">Aç</button>
        <button type="button" class="btn-sm" style="background:#dcfce7;color:#15803d" data-docx="${item.id}">Word</button>
        <button type="button" class="btn-sm" style="background:#e0f2fe;color:#0369a1" data-share="${item.id}">JSON</button>
        <button type="button" class="btn-sm" style="background:#fee2e2;color:#b91c1c" data-del="${item.id}">Sil</button>
      </div>
    `;
    box.appendChild(row);
  }
}

function switchTab(tab) {
  aktifTab = tab;
  document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  document.getElementById("tab-gozlem").classList.toggle("hidden", tab !== "gozlem");
  document.getElementById("tab-gorusme").classList.toggle("hidden", tab !== "gorusme");
  document.getElementById("tab-kayitlar").classList.toggle("hidden", tab !== "kayitlar");
  document.getElementById("bottomBar").classList.toggle("hidden", tab === "kayitlar");
  updateProgress();
}

function bindEvents() {
  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.addEventListener("click", () => switchTab(b.dataset.tab));
  });

  // Ders gözlem üst alanlar
  ["gozlemci","okul_adi","ogretmen_adi","unite","cikti_no","tarih_bas","tarih_bit","ders_saati","ayrilan_saat"].forEach((k) => {
    document.getElementById("gz_" + k).addEventListener("input", (e) => {
      state.gozlem.ust[k] = e.target.value;
      if (k === "tarih_bas" && !state.gozlem.ust.tarih_bit) {
        state.gozlem.ust.tarih_bit = e.target.value;
        document.getElementById("gz_tarih_bit").value = e.target.value;
      }
      saveDraft();
    });
  });

  ["yorum","otp","notlar"].forEach((k) => {
    document.getElementById("gz_" + k).addEventListener("input", (e) => {
      state.gozlem.alt[k] = e.target.value;
      saveDraft();
    });
  });

  // Görüşme üst alanlar
  ["tarih","saat_bas","saat_bit","gozlemci","il","okul_adi","ogretmen_adi","unite","hizmet_bolge","hizmet_alan"].forEach((k) => {
    document.getElementById("gr_" + k).addEventListener("input", (e) => {
      state.gorusme.ust[k] = e.target.value;
      saveDraft();
    });
  });

  // Delegated click handler for pills, chips, saved list
  document.addEventListener("click", (e) => {
    const pill = e.target.closest(".pill");
    if (pill) {
      const grp = pill.parentElement;
      if (grp.dataset.radio) {
        const [prefix, ...rest] = grp.dataset.radio.split("_");
        const key = rest.join("_");
        if (prefix === "gz") state.gozlem.ust[key] = pill.dataset.val;
        else state.gorusme.ust[key] = pill.dataset.val;
        syncUI();
        saveDraft();
        return;
      }
      if (grp.dataset.madde) {
        const no = grp.dataset.madde;
        state.gozlem.maddeler[no] = state.gozlem.maddeler[no] || { secim: "", aciklama: "" };
        state.gozlem.maddeler[no].secim = pill.dataset.val;
        syncUI();
        saveDraft();
        return;
      }
      if (grp.dataset.grEh) {
        state.gorusme.cevaplar[grp.dataset.grEh] = pill.dataset.val;
        syncUI();
        saveDraft();
        return;
      }
    }

    const chip = e.target.closest(".chip");
    if (chip) {
      const no = chip.parentElement.dataset.chips;
      state.gozlem.maddeler[no] = state.gozlem.maddeler[no] || { secim: "", aciklama: "" };
      state.gozlem.maddeler[no].aciklama = chip.dataset.chip;
      const inp = document.querySelector(`[data-aciklama="${no}"]`);
      if (inp) inp.value = chip.dataset.chip;
      saveDraft();
      return;
    }

    const openId = e.target.dataset.open;
    if (openId) {
      const item = getSaved().find((x) => String(x.id) === openId);
      if (item) {
        if (item.tab === "gozlem") state.gozlem = JSON.parse(JSON.stringify(item.snapshot));
        else state.gorusme = JSON.parse(JSON.stringify(item.snapshot));
        saveDraft();
        syncUI();
        switchTab(item.tab);
        toast("Kayıtlı form açıldı.");
      }
      return;
    }

    const docxId = e.target.dataset.docx;
    if (docxId) {
      const item = getSaved().find((x) => String(x.id) === docxId);
      if (item) exportDocx(item.payload);
      return;
    }

    const shareId = e.target.dataset.share;
    if (shareId) {
      const item = getSaved().find((x) => String(x.id) === shareId);
      if (item) exportPayload(item.payload);
      return;
    }

    const delId = e.target.dataset.del;
    if (delId) {
      if (confirm("Bu kayıtlı formu silmek istiyor musunuz?")) {
        setSaved(getSaved().filter((x) => String(x.id) !== delId));
        toast("Kayıt silindi.");
      }
      return;
    }
  });

  document.addEventListener("input", (e) => {
    if (e.target.dataset.aciklama) {
      const no = e.target.dataset.aciklama;
      state.gozlem.maddeler[no] = state.gozlem.maddeler[no] || { secim: "", aciklama: "" };
      state.gozlem.maddeler[no].aciklama = e.target.value;
      saveDraft();
    } else if (e.target.dataset.grMetin) {
      state.gorusme.cevaplar[e.target.dataset.grMetin] = e.target.value;
      saveDraft();
    }
  });

  document.getElementById("btnSaveLocal").addEventListener("click", saveToDeviceList);
  document.getElementById("btnExportDocx").addEventListener("click", () => {
    exportDocx(buildPayload());
  });
  document.getElementById("btnExport").addEventListener("click", () => {
    exportPayload(buildPayload());
  });
  document.getElementById("btnOpenGfGozlem").addEventListener("click", () => {
    openGoogleForm(buildPayload());
  });
  document.getElementById("btnOpenGfGorusme").addEventListener("click", () => {
    openGoogleForm(buildPayload());
  });
  document.getElementById("btnOpenMebGozlem").addEventListener("click", () => {
    openMebbis(buildPayload());
  });
  document.getElementById("btnOpenMebGorusme").addEventListener("click", () => {
    openMebbis(buildPayload());
  });

  const bmModal = document.getElementById("bmModal");
  const bmDragLink = document.getElementById("bmDragLink");
  const bmCode = window.TYMMAutoFill.buildBookmarkletCode();
  bmDragLink.setAttribute("href", bmCode);
  bmDragLink.addEventListener("click", (e) => {
    e.preventDefault();
    toast("Bu bağlantıyı tarayıcının Yer İmleri çubuğuna sürükleyin veya 'Kısayol Kodunu Kopyala'ya basın.");
  });
  function openBmModal() { bmModal.classList.remove("hidden"); }
  document.getElementById("btnShowBmGozlem").addEventListener("click", openBmModal);
  document.getElementById("btnShowBmGorusme").addEventListener("click", openBmModal);
  document.getElementById("btnCloseBm").addEventListener("click", () => bmModal.classList.add("hidden"));
  bmModal.addEventListener("click", (e) => { if (e.target === bmModal) bmModal.classList.add("hidden"); });
  document.getElementById("btnCopyBm").addEventListener("click", async () => {
    const ok = await copyTextSafe(bmCode);
    toast(ok ? "Kısayol kodu kopyalandı! Şimdi yer imi URL kısmına yapıştırın." : "Kopyalanamadı, tekrar deneyin.");
  });
  document.getElementById("btnReset").addEventListener("click", () => {
    if (!confirm("Aktif form temizlensin mi? (Gözlemci adı ve okul bilgisi korunur.)")) return;
    if (aktifTab === "gozlem") {
      const gozlemci = state.gozlem.ust.gozlemci || "";
      const okul_adi = state.gozlem.ust.okul_adi || "";
      const bolge = state.gozlem.ust.bolge || "";
      const okul_turu = state.gozlem.ust.okul_turu || "";
      state.gozlem = {
        ust: { gozlemci, okul_adi, bolge, okul_turu, tarih_bas: bugunISO(), tarih_bit: bugunISO() },
        maddeler: {},
        alt: { yorum: "", otp: "", notlar: "" }
      };
    } else {
      const gozlemci = state.gorusme.ust.gozlemci || "";
      const il = state.gorusme.ust.il || "";
      const okul_adi = state.gorusme.ust.okul_adi || "";
      state.gorusme = {
        ust: { gozlemci, il, okul_adi, tarih: bugunISO() },
        cevaplar: {}
      };
    }
    saveDraft();
    syncUI();
    toast("Yeni form için temizlendi.");
  });
}

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

// Ana Ekrana Ekle (PWA) butonu: eklendiğinde / ana ekrandan açıldığında gizlenir
(function initInstallBanner() {
  const LS_INSTALLED = "tymm_pwa_installed_v2";
  const banner = document.getElementById("installBanner");
  const btn = document.getElementById("btnInstall");
  const iosModal = document.getElementById("iosModal");
  const btnIosDone = document.getElementById("btnIosDone");
  let deferredPrompt = null;

  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  if (isStandalone) {
    try { localStorage.setItem(LS_INSTALLED, "1"); } catch (e) {}
    banner.classList.add("hidden");
    return;
  }

  const alreadyInstalled = (() => {
    try { return localStorage.getItem(LS_INSTALLED) === "1"; } catch (e) { return false; }
  })();

  const ua = navigator.userAgent || "";
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  if (isIOS && !alreadyInstalled) {
    banner.classList.remove("hidden");
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    banner.classList.remove("hidden");
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    try { localStorage.setItem(LS_INSTALLED, "1"); } catch (e) {}
    banner.classList.add("hidden");
    toast("Uygulama ana ekrana eklendi!");
  });

  btn.addEventListener("click", async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const res = await deferredPrompt.userChoice;
      if (res && res.outcome === "accepted") {
        try { localStorage.setItem(LS_INSTALLED, "1"); } catch (e) {}
        banner.classList.add("hidden");
      }
      deferredPrompt = null;
    } else if (isIOS) {
      iosModal.classList.remove("hidden");
    } else {
      toast("Tarayıcı menüsünden 'Ana ekrana ekle' / 'Uygulamayı yükle' seçebilirsiniz.");
    }
  });

  btnIosDone.addEventListener("click", () => {
    iosModal.classList.add("hidden");
    try { localStorage.setItem(LS_INSTALLED, "1"); } catch (e) {}
    banner.classList.add("hidden");
  });

  iosModal.addEventListener("click", (e) => {
    if (e.target === iosModal) iosModal.classList.add("hidden");
  });
})();

renderGozlemMaddeleri();
renderGorusmeSorulari();
loadDraft();
bindEvents();
syncUI();
