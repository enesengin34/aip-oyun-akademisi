/* Local, independently maintained historical records. Missing fields are not inferred. */
const AIPSettlementHistory = {
 provinces: {
  '75': {history:'Osmanlı döneminde Çıldır eyaletinin idari yapısında yer alan Ardahan, Cumhuriyet döneminde Kars’a bağlandı ve 1992’de yeniden il oldu.',sources:['https://ardahan.gov.tr/ardahan-tarihcesi-1']},
  '81': {history:'Düzce, Bolu’ya bağlı bir ilçeyken 1999 yılında il statüsü kazandı. İl sınırlarında Roma döneminden kalan antik yerleşimler bulunur.',sources:['https://www.duzce.gov.tr/tarihce']}
 },
 districts: {
  '75:posof': {year:1923,previousProvince:'Kars',oldNames:'Dugur (ilçe merkezi)',history:'Kaymakamlık tarihçesine göre kaza merkezi Dugur’a taşındı. 1923 yılında ilçe merkezi olarak belirlendi.',origin:'Ardahan Valiliği, adın ormanlık dere ve meşe ile ilişkili olduğu görüşünü aktarır; kesin köken olarak değerlendirilmemelidir.',sources:['https://www.posof.gov.tr/tarihce','https://ardahan.gov.tr/posof']},
  '34:ataşehir': {year:2008,previousDistrict:'Kadıköy, Üsküdar ve Kartal’dan alınan mahalleler',law:'5747',history:'2008 yılında büyükşehir sınırları içinde yeni bir ilçe olarak kuruldu.',sources:['https://www.atasehir.gov.tr/tarihce']}
 }
};

Object.assign(AIPSettlementHistory.provinces, {
  "35": {
    "oldNames": "Smyrna (antik kent)",
    "origin": "Konak Kaymakamlığı İzmir adının Smyrna adından dönüşerek oluştuğunu belirtir.",
    "history": "Bayraklı’daki Tepekule, eski İzmir’in kuruluş alanı olarak kabul edilir. Antik kent İyon kentleri arasında yer almıştır.",
    "sources": [
      "https://www.konak.gov.tr/tarihce"
    ]
  },
  "69": {
    "history": "Çoruh kıyısındaki Bayburt, 1927’de Erzurum’dan Gümüşhane’ye bağlandı. 1989’da il oldu.",
    "sources": [
      "https://dokap.gov.tr/dokap-illeri/sayfa/71",
      "https://www.aydintepe.gov.tr/tarihce"
    ]
  }
});
Object.assign(AIPSettlementHistory.districts, {
  "34:arnavutköy": {
    "year": 2008,
    "law": "5747",
    "history": "5747 sayılı kanunla İstanbul’da kurulan sekiz yeni ilçeden biridir.",
    "sources": [
      "https://www.ibb.istanbul/ibb/belediye-hakkinda/yetki-alani/",
      "https://www.arnavutkoy.bel.tr/icerik/belediye-hakkinda"
    ],
    "previousDistrict": "Çatalca, Gaziosmanpaşa ve Küçükçekmece’nin bazı kesimleri"
  },
  "34:başakşehir": {
    "year": 2008,
    "law": "5747",
    "history": "5747 sayılı kanunla İstanbul’da kurulan sekiz yeni ilçeden biridir.",
    "sources": [
      "https://www.ibb.istanbul/ibb/belediye-hakkinda/yetki-alani/"
    ]
  },
  "34:beylikdüzü": {
    "year": 2008,
    "law": "5747",
    "history": "Kavaklı, Gürpınar ve Yakuplu çevresindeki yerleşimlerden yeni ilçe oluşturuldu.",
    "sources": [
      "https://www.ibb.istanbul/ibb/belediye-hakkinda/yetki-alani/",
      "https://beylikduzu.meb.gov.tr/www/beylikduzu-tarihce/icerik/8",
      "https://www.beylikduzu.gov.tr/coskuyla-kutlanan-bayramlar"
    ],
    "previousDistrict": "Büyükçekmece",
    "oldNames": "Kavaklı (merkez yerleşim)"
  },
  "34:çekmeköy": {
    "year": 2008,
    "law": "5747",
    "history": "5747 sayılı kanunla İstanbul’da kurulan sekiz yeni ilçeden biridir.",
    "sources": [
      "https://www.ibb.istanbul/ibb/belediye-hakkinda/yetki-alani/"
    ]
  },
  "34:esenyurt": {
    "year": 2008,
    "law": "5747",
    "history": "5747 sayılı kanunla İstanbul’da kurulan sekiz yeni ilçeden biridir.",
    "sources": [
      "https://www.ibb.istanbul/ibb/belediye-hakkinda/yetki-alani/",
      "https://www.esenyurt.gov.tr/tarihi-ve-cografi-yapisi"
    ]
  },
  "34:sancaktepe": {
    "year": 2008,
    "law": "5747",
    "history": "5747 sayılı kanunla İstanbul’da kurulan sekiz yeni ilçeden biridir.",
    "sources": [
      "https://www.ibb.istanbul/ibb/belediye-hakkinda/yetki-alani/"
    ]
  },
  "34:sultangazi": {
    "year": 2008,
    "law": "5747",
    "history": "5747 sayılı kanunla İstanbul’da kurulan sekiz yeni ilçeden biridir.",
    "sources": [
      "https://www.ibb.istanbul/ibb/belediye-hakkinda/yetki-alani/",
      "https://www.sultangazi.gov.tr/tarihce"
    ]
  },
  "75:damal": {
    "year": 1992,
    "previousDistrict": "Hanak (daha önce Posof ve Ardahan)",
    "previousProvince": "Kars",
    "law": "3806",
    "history": "1958’de Hanak’a bağlanan yerleşimde 1972’de belediye kuruldu. 1992’de Ardahan’ın il oluşuyla ilçe oldu.",
    "sources": [
      "https://damal.meb.gov.tr/www/ilcemizin-tarihcesi/icerik/480"
    ]
  },
  "75:hanak": {
    "year": 1958,
    "previousDistrict": "Ardahan",
    "previousProvince": "Kars",
    "history": "Ardahan’a bağlı nahiye iken 1958 yılında ilçe oldu.",
    "sources": [
      "https://www.hanak.gov.tr/hanak-ilesinin-tarihesi"
    ]
  },
  "75:göle": {
    "oldNames": "Merdinik (ilçe merkezi); Küçük Ardahan (tarihsel sancak adı)",
    "previousProvince": "Kars",
    "history": "1866’da Ardahan kazasına bağlı nahiye idi. 1878 sonrasında merkez Merdinik’e taşındı. 1992’de Ardahan iline bağlandı.",
    "sources": [
      "https://gole.gov.tr/tarihce"
    ]
  },
  "69:aydıntepe": {
    "year": 1987,
    "previousDistrict": "Bayburt",
    "previousProvince": "Gümüşhane",
    "law": "3392",
    "oldNames": "Hart",
    "history": "1957’de belediye kuruldu ve Aydıntepe adı verildi. 1987’de ilçe oldu; 1989’da Bayburt iline bağlandı.",
    "sources": [
      "https://www.aydintepe.gov.tr/tarihce",
      "https://bayburt.ktb.gov.tr/TR-235183/aydintepe.html"
    ],
    "origin": "Kültür ve Turizm Müdürlüğü eski Hart adının Halt ile ilişkili olabileceği görüşünü aktarır; kesin değildir."
  },
  "69:demirözü": {
    "year": 1987,
    "law": "3392",
    "previousProvince": "Gümüşhane",
    "history": "Cumhuriyet öncesinde bucak merkeziydi. 1968’de belediye kuruldu; 1987’de ilçe oldu.",
    "oldNames": "Pulur",
    "sources": [
      "https://demirozu.meb.gov.tr/www/ilcemiz-hakkinda/icerik/19",
      "https://f.eba.gov.tr/flippingbook/04-ansiklopediler/04-ansiklopediler-ansiklopediler-il-il-tu-rkiye1/files/assets/basic-html/page102.html"
    ]
  }
});

/* V15.3.6: dated events from cited local official sources. */
Object.assign(AIPSettlementHistory.districts, {
 '07:gazipaşa': {year:1948, history:'1921 yılında ilçe oldu; 1926 yılında ilçe statüsü kaldırıldı. 1948 yılında yeniden ilçe oldu.', law:'5071', events:[{year:1921,text:'İlçe statüsü kazandı.'},{year:1926,text:'İlçe statüsü kaldırıldı; toprakları Anamur ve Alanya arasında paylaştırıldı.'},{year:1948,text:'1 Ocak tarihinde yeniden ilçe statüsü kazandı.'}],sources:['https://antalya.ktb.gov.tr/TR-268310/']},
 '57:saraydüzü': {oldNames:'Kızıloğlan',history:'Osmanlı döneminde bucak merkezi olan yerleşimin adı 1954 yılında Saraydüzü olarak değiştirildi.',events:[{year:1954,text:'Kızıloğlan adı Saraydüzü olarak değiştirildi.'}],sources:['https://www.sarayduzu.gov.tr/sarayduzu/']}
});
AIPSettlementHistory.districts['75:posof'].events=[{year:1923,text:'Kaymakamlık tarihçesine göre ilçe merkezi belirlendi.'},{year:1928,text:'Valilik tarihçesine göre Posof adı resmî kayıtlara geçti.'}];
AIPSettlementHistory.districts['75:posof'].oldNames='Postkov, Poskhov (ilçe adı); Dugur (ilçe merkezi)';
AIPSettlementHistory.districts['75:damal'].events=[{year:1958,text:'Hanak’a bağlandı.'},{year:1972,text:'Belediye kuruldu.'},{year:1992,text:'İlçe statüsü kazandı.'}];
AIPSettlementHistory.districts['69:aydıntepe'].events=[{year:1957,text:'Belediye kuruldu; Aydıntepe adı verildi.'},{year:1987,text:'İlçe oldu.'},{year:1989,text:'Bayburt iline bağlandı.'}];
AIPSettlementHistory.districts['56:baykan']={year:1938,law:'3393',history:'İlçe Tütenocak köyünde kuruldu; 1949 yılında merkez Havil Hanları mevkiine nakledildi.',events:[{year:1938,text:'Tütenocak (Koh) köyünde ilçe kuruldu.'},{year:1949,text:'İlçe merkezi Havil Hanları mevkiine taşındı.'}],sources:['https://siirt.ktb.gov.tr/TR-382539/']};
AIPSettlementHistory.provinces['75'].events=[{year:1992,text:'Yeniden il statüsü kazandı.'}];
AIPSettlementHistory.provinces['81'].events=[{year:1999,text:'İl statüsü kazandı.'}];
AIPSettlementHistory.provinces['69'].events=[{year:1927,text:'Erzurum’dan Gümüşhane’ye bağlandı.'},{year:1989,text:'İl statüsü kazandı.'}];
