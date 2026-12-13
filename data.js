const GOZLEM_GRUPLARI = [
  {
    baslik: "Ön değerlendirme",
    maddeler: [
      [1, "Temel kabulleri ölçmek amacıyla ön değerlendirme yapıldı."],
      [2, "Ön değerlendirmede belirlenen eksiklikler giderildi."],
      [3, "Ön değerlendirme sürecinde öğrenci katılımı sağlandı."]
    ]
  },
  {
    baslik: "Köprü Kurma",
    maddeler: [
      [4, "Öğrenme çıktısına ilişkin köprü kurma uygulaması yapıldı."],
      [5, "Köprü kurma uygulaması öğretim programına uygun yürütüldü."],
      [6, "Köprü kurma sürecinde öğrenci katılımı sağlandı."]
    ]
  },
  {
    baslik: "Öğrenme Öğretme Uygulamaları",
    maddeler: [
      [7, "Öğretim süreci öğrenme-öğretme uygulamalarını süreç bileşenleri ile birlikte aşamalı olarak yansıtacak şekilde uygulandı."],
      [8, "Ders sürecinde anahtar kavramlara vurgu yapıldı."],
      [9, "Grup çalışmalarında her öğrencinin sürece katılması sağlandı."],
      [10, "Öğrenme yaşantıları, öğrenme çıktısının öngördüğü ilgili eğilimleri destekleyecek şekilde uygulandı."],
      [11, "Öğrenme yaşantıları, öğrenme çıktısının öngördüğü ilgili değerleri destekleyecek şekilde uygulandı."],
      [12, "Öğrenme yaşantıları, öğrenme çıktısının öngördüğü ilgili sosyo-duygusal öğrenme becerilerini destekleyecek şekilde uygulandı."],
      [13, "Öğrenme yaşantıları, öğrenme çıktısının öngördüğü ilgili okuryazarlık becerilerini destekleyecek şekilde uygulandı."],
      [14, "Öğrenme yaşantıları, öğrenme çıktısının öngördüğü beceriler arası ilişkileri destekleyecek şekilde uygulandı."],
      [15, "Öğrenme yaşantıları, öğrenme çıktısının öngördüğü disiplinler arası ilişkileri destekleyecek şekilde uygulandı."]
    ]
  },
  {
    baslik: "Farklılaştırma",
    maddeler: [
      [16, "Destekleme etkinliklerine ihtiyacı olan öğrenciler belirlendi."],
      [17, "Desteklemeye ihtiyacı olan öğrenciler için etkinlikler yapıldı."],
      [18, "Zenginleştirme etkinliklerine ihtiyacı olan öğrenciler belirlendi."],
      [19, "Zenginleştirmeye ihtiyacı olan öğrenciler için etkinlikler yapıldı."]
    ]
  },
  {
    baslik: "Değerlendirme (Öğrenme Kanıtları)",
    maddeler: [
      [20, "Öğretim sürecinde öğrenci çalışmaları (performans görevi, proje, deney raporu, model oluşturma vs.) öncesinde ölçme kriterleri açıklandı."],
      [21, "Öğretim sürecinde öğrenci çalışmaları gözlemlenerek zamanında geri bildirim sağlandı."],
      [22, "Performans görevleri, öğretim programının öngördüğü biçimde uygulandı."],
      [23, "Öğrencinin değerlendirme sürecine (öz/akran/grup değerlendirme) aktif katılımı sağlandı."],
      [24, "Öğrenme çıktısının (süreç bileşenleri ile birlikte) değerlendirilmesinde öğrenme çıktısına uygun ölçme değerlendirme araçları kullanıldı."]
    ]
  }
];

const HIZLI_ACIKLAMALAR = [
  "Gözlem tarihinden önce işlendi",
  "Ünite sonunda gidildiği için gözlenmedi",
  "Programa uygun şekilde yürütüldü"
];

const VARSAYILAN_KATALOG = {
  "3": [
    { no: 1, ad: "Bilimsel Keşif Yolculuğu", ciktilar: ["FB.3.1.2."] },
    { no: 2, ad: "Canlılar Dünyasına Yolculuk", ciktilar: ["FB.3.2.2.", "FB.3.2.3."] },
    { no: 3, ad: "Yer Bilimciler İş Başında", ciktilar: ["FB.3.3.2."] },
    { no: 4, ad: "Maddeyi Tanıyalım, Karıştırıp Ayıralım", ciktilar: ["FB.3.4.2.", "FB.3.4.3."] },
    { no: 5, ad: "Hareketi Keşfediyorum", ciktilar: ["FB.3.5.1.", "FB.3.5.2."] },
    { no: 6, ad: "Yaşamımızı Kolaylaştıran Elektrik", ciktilar: ["FB.3.6.2.", "FB.3.6.3."] },
    { no: 7, ad: "Toprağı Tanıyorum, Tarımı Keşfediyorum", ciktilar: ["FB.3.7.1."] },
    { no: 8, ad: "Canlıların Yaşam Alanlarına Yolculuk", ciktilar: ["FB.3.8.1.", "FB.3.8.2."] }
  ],
  "6": [],
  "7": []
};

const GORUSME_BOLUMLERI = [
  {
    baslik: "BÖLÜM 1: SÜRE İLE İLGİLİ",
    sorular: [
      { tip: "eh", metin: "Fen bilimleri dersi için ayrılan haftalık ders saati sayısını yeterli buluyor musunuz?" },
      { tip: "metin", metin: "Haftalık ders saati sayısını yetersiz buluyorsanız nedenini belirtiniz." },
      { tip: "eh", metin: "Bu ünite için süreyi yeterli buldunuz mu?" },
      { tip: "metin", metin: "Süreyi yetersiz bulduysanız sebepleri nelerdir?" },
      { tip: "metin", metin: "Bu ünite için belirlenen süre öğrencilerin derse katılımını nasıl etkilemiştir?" },
      { tip: "metin", metin: "Ünite süresinin daha etkili kullanılabilmesi için zaman planlaması, etkinlik türleri veya öğrenci katılımı açısından ne tür önerileriniz var?" }
    ]
  },
  {
    baslik: "BÖLÜM 2: FİZİKSEL VE DİJİTAL ALTYAPI OLANAKLARI",
    sorular: [
      { tip: "metin", metin: "Sınıfınız fiziki olanakları (sınıf mevcudu, sıra düzeni, aydınlatma vb.) bu ünitenin planlandığı şekilde uygulanışını hangi açılardan kolaylaştırdı veya zorlaştırdı? (olumlu ve olumsuz) örnek verebilir misiniz?" },
      { tip: "metin", metin: "Sınıfınızın dijital olanakları (internet, cihaz, yazılım vb.) bu ünitenin planlandığı şekilde uygulanışını hangi açılardan kolaylaştırdı veya zorlaştırdı? (olumlu ve olumsuz) örnek verebilir misiniz?" },
      { tip: "metin", metin: "Ünitede yer alan öğrenme etkinliklerini uygularken mevcut öğrenme ortamları yeterli oldu mu? Yetersizse hangi tür ortamlara ihtiyaç duydunuz? Örnek verebilir misiniz?" }
    ]
  },
  {
    baslik: "BÖLÜM 3: MEB TARAFINDAN SAĞLANAN DERS KİTAPLARI VE DİJİTAL İÇERİKLER",
    sorular: [
      { tip: "metin", metin: "Ünitenin programda öngörüldüğü şekilde uygulanmasında ders kitaplarının etkisi hakkında görüşleriniz nelerdir?" },
      { tip: "metin", metin: "Ünitenin programda öngörüldüğü şekilde uygulanmasında dijital içeriklerin etkisi hakkında görüşleriniz nelerdir?" },
      { tip: "metin", metin: "Ünitenin programda öngörüldüğü şekilde uygulanabilirliği için kılavuz kitapların (farklılaştırma, ölçme- değerlendirme, TYMM program kılavuzu, vb.) yeterliliği hakkında görüşleriniz nelerdir?" }
    ]
  },
  {
    baslik: "BÖLÜM 4: ÖĞRENME YAŞANTILARI YAPISI",
    sorular: [
      { tip: "metin", metin: "Bu ünite kapsamında sunulan öğrenme yaşantıları yapısını (programda yer alan yönerge) uygulanabilir buldunuz mu? Bu yapı hangi yönleriyle size kolaylık sağladı, hangi yönleriyle sizi zorladı?" }
    ]
  },
  {
    baslik: "BÖLÜM 5: PROGRAM BİLEŞENLERİ",
    altlar: [
      {
        alt: "Eğilimler",
        sorular: [
          { tip: "eh", metin: "Bu ünitede planlanan/yer alan öğrenme-öğretme yaşantıları programda öngörülmüş eğilimler bağlamında uygulanabilir mi?" },
          { tip: "metin", metin: "Uygulama sürecinde karşılaştığınız kolaylıklar ve zorluklar nelerdi?" },
          { tip: "eh", metin: "Bu ünitede, programda belirtilmeyen ama sizin önemli gördüğünüz başka Eğilimleri kullandınız mı?" },
          { tip: "metin", metin: "Eğer kullandıysanız, bunları hangi amaçla ve nasıl kullandınız?" }
        ]
      },
      {
        alt: "Sosyal-Duygusal Öğrenme Becerileri",
        sorular: [
          { tip: "eh", metin: "Bu ünitede planlanan/yer alan öğrenme öğretme yaşantıları sosyal duygusal öğrenme becerileri kapsamında uygulanabilir mi?" },
          { tip: "metin", metin: "Uygulama sürecinde karşılaştığınız kolaylıklar ve zorluklar nelerdi?" },
          { tip: "eh", metin: "Bu ünitede, programda belirtilmeyen ama sizin önemli gördüğünüz başka Sosyal-Duygusal Öğrenme Becerilerini kullandınız mı?" },
          { tip: "metin", metin: "Eğer kullandıysanız, bunları hangi amaçla ve nasıl kullandınız?" }
        ]
      },
      {
        alt: "Okuryazarlık Becerileri",
        sorular: [
          { tip: "eh", metin: "Bu ünitede, programda öngörülen Okuryazarlık Becerileri kazandırmak amacıyla planlanan öğrenme-öğretme yaşantıları uygulanabilir mi?" },
          { tip: "metin", metin: "Uygulama sürecinde karşılaştığınız kolaylıklar ve zorluklar nelerdir?" },
          { tip: "eh", metin: "Bu ünitede, programda belirtilmeyen ama sizin önemli gördüğünüz başka Okuryazarlık Becerilerini kullandınız mı?" },
          { tip: "metin", metin: "Eğer kullandıysanız, bunları hangi amaçla ve nasıl kullandınız?" }
        ]
      },
      {
        alt: "Değerler",
        sorular: [
          { tip: "eh", metin: "Bu ünitede yer alan Değerleri kazandırmak amacıyla planlanan öğrenme-öğretme yaşantıları uygulanabilir mi?" },
          { tip: "metin", metin: "Uygulama sürecinde karşılaştığınız kolaylıklar ve zorluklar nelerdir?" },
          { tip: "eh", metin: "Bu ünitede, programda belirtilmeyen ama sizin önemli gördüğünüz başka Değerleri kullandınız mı?" },
          { tip: "metin", metin: "Eğer kullandıysanız, bunları hangi amaçla ve nasıl kullandınız?" }
        ]
      },
      {
        alt: "Öğrenme Kanıtları",
        sorular: [
          { tip: "eh", metin: "Bu ünitede yer alan öğrenme yaşantılarında Öğrenme Kanıtlarını verildiği gibi uygulayabildiniz mi?" },
          { tip: "metin", metin: "Yanıt hayır ise, neden uygulayamadınız?" },
          { tip: "metin", metin: "Eğer kullandıysanız, bunları hangi amaçla ve nasıl kullandınız?" },
          { tip: "eh", metin: "Bu ünitede, programda belirtilmeyen ama sizin önemli gördüğünüz başka Öğrenme Kanıtlarını kullandınız mı?" },
          { tip: "metin", metin: "Eğer kullandıysanız, bunları hangi amaçla ve nasıl kullandınız?" }
        ]
      },
      {
        alt: "Farklılaştırma",
        sorular: [
          { tip: "eh", metin: "Bu ünitede yer alan Farklılaştırma Etkinliklerini öğrenme yaşantılarında verildiği gibi uygulanabilir mi?" },
          { tip: "metin", metin: "Uygulama sürecinde karşılaştığınız kolaylıklar ve zorluklar nelerdi?" },
          { tip: "eh", metin: "Bu ünitede, programda yer alanlar dışında Destekleme veya Zenginleştirme Etkinlikleri kullandınız mı?" },
          { tip: "metin", metin: "Eğer kullandıysanız, bunları hangi amaçla ve nasıl kullandınız?" }
        ]
      },
      {
        alt: "Okul Temelli Planlama",
        sorular: [
          { tip: "eh", metin: "Bu ünite kapsamında okul temelli planlama yaptınız mı?" },
          { tip: "metin", metin: "Yanıtınız evet ise, nasıl bir planlama yaptınız?" },
          { tip: "metin", metin: "Yanıtınız hayır ise, neden yapmadınız?" }
        ]
      },
      {
        alt: "Disiplinler Arası İlişkiler",
        sorular: [
          { tip: "eh", metin: "Bu ünitede yer alan Disiplinler Arası İlişkileri öğrenme yaşantılarında verildiği gibi uygulanabilir mi?" },
          { tip: "metin", metin: "Yanıtınız evet ise, nasıl bir planlama yaptınız?" },
          { tip: "metin", metin: "Yanıtınız hayır ise, neden yapmadınız?" },
          { tip: "eh", metin: "Bu ünitede, programda belirtilmeyen ama sizin önemli gördüğünüz başka Disiplinler Arası İlişkileri kullandınız mı?" },
          { tip: "metin", metin: "Eğer kullandıysanız, bunları hangi amaçla ve nasıl kullandınız?" }
        ]
      }
    ]
  },
  {
    baslik: "SON EKLEMELER",
    sorular: [
      { tip: "metin", metin: "Son olarak eklemek istediğiniz bir şey var mı?" }
    ]
  }
];
