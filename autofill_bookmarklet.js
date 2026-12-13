/* TYMM Evrensel Otomatik Doldurucu (Google Form + MEBBİS)
 * - Şifre almaz, sunucu kullanmaz, tamamen tarayıcı içinde çalışır.
 * - Gönder / Kaydet / Onayla butonlarına ASLA basmaz.
 */
(function (global) {
  const MEB_URL = "https://veri.meb.gov.tr/Veri/vtm02011.aspx";
  const CLIP_PREFIX = "TYMM_AUTO_V2:";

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

  function trDateToIso(s) {
    if (!s) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const m = String(s).match(/(\d{1,2})\D+(\d{1,2})\D+(\d{2,4})/);
    if (!m) return "";
    const y = m[3].length === 2 ? "20" + m[3] : m[3];
    return y + "-" + m[2].padStart(2, "0") + "-" + m[1].padStart(2, "0");
  }

  function normalizeCiktiForGoogle(cikti) {
    const raw = String(cikti || "").trim();
    if (!raw) return "";
    const m = raw.match(/(\d+(?:\.\d+)+)/);
    if (!m) return raw;
    return "FB." + m[1] + ".";
  }

  function formatUniteForGoogle(unite, sinif) {
    const raw = String(unite || "").normalize("NFC").replace(/\s+/g, " ").trim();
    if (!raw) return "";
    const s = String(sinif || "").replace(/\D/g, "");
    // Zaten "3.1 Bilimsel Keşif Yolculuğu" biçimindeyse koru
    if (/^\d+\.\d+\s+\S/.test(raw)) return raw;
    // "1. Ünite: Bilimsel Keşif Yolculuğu" veya "Ünite 1: ..." -> "3.1 Bilimsel Keşif Yolculuğu"
    const m = raw.match(/^(?:(\d+)\s*\.?\s*ünite|ünite\s*(\d+))\s*[:\-–.]?\s*(.*)$/i);
    if (m) {
      const no = m[1] || m[2];
      const ad = (m[3] || "").replace(/^[:\-–.\s]+/, "").trim();
      if (s && no && ad) return `${s}.${no} ${ad}`;
      if (s && no && global.TYMMKatalog) {
        const cat = global.TYMMKatalog.loadCatalog();
        const hit = (cat[s] || []).find((u) => String(u.no) === String(no));
        if (hit && hit.ad) return `${s}.${hit.no} ${hit.ad}`;
      }
      return ad || raw;
    }
    // Yalnızca ad yazıldıysa ("Bilimsel Keşif Yolculuğu") katalogdan numarasını bul
    if (s && global.TYMMKatalog) {
      const cat = global.TYMMKatalog.loadCatalog();
      const kLow = raw.replace(/I/g, "ı").replace(/İ/g, "i").toLowerCase();
      const hit = (cat[s] || []).find((u) => u.ad && u.ad.replace(/I/g, "ı").replace(/İ/g, "i").toLowerCase() === kLow);
      if (hit) return `${s}.${hit.no} ${hit.ad}`;
    }
    return raw;
  }

  function buildPrefilledGoogleFormUrl(payload) {
    const sinif = String(payload.sinif || (payload.ust && payload.ust.sinif) || "3").replace(/\D/g, "") || "3";
    const map = GOOGLE_FORM_URLS[payload.form_turu] || GOOGLE_FORM_URLS["Ders Gözlem Formu"];
    const base = map[sinif] || map["3"];
    const params = new URLSearchParams();
    params.set("usp", "pp_url");

    function add(id, val) {
      const v = String(val || "").trim();
      if (v) params.set("entry." + id, v);
    }

    if (payload.form_turu === "Ünite Sonu Görüşme Formu") {
      const u = payload.ust || {};
      add(884368037, trDateToIso(u["Görüşme Tarihi"]));
      add(56721309, u["Görüşme Başlangıç Saati"]);
      add(1495803090, u["Görüşme Bitiş Saati"]);
      add(1932980837, payload.gozlemci || u["Görüşme Yapan (Formu Dolduran) Görevli Öğretmen Adı"]);
      add(1476638336, u["Görüşme Yapılan İl"]);
      add(773696205, u["Görüşme Yapılan Okul Adı"]);
      add(1336765479, u["Görüşme Yapılan Öğretmenin Adı Soyadı"]);
      add(620397786, sinif + ". Sınıf");
      add(1594149790, formatUniteForGoogle(u["Görüşme Yapılan Ünite Adı"], sinif));
      add(1424048924, u["Görüşme Yapılan Öğretmenin Mesleki Kıdemi"]);
      add(1743806855, u["Okulun Bulunduğu Bölge"]);
      add(638286537, u["Görüşme yapılan okulun hizmet bölgesi"]);
      add(2081834596, u["Okulun Hizmet Alanı"]);
      const ot = String(u["Görüşülen Öğretmenin Görev Yaptığı Okul Türü"] || "").trim();
      const otLow = ot.replace(/I/g, "ı").replace(/İ/g, "i").toLowerCase();
      if (otLow.indexOf("ilkokul") !== -1) add(307123835, "İlkokulu");
      else if (otLow.indexOf("ortaokul") !== -1) add(307123835, "Ortaokul");
      add(1229450029, u["Görüşülen Öğretmen TYMM hakkında eğitim aldı mı?"]);
      add(1926979008, u["Görüşülen Öğretmen TYMM eğitimini kimden aldı?"]);
    } else {
      const u = payload.ust || {};
      add(213876618, trDateToIso(u.tarih_bas));
      add(1705887634, trDateToIso(u.tarih_bit || u.tarih_bas));
      add(2106762470, payload.gozlemci);
      if (u.okul_adi && u.okul_adi.indexOf(" - ") !== -1) {
        add(1184964569, u.okul_adi.split(" - ")[0].trim());
      }
      add(1071529484, u.okul_adi);
      add(1461529972, u.ogretmen_adi);
      add(466192531, sinif + ". Sınıf");
      add(1598231150, formatUniteForGoogle(u.unite, sinif));
      add(1243582902, normalizeCiktiForGoogle(u.cikti_no));
    }
    return base + "?" + params.toString();
  }

  function encodePayload(payload) {
    return CLIP_PREFIX + JSON.stringify(payload);
  }

  function tymmAutoFillCore(doc, data) {
    function trK(s) {
      return String(s || "").replace(/I/g, "ı").replace(/İ/g, "i").toLowerCase().trim();
    }
    function sade(s) {
      return trK(s).replace(/^\s*\d+(?:\.\d+)*\s*[\.\)]\s*/, "").replace(/[^a-zçğıöşü0-9\s]/g, " ").replace(/\s+/g, " ").trim();
    }
    function sim(a, b) {
      a = sade(a); b = sade(b);
      if (!a || !b) return 0;
      if (a === b) return 1;
      if (a.length < 2 || b.length < 2) return a === b ? 1 : 0;
      var ma = Object.create(null), i, bg, hit = 0;
      for (i = 0; i < a.length - 1; i++) { bg = a.slice(i, i + 2); ma[bg] = (ma[bg] || 0) + 1; }
      for (i = 0; i < b.length - 1; i++) { bg = b.slice(i, i + 2); if (ma[bg] > 0) { ma[bg]--; hit++; } }
      return (2 * hit) / (a.length + b.length - 2);
    }
    function temizSec(s, opts) {
      s = trK(s);
      if (opts && opts.sonParca && s.indexOf(" - ") !== -1) {
        var ps = s.split(" - ");
        s = ps[ps.length - 1].trim();
      }
      if (opts && opts.numarasiz) s = s.replace(/^\s*\d+(?:\.\d+)*\s*/, "");
      var s2 = s.replace(/\b(o\.?\s*o\.?|ortaokulu|ilkokulu|okulu)\b/g, " ").replace(/\s+/g, " ").trim();
      return s2 || s;
    }
    function enYakin(aranan, secenekler, esik, opts) {
      esik = esik || 0.45;
      var ak = temizSec(aranan, opts);
      if (!ak) return null;
      var i, best = null, bestS = 0;
      for (i = 0; i < secenekler.length; i++) {
        if (trK(secenekler[i]) === trK(aranan)) return secenekler[i];
      }
      for (i = 0; i < secenekler.length; i++) {
        var sk = temizSec(secenekler[i], opts);
        var sc = sim(ak, sk);
        if (ak && sk && (ak.indexOf(sk) !== -1 || sk.indexOf(ak) !== -1)) sc = Math.max(sc, 0.72);
        if (sc > bestS) { bestS = sc; best = secenekler[i]; }
      }
      return bestS >= esik ? best : null;
    }
    function okulTuruSec(hedef, secenekler) {
      var h = trK(hedef), i, sk;
      if (h.indexOf("imam") !== -1) {
        for (i = 0; i < secenekler.length; i++) { if (trK(secenekler[i]).indexOf("imam") !== -1) return secenekler[i]; }
      }
      if (h.indexOf("proje") !== -1) {
        for (i = 0; i < secenekler.length; i++) { if (trK(secenekler[i]).indexOf("proje") !== -1) return secenekler[i]; }
      }
      if (h.indexOf("ilkokul") !== -1) {
        for (i = 0; i < secenekler.length; i++) {
          sk = trK(secenekler[i]);
          if (sk.indexOf("ilkokul") !== -1 && sk.indexOf("ortaokul") === -1) return secenekler[i];
        }
      }
      if (h.indexOf("ortaokul") !== -1) {
        for (i = 0; i < secenekler.length; i++) {
          sk = trK(secenekler[i]);
          if (sk.indexOf("ortaokul") !== -1 && sk.indexOf("imam") === -1 && sk.indexOf("ilkokul") === -1) return secenekler[i];
        }
      }
      return enYakin(hedef, secenekler, 0.5);
    }
    function uniteParcala(s) {
      var k = trK(s).replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
      var no = "", ad = k;
      var m = k.match(/^(?:(\d+)\s*\.?\s*ünite|ünite\s*(\d+))\s*[:\-–.]?\s*(.*)$/);
      if (m) { no = m[1] || m[2]; ad = (m[3] || "").trim(); }
      else {
        m = k.match(/^\d+\s*\.\s*(\d+)\.?\s*[:\-–]?\s*(.*)$/);
        if (m) { no = m[1]; ad = (m[2] || "").trim(); }
        else {
          m = k.match(/^(\d+)\s*[:\-–.]\s*(.*)$/);
          if (m) { no = m[1]; ad = (m[2] || "").trim(); }
        }
      }
      ad = ad.replace(/^[:\-–.\s]+/, "").trim();
      return { no: no, ad: ad, ham: k };
    }
    function uniteEsles(aranan, secenekler) {
      if (!aranan || !secenekler || !secenekler.length) return null;
      var i, ak = trK(aranan);
      for (i = 0; i < secenekler.length; i++) {
        if (trK(secenekler[i]) === ak) return secenekler[i];
      }
      var a = uniteParcala(aranan), best = null, bestSc = 0;
      for (i = 0; i < secenekler.length; i++) {
        var p = uniteParcala(secenekler[i]), sc = 0;
        if (a.ad && p.ad) {
          if (a.ad === p.ad) sc = 1.0;
          else {
            sc = sim(a.ad, p.ad);
            if (a.ad.length >= 6 && p.ad.length >= 6 && (a.ad.indexOf(p.ad) !== -1 || p.ad.indexOf(a.ad) !== -1)) {
              sc = Math.max(sc, 0.85);
            }
          }
          if (a.no && p.no && a.no === p.no) sc = Math.min(1.0, sc + 0.06);
        } else if (a.no && p.no && a.no === p.no) {
          sc = 0.95;
        }
        if (sc > bestSc) { bestSc = sc; best = secenekler[i]; }
      }
      return bestSc >= 0.55 ? best : enYakin(aranan, secenekler, 0.5, { numarasiz: true });
    }
    function hizala(basliklar, sorular) {
      var n = basliklar.length, k = sorular.length, i, j;
      var p = [], dp = [];
      for (i = 0; i < n; i++) {
        p[i] = [];
        for (j = 0; j < k; j++) p[i][j] = sim(basliklar[i], sorular[j].soru);
      }
      for (i = 0; i <= n; i++) { dp[i] = []; for (j = 0; j <= k; j++) dp[i][j] = 0; }
      for (i = n - 1; i >= 0; i--) {
        for (j = k - 1; j >= 0; j--) {
          var take = p[i][j] >= 0.45 ? p[i][j] + dp[i + 1][j + 1] : -1;
          dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1], take);
        }
      }
      var res = Object.create(null);
      i = 0; j = 0;
      while (i < n && j < k) {
        if (p[i][j] >= 0.45 && Math.abs(dp[i][j] - (p[i][j] + dp[i + 1][j + 1])) < 1e-9) {
          res[basliklar[i]] = sorular[j]; i++; j++;
        } else if (dp[i][j] === dp[i + 1][j]) { i++; } else { j++; }
      }
      return res;
    }
    function setNativeVal(el, val) {
      if (!el || val == null || val === "") return false;
      try {
        var proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        var desc = Object.getOwnPropertyDescriptor(proto, "value");
        if (desc && desc.set) desc.set.call(el, String(val));
        else el.value = String(val);
      } catch (e) { el.value = String(val); }
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      el.dispatchEvent(new Event("blur", { bubbles: true }));
      return true;
    }
    function parseDateParts(s) {
      if (!s) return null;
      var iso = String(s).match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (iso) return { y: iso[1], m: iso[2], d: iso[3] };
      var m = String(s).match(/(\d{1,2})\D+(\d{1,2})\D+(\d{2,4})/);
      if (!m) return null;
      return { y: m[3].length === 2 ? "20" + m[3] : m[3], m: m[2].length < 2 ? "0" + m[2] : m[2], d: m[1].length < 2 ? "0" + m[1] : m[1] };
    }
    function flatGorusmeSorulari() {
      var out = [];
      (data.bolumler || []).forEach(function (b) {
        (b.sorular || []).forEach(function (s) { out.push(s); });
        (b.altlar || []).forEach(function (a) { (a.sorular || []).forEach(function (s) { out.push(s); }); });
      });
      return out;
    }

    /* ================= 1) GOOGLE FORMLAR ================= */
    var gfItems = Array.prototype.slice.call(doc.querySelectorAll("div[role='listitem']"));
    if (gfItems.length && (String(doc.location && doc.location.hostname || "").indexOf("google.com") !== -1 || doc.querySelector("form[action*='formResponse']"))) {
      function digerMi(v) {
        var d = trK(v).replace(/^[\s:]+|[\s:]+$/g, "");
        return d === "__other_option__" || d === "diğer" || d === "other";
      }
      function gfBaslik(li) {
        var h = li.querySelector("[role='heading']");
        return h ? h.textContent.replace(/\s+/g, " ").replace(/^[\s*]+|[\s*]+$/g, "") : "";
      }
      function gfSecenekler(li) {
        var rs = li.querySelectorAll("[role='radio']");
        var out = [], i;
        for (i = 0; i < rs.length; i++) {
          var v = rs[i].getAttribute("data-value") || rs[i].getAttribute("aria-label") || "";
          if (v && !digerMi(v)) out.push(v);
        }
        return out;
      }
      function gfRadyo(li, hedefTxt) {
        if (!hedefTxt) return false;
        var rs = li.querySelectorAll("[role='radio']");
        for (var i = 0; i < rs.length; i++) {
          var v = rs[i].getAttribute("data-value") || rs[i].getAttribute("aria-label") || "";
          if (!v || digerMi(v)) continue;
          if (trK(v) === trK(hedefTxt)) {
            if (rs[i].getAttribute("aria-checked") !== "true") rs[i].click();
            return true;
          }
        }
        return false;
      }
      function gfYaz(li, metin) {
        if (li.querySelector("[role='radio']")) return false;
        if (metin == null || String(metin).trim() === "") return false;
        var k = li.querySelector("textarea, input[type='text'], input:not([type='hidden']):not([type='date'])");
        return k ? setNativeVal(k, metin) : false;
      }
      function gfTarih(li, val) {
        var p = parseDateParts(val);
        if (!p) return false;
        var di = li.querySelector("input[type='date']");
        if (di) return setNativeVal(di, p.y + "-" + p.m + "-" + p.d);
        var inps = li.querySelectorAll("input:not([type='hidden'])");
        if (inps.length >= 3) {
          setNativeVal(inps[0], p.d); setNativeVal(inps[1], p.m); setNativeVal(inps[2], p.y);
          return true;
        }
        return false;
      }
      function gfSaat(li, val) {
        var nums = String(val || "").match(/\d+/g);
        if (!nums || nums.length < 2) return false;
        var inps = li.querySelectorAll("input:not([type='hidden'])");
        if (inps.length >= 2) {
          setNativeVal(inps[0], nums[0].length < 2 ? "0" + nums[0] : nums[0]);
          setNativeVal(inps[1], nums[1].length < 2 ? "0" + nums[1] : nums[1]);
          return true;
        }
        return false;
      }

      /* Önce okul adını işle ki İl otomatik çıkarılabilsin */
      gfItems.sort(function (a, b) {
        var oa = trK(gfBaslik(a)).indexOf("okul adı") !== -1 ? 0 : 1;
        var ob = trK(gfBaslik(b)).indexOf("okul adı") !== -1 ? 0 : 1;
        return oa - ob;
      });

      var isGorusme = String(data.form_turu || "").indexOf("Görüşme") !== -1;
      var gfFilled = 0, bulunanIl = "";
      var flatS = isGorusme ? flatGorusmeSorulari() : [];
      var gfEslesme = Object.create(null);

      if (isGorusme) {
        var tumBasliklar = [];
        try {
          var fb = doc.defaultView && doc.defaultView.FB_PUBLIC_LOAD_DATA_;
          if (fb && fb[1] && fb[1][1]) {
            fb[1][1].forEach(function (q) {
              var qt = String((q && q[1]) || "").replace(/\s+/g, " ").replace(/^[\s*]+|[\s*]+$/g, "");
              if (/^\d+(?:\.\d+)+\./.test(qt)) tumBasliklar.push(qt);
            });
          }
        } catch (e) {}
        if (!tumBasliklar.length) {
          gfItems.forEach(function (li) {
            var qt = gfBaslik(li);
            if (/^\d+(?:\.\d+)+\./.test(qt)) tumBasliklar.push(qt);
          });
        }
        gfEslesme = hizala(tumBasliklar, flatS);
      }

      var uG = data.ust || {};
      var mad = data.maddeler || {};
      var sinifG = String(data.sinif || uG.sinif || "").replace(/\D/g, "");

      for (var fi = 0; fi < gfItems.length; fi++) {
        var li = gfItems[fi], bas = gfBaslik(li), bl = trK(bas), sec = gfSecenekler(li);
        if (!bas) continue;
        if (bl.indexOf("yükle") !== -1 && !sec.length && !li.querySelector("textarea, input[type='text']")) continue;

        if (isGorusme) {
          if (/^\d+(?:\.\d+)+\./.test(bas)) {
            var es = gfEslesme[bas];
            if (es && es.cevap) {
              if (sec.length) { if (gfRadyo(li, enYakin(es.cevap, sec, 0.5))) gfFilled++; }
              else { if (gfYaz(li, es.cevap)) gfFilled++; }
            }
            continue;
          }
          var uKeys = Object.keys(uG), bestK = null, bestSc = 0;
          for (var uk = 0; uk < uKeys.length; uk++) {
            var sc = sim(bl, uKeys[uk]);
            if (sc > bestSc) { bestSc = sc; bestK = uKeys[uk]; }
          }
          if (bestK && bestSc >= 0.65) {
            var val = uG[bestK];
            if (bl.indexOf("formu dolduran") !== -1 && data.gozlemci) val = data.gozlemci;
            if (val) {
              if (li.querySelector("input[type='date']")) { if (gfTarih(li, val)) gfFilled++; }
              else if (bl.indexOf("saat") !== -1 && !sec.length) { if (gfSaat(li, val)) gfFilled++; }
              else if (sec.length) {
                var mSec = bl.indexOf("okul türü") !== -1
                  ? okulTuruSec(val, sec)
                  : (bl.indexOf("ünite") !== -1
                    ? uniteEsles(val, sec)
                    : (bl.indexOf("okul adı") !== -1 ? enYakin(val, sec, 0.45, { sonParca: true }) : enYakin(val, sec, 0.45)));
                if (gfRadyo(li, mSec)) {
                  gfFilled++;
                  if (bl.indexOf("okul adı") !== -1 && mSec && mSec.indexOf(" - ") !== -1) bulunanIl = mSec.split(" - ")[0].trim();
                }
              } else { if (gfYaz(li, val)) gfFilled++; }
            }
          } else {
            for (var sx = 0; sx < flatS.length; sx++) {
              if (sim(bas, flatS[sx].soru) >= 0.78 && flatS[sx].cevap) {
                if (sec.length) { if (gfRadyo(li, enYakin(flatS[sx].cevap, sec, 0.5))) gfFilled++; }
                else { if (gfYaz(li, flatS[sx].cevap)) gfFilled++; }
                break;
              }
            }
          }
          continue;
        }

        /* Ders Gözlem Formu (Google) */
        var mAcik = bl.match(/^(\d+)\s*\.\s*madde için açıklama/);
        if (mAcik) {
          var mo = mad[mAcik[1]] || {};
          if (gfYaz(li, mo.aciklama || "-")) gfFilled++;
          continue;
        }
        var mNo = bl.match(/^(\d+)\s*\./);
        if (mNo && sec.length && trK(sec.join(" ")).indexOf("gözlemlendi") !== -1) {
          var mo2 = mad[mNo[1]] || {};
          if (gfRadyo(li, enYakin(mo2.secim || "Gözlemlenmedi", sec, 0.6))) gfFilled++;
          continue;
        }
        if (bl.indexOf("başlangıç tarihi") !== -1) { if (gfTarih(li, uG.tarih_bas)) gfFilled++; }
        else if (bl.indexOf("bitiş tarihi") !== -1) { if (gfTarih(li, uG.tarih_bit || uG.tarih_bas)) gfFilled++; }
        else if (bl.indexOf("formu dolduran") !== -1 || bl.indexOf("görevli öğretmen") !== -1) {
          if (data.gozlemci && gfRadyo(li, enYakin(data.gozlemci, sec, 0.55))) gfFilled++;
        } else if (bl.indexOf("okul adı") !== -1) {
          var moOkul = enYakin(uG.okul_adi, sec, 0.45, { sonParca: true });
          if (gfRadyo(li, moOkul)) {
            gfFilled++;
            if (moOkul && moOkul.indexOf(" - ") !== -1) bulunanIl = moOkul.split(" - ")[0].trim();
          }
        } else if (bl.indexOf("yapılan il") !== -1) {
          var hedefIl = bulunanIl || (uG.okul_adi && uG.okul_adi.indexOf(" - ") !== -1 ? uG.okul_adi.split(" - ")[0].trim() : "");
          if (hedefIl && gfRadyo(li, enYakin(hedefIl, sec, 0.6))) gfFilled++;
        } else if (bl.indexOf("öğretmenin adı") !== -1) {
          if (gfYaz(li, uG.ogretmen_adi)) gfFilled++;
        } else if (bl.indexOf("sınıf seviyesi") !== -1) {
          var sMatch = null;
          for (var si2 = 0; si2 < sec.length; si2++) { if (sec[si2].trim().indexOf(sinifG) === 0) { sMatch = sec[si2]; break; } }
          if (gfRadyo(li, sMatch)) gfFilled++;
        } else if (bl.indexOf("ünite adı") !== -1) {
          if (gfRadyo(li, uniteEsles(uG.unite, sec))) gfFilled++;
        } else if (bl.indexOf("çıktısı numarası") !== -1) {
          var dHedef = String(uG.cikti_no || "").replace(/\D/g, "");
          var cMatch = null;
          if (dHedef) {
            for (var ci = 0; ci < sec.length; ci++) { if (sec[ci].replace(/\D/g, "") === dHedef) { cMatch = sec[ci]; break; } }
          }
          if (gfRadyo(li, cMatch)) gfFilled++;
        } else if (bl.indexOf("ayrılan ders saati") !== -1) {
          if (gfYaz(li, uG.ayrilan_saat)) gfFilled++;
        } else if (bl.indexOf("ders saati") !== -1) {
          if (gfYaz(li, uG.ders_saati)) gfFilled++;
        } else if (bl.indexOf("kıdem") !== -1) {
          if (gfRadyo(li, enYakin(uG.kidem, sec, 0.45))) gfFilled++;
        } else if (bl.indexOf("bölge") !== -1) {
          var kir = trK(uG.bolge || "");
          var isKir = kir.indexOf("kırsal") !== -1 || kir.indexOf("dezavantaj") !== -1 || kir.indexOf("köy") !== -1;
          var bMatch = null;
          for (var bi2 = 0; bi2 < sec.length; bi2++) { if ((trK(sec[bi2]).indexOf("kırsal") !== -1) === isKir) { bMatch = sec[bi2]; break; } }
          if (gfRadyo(li, bMatch)) gfFilled++;
        } else if (bl.indexOf("okul türü") !== -1) {
          var tG = trK(uG.okul_turu || "");
          if (tG.indexOf("ilkokul") === -1 && tG.indexOf("ortaokul") === -1) tG = trK(uG.okul_adi || "");
          var hT = tG.indexOf("ilkokul") !== -1 ? "ilkokul" : (tG.indexOf("ortaokul") !== -1 ? "ortaokul" : (sinifG === "3" ? "ilkokul" : "ortaokul"));
          if (gfRadyo(li, okulTuruSec(hT, sec))) gfFilled++;
        } else if (bl.indexOf("eğitim aldı mı") !== -1) {
          if (uG.egitim && gfRadyo(li, enYakin(uG.egitim, sec, 0.6))) gfFilled++;
        } else if (bl.indexOf("kimden") !== -1) {
          if (uG.egitim_kimden && gfRadyo(li, enYakin(uG.egitim_kimden, sec, 0.45))) gfFilled++;
        } else if (bl.indexOf("anekdot") !== -1) {
          if (gfYaz(li, uG.yorum)) gfFilled++;
        } else if (bl.indexOf("okul temelli") !== -1) {
          if (gfYaz(li, uG.otp || "-")) gfFilled++;
        } else if (bl.indexOf("diğer notlar") !== -1) {
          if (gfYaz(li, uG.notlar)) gfFilled++;
        }
      }
      return { ok: true, filled: gfFilled, total: gfItems.length, msg: "TYMM (Google Form): Bu sayfada " + gfFilled + " alan dolduruldu! Kontrol edip Sonraki/Gönder'e kendiniz basın." };
    }

    /* ================= 2) MEBBİS (veri.meb.gov.tr) ================= */
    function mebYaz(blok, metin) {
      if (metin == null || String(metin).trim() === "") return false;
      var k = blok.querySelector("textarea, input[type='text'], input[type='number'], input:not([type])");
      return k ? setNativeVal(k, metin) : false;
    }
    function secenekOku(blok) {
      var kutular = blok.querySelectorAll("input[type='radio'], input[type='checkbox']");
      var out = [], i;
      for (i = 0; i < kutular.length; i++) {
        var dt = (kutular[i].getAttribute("data-text") || "").trim();
        if (!dt) {
          var lbl = kutular[i].closest("label") || (kutular[i].id ? blok.querySelector("label[for='" + kutular[i].id + "']") : null);
          dt = lbl ? lbl.textContent.trim() : "";
        }
        out.push(dt);
      }
      return out;
    }
    function mebRadyo(blok, hedefTxt) {
      if (!hedefTxt) return false;
      var kutular = Array.prototype.slice.call(blok.querySelectorAll("input[type='radio'], input[type='checkbox']"));
      var target = null, i;
      for (i = 0; i < kutular.length; i++) {
        var dt = (kutular[i].getAttribute("data-text") || "").trim();
        if (!dt) {
          var lbl = kutular[i].closest("label") || (kutular[i].id ? blok.querySelector("label[for='" + kutular[i].id + "']") : null);
          dt = lbl ? lbl.textContent.trim() : "";
        }
        if (trK(dt) === trK(hedefTxt)) { target = kutular[i]; break; }
      }
      if (!target) return false;
      for (i = 0; i < kutular.length; i++) {
        var want = kutular[i] === target;
        if (kutular[i].checked !== want && (want || kutular[i].type === "checkbox")) {
          kutular[i].click();
          if (kutular[i].checked !== want) {
            kutular[i].checked = want;
            kutular[i].dispatchEvent(new Event("change", { bubbles: true }));
          }
        }
      }
      return true;
    }
    function selectKurumAsync(blok, okulStr) {
      var parcalar = String(okulStr || "").split(" - ").map(function (x) { return x.trim(); }).filter(Boolean);
      if (parcalar.length < 3) return;
      var adimlar = [
        { css: "select.il-select", val: parcalar[0] },
        { css: "select.ilce-select", val: parcalar[1] },
        { css: "select[id^='kurum']", val: parcalar.slice(2).join(" - ") }
      ];
      function runStep(idx) {
        if (idx >= adimlar.length) return;
        var st = adimlar[idx], tries = 0;
        var timer = setInterval(function () {
          tries++;
          var sel = blok.querySelector(st.css);
          if (sel && !sel.disabled && sel.options && sel.options.length > 1) {
            clearInterval(timer);
            var opts = [];
            for (var o = 1; o < sel.options.length; o++) opts.push(sel.options[o].text.trim());
            var match = enYakin(st.val, opts, 0.5);
            if (match) {
              for (var o2 = 1; o2 < sel.options.length; o2++) {
                if (sel.options[o2].text.trim() === match) {
                  sel.selectedIndex = o2;
                  sel.dispatchEvent(new Event("change", { bubbles: true }));
                  break;
                }
              }
              setTimeout(function () { runStep(idx + 1); }, 800);
            }
          } else if (tries > 25) { clearInterval(timer); }
        }, 350);
      }
      runStep(0);
    }

    var targetDoc = doc;
    var bloklar = Array.prototype.slice.call(targetDoc.querySelectorAll("div.question-block"));
    if (!bloklar.length) {
      var iframes = targetDoc.querySelectorAll("iframe");
      for (var ifi = 0; ifi < iframes.length; ifi++) {
        try {
          var idoc = iframes[ifi].contentDocument;
          if (idoc) {
            var ib = Array.prototype.slice.call(idoc.querySelectorAll("div.question-block"));
            if (ib.length) { targetDoc = idoc; bloklar = ib; break; }
          }
        } catch (e) {}
      }
    }
    if (!bloklar.length) {
      return { ok: false, filled: 0, total: 0, msg: "Bu sayfada Google Form veya MEBBİS formu bulunamadı. Önce ilgili formu açıp tekrar deneyin." };
    }

    var basliklar = bloklar.map(function (bl) {
      var qt = bl.querySelector(".question-text");
      return qt ? qt.textContent.replace(/\s+/g, " ").trim() : "";
    });
    var gorusmeM = String(data.form_turu || "").indexOf("Görüşme") !== -1;
    var filled = 0;

    if (gorusmeM) {
      var flatSorular = flatGorusmeSorulari();
      var uzun = basliklar.filter(function (b) { return b.split(/\s+/).length > 6; });
      var eslesme = hizala(uzun, flatSorular);
      var ust = data.ust || {};
      var ustKeys = Object.keys(ust);

      for (var bi = 0; bi < bloklar.length; bi++) {
        var bl = bloklar[bi], bas = basliklar[bi], b = trK(bas), sec = secenekOku(bl);
        if (bl.getAttribute("data-soru-tip") === "12") {
          selectKurumAsync(bl, ust["Görüşme Yapılan Okul Adı"] || "");
          continue;
        }
        var s = eslesme[bas];
        if (s) {
          if (sec.length && s.cevap) { if (mebRadyo(bl, enYakin(s.cevap, sec, 0.5))) filled++; }
          else if (!sec.length && s.cevap) { if (mebYaz(bl, s.cevap)) filled++; }
          continue;
        }
        var bestK2 = null, bestSc2 = 0;
        for (var ui = 0; ui < ustKeys.length; ui++) {
          var sc2 = sim(b, ustKeys[ui]);
          if (sc2 > bestSc2) { bestSc2 = sc2; bestK2 = ustKeys[ui]; }
        }
        if (bestK2 && bestSc2 >= 0.55) {
          var val2 = ust[bestK2];
          if (val2) {
            if (sec.length) {
              var m2 = b.indexOf("okul türü") !== -1
                ? okulTuruSec(val2, sec)
                : (b.indexOf("ünite") !== -1 ? uniteEsles(val2, sec) : enYakin(val2, sec, 0.45));
              if (mebRadyo(bl, m2)) filled++;
            } else { if (mebYaz(bl, val2)) filled++; }
          }
          continue;
        }
        for (var si = 0; si < flatSorular.length; si++) {
          if (sim(bas, flatSorular[si].soru) >= 0.78 && flatSorular[si].cevap) {
            if (sec.length) { if (mebRadyo(bl, enYakin(flatSorular[si].cevap, sec, 0.5))) filled++; }
            else { if (mebYaz(bl, flatSorular[si].cevap)) filled++; }
            break;
          }
        }
      }
    } else {
      var u = data.ust || {};
      var maddeler = data.maddeler || {};
      var sinif = String(u.sinif || data.sinif || "").replace(/\D/g, "");
      var maddeNo = 0, sonMadde = null, anekdotOk = false;

      for (var gi = 0; gi < bloklar.length; gi++) {
        var gbl = bloklar[gi], gbas = basliklar[gi], gb = trK(gbas), gsec = secenekOku(gbl);
        if (gbl.getAttribute("data-soru-tip") === "12") {
          selectKurumAsync(gbl, u.okul_adi || "");
          continue;
        }
        if (gsec.length && trK(gsec.join(" ")).indexOf("gözlemlendi") !== -1) {
          maddeNo++;
          sonMadde = maddeler[String(maddeNo)] || {};
          if (mebRadyo(gbl, enYakin(sonMadde.secim || "Gözlemlenmedi", gsec, 0.6))) filled++;
          continue;
        }
        if (gb === "açıklama") {
          if (sonMadde !== null) {
            if (mebYaz(gbl, sonMadde.aciklama || "-")) filled++;
            sonMadde = null;
          }
          continue;
        }
        if (gb.indexOf("sınıf seviyesi") !== -1 && gsec.length) {
          var sm = null;
          for (var sx2 = 0; sx2 < gsec.length; sx2++) { if (gsec[sx2].trim().indexOf(sinif) === 0) { sm = gsec[sx2]; break; } }
          if (mebRadyo(gbl, sm)) filled++;
        } else if (gb.indexOf("kıdem") !== -1 && gsec.length) {
          if (mebRadyo(gbl, enYakin(u.kidem, gsec, 0.45))) filled++;
        } else if (gb.indexOf("bölge") !== -1 && gsec.length) {
          var bk = trK(u.bolge || "");
          var kirsal = bk.indexOf("kırsal") !== -1 || bk.indexOf("dezavantaj") !== -1 || bk.indexOf("köy") !== -1;
          var bm = null;
          for (var bx = 0; bx < gsec.length; bx++) {
            if ((trK(gsec[bx]).indexOf("kırsal") !== -1) === kirsal) { bm = gsec[bx]; break; }
          }
          if (mebRadyo(gbl, bm)) filled++;
        } else if (gb.indexOf("okul türü") !== -1 && gsec.length) {
          var tur = trK(u.okul_turu || "");
          if (tur.indexOf("ilkokul") === -1 && tur.indexOf("ortaokul") === -1) tur = trK(u.okul_adi || "");
          var hedefT = tur.indexOf("ilkokul") !== -1 ? "ilkokul" : (tur.indexOf("ortaokul") !== -1 ? "ortaokul" : (sinif === "3" ? "ilkokul" : "ortaokul"));
          if (mebRadyo(gbl, okulTuruSec(hedefT, gsec))) filled++;
        } else if (gb.indexOf("eğitim aldı mı") !== -1 && gsec.length) {
          if (mebRadyo(gbl, enYakin(u.egitim, gsec, 0.6))) filled++;
        } else if (gb.indexOf("kimden") !== -1 && gsec.length) {
          if (u.egitim_kimden && mebRadyo(gbl, enYakin(u.egitim_kimden, gsec, 0.45))) filled++;
        } else if (/öğretmen(in)?(\s+adı)?[^a-zçğıöşü]*$/.test(gb) && !gsec.length) {
          if (mebYaz(gbl, u.ogretmen_adi)) filled++;
        } else if (gb.indexOf("ünite adı") !== -1) {
          if (gsec.length) { if (mebRadyo(gbl, uniteEsles(u.unite, gsec))) filled++; }
          else if (mebYaz(gbl, u.unite)) filled++;
        } else if (gb.indexOf("çıktısı numarası") !== -1) {
          if (mebYaz(gbl, u.cikti_no)) filled++;
        } else if (gb.indexOf("tarih") !== -1) {
          if (u.tarih_bas && mebYaz(gbl, u.tarih_bas + " - " + (u.tarih_bit || u.tarih_bas))) filled++;
        } else if (gb.indexOf("ayrılan ders saati") !== -1) {
          if (mebYaz(gbl, u.ayrilan_saat)) filled++;
        } else if (gb.indexOf("ders saati") !== -1) {
          if (mebYaz(gbl, u.ders_saati)) filled++;
        } else if (gb.indexOf("anekdot") !== -1) {
          if (!anekdotOk && mebYaz(gbl, u.yorum)) { filled++; anekdotOk = true; }
        } else if (gb.indexOf("okul temelli") !== -1) {
          if (mebYaz(gbl, u.otp)) filled++;
        } else if (gb.indexOf("diğer notlar") !== -1) {
          if (mebYaz(gbl, u.notlar)) filled++;
        }
      }
    }
    return { ok: true, filled: filled, total: bloklar.length, msg: "TYMM (MEBBİS): " + filled + " / " + bloklar.length + " alan dolduruldu! Kontrol edip Kaydet'e kendiniz basın." };
  }

  function bookmarkletBootstrap() {
    var PREFIXES = ["TYMM_AUTO_V2:", "TYMM_MEB_V2:"];
    var SS_KEY = "TYMM_ACTIVE_V2";
    function parseRaw(txt) {
      txt = String(txt || "").trim();
      for (var i = 0; i < PREFIXES.length; i++) {
        var idx = txt.indexOf(PREFIXES[i]);
        if (idx !== -1) { txt = txt.slice(idx + PREFIXES[i].length).trim(); break; }
      }
      if (!txt || txt.charAt(0) !== "{") return null;
      try {
        var obj = JSON.parse(txt);
        return (obj && obj.form_turu) ? obj : null;
      } catch (e) { return null; }
    }
    function showBanner(msg, ok) {
      var old = document.getElementById("tymm_auto_banner");
      if (old) old.remove();
      var d = document.createElement("div");
      d.id = "tymm_auto_banner";
      d.style.cssText = "position:fixed;top:12px;left:12px;right:12px;z-index:999999;padding:12px 16px;border-radius:12px;font:600 14px/1.4 sans-serif;color:white;box-shadow:0 8px 24px rgba(0,0,0,.28);display:flex;justify-content:space-between;align-items:center;gap:10px;background:" + (ok ? "rgb(21,128,61)" : "rgb(185,28,28)");
      var sp = document.createElement("span");
      sp.textContent = msg;
      var cl = document.createElement("button");
      cl.textContent = "Kapat";
      cl.style.cssText = "border:0;border-radius:8px;padding:6px 10px;font:700 13px sans-serif;background:rgba(255,255,255,.22);color:white;cursor:pointer";
      cl.onclick = function () { d.remove(); };
      d.appendChild(sp); d.appendChild(cl);
      document.body.appendChild(d);
    }
    function runWithData(obj) {
      try { sessionStorage.setItem(SS_KEY, JSON.stringify(obj)); } catch (e) {}
      var r = tymmAutoFillCore(document, obj);
      showBanner(r.msg, r.ok);
    }
    function trySessionFallback() {
      try {
        var cached = sessionStorage.getItem(SS_KEY);
        var obj = parseRaw(cached);
        if (obj) { runWithData(obj); return true; }
      } catch (e) {}
      return false;
    }
    function openPasteModal() {
      var old = document.getElementById("tymm_auto_modal");
      if (old) old.remove();
      var bg = document.createElement("div");
      bg.id = "tymm_auto_modal";
      bg.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;padding:14px;font-family:sans-serif";
      var box = document.createElement("div");
      box.style.cssText = "background:white;border-radius:14px;padding:16px;width:92vw;max-width:440px;box-shadow:0 12px 32px rgba(0,0,0,.3);display:flex;flex-direction:column";
      box.innerHTML = "<div style='font-weight:700;font-size:15px;color:rgb(20,67,173);margin-bottom:6px'>TYMM Otomatik Form Doldurucu</div><div style='font-size:12px;color:rgb(71,85,105);margin-bottom:8px'>Mobil uygulamadan kopyaladığınız form verisini aşağıya yapıştırıp <b>Sayfayı Doldur</b> butonuna basın. (Sonraki sayfalarda tekrar yapıştırmanız gerekmez. Kaydet/Gönder'e basılmaz.)</div>";
      var ta = document.createElement("textarea");
      ta.placeholder = "TYMM_AUTO_V2:{...} verisini buraya yapıştırın";
      ta.style.cssText = "height:110px;border:1px solid rgb(203,213,225);border-radius:10px;padding:8px;font-size:12px;box-sizing:border-box";
      var row = document.createElement("div");
      row.style.cssText = "display:flex;gap:8px;margin-top:10px";
      var bOk = document.createElement("button");
      bOk.textContent = "Sayfayı Doldur";
      bOk.style.cssText = "flex:2;border:0;border-radius:10px;padding:10px;background:rgb(22,163,74);color:white;font-weight:700;font-size:14px;cursor:pointer";
      var bNo = document.createElement("button");
      bNo.textContent = "İptal";
      bNo.style.cssText = "flex:1;border:0;border-radius:10px;padding:10px;background:rgb(226,232,240);color:rgb(30,41,59);font-weight:700;font-size:14px;cursor:pointer";
      bNo.onclick = function () { bg.remove(); };
      bOk.onclick = function () {
        var obj = parseRaw(ta.value);
        if (!obj) { alert("Geçerli TYMM form verisi bulunamadı. Önce mobil uygulamadan 'Google Formu Dolu Aç' veya 'MEBBİS'i Aç' butonuna basın."); return; }
        bg.remove();
        runWithData(obj);
      };
      row.appendChild(bNo); row.appendChild(bOk);
      box.appendChild(ta); box.appendChild(row);
      bg.appendChild(box);
      document.body.appendChild(bg);
      ta.focus();
    }
    if (navigator.clipboard && navigator.clipboard.readText) {
      navigator.clipboard.readText().then(function (txt) {
        var obj = parseRaw(txt);
        if (obj) runWithData(obj);
        else if (!trySessionFallback()) openPasteModal();
      }).catch(function () {
        if (!trySessionFallback()) openPasteModal();
      });
    } else {
      if (!trySessionFallback()) openPasteModal();
    }
  }

  function buildBookmarkletCode() {
    var coreSrc = tymmAutoFillCore.toString();
    var bootSrc = bookmarkletBootstrap.toString();
    var raw = "(function(){" + coreSrc + ";" + bootSrc + ";bookmarkletBootstrap();})();";
    var compact = raw.replace(/\s+/g, " ");
    return "javascript:" + encodeURI(compact);
  }

  global.TYMMAutoFill = {
    MEB_URL: MEB_URL,
    GOOGLE_FORM_URLS: GOOGLE_FORM_URLS,
    CLIP_PREFIX: CLIP_PREFIX,
    encodePayload: encodePayload,
    buildPrefilledGoogleFormUrl: buildPrefilledGoogleFormUrl,
    runFiller: tymmAutoFillCore,
    buildBookmarkletCode: buildBookmarkletCode
  };
})(typeof window !== "undefined" ? window : globalThis);
