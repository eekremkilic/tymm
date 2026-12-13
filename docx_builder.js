// Saf JS çevrimdışı Word (.docx) üretici (Android, iOS ve masaüstü tam uyumlu)
(function (global) {
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function u16(v) { return [v & 0xff, (v >>> 8) & 0xff]; }
  function u32(v) { return [v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff]; }

  function makeZip(entries) {
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const entry of entries) {
      const nameBytes = enc.encode(entry.name);
      const dataBytes = typeof entry.data === "string" ? enc.encode(entry.data) : entry.data;
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      const localHeader = new Uint8Array([
        0x50, 0x4b, 0x03, 0x04,
        ...u16(20),
        ...u16(0x0800),
        ...u16(0),
        ...u16(0), ...u16(0),
        ...u32(crc),
        ...u32(size),
        ...u32(size),
        ...u16(nameBytes.length),
        ...u16(0)
      ]);
      localParts.push(localHeader, nameBytes, dataBytes);

      const centralHeader = new Uint8Array([
        0x50, 0x4b, 0x01, 0x02,
        ...u16(20), ...u16(20),
        ...u16(0x0800),
        ...u16(0),
        ...u16(0), ...u16(0),
        ...u32(crc),
        ...u32(size),
        ...u32(size),
        ...u16(nameBytes.length),
        ...u16(0), ...u16(0),
        ...u16(0), ...u16(0),
        ...u32(0),
        ...u32(offset)
      ]);
      centralParts.push(centralHeader, nameBytes);
      offset += localHeader.length + nameBytes.length + size;
    }

    let centralSize = 0;
    for (const p of centralParts) centralSize += p.length;

    const eocd = new Uint8Array([
      0x50, 0x4b, 0x05, 0x06,
      ...u16(0), ...u16(0),
      ...u16(entries.length), ...u16(entries.length),
      ...u32(centralSize),
      ...u32(offset),
      ...u16(0)
    ]);

    const totalLen = offset + centralSize + eocd.length;
    const out = new Uint8Array(totalLen);
    let pos = 0;
    for (const p of localParts) { out.set(p, pos); pos += p.length; }
    for (const p of centralParts) { out.set(p, pos); pos += p.length; }
    out.set(eocd, pos);
    return out;
  }

  function xmlEsc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function trLow(s) {
    return String(s || "").replace(/I/g, "ı").replace(/İ/g, "i").toLowerCase();
  }

  function wRun(text, opts = {}) {
    const rPr = [];
    if (opts.bold) rPr.push("<w:b/>");
    if (opts.italic) rPr.push("<w:i/>");
    if (opts.sz) rPr.push(`<w:sz w:val="${opts.sz}"/><w:szCs w:val="${opts.sz}"/>`);
    const pr = rPr.length ? `<w:rPr>${rPr.join("")}</w:rPr>` : "";
    return `<w:r>${pr}<w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r>`;
  }

  function wPara(runsXml, opts = {}) {
    const pPr = [];
    if (opts.align) pPr.push(`<w:jc w:val="${opts.align}"/>`);
    if (opts.before || opts.after) {
      pPr.push(`<w:spacing w:before="${opts.before || 0}" w:after="${opts.after || 0}"/>`);
    }
    const pr = pPr.length ? `<w:pPr>${pPr.join("")}</w:pPr>` : "";
    return `<w:p>${pr}${runsXml}</w:p>`;
  }

  function wCell(innerXml, opts = {}) {
    const tcPr = [];
    if (opts.w) tcPr.push(`<w:tcW w:w="${opts.w}" w:type="dxa"/>`);
    if (opts.span && opts.span > 1) tcPr.push(`<w:gridSpan w:val="${opts.span}"/>`);
    if (opts.fill) tcPr.push(`<w:shd w:val="clear" w:color="auto" w:fill="${opts.fill}"/>`);
    const pr = tcPr.length ? `<w:tcPr>${tcPr.join("")}</w:tcPr>` : "";
    return `<w:tc>${pr}${innerXml}</w:tc>`;
  }

  function wTable(rowsXml) {
    const borders = `<w:tblBorders>
      <w:top w:val="single" w:sz="4" w:space="0" w:color="94A3B8"/>
      <w:left w:val="single" w:sz="4" w:space="0" w:color="94A3B8"/>
      <w:bottom w:val="single" w:sz="4" w:space="0" w:color="94A3B8"/>
      <w:right w:val="single" w:sz="4" w:space="0" w:color="94A3B8"/>
      <w:insideH w:val="single" w:sz="4" w:space="0" w:color="94A3B8"/>
      <w:insideV w:val="single" w:sz="4" w:space="0" w:color="94A3B8"/>
    </w:tblBorders>`;
    const cellMar = `<w:tblCellMar>
      <w:top w:w="70" w:type="dxa"/><w:left w:w="100" w:type="dxa"/>
      <w:bottom w:w="70" w:type="dxa"/><w:right w:w="100" w:type="dxa"/>
    </w:tblCellMar>`;
    return `<w:tbl><w:tblPr><w:tblW w:w="10200" w:type="dxa"/>${borders}${cellMar}</w:tblPr>${rowsXml}</w:tbl>`;
  }

  function secenekSatiri(secilen, liste) {
    const s = trLow(secilen).trim();
    return liste.map((et) => {
      const ek = trLow(et);
      const isaret = s && (s === ek || s.includes(ek) || ek.includes(s)) ? "X" : " ";
      return `( ${isaret} ) ${et}`;
    }).join("   ");
  }

  function wrapDocx(bodyXml) {
    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`;

    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

    const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr>
      <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>
      <w:sz w:val="19"/><w:szCs w:val="19"/>
    </w:rPr></w:rPrDefault>
  </w:docDefaults>
</w:styles>`;

    const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${bodyXml}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="850" w:right="850" w:bottom="850" w:left="850" w:header="708" w:footer="708" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;

    return makeZip([
      { name: "[Content_Types].xml", data: contentTypes },
      { name: "_rels/.rels", data: rootRels },
      { name: "word/_rels/document.xml.rels", data: docRels },
      { name: "word/styles.xml", data: stylesXml },
      { name: "word/document.xml", data: docXml }
    ]);
  }

  function buildGozlemDocxBytes(payload) {
    const u = payload.ust || {};
    const maddeler = payload.maddeler || {};
    const parts = [];

    parts.push(wPara(wRun("TYMM Fen Bilimleri Dersi Öğretim Programı Gözlem Formu", { bold: true, sz: 24 }), { align: "center", after: 140 }));
    parts.push(wPara(wRun("a. Araştırmacı Öğretmen Tarafından Doldurulması Gereken Bilgiler:", { bold: true }), { before: 80, after: 60 }));

    const sVal = String(u.sinif || payload.sinif || "").trim();
    const sinifStr = ["3", "6", "7"].map((s) => `( ${sVal === s ? "X" : " "} ) ${s}. sınıf`).join("   ");

    const rowsA = [
      [`1. Gözlem yaptığınız okul adı: ${u.okul_adi || ""}`, `2. Gözlem yaptığınız öğretmenin adı-soyadı: ${u.ogretmen_adi || ""}`],
      [`3. Görev yaptığınız sınıf seviyesi: ${sinifStr}`, `4. Gözlem yaptığınız ünite adı: ${u.unite || ""}`],
      [`5. Gözlem yapılan öğrenme çıktısı numarası: ${u.cikti_no || ""}`, `6. Gözlem başlangıç ve bitiş tarihi: ${u.tarih_bas || ""}   ${u.tarih_bit || u.tarih_bas || ""}`],
      [`7. Gözlem yapılan ders saati: ${u.ders_saati || ""}`, `8. Öğrenme çıktısına ayrılan ders saati: ${u.ayrilan_saat || ""}`]
    ].map(([l, r]) => `<w:tr>${wCell(wPara(wRun(l)), { w: 5100 })}${wCell(wPara(wRun(r)), { w: 5100 })}</w:tr>`).join("");
    parts.push(wTable(rowsA));

    parts.push(wPara(wRun("b. Katılımcı Öğretmen Bilgileri:", { bold: true }), { before: 120, after: 60 }));
    const rowsB = [
      `<w:tr>${wCell(wPara(wRun("1. Gözlenen öğretmenin mesleki kıdemi: " + secenekSatiri(u.kidem, ["1-10 yıl", "11-20 yıl", "21 yıl ve üzeri"]))), { w: 5100 })}${wCell(wPara(wRun("2. Okulun bulunduğu bölge: " + secenekSatiri(u.bolge, ["İl merkezi/Merkez İlçe", "İlçe Merkezi", "Kırsal/Dezavantajlı"]))), { w: 5100 })}</w:tr>`,
      `<w:tr>${wCell(wPara(wRun("3. Görev yaptığı okul türü: " + secenekSatiri(u.okul_turu, ["İlkokul", "Ortaokul", "İmam Hatip O.O.", "Proje okulu"]))), { w: 5100 })}${wCell(wPara(wRun("4. TYMM hakkında eğitim aldı mı? " + secenekSatiri(u.egitim, ["Evet", "Hayır"]))), { w: 5100 })}</w:tr>`,
      `<w:tr>${wCell(wPara(wRun("5. (4. Soruya evet yanıtı verdiyseniz cevaplayınız) TYMM eğitimini kimden aldınız? " + secenekSatiri(u.egitim_kimden, ["Eğitici eğitmeni", "İl formatörleri", "Öğretmen Bilişim Ağı (ÖBA)"]))), { w: 10200, span: 2 })}</w:tr>`
    ].join("");
    parts.push(wTable(rowsB));

    parts.push(wPara(wRun("c. Gözlem Maddeleri", { bold: true }), { before: 120, after: 60 }));
    const rowsC = [];
    rowsC.push(`<w:tr>
      ${wCell(wPara(wRun("Göstergeler", { bold: true })), { w: 4200, fill: "EFF6FF" })}
      ${wCell(wPara(wRun("Gözlemlendi", { bold: true }), { align: "center" }), { w: 900, fill: "EFF6FF" })}
      ${wCell(wPara(wRun("Kısmen Gözlemlendi", { bold: true }), { align: "center" }), { w: 1000, fill: "EFF6FF" })}
      ${wCell(wPara(wRun("Gözlemlenmedi", { bold: true }), { align: "center" }), { w: 1000, fill: "EFF6FF" })}
      ${wCell(wPara(wRun("Açıklama (İlgili gösterge 'Kısmen Gözlemlendi', 'Gözlemlenmedi' ya da farklı bir durum varsa sebebini açıklayınız).", { bold: true })), { w: 3100, fill: "EFF6FF" })}
    </w:tr>`);

    const secAdlar = ["Gözlemlendi", "Kısmen Gözlemlendi", "Gözlemlenmedi"];
    const semboller = ["☺", "😐", "☹"];
    for (const grup of GOZLEM_GRUPLARI) {
      rowsC.push(`<w:tr>${wCell(wPara(wRun(grup.baslik, { bold: true })), { w: 10200, span: 5, fill: "F1F5F9" })}</w:tr>`);
      for (const [no, metin] of grup.maddeler) {
        const m = maddeler[String(no)] || {};
        const secim = m.secim || "";
        const aciklama = m.aciklama || "";
        const cols = secAdlar.map((ad, idx) => {
          const isX = secim === ad;
          return wCell(wPara(wRun(isX ? "X" : semboller[idx], { bold: isX }), { align: "center" }), { w: idx === 0 ? 900 : 1000 });
        }).join("");
        rowsC.push(`<w:tr>
          ${wCell(wPara(wRun(`${no}. ${metin}`)), { w: 4200 })}
          ${cols}
          ${wCell(wPara(wRun(aciklama)), { w: 3100 })}
        </w:tr>`);
      }
    }
    parts.push(wTable(rowsC.join("")));

    parts.push(wPara(wRun("Gözlemci yorumu (Anekdot kaydı): ", { bold: true }) + wRun(u.yorum || ""), { before: 140, after: 80 }));
    parts.push(wPara(wRun('Okul Temelli Planlama kapsamında yapılan faaliyetler (Ünite/Öğrenme çıktısına ilişkin zümre öğretmenleri tarafından belirlenen "araştırma, gözlem, sosyal etkinlik, proje vb." etkinlikler) nelerdir? ', { bold: true }) + wRun(u.otp || ""), { before: 80, after: 80 }));
    parts.push(wPara(wRun("Varsa diğer notlar: ", { bold: true }) + wRun(u.notlar || ""), { before: 80, after: 80 }));

    return wrapDocx(parts.join("\n"));
  }

  function buildGorusmeDocxBytes(payload) {
    const parts = [];
    parts.push(wPara(wRun("GÖRÜŞME BİLGİLERİ", { bold: true, sz: 24 }), { before: 60, after: 80 }));
    for (const [etiket, deger] of Object.entries(payload.ust || {})) {
      parts.push(wPara(wRun(etiket + ": ", { bold: true }) + wRun(deger || "[Doldurulacak]"), { after: 40 }));
    }
    function soruYaz(s) {
      parts.push(wPara(wRun(s.soru, { bold: true }), { before: 90, after: 30 }));
      if (s.tip === "eh") {
        const e = s.cevap === "Evet" ? "X" : " ";
        const h = s.cevap === "Hayır" ? "X" : " ";
        parts.push(wPara(wRun(`(${e}) Evet   (${h}) Hayır`), { after: 60 }));
      } else if (s.cevap) {
        parts.push(wPara(wRun(`"${s.cevap}"`), { after: 60 }));
      } else {
        parts.push(wPara(wRun("(Bu soruya yanıt verilmemiştir / Öğretmen tarafından değerlendirilmemiştir)", { italic: true, sz: 18 }), { after: 60 }));
      }
    }
    for (const bolum of payload.bolumler || []) {
      parts.push(wPara(wRun(bolum.baslik, { bold: true, sz: 24 }), { before: 160, after: 60 }));
      for (const s of bolum.sorular || []) soruYaz(s);
      for (const alt of bolum.altlar || []) {
        parts.push(wPara(wRun(alt.alt, { bold: true, sz: 22 }), { before: 120, after: 40 }));
        for (const s of alt.sorular || []) soruYaz(s);
      }
    }
    return wrapDocx(parts.join("\n"));
  }

  global.TYMMDocx = {
    buildBytes(payload) {
      return payload.form_turu === "Ders Gözlem Formu"
        ? buildGozlemDocxBytes(payload)
        : buildGorusmeDocxBytes(payload);
    }
  };
})(window);
