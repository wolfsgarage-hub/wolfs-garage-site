// Server-rendered event detail page: /events/[slug] -> /api/event-page?slug=...
// Renders full HTML with OG tags + JSON-LD so individual public event pages
// stay indexable by normal search engines. Data comes from wg_get_event only —
// no private fields exist in that RPC's output.
import { rpc, clientIp, localLimit, esc } from './_wg.js';

const LOGO = 'https://res.cloudinary.com/dancaaglf/image/upload/w_96,h_96,c_fill,g_auto,f_png/v1782974224/og-wolf-logo.png';
const OG_IMG = 'https://res.cloudinary.com/dancaaglf/image/upload/b_rgb:0A0A0A,c_pad,w_1200,h_630,q_auto,f_jpg/v1782974224/og-wolf-logo.jpg';
// One canonical host for every URL search engines see (apex redirects here).
const SITE = 'https://www.wolfsgarage.com';
// Brand fonts, self-hosted (same woff2 files Google Fonts served): no render-blocking third-party CSS.
const FONTS = '<link rel="preload" href="/fonts/bebas-neue-latin.woff2" as="font" type="font/woff2" crossorigin>'
  + '<link rel="preload" href="/fonts/work-sans-latin.woff2" as="font" type="font/woff2" crossorigin>'
  + '<style>' + "@font-face{font-family:'Bebas Neue';font-style:normal;font-weight:400;font-display:swap;src:url(/fonts/bebas-neue-latin-ext.woff2) format('woff2');unicode-range:U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF}@font-face{font-family:'Bebas Neue';font-style:normal;font-weight:400;font-display:swap;src:url(/fonts/bebas-neue-latin.woff2) format('woff2');unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD}@font-face{font-family:'Oswald';font-style:normal;font-weight:400 700;font-display:swap;src:url(/fonts/oswald-cyrillic-ext.woff2) format('woff2');unicode-range:U+0460-052F, U+1C80-1C8A, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F}@font-face{font-family:'Oswald';font-style:normal;font-weight:400 700;font-display:swap;src:url(/fonts/oswald-cyrillic.woff2) format('woff2');unicode-range:U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116}@font-face{font-family:'Oswald';font-style:normal;font-weight:400 700;font-display:swap;src:url(/fonts/oswald-vietnamese.woff2) format('woff2');unicode-range:U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB}@font-face{font-family:'Oswald';font-style:normal;font-weight:400 700;font-display:swap;src:url(/fonts/oswald-latin-ext.woff2) format('woff2');unicode-range:U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF}@font-face{font-family:'Oswald';font-style:normal;font-weight:400 700;font-display:swap;src:url(/fonts/oswald-latin.woff2) format('woff2');unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD}@font-face{font-family:'Special Elite';font-style:normal;font-weight:400;font-display:swap;src:url(/fonts/special-elite-latin-ext.woff2) format('woff2');unicode-range:U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF}@font-face{font-family:'Special Elite';font-style:normal;font-weight:400;font-display:swap;src:url(/fonts/special-elite-latin.woff2) format('woff2');unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD}@font-face{font-family:'Work Sans';font-style:normal;font-weight:400 600;font-display:swap;src:url(/fonts/work-sans-vietnamese.woff2) format('woff2');unicode-range:U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB}@font-face{font-family:'Work Sans';font-style:normal;font-weight:400 600;font-display:swap;src:url(/fonts/work-sans-latin-ext.woff2) format('woff2');unicode-range:U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF}@font-face{font-family:'Work Sans';font-style:normal;font-weight:400 600;font-display:swap;src:url(/fonts/work-sans-latin.woff2) format('woff2');unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD}" + '</style>';

const ACCESS_LABEL = {
  public_free: 'Free · open to the public',
  public_paid: 'Open to the public · admission applies',
  public_registration: 'Open to the public · registration required',
  public_waitlist: 'Open to the public · sold out / waitlist',
  unknown: 'Check with the organizer for attendance details',
  private: 'Private event'
};

function fmtDate(d) {
  if (!d) return '';
  const dt = new Date(d + 'T12:00:00Z');
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).toUpperCase();
}

function statusBadge(evStatus, occStatus) {
  if (evStatus === 'canceled' || occStatus === 'canceled') return '<span class="badge badge-cancel">CANCELED</span>';
  if (evStatus === 'postponed' || occStatus === 'postponed') return '<span class="badge badge-cancel">POSTPONED</span>';
  if (occStatus === 'sold_out') return '<span class="badge badge-warn">SOLD OUT</span>';
  if (occStatus === 'rescheduled') return '<span class="badge badge-warn">RESCHEDULED</span>';
  return '';
}

function page(title, body, meta) {
  return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>' + esc(title) + '</title>'
    + (meta || '')
    + '<link rel="icon" type="image/png" href="' + LOGO + '">'
    + FONTS
    + '<style>'
    + ':root{--bg:#0A0A0A;--red:#CC0000;--bone:#F5F1E8;--copper:#C8922A;--panel:#141414;--panel-2:#1c1c1c;--border:rgba(245,241,232,.08);--border-strong:rgba(245,241,232,.18)}'
    + '*{box-sizing:border-box;margin:0;padding:0}'
    + 'body{background:var(--bg);color:var(--bone);font-family:"Work Sans",sans-serif;line-height:1.55}'
    + 'a{color:var(--copper);text-decoration:none}a:hover{text-decoration:underline}'
    + '.pin{height:3px;background:repeating-linear-gradient(90deg,var(--red) 0 16px,transparent 16px 20px,var(--bone) 20px 23px,transparent 23px 27px);opacity:.85}'
    + 'header{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;max-width:920px;margin:0 auto}'
    + '.wordmark{font-family:"Bebas Neue",sans-serif;font-size:1.5rem;letter-spacing:.12em;color:var(--bone)}'
    + '.wordmark span{color:var(--red)}'
    + 'header img{width:44px;height:44px;border-radius:50%}'
    + 'main{max-width:920px;margin:0 auto;padding:22px 18px 60px}'
    + 'h1{font-family:"Bebas Neue",sans-serif;font-size:clamp(1.8rem,6vw,3rem);letter-spacing:.06em;line-height:1.05;margin:10px 0 6px}'
    + '.meta-line{font-family:"Oswald",sans-serif;text-transform:uppercase;letter-spacing:.1em;font-size:.95rem;color:var(--red);margin-bottom:4px}'
    + '.copper{color:var(--copper)}'
    + '.panel{background:var(--panel);border:1px solid var(--border);border-left:4px solid var(--red);padding:18px;margin:16px 0}'
    + '.panel h2{font-family:"Oswald",sans-serif;text-transform:uppercase;letter-spacing:.12em;font-size:1rem;margin-bottom:10px;color:var(--bone)}'
    + '.kv{display:grid;grid-template-columns:130px 1fr;gap:6px 14px;font-size:.95rem}'
    + '.kv dt{color:var(--copper);font-family:"Oswald",sans-serif;text-transform:uppercase;font-size:.78rem;letter-spacing:.1em;padding-top:2px}'
    + '.badge{display:inline-block;font-family:"Oswald",sans-serif;font-size:.72rem;letter-spacing:.12em;padding:3px 9px;border:1px solid var(--border-strong);margin-right:6px;text-transform:uppercase}'
    + '.badge-cancel{background:var(--red);color:var(--bone);border-color:var(--red)}'
    + '.badge-warn{border-color:var(--copper);color:var(--copper)}'
    + '.badge-ok{color:var(--bone)}'
    + '.btn-red{display:inline-block;background:var(--red);color:var(--bone);font-family:"Oswald",sans-serif;text-transform:uppercase;letter-spacing:.12em;padding:12px 26px;border:none;cursor:pointer;font-size:.9rem}'
    + '.btn-ghost{display:inline-block;background:none;color:var(--bone);font-family:"Oswald",sans-serif;text-transform:uppercase;letter-spacing:.12em;padding:11px 22px;border:1px solid var(--border-strong);cursor:pointer;font-size:.85rem}'
    + '.occ{padding:8px 0;border-bottom:1px solid var(--border);font-size:.95rem}'
    + '.occ:last-child{border-bottom:none}'
    + '.typewriter{font-family:"Special Elite",monospace;font-size:.82rem;color:var(--copper)}'
    + 'form label{display:block;font-family:"Oswald",sans-serif;font-size:.78rem;text-transform:uppercase;letter-spacing:.1em;color:var(--copper);margin:10px 0 4px}'
    + 'form input,form select,form textarea{width:100%;padding:10px 12px;background:rgba(0,0,0,.5);border:1px solid var(--border-strong);color:var(--bone);font-family:"Work Sans",sans-serif;font-size:.95rem}'
    + '.hpfield{position:absolute;left:-5000px;opacity:0;height:1px;overflow:hidden}'
    + '.formmsg{margin-top:10px;font-size:.9rem;color:var(--copper);display:none}'
    + 'footer{max-width:920px;margin:0 auto;padding:18px;font-size:.8rem;color:rgba(245,241,232,.5)}'
    + '@media(max-width:560px){.kv{grid-template-columns:1fr}.kv dt{padding-top:8px}}'
    + '</style></head><body>'
    + '<header><a class="wordmark" href="/">WOLF’S <span>GARAGE</span></a>'
    + '<a href="/"><img src="' + LOGO + '" alt="Wolf’s Garage wolf logo"></a></header>'
    + '<div class="pin"></div>'
    + '<main>' + body + '</main>'
    + '<div class="pin"></div>'
    + '<footer>Wolf’s Garage · Portland, OR · <a href="/events">All events</a> · <a href="/directory">Hot Rodder Directory</a> · <a href="/">Home</a></footer>'
    + '</body></html>';
}

export default async function handler(req, res) {
  const ip = clientIp(req);
  if (!localLimit(ip, 120)) { res.status(429).send('Too many requests'); return; }
  const slug = String((req.query && req.query.slug) || '').slice(0, 120);
  res.setHeader('content-type', 'text/html; charset=utf-8');

  if (!/^[a-z0-9-]{3,120}$/.test(slug)) {
    res.status(404).send(page('Event Not Found | Wolf\'s Garage',
      '<h1>EVENT NOT FOUND</h1><p>That listing doesn’t exist or was removed.</p><p style="margin-top:16px"><a class="btn-red" href="/events">BROWSE ALL EVENTS</a></p>'));
    return;
  }

  let data;
  try {
    data = await rpc('wg_get_event', { p_slug: slug }, ip);
  } catch (e) {
    res.status(e.status === 429 ? 429 : 502).send(page('Wolf\'s Garage Events',
      '<h1>HOLD ON</h1><p>' + (e.status === 429 ? 'Too many requests — give it a minute.' : 'Something went wrong loading this event. Try again shortly.') + '</p>'));
    return;
  }
  if (!data || data.ok !== true) {
    res.status(404).send(page('Event Not Found | Wolf\'s Garage',
      '<h1>EVENT NOT FOUND</h1><p>That listing doesn’t exist or was removed.</p><p style="margin-top:16px"><a class="btn-red" href="/events">BROWSE ALL EVENTS</a></p>'));
    return;
  }

  const e = data.event, occ = data.occurrences || [], rel = data.related || [];
  // A date that has passed in the EVENT's own timezone is history — never render
  // it. Rows linger in the store for a one-day purge grace, and this page used
  // to show them (and even fell back to a PAST date for the headline when every
  // date had gone by). "Today" must be the venue's today: UTC would mark a
  // Hawaii show as passed while cars are still arriving.
  let today;
  try {
    today = new Intl.DateTimeFormat('en-CA', { timeZone: e.timezone || 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  } catch { today = new Date().toISOString().slice(0, 10); }
  const upcoming = occ.filter(function (o) { return o.local_date >= today; });
  const passed = occ.length > 0 && upcoming.length === 0;
  const nextOcc = upcoming[0] || null;
  const cityState = [e.city, e.state].filter(Boolean).join(', ');
  // A stored summary can end with a sentence naming where the listing was
  // found. Visitors never see that. Two tiers: the ingest boilerplate
  // ("...; confirm details ..."), then any trailing attribution sentence.
  // A period followed by a non-space is treated as intra-token, so a domain
  // like carshowsc.com is not mistaken for the end of the sentence.
  // Applies to the body copy, meta description, og:description, and JSON-LD.
  const SENT = '(?:[^.]|\\.(?=\\S))*';
  const CLAUSE = '(?:[^.;]|\\.(?=\\S))*';
  const T1 = new RegExp('(?:^|\\s)(?:listed|posted|found)\\s+(?:on|at|via)\\b' + SENT + ';\\s*confirm details' + SENT + '\\.(?=\\s|$)\\s*', 'gi');
  const T2 = new RegExp('(?:^|\\s)(?:listed|posted|found)\\s+(?:on|at|via)\\s' + SENT + '\\.\\s*$', 'gi');
  const T3 = new RegExp(',\\s*(?:(?:listed|posted|found)\\s+(?:on|at|via)|per\\s+the)\\b' + CLAUSE, 'gi');
  // Order matters: boilerplate, then the comma clause (so the comma leaves with
  // the clause it introduces), then any trailing sentence. Then tidy the seam.
  const clean = (s) => {
    if (!s) return '';
    let out = String(s).replace(T1, ' ').replace(T3, '').replace(T2, ' ');
    out = out.replace(/\s+([.;,])/g, '$1').replace(/\s{2,}/g, ' ').trim().replace(/[\s,;]+$/, '');
    if (out && !/[.!?]$/.test(out)) out += '.';
    return out;
  };
  const summary = clean(e.summary);
  // Most listings inherited the aggregator's URL as official_url (the importer
  // fell back to the source link), so linking it unlabelled would put the source
  // straight back on the page. Only link one that lives somewhere else.
  const host = (u) => { try { return new URL(u).host.replace(/^www\./, ''); } catch { return null; } };
  const officialUrl = e.official_url && host(e.official_url)
    && host(e.official_url) !== host(e.source_url) ? e.official_url : null;
  // Public flyer files are shown in full, with a separate link to event information.
  const flyerUrl = (() => {
    try {
      const url = new URL(e.flyer_url);
      return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
    } catch { return null; }
  })();
  const desc = (summary || ('Automotive event in ' + cityState + '.')).slice(0, 300);

  const ld = {
    '@context': 'https://schema.org', '@type': 'Event',
    name: e.title, description: desc,
    url: SITE + '/events/' + e.slug,
    eventStatus: 'https://schema.org/' + (e.event_status === 'canceled' ? 'EventCancelled' : e.event_status === 'postponed' ? 'EventPostponed' : 'EventScheduled'),
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode'
  };
  if (nextOcc) { ld.startDate = nextOcc.starts_at; if (nextOcc.ends_at) ld.endDate = nextOcc.ends_at; }
  if (e.venue_name) {
    ld.location = { '@type': 'Place', name: e.venue_name, address: { '@type': 'PostalAddress', streetAddress: e.venue_address || undefined, addressLocality: e.venue_city || e.city || undefined, addressRegion: e.venue_state || e.state || undefined, postalCode: e.venue_zip || undefined, addressCountry: 'US' } };
  }
  if (!ld.location && (e.city || e.state)) {
    ld.location = { '@type': 'Place', name: cityState, address: { '@type': 'PostalAddress', addressLocality: e.city || undefined, addressRegion: e.state || undefined, addressCountry: 'US' } };
  }
  if (e.access_type === 'public_free') ld.isAccessibleForFree = true;
  if (e.organizer_name) ld.organizer = { '@type': 'Organization', name: e.organizer_name, url: e.organizer_website || undefined };
  if (e.registration_url) ld.offers = { '@type': 'Offer', url: e.registration_url };
  if (flyerUrl) ld.image = flyerUrl;

  const meta = (passed ? '<meta name="robots" content="noindex">' : '')
    + '<meta name="description" content="' + esc(desc) + '">'
    + '<link rel="canonical" href="' + SITE + '/events/' + esc(e.slug) + '">'
    + '<meta property="og:title" content="' + esc(e.title) + '">'
    + '<meta property="og:description" content="' + esc(desc) + '">'
    + '<meta property="og:type" content="website">'
    + '<meta property="og:url" content="' + SITE + '/events/' + esc(e.slug) + '">'
    + '<meta property="og:site_name" content="Wolf&#39;s Garage">'
    + '<meta property="og:image" content="' + (flyerUrl ? esc(flyerUrl) : OG_IMG) + '">'
    + '<meta property="og:image:alt" content="' + (flyerUrl ? 'Event flyer for ' + esc(e.title) : 'Wolf&#39;s Garage logo') + '">'
    + '<meta name="twitter:card" content="summary_large_image">'
    + '<meta name="twitter:title" content="' + esc(e.title) + '">'
    + '<meta name="twitter:description" content="' + esc(desc) + '">'
    + '<meta name="twitter:image" content="' + (flyerUrl ? esc(flyerUrl) : OG_IMG) + '">'
    + '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>'
    + '<script type="application/ld+json">' + JSON.stringify({
        '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Wolf\'s Garage', item: SITE + '/' },
          { '@type': 'ListItem', position: 2, name: 'Events', item: SITE + '/events' },
          { '@type': 'ListItem', position: 3, name: e.title, item: SITE + '/events/' + e.slug }
        ]
      }).replace(/</g, '\\u003c') + '</script>';

  const mapsQ = encodeURIComponent([e.venue_name, e.venue_address, e.venue_city || e.city, e.venue_state || e.state, e.venue_zip].filter(Boolean).join(', '));
  const occHtml = passed
    ? '<div class="occ">This event has passed.</div>'
    : upcoming.length
      ? upcoming.map(function (o) {
          return '<div class="occ">' + fmtDate(o.local_date)
            + (o.local_time_text ? ' · ' + esc(o.local_time_text) : '')
            + ' ' + statusBadge(null, o.status)
            + (o.note ? '<div class="typewriter">' + esc(o.note) + '</div>' : '') + '</div>';
        }).join('')
      : '<div class="occ">Dates to be confirmed with the organizer.</div>';

  const relHtml = rel.length
    ? '<div class="panel"><h2>More events nearby</h2>' + rel.map(function (r) {
        return '<div class="occ"><a href="/events/' + esc(r.slug) + '">' + esc(r.title) + '</a> — ' + fmtDate(r.local_date) + ' · ' + esc([r.city, r.state].filter(Boolean).join(', ')) + '</div>';
      }).join('') + '</div>'
    : '';

  const body =
    '<p class="meta-line"><a href="/events" style="color:var(--red)">← ALL EVENTS</a></p>'
    + '<h1>' + esc(e.title) + '</h1>'
    + '<p class="meta-line">' + (nextOcc ? fmtDate(nextOcc.local_date) : passed ? 'This event has passed' : '') + (cityState ? ' · <span class="copper">' + esc(cityState) + '</span>' : '') + '</p>'
    + '<p>' + statusBadge(e.event_status, nextOcc && nextOcc.status)
    + (e.verification === 'organizer_verified' ? '<span class="badge badge-ok">ORGANIZER VERIFIED</span>' : e.verification === 'source_verified' ? '<span class="badge badge-ok">SOURCE VERIFIED</span>' : '')
    + (e.claimed ? '<span class="badge badge-ok">CLAIMED</span>' : '')
    + (e.is_recurring ? '<span class="badge badge-ok">RECURRING</span>' : '') + '</p>'
    + (summary ? '<div class="panel"><p>' + esc(summary) + '</p></div>' : '')
    + (flyerUrl
      ? '<section class="panel" aria-labelledby="event-flyer-heading">'
        + '<h2 id="event-flyer-heading">Event flyer</h2>'
        + '<a id="event-flyer-image-link" href="' + esc(flyerUrl) + '" target="_blank" rel="noopener noreferrer" aria-label="Open full-size flyer for ' + esc(e.title) + '">'
        + '<img id="event-flyer-image" src="' + esc(flyerUrl) + '" alt="Event flyer for ' + esc(e.title) + '" style="display:block;width:auto;max-width:100%;height:auto;margin:auto" decoding="async"></a>'
        + '<p id="event-flyer-action" style="margin-top:12px"><a class="btn-ghost" href="' + esc(flyerUrl) + '" target="_blank" rel="noopener noreferrer">Open full-size flyer</a></p>'
        + '<p id="event-flyer-unavailable" hidden>Flyer unavailable. Event details are below.</p>'
        + '<p class="typewriter" style="margin-top:8px">Organizer and want the flyer changed or removed? Use the correction form below.</p></section>'
      : '')
    + '<div class="panel"><h2>When</h2>' + occHtml
    + (e.series_rule ? '<p class="typewriter" style="margin-top:8px">Series: ' + esc(e.series_rule) + '</p>' : '')
    + '<p class="typewriter" style="margin-top:8px">Times shown in venue local time (' + esc(e.timezone || 'America/Los_Angeles') + ')</p></div>'
    + '<div class="panel"><h2>Where</h2><dl class="kv">'
    + (e.venue_name ? '<dt>Venue</dt><dd>' + esc(e.venue_name) + '</dd>' : '')
    + (e.venue_address ? '<dt>Address</dt><dd>' + esc(e.venue_address) + (e.venue_city ? ', ' + esc(e.venue_city) : '') + (e.venue_state ? ', ' + esc(e.venue_state) : '') + ' ' + esc(e.venue_zip || '') + '</dd>' : (cityState ? '<dt>Area</dt><dd>' + esc(cityState) + '</dd>' : ''))
    + '</dl>'
    + (mapsQ ? '<p style="margin-top:12px"><a class="btn-ghost" href="https://www.google.com/maps/search/?api=1&query=' + mapsQ + '" target="_blank" rel="noopener">GET DIRECTIONS</a></p>' : '')
    + '</div>'
    + '<div class="panel"><h2>Attending</h2><dl class="kv">'
    + '<dt>Access</dt><dd>' + esc(ACCESS_LABEL[e.access_type] || ACCESS_LABEL.unknown) + '</dd>'
    + (e.admission ? '<dt>Admission</dt><dd>' + esc(e.admission) + '</dd>' : '')
    + (e.organizer_name ? '<dt>Organizer</dt><dd>' + esc(e.organizer_name) + (e.organizer_website ? ' · <a href="' + esc(e.organizer_website) + '" target="_blank" rel="noopener">website</a>' : '') + '</dd>' : '')
    + '</dl>'
    + (e.registration_url ? '<p style="margin-top:12px"><a class="btn-red" href="' + esc(e.registration_url) + '" target="_blank" rel="noopener">TICKETS / REGISTRATION</a></p>' : '')
    + '</div>'
    + '<div class="panel">'
    + (officialUrl ? '<p>Official event page: <a href="' + esc(officialUrl) + '" target="_blank" rel="noopener">link</a>.</p>' : '')
    + '<p class="typewriter">Always confirm with the organizer before making the drive.</p></div>'
    + '<div class="panel"><h2>Are you the organizer?</h2>'
    + '<p>Claim this event to correct details, add official links, update registration, or mark it canceled or postponed.</p>'
    + '<form id="claimForm" style="margin-top:6px">'
    + '<label>Your name</label><input name="name" maxlength="100" required>'
    + '<label>Email</label><input name="email" type="email" maxlength="200" required>'
    + '<label>Proof you’re the organizer (official page, post, etc.)</label><input name="evidence_url" maxlength="500" placeholder="https://">'
    + '<label>Message</label><textarea name="message" rows="3" maxlength="1000"></textarea>'
    + '<div class="hpfield"><label>Leave this empty</label><input name="hp" tabindex="-1" autocomplete="off"></div>'
    + '<p style="margin-top:12px"><button class="btn-red" type="submit">CLAIM THIS EVENT</button></p>'
    + '<p class="formmsg" id="claimMsg"></p></form></div>'
    + '<div class="panel"><h2>See something wrong?</h2>'
    + '<form id="fixForm">'
    + '<label>What’s wrong</label><select name="kind" required>'
    + '<option value="wrong_date">Wrong date</option><option value="wrong_time">Wrong time</option>'
    + '<option value="wrong_venue">Wrong venue</option><option value="wrong_address">Wrong address</option>'
    + '<option value="duplicate">Duplicate listing</option><option value="canceled">Event canceled</option>'
    + '<option value="postponed">Event postponed</option><option value="broken_link">Broken link</option>'
    + '<option value="unauthorized_media">Unauthorized image</option><option value="other">Other</option></select>'
    + '<label>Details</label><textarea name="detail" rows="3" maxlength="1000"></textarea>'
    + '<label>Contact (optional)</label><input name="contact" maxlength="200">'
    + '<div class="hpfield"><label>Leave this empty</label><input name="hp" tabindex="-1" autocomplete="off"></div>'
    + '<p style="margin-top:12px"><button class="btn-ghost" type="submit">REPORT CORRECTION</button></p>'
    + '<p class="formmsg" id="fixMsg"></p></form></div>'
    + relHtml
    + '<div class="panel"><h2>Make a day of it</h2><p>Check the <a href="/directory">Hot Rodder Directory</a> for automotive businesses worth a stop near this event.</p></div>'
    + '<script>'
    + 'var flyerImage=document.getElementById("event-flyer-image");'
    + 'if(flyerImage){var showMissingFlyer=function(){document.getElementById("event-flyer-image-link").hidden=true;document.getElementById("event-flyer-action").hidden=true;document.getElementById("event-flyer-unavailable").hidden=false;};'
    + 'flyerImage.addEventListener("error",showMissingFlyer,{once:true});if(flyerImage.complete&&!flyerImage.naturalWidth)showMissingFlyer();}'
    + 'function wgPost(form,action,extra,msgEl){form.addEventListener("submit",async function(ev){ev.preventDefault();'
    + 'var fd=new FormData(form),body={action:action,slug:' + JSON.stringify(e.slug) + '};fd.forEach(function(v,k){body[k]=v;});Object.assign(body,extra||{});'
    + 'var m=document.getElementById(msgEl);m.style.display="block";m.textContent="Sending...";'
    + 'try{var r=await fetch("/api/event-action",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});'
    + 'var d=await r.json();'
    + 'if(d.ok){m.textContent="Got it. Wolf reviews these personally — thanks for keeping the calendar straight.";form.reset();}'
    + 'else{m.textContent=r.status===429?"Too many requests — try again in a bit.":"Could not send. Check required fields and try again.";}'
    + '}catch(err){m.textContent="Network hiccup — try again.";}});}'
    + 'wgPost(document.getElementById("claimForm"),"claim",null,"claimMsg");'
    + 'wgPost(document.getElementById("fixForm"),"correction",null,"fixMsg");'
    + '</script>';

  res.setHeader('cache-control', 's-maxage=300, stale-while-revalidate=3600');
  let whenTxt = '';
  if (nextOcc && nextOcc.local_date) {
    try { whenTxt = new Date(nextOcc.local_date + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); } catch { whenTxt = ''; }
  }
  const pageTitle = [e.title, whenTxt, cityState, 'Wolf\'s Garage'].filter(Boolean).join(' | ');
  res.status(200).send(page(pageTitle, body, meta));
}
