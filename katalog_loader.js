/* TYMM Ünite & Öğrenme Çıktısı Kataloğu + .docx / .txt / .json Yükleyici
 * Saf tarayıcı JS (sunucusuz, çevrimdışı çalışır).
 */
(function (global) {
  const LS_KATALOG = "tymm_mobil_katalog_v2";

  function uniteBicimle(u) {
    if (!u) return "";
    const ad = String(u.ad || "").trim();
    if (u.no && ad) return `${u.no}. Ünite: ${ad}`;
    return ad || (u.no ? `${u.no}. Ünite` : "");
  }

  function cloneDefault() {
    const base = typeof VARSAYILAN_KATALOG !== "undefined" ? VARSAYILAN_KATALOG : { "3": [], "6": [], "7": [] };
    return JSON.parse(JSON.stringify(base));
  }

  function loadCatalog() {
    const def = cloneDefault();
    try {
      const raw = localStorage.getItem(LS_KATALOG);
      if (!raw) return def;
      const saved = JSON.parse(raw);
      if (saved && typeof saved === "object") {
        for (const s of ["3", "6", "7"]) {
          if (Array.isArray(saved[s]) && saved[s].length) def[s] = saved[s];
        }
      }
    } catch (e) {}
    return def;
  }

  function saveCatalog(cat) {
    try {
      localStorage.setItem(LS_KATALOG, JSON.stringify(cat));
    } catch (e) {}
  }

  function resetCatalog() {
    try { localStorage.removeItem(LS_KATALOG); } catch (e) {}
    return cloneDefault();
  }

  function temizMetin(s) {
    return String(s || "")
      .normalize("NFC")
      .replace(/\u00a0/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function ciktiKodlariniBul(metin) {
    const found = [];
    const seen = new Set();
    const re = /FB\s*\.\s*(\d+)\s*\.\s*(\d+)\s*\.\s*(\d+)(?:\s*\.\s*(\d+))?\.?/gi;
    let m;
    while ((m = re.exec(metin)) !== null) {
      const parcalar = [m[1], m[2], m[3]];
      if (m[4]) parcalar.push(m[4]);
      const kod = "FB." + parcalar.join(".") + ".";
      if (!seen.has(kod)) {
        seen.add(kod);
        found.push({ kod, sinif: m[1], uniteNo: parseInt(m[2], 10) });
      }
    }
    return found;
  }

  function uniteBilgisiAyikla(hamHucre, yedekNo) {
    const t = temizMetin(hamHucre);
    if (!t) return null;
    // "1. Ünite: Bilimsel Keşif Yolculuğu" veya "Ünite 1: ..." veya "3.1 Bilimsel ..."
    let m = t.match(/^(?:(\d+)\s*\.?\s*ünite|ünite\s*(\d+))\s*[:\-–.]?\s*(.*)$/i);
    if (m) {
      const no = parseInt(m[1] || m[2], 10);
      const ad = temizMetin(m[3]).replace(/^[:\-–.\s]+/, "");
      return { no, ad };
    }
    m = t.match(/^(\d+)\s*\.\s*(\d+)\.?\s*[:\-–]?\s+(.+)$/);
    if (m) {
      return { sinifIpucu: m[1], no: parseInt(m[2], 10), ad: temizMetin(m[3]) };
    }
    m = t.match(/^(\d+)\s*[\.\-–:]\s+(.+)$/);
    if (m) {
      return { no: parseInt(m[1], 10), ad: temizMetin(m[2]) };
    }
    if (yedekNo && t.length >= 3 && !/^(saat|beceri|sınıf|ünite|öğrenme)/i.test(t)) {
      return { no: yedekNo, ad: t };
    }
    return null;
  }

  function satirListesindenKatalogAyikla(satirlar, varsayilanSinif) {
    // satirlar: array of string[] (tablo satırları) veya tek elemanlı paragraf satırları
    const sonuc = { "3": [], "6": [], "7": [] };
    const mapBySinif = { "3": new Map(), "6": new Map(), "7": new Map() };
    let aktifSinif = varsayilanSinif && ["3", "6", "7"].includes(String(varsayilanSinif))
      ? String(varsayilanSinif)
      : "";
    let sonUniteBySinif = {};

    function sinifEkle(sinif, no, ad, ciktilar) {
      if (!["3", "6", "7"].includes(sinif)) return;
      const m = mapBySinif[sinif];
      const key = String(no);
      let rec = m.get(key);
      if (!rec) {
        rec = { no, ad: ad || "", ciktilar: [] };
        m.set(key, rec);
      } else if (ad && (!rec.ad || ad.length > rec.ad.length)) {
        rec.ad = ad;
      }
      for (const c of ciktilar) {
        if (!rec.ciktilar.includes(c)) rec.ciktilar.push(c);
      }
      sonUniteBySinif[sinif] = rec;
    }

    for (const rawRow of satirlar) {
      const cells = (Array.isArray(rawRow) ? rawRow : [rawRow]).map(temizMetin).filter(Boolean);
      if (!cells.length) continue;
      const fullLine = cells.join(" | ");

      // Sınıf başlığı tespiti: "6. SINIF ...", "7. Sınıf ...", "3. SINIF"
      const mSinif = fullLine.match(/\b([367])\s*\.?\s*sınıf\b/i);
      if (mSinif && cells.length <= 2 && ciktiKodlariniBul(fullLine).length === 0) {
        aktifSinif = mSinif[1];
        continue;
      }

      const ciktilar = ciktiKodlariniBul(fullLine);
      const ilkHucre = cells[0];
      const uInfo = uniteBilgisiAyikla(ilkHucre, ciktilar.length ? ciktilar[0].uniteNo : null);

      if (ciktilar.length) {
        // Satırdaki çıktıları kendi sınıf/ünite numarasına göre grupla
        const gruplar = new Map();
        for (const c of ciktilar) {
          const gk = `${c.sinif}:${c.uniteNo}`;
          if (!gruplar.has(gk)) gruplar.set(gk, { sinif: c.sinif, no: c.uniteNo, kodlar: [] });
          gruplar.get(gk).kodlar.push(c.kod);
        }
        for (const g of gruplar.values()) {
          aktifSinif = g.sinif;
          const ad = (uInfo && (!uInfo.no || uInfo.no === g.no) && uInfo.ad) ? uInfo.ad : "";
          sinifEkle(g.sinif, g.no, ad, g.kodlar);
        }
      } else if (uInfo && (uInfo.sinifIpucu || aktifSinif)) {
        const s = uInfo.sinifIpucu || aktifSinif;
        if (uInfo.no && uInfo.ad) {
          sinifEkle(s, uInfo.no, uInfo.ad, []);
        }
      }
    }

    for (const s of ["3", "6", "7"]) {
      sonuc[s] = Array.from(mapBySinif[s].values())
        .filter((u) => u.ad || u.ciktilar.length)
        .sort((a, b) => a.no - b.no);
    }
    return sonuc;
  }

  function xmlEntityCoz(s) {
    return s
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, "\"")
      .replace(/&apos;/g, "'")
      .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)))
      .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
  }

  function docxXmlSatirlaraCevir(xmlText) {
    const satirlar = [];
    // 1) Tablo satırları (<w:tr> ... <w:tc>)
    const trRe = /<w:tr\b[\s\S]*?<\/w:tr>/g;
    let trM;
    while ((trM = trRe.exec(xmlText)) !== null) {
      const cells = [];
      const tcRe = /<w:tc\b[\s\S]*?<\/w:tc>/g;
      let tcM;
      while ((tcM = tcRe.exec(trM[0])) !== null) {
        const pParts = [];
        const pReIn = /<w:p\b[\s\S]*?<\/w:p>/g;
        let pMIn;
        while ((pMIn = pReIn.exec(tcM[0])) !== null) {
          const runs = [];
          const tRe = /<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g;
          let tM;
          while ((tM = tRe.exec(pMIn[0])) !== null) runs.push(xmlEntityCoz(tM[1]));
          const pTxt = temizMetin(runs.join(""));
          if (pTxt) pParts.push(pTxt);
        }
        const joined = temizMetin(pParts.join(" "));
        if (joined) cells.push(joined);
      }
      if (cells.length) satirlar.push(cells);
    }
    // 2) Tablo dışındaki başlık/paragraflar (sınıf başlığını yakalamak için başa ekle)
    const disXml = xmlText.replace(/<w:tbl\b[\s\S]*?<\/w:tbl>/g, "");
    const pSatirlar = [];
    const pRe = /<w:p\b[\s\S]*?<\/w:p>/g;
    let pM;
    while ((pM = pRe.exec(disXml)) !== null) {
      const parts = [];
      const tRe = /<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g;
      let tM;
      while ((tM = tRe.exec(pM[0])) !== null) parts.push(xmlEntityCoz(tM[1]));
      const txt = temizMetin(parts.join(""));
      if (txt) pSatirlar.push([txt]);
    }
    return pSatirlar.concat(satirlar);
  }

  async function zipIcindenDosyaOku(arrayBuffer, hedefAd) {
    const bytes = new Uint8Array(arrayBuffer);
    const dv = new DataView(arrayBuffer);
    // End of Central Directory (0x06054b50) sondan ara
    let eocd = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd === -1) throw new Error("Geçerli bir .docx (ZIP) dosyası değil.");
    const cdSize = dv.getUint32(eocd + 12, true);
    const cdOff = dv.getUint32(eocd + 16, true);
    const dec = new TextDecoder("utf-8");

    let pos = cdOff;
    const end = cdOff + cdSize;
    while (pos < end) {
      if (dv.getUint32(pos, true) !== 0x02014b50) break;
      const method = dv.getUint16(pos + 10, true);
      const compSize = dv.getUint32(pos + 20, true);
      const nameLen = dv.getUint16(pos + 28, true);
      const extraLen = dv.getUint16(pos + 30, true);
      const commentLen = dv.getUint16(pos + 32, true);
      const localOff = dv.getUint32(pos + 42, true);
      const name = dec.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
      if (name === hedefAd) {
        const lNameLen = dv.getUint16(localOff + 26, true);
        const lExtraLen = dv.getUint16(localOff + 28, true);
        const dataStart = localOff + 30 + lNameLen + lExtraLen;
        const compBytes = bytes.subarray(dataStart, dataStart + compSize);
        if (method === 0) {
          return dec.decode(compBytes);
        } else if (method === 8) {
          if (typeof DecompressionStream === "undefined") {
            throw new Error("Bu tarayıcı sıkıştırılmış .docx okumasını desteklemiyor; tabloyu kopyalayıp metin olarak yapıştırabilirsiniz.");
          }
          const ds = new DecompressionStream("deflate-raw");
          const stream = new Blob([compBytes]).stream().pipeThrough(ds);
          const outBuf = await new Response(stream).arrayBuffer();
          return dec.decode(outBuf);
        } else {
          throw new Error("Desteklenmeyen ZIP sıkıştırma yöntemi: " + method);
        }
      }
      pos += 46 + nameLen + extraLen + commentLen;
    }
    throw new Error("Word dosyasında word/document.xml bulunamadı.");
  }

  function metindenSatirlar(text) {
    const lines = String(text || "").split(/\r?\n/);
    const out = [];
    for (const line of lines) {
      const t = line.trim();
      if (!t) continue;
      if (t.includes("|")) {
        out.push(t.split("|").map((x) => x.trim()).filter(Boolean));
      } else if (t.includes("\t")) {
        out.push(t.split("\t").map((x) => x.trim()).filter(Boolean));
      } else {
        out.push([t]);
      }
    }
    return out;
  }

  async function dosyadanKatalogOku(file, varsayilanSinif) {
    const ad = String(file.name || "").toLowerCase();
    if (ad.endsWith(".json")) {
      const txt = await file.text();
      const parsed = JSON.parse(txt);
      const out = { "3": [], "6": [], "7": [] };
      for (const s of ["3", "6", "7"]) {
        if (Array.isArray(parsed[s])) out[s] = parsed[s];
      }
      return out;
    }
    if (ad.endsWith(".docx")) {
      const buf = await file.arrayBuffer();
      const xml = await zipIcindenDosyaOku(buf, "word/document.xml");
      const satirlar = docxXmlSatirlaraCevir(xml);
      return satirListesindenKatalogAyikla(satirlar, varsayilanSinif);
    }
    const txt = await file.text();
    return satirListesindenKatalogAyikla(metindenSatirlar(txt), varsayilanSinif);
  }

  function metindenKatalogOku(text, varsayilanSinif) {
    return satirListesindenKatalogAyikla(metindenSatirlar(text), varsayilanSinif);
  }

  function katalogBirlestir(mevcut, yeni) {
    const res = JSON.parse(JSON.stringify(mevcut));
    const ozet = [];
    for (const s of ["3", "6", "7"]) {
      if (Array.isArray(yeni[s]) && yeni[s].length) {
        res[s] = yeni[s];
        const ciktiSay = yeni[s].reduce((acc, u) => acc + (u.ciktilar ? u.ciktilar.length : 0), 0);
        ozet.push(`${s}. Sınıf: ${yeni[s].length} ünite, ${ciktiSay} çıktı`);
      }
    }
    return { katalog: res, ozet };
  }

  global.TYMMKatalog = {
    loadCatalog,
    saveCatalog,
    resetCatalog,
    uniteBicimle,
    dosyadanKatalogOku,
    metindenKatalogOku,
    katalogBirlestir
  };
})(typeof window !== "undefined" ? window : globalThis);
