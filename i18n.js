/* Luxe Atelier — client-side dictionary and locale application.
 * Server (worker.js) resolves the locale from visitor IP/country and injects
 * window.__LOCALE__ before this script runs, so there is no visibleflash.
 */
(function () {
  'use strict';

  var DICT = {
    en: {
      htmlLang: 'en', dir: 'ltr',
      pageTitle: 'Luxe Atelier — Timeless Elegance',
      tagline: 'Timeless Elegance',
      heroTitle: 'The exact piece you saw,<br>without the retail markup',
      heroSub: 'Real photos of the actual item. <span class="text-gold font-semibold">Exact price before you pay.</span>',
      heroBullet1: 'Real photos',
      heroBullet2: 'Best price today',
      heroBullet3: 'Fast reply',
      heroCta: 'Get photos & price',
      galleryTitle: 'AUTHENTIC CUSTOMER PHOTOS',
      serviceTitle: 'CONTACT US ON WHATSAPP TO GET:',
      service1: 'Real photos',
      service2: 'Price upfront',
      service3: 'Sizes & colors',
      service4: 'Fast reply',
      trustTitle: 'TRUSTED BY CUSTOMERS WORLDWIDE',
      trustDesc: 'Over 5,000 satisfied customers — and counting!',
      urgencyTitle: 'Popular styles sell out fast!',
      urgencyDesc: "Check availability before it's gone.",
      urgencyBtn: 'Check stock',
      stickyCta: 'Ask about this piece on WhatsApp',
      stickySub: 'We usually reply in 2–5 minutes',
      waText: "Hi, I'd like to know how to order the item I saw.",
      shippingLine: 'DHL / EMS worldwide · 3–7 days delivery'
    },
    fr: {
      htmlLang: 'fr', dir: 'ltr',
      pageTitle: 'Luxe Atelier — Élégance intemporelle',
      tagline: 'Élégance intemporelle',
      heroTitle: 'La pièce exacte que vous avez vue,<br>sans la majoration de détail',
      heroSub: 'Photos réelles de l\'article. <span class="text-gold font-semibold">Prix exact avant paiement.</span>',
      heroBullet1: 'Photos réelles',
      heroBullet2: "Meilleur prix aujourd'hui",
      heroBullet3: 'Réponse rapide',
      heroCta: 'Voir photos et prix',
      galleryTitle: 'Collection de photos authentiques',
      serviceTitle: 'CONTACTEZ-NOUS SUR WHATSAPP POUR OBTENIR :',
      service1: 'Photos réelles',
      service2: 'Prix clair',
      service3: 'Tailles et couleurs',
      service4: 'Réponse rapide',
      trustTitle: 'RECONNU PAR SES CLIENTS DU MONDE ENTIER',
      trustDesc: "Plus de 5 000 clients satisfaits et ce n'est pas fini !",
      urgencyTitle: 'Les modèles populaires se vendent très rapidement !',
      urgencyDesc: "Vérifiez la disponibilité avant qu'il ne soit trop tard.",
      urgencyBtn: 'Vérifier le stock',
      stickyCta: 'Demander les photos et le prix',
      stickySub: 'Nous répondons généralement en 2 à 5 minutes',
      waText: "Bonjour, je voudrais savoir comment commander l'article que j'ai vu.",
      shippingLine: 'Livraison DHL / EMS dans le monde · 3 à 7 jours'
    },
    es: {
      htmlLang: 'es', dir: 'ltr',
      pageTitle: 'Luxe Atelier — Elegancia atemporal',
      tagline: 'Elegancia atemporal',
      heroTitle: 'La prenda exacta que viste,<br>sin el sobreprecio',
      heroSub: 'Fotos reales del artículo. <span class="text-gold font-semibold">Precio exacto antes de pagar.</span>',
      heroBullet1: 'Fotos reales',
      heroBullet2: 'Mejor precio hoy',
      heroBullet3: 'Respuesta rápida',
      heroCta: 'Ver fotos y precio',
      galleryTitle: 'FOTOS REALES DE CLIENTES',
      serviceTitle: 'ESCRÍBENOS POR WHATSAPP PARA OBTENER:',
      service1: 'Fotos reales',
      service2: 'Precio claro',
      service3: 'Tallas y colores',
      service4: 'Respuesta rápida',
      trustTitle: 'CON LA CONFIANZA DE CLIENTES DE TODO EL MUNDO',
      trustDesc: '¡Más de 5.000 clientes satisfechos y seguimos!',
      urgencyTitle: '¡Los modelos más populares se agotan rápido!',
      urgencyDesc: 'Consulta la disponibilidad antes de que se acabe.',
      urgencyBtn: 'Consultar stock',
      stickyCta: 'Consultar fotos y precio',
      stickySub: 'Solemos responder en 2–5 minutos',
      waText: 'Hola, me gustaría saber cómo pedir el artículo que vi.',
      shippingLine: 'Envío DHL / EMS a todo el mundo · 3–7 días'
    },
    de: {
      htmlLang: 'de', dir: 'ltr',
      pageTitle: 'Luxe Atelier — Zeitlose Eleganz',
      tagline: 'Zeitlose Eleganz',
      heroTitle: 'Das exakte Teil, das du gesehen hast,<br>ohne Aufschlag',
      heroSub: 'Echte Fotos des Artikels. <span class="text-gold font-semibold">Genauer Preis vor der Zahlung.</span>',
      heroBullet1: 'Echte Fotos',
      heroBullet2: 'Bester Preis heute',
      heroBullet3: 'Schnelle Antwort',
      heroCta: 'Fotos & Preis erhalten',
      galleryTitle: 'ECHTE KUNDENFOTOS',
      serviceTitle: 'KONTAKTIERE UNS AUF WHATSAPP FÜR:',
      service1: 'Echte Fotos',
      service2: 'Klarer Preis',
      service3: 'Größen & Farben',
      service4: 'Schnelle Antwort',
      trustTitle: 'VON KUNDEN WELTWEIT GESCHÄTZT',
      trustDesc: 'Über 5.000 zufriedene Kunden – und es werden mehr!',
      urgencyTitle: 'Beliebte Modelle verkaufen sich schnell!',
      urgencyDesc: 'Prüfe die Verfügbarkeit, bevor es zu spät ist.',
      urgencyBtn: 'Stock prüfen',
      stickyCta: 'Fotos und Preis anfragen',
      stickySub: 'Wir antworten meist in 2–5 Minuten',
      waText: 'Hallo, ich möchte wissen, wie ich den gesehenen Artikel bestellen kann.',
      shippingLine: 'DHL / EMS weltweit · 3–7 Tage Lieferzeit'
    },
    it: {
      htmlLang: 'it', dir: 'ltr',
      pageTitle: 'Luxe Atelier — Eleganza senza tempo',
      tagline: 'Eleganza senza tempo',
      heroTitle: 'Il capo esatto che hai visto,<br>senza il prezzo di lusso',
      heroSub: 'Foto reali dell\'articolo. <span class="text-gold font-semibold">Prezzo esatto prima di pagare.</span>',
      heroBullet1: 'Foto reali',
      heroBullet2: 'Miglior prezzo oggi',
      heroBullet3: 'Risposta rapida',
      heroCta: 'Foto e prezzo',
      galleryTitle: 'FOTO REALI DEI CLIENTI',
      serviceTitle: 'CONTATTACI SU WHATSAPP PER OTTENERE:',
      service1: 'Foto reali',
      service2: 'Prezzo chiaro',
      service3: 'Taglie e colori',
      service4: 'Risposta rapida',
      trustTitle: 'APPREZZATO DA CLIENTI IN TUTTO IL MONDO',
      trustDesc: 'Oltre 5.000 clienti soddisfatti e non finisce qui!',
      urgencyTitle: 'I modelli più richiesti si esauriscono in fretta!',
      urgencyDesc: 'Verifica la disponibilità prima che sia troppo tardi.',
      urgencyBtn: 'Verifica stock',
      stickyCta: 'Chiedi foto e prezzo',
      stickySub: 'Rispondiamo di solito in 2–5 minuti',
      waText: "Ciao, vorrei sapere come ordinare l'articolo che ho visto.",
      shippingLine: 'Spedizione DHL / EMS in tutto il mondo · 3–7 giorni'
    },
    pt: {
      htmlLang: 'pt', dir: 'ltr',
      pageTitle: 'Luxe Atelier — Elegância atemporal',
      tagline: 'Elegância atemporal',
      heroTitle: 'A peça exata que você viu,<br>sem o preço de luxo',
      heroSub: 'Fotos reais do item. <span class="text-gold font-semibold">Preço exato antes de pagar.</span>',
      heroBullet1: 'Fotos reais',
      heroBullet2: 'Melhor preço hoje',
      heroBullet3: 'Resposta rápida',
      heroCta: 'Ver fotos e preço',
      galleryTitle: 'FOTOS REAIS DE CLIENTES',
      serviceTitle: 'FALE CONOSCO NO WHATSAPP PARA RECEBER:',
      service1: 'Fotos reais',
      service2: 'Preço claro',
      service3: 'Tamanhos e cores',
      service4: 'Resposta rápida',
      trustTitle: 'CONFIANÇA DE CLIENTES EM TODO O MUNDO',
      trustDesc: 'Mais de 5.000 clientes satisfeitos — e continuando!',
      urgencyTitle: 'Os modelos mais procurados esgotam rápido!',
      urgencyDesc: 'Confira a disponibilidade antes que acabe.',
      urgencyBtn: 'Verificar estoque',
      stickyCta: 'Pedir fotos e preço',
      stickySub: 'Normalmente respondemos em 2–5 minutos',
      waText: 'Olá, gostaria de saber como pedir o artigo que vi.',
      shippingLine: 'DHL / EMS para todo o mundo · 3–7 dias'
    },
    ar: {
      htmlLang: 'ar', dir: 'rtl',
      pageTitle: 'Luxe Atelier — أناقة خالدة',
      tagline: 'أناقة خالدة',
      heroTitle: 'القطعة نفسها التي رأيتها<br>بسعر بلا مبالغة',
      heroSub: 'صور حقيقية للمنتج. <span class="text-gold font-semibold">السعر الدقيق قبل الدفع.</span>',
      heroBullet1: 'صور حقيقية',
      heroBullet2: 'أفضل سعر اليوم',
      heroBullet3: 'رد سريع',
      heroCta: 'احصل على الصور والسعر',
      galleryTitle: 'صور حقيقية من العملاء',
      serviceTitle: 'تواصل معنا عبر واتساب للحصول على:',
      service1: 'صور حقيقية',
      service2: 'سعر واضح',
      service3: 'المقاسات والألوان',
      service4: 'رد سريع',
      trustTitle: 'ثقة عملاء من جميع أنحاء العالم',
      trustDesc: 'أكثر من 5,000 عميل راضٍ — والعدد في تزايد!',
      urgencyTitle: 'الطرازات الأكثر طلباً تنفد بسرعة!',
      urgencyDesc: 'تحقق من التوفر قبل نفاد الكمية.',
      urgencyBtn: 'تحقق من المخزون',
      stickyCta: 'اطلب الصور والسعر عبر واتساب',
      stickySub: 'نرد عادةً خلال 2–5 دقائق',
      waText: 'مرحباً، أود معرفة كيفية طلب القطعة التي رأيتها.',
      shippingLine: 'شحن DHL / EMS لجميع الدول · 3–7 أيام'
    },
    zh: {
      htmlLang: 'zh-CN', dir: 'ltr',
      pageTitle: 'Luxe Atelier — 恒久优雅',
      tagline: '恒久优雅',
      heroTitle: '广告里那件商品，<br>没有专柜溢价',
      heroSub: '实物实拍，<span class="text-gold font-semibold">付款前先给准确报价。</span>',
      heroBullet1: '实拍图片',
      heroBullet2: '今日最优价',
      heroBullet3: '快速回复',
      heroCta: '发实拍图和报价',
      galleryTitle: '买家实拍展示',
      serviceTitle: '联系 WhatsApp 即可获取：',
      service1: '实拍图片',
      service2: '报价透明',
      service3: '可选尺码与颜色',
      service4: '快速回复',
      trustTitle: '深受全球客户信赖',
      trustDesc: '超过 5,000 位满意客户，持续增长中！',
      urgencyTitle: '热门款式售出极快！',
      urgencyDesc: '趁还有货，赶紧确认库存。',
      urgencyBtn: '查库存',
      stickyCta: '咨询这件商品 · 获取实拍与报价',
      stickySub: '通常 2–5 分钟内回复',
      waText: '你好，我想咨询如何订购刚才看到的商品。',
      shippingLine: 'DHL / EMS 全球发货 · 3–7 天送达'
    }
  };

  function normalize(code) {
    if (!code) return 'en';
    var base = String(code).toLowerCase().split('-')[0];
    return DICT[base] ? base : 'en';
  }

  function resolve() {
    var params = new URLSearchParams(location.search);
    var q = params.get('lang');
    if (q && DICT[normalize(q)]) return normalize(q);
    if (typeof window.__LOCALE__ === 'string' && DICT[normalize(window.__LOCALE__)]) {
      return normalize(window.__LOCALE__);
    }
    return normalize(navigator.language || 'en');
  }

  function apply(locale) {
    var d = DICT[locale] || DICT.en;
    var root = document.documentElement;
    root.lang = d.htmlLang;
    root.dir = d.dir;
    document.title = d.pageTitle;

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute('data-i18n');
      var value = d[key];
      if (value === undefined) continue;
      // Keys ending in "Html" or known markup keys contain only static trusted markup.
      if (key === 'heroTitle' || key === 'heroSub') {
        nodes[i].innerHTML = value;
      } else {
        nodes[i].textContent = value;
      }
    }
    window.__WA_TEXT__ = d.waText;
    window.__LOCALE__ = locale;
    return d;
  }

  window.LuxeI18n = { dict: DICT, resolve: resolve, apply: apply };
  apply(resolve());
})();
