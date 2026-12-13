/* TYMM Ses/Video Kaydından Gemini ile Tam Dikte Yardımcısı (API Anahtarsız)
 * Öğretmen kendi Gmail/Gemini hesabında dikte yaptırır, sonucu tek dokunuşla
 * Ünite Sonu Görüşme Formu'nun 47 sorusuna ve üst bilgilerine aktarır.
 */
(function (global) {
  const URL_GEMINI = "https://gemini.google.com/app";

  const DIKTE_ISTEMI = `Sen, Fen Bilimleri öğretmenleriyle yapılan ünite sonu görüşmelerinin ses ve video kayıtlarını yazıya döken uzman bir transkripsiyon asistanısın.

Yüklenen ses veya video dosyasını dinlerken şu kurallara KESİNLİKLE uyacaksın:
1. ASLA özet çıkarma, cümleleri kısaltma veya kendi kelimelerinle yeniden yazma. Konuşmacının kurduğu cümleleri, duraksamaları ve ifadeleri olduğu gibi (kelimesi kelimesine / tam transkripsiyon) tırnak içinde yazıya dök.
2. Konuşmaları aşağıdaki "TYMM-ÜNİTE SONU GÖRÜŞME FORMU FEN" şablonundaki ilgili soruların altına yerleştir.
3. Evet/Hayır seçenekli sorularda öğretmenin cevabına göre ilgili parantezi (X) şeklinde işaretle.
4. Eğer öğretmen bir soruya yanıt vermediyse veya o soru atlandıysa, altına *(Bu soruya yanıt verilmemiştir / Öğretmen tarafından değerlendirilmemiştir)* notunu düş.
5. Yanıtı doğrudan aşağıdaki formata göre oluştur, başına veya sonuna gereksiz giriş/çıkış cümleleri ekleme.
6. Şablonun başındaki GÖRÜŞME BİLGİLERİ bölümünü yalnızca kayıttan açıkça anlaşılan bilgilerle doldur. Kayıttan anlaşılamayan bilgiyi [Doldurulacak] olarak bırak; tahmin etme. Etiketleri ve «Etiket: değer» biçimini değiştirme.
7. Soru metinlerini ve sıralarını değiştirme; şablondaki her soruyu aynen yaz.

KULLANILACAK ŞABLON:

### **GÖRÜŞME BİLGİLERİ**
* Görüşme Tarihi: [Doldurulacak]
* Görüşme Başlangıç Saati: [Doldurulacak]
* Görüşme Bitiş Saati: [Doldurulacak]
* Görüşme Yapan (Formu Dolduran) Görevli Öğretmen Adı: [Doldurulacak]
* Görüşme Yapılan İl: [Doldurulacak]
* Görüşme Yapılan Okul Adı: [Doldurulacak]
* Görüşme Yapılan Öğretmenin Adı Soyadı: [Doldurulacak]
* Görev Yaptığınız Sınıf Seviyesi: [Doldurulacak]
* Görüşme Yapılan Ünite Adı: [Doldurulacak]
* Görüşme Yapılan Öğretmenin Mesleki Kıdemi: [Doldurulacak]
* Okulun Bulunduğu Bölge: [Doldurulacak]
* Görüşme yapılan okulun hizmet bölgesi: [Doldurulacak]
* Okulun Hizmet Alanı: [Doldurulacak]
* Görüşülen Öğretmenin Görev Yaptığı Okul Türü: [Doldurulacak]
* Görüşülen Öğretmen TYMM hakkında eğitim aldı mı?: [Doldurulacak]
* Görüşülen Öğretmen TYMM eğitimini kimden aldı?: [Doldurulacak]

### **BÖLÜM 1: SÜRE İLE İLGİLİ**
* **Fen bilimleri dersi için ayrılan haftalık ders saati sayısını yeterli buluyor musunuz?**
  * ( ) Evet  ( ) Hayır
* **Haftalık ders saati sayısını yetersiz buluyorsanız nedenini belirtiniz.**
  * [Tam dikte]
* **Bu ünite için süreyi yeterli buldunuz mu?**
  * ( ) Evet  ( ) Hayır
* **Süreyi yetersiz bulduysanız sebepleri nelerdir?**
  * [Tam dikte]
* **Bu ünite için belirlenen süre öğrencilerin derse katılımını nasıl etkilemiştir?**
  * [Tam dikte]
* **Ünite süresinin daha etkili kullanılabilmesi için zaman planlaması, etkinlik türleri veya öğrenci katılımı açısından ne tür önerileriniz var?**
  * [Tam dikte]

### **BÖLÜM 2: FİZİKSEL VE DİJİTAL ALTYAPI OLANAKLARI**
* **Sınıfınız fiziki olanakları (sınıf mevcudu, sıra düzeni, aydınlatma vb.) bu ünitenin planlandığı şekilde uygulanışını hangi açılardan kolaylaştırdı veya zorlaştırdı? (olumlu ve olumsuz) örnek verebilir misiniz?**
  * [Tam dikte]
* **Sınıfınızın dijital olanakları (internet, cihaz, yazılım vb.) bu ünitenin planlandığı şekilde uygulanışını hangi açılardan kolaylaştırdı veya zorlaştırdı? (olumlu ve olumsuz) örnek verebilir misiniz?**
  * [Tam dikte]
* **Ünitede yer alan öğrenme etkinliklerini uygularken mevcut öğrenme ortamları yeterli oldu mu? Yetersizse hangi tür ortamlara ihtiyaç duydunuz? Örnek verebilir misiniz?**
  * [Tam dikte]

### **BÖLÜM 3: MEB TARAFINDAN SAĞLANAN DERS KİTAPLARI VE DİJİTAL İÇERİKLER**
* **Ünitenin programda öngörüldüğü şekilde uygulanmasında ders kitaplarının etkisi hakkında görüşleriniz nelerdir?**
  * [Tam dikte]
* **Ünitenin programda öngörüldüğü şekilde uygulanmasında dijital içeriklerin etkisi hakkında görüşleriniz nelerdir?**
  * [Tam dikte]
* **Ünitenin programda öngörüldüğü şekilde uygulanabilirliği için kılavuz kitapların (farklılaştırma, ölçme- değerlendirme, TYMM program kılavuzu, vb.) yeterliliği hakkında görüşleriniz nelerdir?**
  * [Tam dikte]

### **BÖLÜM 4: ÖĞRENME YAŞANTILARI YAPISI**
* **Bu ünite kapsamında sunulan öğrenme yaşantıları yapısını (programda yer alan yönerge) uygulanabilir buldunuz mu? Bu yapı hangi yönleriyle size kolaylık sağladı, hangi yönleriyle sizi zorladı?**
  * [Tam dikte]

### **BÖLÜM 5: PROGRAM BİLEŞENLERİ**

#### **Eğilimler**
* **Bu ünitede planlanan/yer alan öğrenme-öğretme yaşantıları programda öngörülmüş eğilimler bağlamında uygulanabilir mi?**
  * ( ) Evet  ( ) Hayır
* **Uygulama sürecinde karşılaştığınız kolaylıklar ve zorluklar nelerdi?**
  * [Tam dikte]
* **Bu ünitede, programda belirtilmeyen ama sizin önemli gördüğünüz başka Eğilimleri kullandınız mı?**
  * ( ) Evet  ( ) Hayır
* **Eğer kullandıysanız, bunları hangi amaçla ve nasıl kullandınız?**
  * [Tam dikte]

#### **Sosyal-Duygusal Öğrenme Becerileri**
* **Bu ünitede planlanan/yer alan öğrenme öğretme yaşantıları sosyal duygusal öğrenme becerileri kapsamında uygulanabilir mi?**
  * ( ) Evet  ( ) Hayır
* **Uygulama sürecinde karşılaştığınız kolaylıklar ve zorluklar nelerdi?**
  * [Tam dikte]
* **Bu ünitede, programda belirtilmeyen ama sizin önemli gördüğünüz başka Sosyal-Duygusal Öğrenme Becerilerini kullandınız mı?**
  * ( ) Evet  ( ) Hayır
* **Eğer kullandıysanız, bunları hangi amaçla ve nasıl kullandınız?**
  * [Tam dikte]

#### **Okuryazarlık Becerileri**
* **Bu ünitede, programda öngörülen Okuryazarlık Becerileri kazandırmak amacıyla planlanan öğrenme-öğretme yaşantıları uygulanabilir mi?**
  * ( ) Evet  ( ) Hayır
* **Uygulama sürecinde karşılaştığınız kolaylıklar ve zorluklar nelerdir?**
  * [Tam dikte]
* **Bu ünitede, programda belirtilmeyen ama sizin önemli gördüğünüz başka Okuryazarlık Becerilerini kullandınız mı?**
  * ( ) Evet  ( ) Hayır
* **Eğer kullandıysanız, bunları hangi amaçla ve nasıl kullandınız?**
  * [Tam dikte]

#### **Değerler**
* **Bu ünitede yer alan Değerleri kazandırmak amacıyla planlanan öğrenme-öğretme yaşantıları uygulanabilir mi?**
  * ( ) Evet  ( ) Hayır
* **Uygulama sürecinde karşılaştığınız kolaylıklar ve zorluklar nelerdir?**
  * [Tam dikte]
* **Bu ünitede, programda belirtilmeyen ama sizin önemli gördüğünüz başka Değerleri kullandınız mı?**
  * ( ) Evet  ( ) Hayır
* **Eğer kullandıysanız, bunları hangi amaçla ve nasıl kullandınız?**
  * [Tam dikte]

#### **Öğrenme Kanıtları**
* **Bu ünitede yer alan öğrenme yaşantılarında Öğrenme Kanıtlarını verildiği gibi uygulayabildiniz mi?**
  * ( ) Evet  ( ) Hayır
* **Yanıt hayır ise, neden uygulayamadınız?**
  * [Tam dikte]
* **Eğer kullandıysanız, bunları hangi amaçla ve nasıl kullandınız?**
  * [Tam dikte]
* **Bu ünitede, programda belirtilmeyen ama sizin önemli gördüğünüz başka Öğrenme Kanıtlarını kullandınız mı?**
  * ( ) Evet  ( ) Hayır
* **Eğer kullandıysanız, bunları hangi amaçla ve nasıl kullandınız?**
  * [Tam dikte]

#### **Farklılaştırma**
* **Bu ünitede yer alan Farklılaştırma Etkinliklerini öğrenme yaşantılarında verildiği gibi uygulanabilir mi?**
  * ( ) Evet  ( ) Hayır
* **Uygulama sürecinde karşılaştığınız kolaylıklar ve zorluklar nelerdi?**
  * [Tam dikte]
* **Bu ünitede, programda yer alanlar dışında Destekleme veya Zenginleştirme Etkinlikleri kullandınız mı?**
  * ( ) Evet  ( ) Hayır
* **Eğer kullandıysanız, bunları hangi amaçla ve nasıl kullandınız?**
  * [Tam dikte]

#### **Okul Temelli Planlama**
* **Bu ünite kapsamında okul temelli planlama yaptınız mı?**
  * ( ) Evet  ( ) Hayır
* **Yanıtınız evet ise, nasıl bir planlama yaptınız?**
  * [Tam dikte]
* **Yanıtınız hayır ise, neden yapmadınız?**
  * [Tam dikte]

#### **Disiplinler Arası İlişkiler**
* **Bu ünitede yer alan Disiplinler Arası İlişkileri öğrenme yaşantılarında verildiği gibi uygulanabilir mi?**
  * ( ) Evet  ( ) Hayır
* **Yanıtınız evet ise, nasıl bir planlama yaptınız?**
  * [Tam dikte]
* **Yanıtınız hayır ise, neden yapmadınız?**
  * [Tam dikte]
* **Bu ünitede, programda belirtilmeyen ama sizin önemli gördüğünüz başka Disiplinler Arası İlişkileri kullandınız mı?**
  * ( ) Evet  ( ) Hayır
* **Eğer kullandıysanız, bunları hangi amaçla ve nasıl kullandınız?**
  * [Tam dikte]

### **SON EKLEMELER**
* **Son olarak eklemek istediğiniz bir şey var mı?**
  * [Tam dikte]`;

  function trK(s) {
    return String(s || "").normalize("NFC").replace(/I/g, "ı").replace(/İ/g, "i").toLowerCase().trim();
  }

  function sade(s) {
    return trK(s).replace(/^\s*\d+(?:\.\d+)*\s*[\.\)]\s*/, "").replace(/[^a-zçğıöşü0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  function sim(a, b) {
    a = sade(a); b = sade(b);
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (a.length < 2 || b.length < 2) return 0;
    const m = Object.create(null);
    let hit = 0;
    for (let i = 0; i < a.length - 1; i++) { const bg = a.slice(i, i + 2); m[bg] = (m[bg] || 0) + 1; }
    for (let i = 0; i < b.length - 1; i++) { const bg = b.slice(i, i + 2); if (m[bg] > 0) { m[bg]--; hit++; } }
    return (2 * hit) / (a.length + b.length - 2);
  }

  function getFlatFormSorular() {
    const out = [];
    const bolumler = typeof GORUSME_BOLUMLERI !== "undefined" ? GORUSME_BOLUMLERI : [];
    let id = 0;
    for (const b of bolumler) {
      if (b.sorular) {
        for (const s of b.sorular) out.push({ id: id++, tip: s.tip, metin: s.metin });
      }
      if (b.altlar) {
        for (const a of b.altlar) {
          for (const s of a.sorular) out.push({ id: id++, tip: s.tip, metin: s.metin });
        }
      }
    }
    return out;
  }

  function hizala(parsedSorular, formSorular) {
    const n = parsedSorular.length;
    const k = formSorular.length;
    const p = Array.from({ length: n }, (_, i) =>
      Array.from({ length: k }, (_, j) => sim(parsedSorular[i].soru, formSorular[j].metin))
    );
    const dp = Array.from({ length: n + 1 }, () => new Array(k + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = k - 1; j >= 0; j--) {
        const take = p[i][j] >= 0.5 ? p[i][j] + dp[i + 1][j + 1] : -1;
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1], take);
      }
    }
    const eslesme = [];
    let i = 0, j = 0;
    while (i < n && j < k) {
      if (p[i][j] >= 0.5 && Math.abs(dp[i][j] - (p[i][j] + dp[i + 1][j + 1])) < 1e-9) {
        eslesme.push({ parsed: parsedSorular[i], form: formSorular[j] });
        i++; j++;
      } else if (dp[i][j] === dp[i + 1][j]) {
        i++;
      } else {
        j++;
      }
    }
    return eslesme;
  }

  function trDateToIso(s) {
    const m = String(s || "").match(/(\d{1,2})\D+(\d{1,2})\D+(\d{2,4})/);
    if (!m) return "";
    const y = m[3].length === 2 ? "20" + m[3] : m[3];
    return `${y}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  }

  function saatNormalize(s) {
    const m = String(s || "").match(/(\d{1,2})\s*[:.]\s*(\d{2})/);
    return m ? `${m[1].padStart(2, "0")}:${m[2]}` : "";
  }

  function ustAlanEsle(hamUst) {
    const ust = {};
    for (const [etiket, deger] of Object.entries(hamUst)) {
      const e = trK(etiket);
      const d = String(deger || "").trim();
      if (!d || /^\[.*\]$/.test(d) || /doldurulacak|belirtilmemiş|yok/i.test(d)) continue;
      if (e.includes("tarihi")) {
        const iso = trDateToIso(d);
        if (iso) ust.tarih = iso;
      } else if (e.includes("başlangıç saati")) {
        const s = saatNormalize(d);
        if (s) ust.saat_bas = s;
      } else if (e.includes("bitiş saati")) {
        const s = saatNormalize(d);
        if (s) ust.saat_bit = s;
      } else if (e.includes("formu dolduran") || e.includes("görüşme yapan")) {
        ust.gozlemci = d;
      } else if (e.includes("yapılan il") && !e.includes("okul")) {
        ust.il = d;
      } else if (e.includes("okul adı")) {
        ust.okul_adi = d;
      } else if (e.includes("öğretmenin adı")) {
        ust.ogretmen_adi = d;
      } else if (e.includes("sınıf seviyesi")) {
        const ms = d.match(/([367])/);
        if (ms) ust.sinif = `${ms[1]}. Sınıf`;
      } else if (e.includes("ünite adı")) {
        ust.unite = d;
      } else if (e.includes("kıdem")) {
        const dk = trK(d);
        if (dk.includes("21") || dk.includes("üzeri")) ust.kidem = "21 yıl ve üzeri";
        else if (dk.includes("11") || dk.includes("20")) ust.kidem = "11-20 yıl";
        else if (dk.includes("1") || dk.includes("10")) ust.kidem = "1-10 yıl";
      } else if (e.includes("bulunduğu bölge")) {
        const dk = trK(d);
        ust.bolge = (dk.includes("kırsal") || dk.includes("dezavantaj") || dk.includes("köy"))
          ? "Kırsal/Dezavantajlı"
          : "Merkezi";
      } else if (e.includes("hizmet bölgesi")) {
        ust.hizmet_bolge = d;
      } else if (e.includes("hizmet alanı")) {
        ust.hizmet_alan = d;
      } else if (e.includes("okul türü")) {
        const dk = trK(d);
        if (dk.includes("ilkokul")) ust.okul_turu = "İlkokulu";
        else if (dk.includes("ortaokul")) ust.okul_turu = "Ortaokul";
      } else if (e.includes("eğitim aldı mı")) {
        const dk = trK(d);
        if (dk.includes("evet")) ust.egitim = "Evet";
        else if (dk.includes("hayır")) ust.egitim = "Hayır";
      } else if (e.includes("kimden")) {
        const dk = trK(d);
        if (dk.includes("öba") || dk.includes("bilişim")) ust.egitim_kimden = "Öğretmen Bilişim Ağı (ÖBA)";
        else if (dk.includes("formatör")) ust.egitim_kimden = "İl formatörleri";
        else if (dk.includes("eğitici")) ust.egitim_kimden = "Eğitici eğitmeni";
      }
    }
    return ust;
  }

  function parseDikteMetni(rawText) {
    const lines = String(rawText || "").split(/\r?\n/);
    const temizSatirlar = [];
    for (const raw of lines) {
      let s = raw.trim();
      if (!s || s === "---") continue;
      const isBoldQuestion = /^\*?\s*[-•*]?\s*\*\*[^*]+\*\*\s*$/.test(s);
      s = s.replace(/^[\s#>*•\-]+/, "").replace(/\*\*/g, "").replace(/\*+\s*$/, "").trim();
      if (!s || s === "[Tam dikte]") continue;
      temizSatirlar.push({ text: s, isBoldQuestion });
    }

    const hamUst = {};
    const parsedSorular = [];
    let bolumBasladi = false;

    for (const item of temizSatirlar) {
      const s = item.text;
      const k = trK(s);
      if (k.startsWith("bölüm") || k.startsWith("son ekleme")) {
        bolumBasladi = true;
        continue;
      }
      if (k === "görüşme bilgileri") continue;

      if (!bolumBasladi) {
        if (s.includes(":")) {
          const idx = s.indexOf(":");
          const etiket = s.slice(0, idx).trim();
          const deger = s.slice(idx + 1).trim();
          if (etiket) hamUst[etiket] = deger;
        }
        continue;
      }

      // Bölüm içindeyiz: Evet/Hayır cevabı mı?
      const ehMatch = k.match(/\(\s*[xX✓✔✗✘•●*]\s*\)\s*(evet|hayır)/i);
      if (ehMatch && parsedSorular.length) {
        parsedSorular[parsedSorular.length - 1].secim = ehMatch[1].toLowerCase() === "evet" ? "Evet" : "Hayır";
        continue;
      }
      if (/^\(\s*\)\s*evet/i.test(k)) continue;

      // İtalik / yanıt verilmedi notu mu?
      if (/^\*?\s*\(\s*bu soruya yanıt verilmemiştir/i.test(k)) continue;

      // Tırnaklı tam dikte cevabı mı?
      const tirnakli = /^["“”«»']/.test(s);
      if (tirnakli && parsedSorular.length) {
        const clean = s.replace(/^["“”«»']+/, "").replace(/["“”«»']+$/, "").trim();
        const son = parsedSorular[parsedSorular.length - 1];
        son.metin = son.metin ? (son.metin + " " + clean) : clean;
        continue;
      }

      // Alt başlıkları atla (Eğilimler, Değerler, Farklılaştırma vb.)
      if (s.split(/\s+/).length <= 5 && !s.includes("?") && !item.isBoldQuestion) {
        continue;
      }

      // Yeni soru mu yoksa önceki sorunun devam cevabı mı?
      const soruGibi = item.isBoldQuestion || s.endsWith("?") || s.endsWith("belirtiniz.") || /misiniz\??|nelerdir\??|nelerdi\??|nedir\??|yaptınız\??|kullandınız\??|buldunuz\??/i.test(k);
      if (soruGibi) {
        parsedSorular.push({ soru: s, secim: "", metin: "" });
      } else if (parsedSorular.length) {
        const clean = s.replace(/^\*?\(/, "").replace(/\)\*?$/, "").trim();
        if (!/yanıt verilmemiştir/i.test(trK(clean))) {
          const son = parsedSorular[parsedSorular.length - 1];
          son.metin = son.metin ? (son.metin + " " + clean) : clean;
        }
      }
    }

    const formSorular = getFlatFormSorular();
    const eslesmeler = hizala(parsedSorular, formSorular);
    const cevaplar = {};
    let cevapSay = 0;

    for (const { parsed, form } of eslesmeler) {
      if (form.tip === "eh" && parsed.secim) {
        cevaplar[form.id] = parsed.secim;
        cevapSay++;
      } else if (form.tip === "metin" && parsed.metin) {
        cevaplar[form.id] = parsed.metin;
        cevapSay++;
      }
    }

    const ust = ustAlanEsle(hamUst);
    return {
      ust,
      cevaplar,
      ustSay: Object.keys(ust).length,
      cevapSay
    };
  }

  global.TYMMDikte = {
    URL_GEMINI,
    DIKTE_ISTEMI,
    parseDikteMetni
  };
})(typeof window !== "undefined" ? window : globalThis);
