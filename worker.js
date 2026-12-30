import {
  detectLocale,
  isCloakTarget,
  buildWhatsAppUrl,
  selectRotationNumber,
  rotationCounter,
  formatFbc,
  WA_TEXTS
} from './worker-core.js';

const GIF_1X1 = 'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

function headerMap(request) {
  const out = {};
  request.headers.forEach((v, k) => { out[k.toLowerCase()] = v; });
  return out;
}

function parseAsns(raw) {
  return String(raw || '').split(',').map(s => Number(s.trim())).filter(Boolean);
}

// Analytics Engine data point (free tier: 100k points/day, does not touch KV).
// blob1=type, blob2=event/placement, blob3=wa number, blob4=locale, blob5=country
async function logEvent(env, type, params) {
  const get = (k) => (params && typeof params.get === 'function' ? params.get(k) : params && params[k]) || '';
  const blobs = [
    String(type),
    String(get('event') || get('placement') || ''),
    String(get('number') || ''),
    String(get('locale') || ''),
    String(get('country') || '')
  ];
  if (env.ANALYTICS && typeof env.ANALYTICS.writeDataPoint === 'function') {
    env.ANALYTICS.writeDataPoint({ indexes: [String(type)], blobs, doubles: [1] });
  } else {
    console.log('event', blobs.join(' | '));
  }
}

async function sendMetaCapi(env, request, eventName, eventId, extra, fbclid) {
  const pixelId = env.META_DATASET_ID || env.META_PIXEL_ID;
  const token = env.META_ACCESS_TOKEN;
  if (!pixelId || !token || token === 'META_ACCESS_TOKEN' || !eventId) return;

  const headers = headerMap(request);
  const cookies = String(headers.cookie || '');
  const cookieVal = (name) => {
    const m = cookies.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
    return m ? decodeURIComponent(m[1]) : undefined;
  };
  const userData = {
    client_ip_address: headers['cf-connecting-ip'] || '',
    client_user_agent: headers['user-agent'] || ''
  };
  const fbc = cookieVal('_fbc') || formatFbc(fbclid);
  const fbp = cookieVal('_fbp');
  if (fbc) userData.fbc = fbc;
  if (fbp) userData.fbp = fbp;

  const payload = {
    data: [{
      event_name: eventName,
      event_time: Math.floor(Date.now() / 1000),
      event_id: eventId,
      action_source: 'website',
      event_source_url: new URL(request.url).origin + '/',
      user_data: userData,
      custom_data: Object.assign({ contact_method: 'WhatsApp' }, extra || {})
    }]
  };
  if (env.META_TEST_EVENT_CODE) payload.test_event_code = env.META_TEST_EVENT_CODE;

  try {
    const capiResp = await fetch('https://graph.facebook.com/v21.0/' + pixelId + '/events?access_token=' + encodeURIComponent(token), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    console.log('capi', eventName, capiResp.status, (await capiResp.text()).slice(0, 300));
  } catch (e) {
    console.error('capi', eventName, String(e));
  }
}

function injectConfig(html, env, localeInfo, ipInfo) {
  const cfg = {
    metaPixelId: env.META_PIXEL_ID,
    tiktokPixelId: env.TIKTOK_PIXEL_ID,
    trackEndpoint: '/track',
    goEndpoint: '/go',
    waNumbers: String(env.WA_NUMBERS || '').split(',').map(s => s.trim()).filter(Boolean)
  };
  const dir = localeInfo.locale === 'ar' ? 'rtl' : 'ltr';
  const script = '<script>window.__APP_CONFIG__=' + JSON.stringify(cfg)
    + ';window.__LOCALE__=' + JSON.stringify(localeInfo.locale)
    + ';window.__IP_INFO__=' + JSON.stringify(ipInfo) + ';</script>';
  return html
    .replace('<html lang="en">', '<html lang="' + localeInfo.locale + '" dir="' + dir + '">')
    .replace('id=META_PIXEL_ID', 'id=' + encodeURIComponent(env.META_PIXEL_ID))
    .replace('<head>', '<head>' + script);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const params = url.searchParams;
    const headers = headerMap(request);
    const nums = String(env.WA_NUMBERS || '8615802785683,8615872382349').split(',').map(s => s.trim()).filter(Boolean);

    // 0) Canonicalize www to bare domain, preserving path and query (fbclid etc.)
    if (url.hostname === 'www.civstock.com') {
      url.hostname = 'civstock.com';
      return Response.redirect(url.toString(), 301);
    }

    // 1) 1x1 pixel / beacon receiver
    if (url.pathname === '/track' || url.pathname === '/p.gif') {
      const type = params.get('type') || params.get('event') || 'hit';
      ctx.waitUntil(logEvent(env, type, params));
      if (request.method === 'GET') {
        return new Response(Uint8Array.from(atob(GIF_1X1), c => c.charCodeAt(0)), {
          headers: { 'Content-Type': 'image/gif', 'Cache-Control': 'no-store' }
        });
      }
      return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
    }

    // 2) WhatsApp click router: stateless KV-free rotation + CAPI dedupe by event_id
    if (url.pathname === '/go') {
      const eid = params.get('eid') || '';
      const locale = String(params.get('locale') || 'en').toLowerCase();
      const text = WA_TEXTS[locale] || WA_TEXTS.en;
      const number = selectRotationNumber(rotationCounter(eid), nums);
      const tasks = [logEvent(env, 'wa_go', { number, placement: params.get('p') || '' })];
      if (eid) {
        tasks.push(sendMetaCapi(env, request, 'Contact', eid, {
          placement: params.get('p') || '',
          wa_number_tail: number.slice(-4)
        }, params.get('fbclid')));
      }
      ctx.waitUntil(Promise.all(tasks));
      return Response.redirect(buildWhatsAppUrl(number, text), 302);
    }

    // 3) Never expose raw HTML entry files directly (would bypass cloaking)
    if (url.pathname === '/index.html' || url.pathname === '/decoy.html') {
      return Response.redirect(new URL('/', url.origin).toString(), 302);
    }

    // 4) Static assets (images, fonts, i18n.js, worker-core.js)
    if (url.pathname !== '/') {
      return env.ASSETS.fetch(request);
    }

    const cf = request.cf || {};
    const ipInfo = {
      country: cf.country || headers['cf-ipcountry'] || '',
      asn: cf.asn || null,
      city: cf.city || ''
    };
    const decision = isCloakTarget({
      ua: headers['user-agent'] || '',
      cf,
      headers,
      searchParams: params,
      cloakEnabled: String(env.CLOAK_ENABLED || 'true') === 'true',
      blockAsns: parseAsns(env.BLOCK_ASNS),
      botThreshold: Number(env.BOT_THRESHOLD) || 10
    });

    const pageUrl = new URL(decision.blocked ? '/decoy.html' : '/index.html', url.origin);
    const assetResponse = await env.ASSETS.fetch(new Request(pageUrl.toString(), { headers: request.headers }));
    let body = await assetResponse.text();

    if (!decision.blocked) {
      const localeInfo = detectLocale(ipInfo.country, headers['accept-language'], params.get('lang'));
      body = injectConfig(body, env, localeInfo, ipInfo);
    }

    const outHeaders = new Headers(assetResponse.headers);
    outHeaders.delete('content-length');
    outHeaders.delete('content-encoding');
    outHeaders.set('Content-Type', 'text/html; charset=utf-8');
    outHeaders.set('Cache-Control', 'no-store');
    outHeaders.set('Vary', 'Accept-Language, CF-IPCountry, User-Agent');
    outHeaders.set('X-Route-Mode', decision.blocked ? 'decoy' : 'landing');
    const fbclid = params.get('fbclid');
    if (!decision.blocked && fbclid) {
      const existing = String(headers.cookie || '').match(/(?:^|;\s*)_fbc=([^;]+)/);
      const savedId = existing ? decodeURIComponent(existing[1]).split('.').pop() : '';
      if (savedId !== fbclid) {
        outHeaders.append('Set-Cookie', '_fbc=' + encodeURIComponent(formatFbc(fbclid, Date.now(), 1))
          + '; Path=/; Max-Age=7776000; SameSite=Lax');
      }
    }
    return new Response(body, { status: 200, headers: outHeaders });
  }
};
