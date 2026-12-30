/* Pure decision functions shared by worker.js and the local test harness. */

export const SUPPORTED_LOCALES = ['en', 'fr', 'es', 'de', 'it', 'pt', 'ar', 'zh'];

// Single ISO country -> candidate locales mapping (first entry is the IP default).
export const COUNTRY_LANGS = {
  US: ['en'], GB: ['en'], CA: ['en', 'fr'], AU: ['en'], NZ: ['en'], IE: ['en'],
  IN: ['en'], ZA: ['en'], SG: ['en', 'zh'], PH: ['en'], MY: ['en'],
  FR: ['fr'], BE: ['fr', 'de'], CH: ['de', 'fr', 'it'], LU: ['fr', 'de'],
  ES: ['es'], MX: ['es'], AR: ['es'], CO: ['es'], CL: ['es'], PE: ['es'],
  VE: ['es'], UY: ['es'], BO: ['es'], EC: ['es'], CR: ['es'], DO: ['es'],
  DE: ['de'], AT: ['de'], LI: ['de'],
  IT: ['it'], SM: ['it'],
  PT: ['pt'], BR: ['pt'], AO: ['pt'], MZ: ['pt'],
  SA: ['ar'], AE: ['ar'], EG: ['ar'], MA: ['ar'], DZ: ['ar'], KW: ['ar'],
  QA: ['ar'], OM: ['ar'], JO: ['ar'], LB: ['ar'], IQ: ['ar'], BH: ['ar'],
  TN: ['ar'], LY: ['ar'], SD: ['ar'], YE: ['ar'],
  CN: ['zh'], HK: ['zh', 'en'], TW: ['zh'], MO: ['zh', 'pt']
};

export const WA_TEXTS = {
  en: "Hi, I'd like to know how to order the item I saw.",
  fr: "Bonjour, je voudrais savoir comment commander l'article que j'ai vu.",
  es: 'Hola, me gustaría saber cómo pedir el artículo que vi.',
  de: 'Hallo, ich möchte wissen, wie ich den gesehenen Artikel bestellen kann.',
  it: "Ciao, vorrei sapere come ordinare l'articolo che ho visto.",
  pt: 'Olá, gostaria de saber como pedir o artigo que vi.',
  ar: 'مرحباً، أود معرفة كيفية طلب القطعة التي رأيتها.',
  zh: '你好，我想咨询如何订购刚才看到的商品。'
};

export const BOT_UA_RE = /facebookexternalhit|facebot|meta-external|instagram|twitterbot|linkedinbot|semrushbot|ahrefsbot|mj12bot|baiduspider|googlebot|bingbot|slurp|duckduckbot|crawler|spider|bot\b|headless|playwright|puppeteer|phantomjs|curl\/|wget\/|python-requests|go-http-client|okhttp|libwww-perl|postman|insomnia/i;

const QUALIFIED_RE = /^(en|fr|es|de|it|pt|ar|zh)(?:-[a-z0-9]+)?$/i;

function parseAcceptLanguage(header) {
  return String(header || '')
    .split(',')
    .map(function (part) {
      var bits = part.trim().split(';q=');
      var lang = bits[0].toLowerCase().split('-')[0];
      var q = bits.length > 1 ? parseFloat(bits[1]) : 1;
      return { lang: lang, q: isNaN(q) ? 0 : q };
    })
    .filter(function (x) { return SUPPORTED_LOCALES.includes(x.lang) && x.q > 0; })
    .sort(function (a, b) { return b.q - a.q; })
    .map(function (x) { return x.lang; });
}

/**
 * Resolve display locale. Priority: explicit ?lang= > IP country (+ Accept-Language
 * tie-break for multi-language countries) > Accept-Language > English.
 */
export function detectLocale(country, acceptLanguage, queryLang) {
  var c = String(country || '').toUpperCase();
  var al = parseAcceptLanguage(acceptLanguage);
  var q = String(queryLang || '').toLowerCase().split('-')[0];

  if (SUPPORTED_LOCALES.includes(q)) return { locale: q, country: c, source: 'query' };

  var candidates = COUNTRY_LANGS[c];
  if (candidates && candidates.length) {
    var match = al.find(function (l) { return candidates.includes(l); });
    return { locale: match || candidates[0], country: c, source: 'ip' };
  }
  return { locale: al[0] || 'en', country: c, source: al.length ? 'accept-language' : 'default' };
}

/**
 * Cloaking decision. Returns { blocked: boolean, reason: string }.
 * req = { ua, cf, headers, searchParams, cloakEnabled, blockAsns, botThreshold }
 */
export function isCloakTarget(req) {
  if (!req.cloakEnabled) return { blocked: false, reason: 'disabled' };
  var ua = String(req.ua || '');
  var cf = req.cf || {};
  var headers = req.headers || {};
  var params = req.searchParams || new URLSearchParams();
  var blockAsns = req.blockAsns || [32934, 63293, 64500];
  var threshold = Number(req.botThreshold) || 10;

  if (params.get('preview') === 'real') return { blocked: false, reason: 'preview-real' };
  if (params.get('preview') === 'decoy') return { blocked: true, reason: 'preview-decoy' };

  if (BOT_UA_RE.test(ua)) return { blocked: true, reason: 'bot-ua' };
  if (cf.asn && blockAsns.map(String).includes(String(cf.asn))) {
    return { blocked: true, reason: 'blocked-asn:' + cf.asn };
  }
  if (cf.datacenter === true) return { blocked: true, reason: 'datacenter-ip' };
  if (cf.cot !== undefined && cf.cot !== null && Number(cf.cot) >= threshold) {
    return { blocked: true, reason: 'threat-score:' + cf.cot };
  }

  var hasClickId = Boolean(params.get('fbclid') || params.get('ttclid') || params.get('gclid'));
  if (!ua || ua.length < 20) return { blocked: true, reason: 'missing-ua' };

  var fetchMode = String(headers['sec-fetch-mode'] || '');
  var isMobileBrowser = /android|iphone|ipad|ipod|mobile/i.test(ua);
  if (!hasClickId && fetchMode !== 'navigate' && !isMobileBrowser) {
    return { blocked: true, reason: 'non-browser-fetch' };
  }
  return { blocked: false, reason: 'allow' };
}

// Meta requires _fbc = fb.<subdomainIndex>.<creationTimeMs>.<fbclid>; fbclid is case-sensitive.
export function formatFbc(fbclid, timestampMs, subdomainIndex) {
  var raw = String(fbclid || '').trim();
  if (!raw) return '';
  var ts = Number(timestampMs) || Date.now();
  var idx = subdomainIndex === undefined ? 1 : Number(subdomainIndex);
  return 'fb.' + idx + '.' + ts + '.' + raw;
}

export function normalizeNumber(number) {
  return String(number || '').replace(/\D/g, '');
}

export function buildWhatsAppUrl(number, text) {
  return 'https://wa.me/' + normalizeNumber(number)
    + '?text=' + encodeURIComponent(text || WA_TEXTS.en).replace(/'/g, '%27');
}

export function selectRotationNumber(counter, numbers) {
  var list = (numbers || []).map(normalizeNumber).filter(Boolean);
  if (!list.length) return '';
  return list[((Number(counter) || 0) % list.length + list.length) % list.length];
}

// Stable rotation bucket derived from the click id (FNV-1a), no persistent state.
// Same eid -> same number; clicks spread evenly across numbers. Empty eid falls
// back to a 10-minute time slice so numbers still alternate.
export function rotationCounter(eid) {
  var s = String(eid || '');
  if (!s) return Math.floor(Date.now() / 600000);
  var h = 2166136261;
  for (var i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
