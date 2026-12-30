/* Tickerwise app14: member accounts.
   Sign up / log in through Wix-hosted pages (OAuth + PKCE), sync watchlist, paper portfolios, alerts, badges, journal and follows
   across devices (Wix Data "MemberSync", readable only by its owner), account page, referral links, score history.
   The owner key login (app3) is untouched: lock cards on owner-only pages still open it, and the member menu links to it. */
(function () {
if (window.TWA) return;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, { BY, esc, nz, dfmt } = X, app = $('#app'); if (!app) return;
const CID = '5883ec70-a62e-4258-806c-af065b13f4c9', API = 'https://www.wixapis.com', MK = 'tw_member', PK = 'tw_pkce';
const KEYS = ['tw-watchlist', 'tw_paper', 'tw_alerts', 'tw_alert_log', 'tw_journal', 'tw_replay', 'tw_streak', 'tw_inv_follow', 'tw_follow', 'tw_xray', 'tw_comm', 'tw_ps', 'tw_groups', 'tw_leagues', 'tw_orders', 'tw_opts', 'tw_dash', 'tw_votes', 'tw_thesis', 'tw_riskpf', 'tw_preds', 'tw_pred_res', 'tw_acad', 'tw_tdl', 'tw_pick5', 'tw_legend', 'tw_follow_m', 'tw_upv', 'tw_wl_at', 'tw_port', 'tw_port_at', 'tw_cols', 'tw_mp_view', 'tw_wl_view', 'tw_ins_follow', 'tw_agents', 'tw_agents_at', 'tw_guards', 'tw_guards_at', 'tw_second', 'tw_back', 'tw_strat', 'tw_strat_at', 'tw_built', 'tw_built_at', 'tw_drill'];
const jget = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const rand = n => b64u(crypto.getRandomValues(new Uint8Array(n)));
const redirectUri = () => location.origin + (/index\.html$/.test(location.pathname) ? location.pathname : '/');

/* ---------- tokens ---------- */
const M = () => jget(MK, null);
async function visitor() { const PP = window.TWPP; if (PP && PP.token) return PP.token(); const r = await fetch(API + '/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId: CID, grantType: 'anonymous' }) }).then(x => x.json()); return r.access_token; }
/* Stay logged in until the member logs out (Zev, Dec 3, 2026). The 4-hour access token is renewed with the refresh token.
   Before: several parts of the site renewed at once with the same refresh token; Wix replaces it on each renewal, so the
   second request was rejected and the member was logged out. Now one renewal at a time (shared across tabs via Web Locks),
   a token another tab already renewed is reused, and a network error or a server hiccup never logs anyone out. */
let REF = null; const nap = ms => new Promise(r => setTimeout(r, ms));
async function renew() {
  for (let k = 0; k < 4; k++) {
    const cur = M(); if (!cur) return null; if (cur.exp > Date.now() + 60000) return cur.a;
    let res = null, status = 0;
    try { res = await fetch(API + '/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId: CID, grantType: 'refresh_token', refreshToken: cur.r }) }); status = res.status; } catch (e) { status = 0; }
    if (res && res.ok) { const r = await res.json().catch(() => null); if (r && r.access_token) { const n = M() || cur; n.a = r.access_token; n.r = r.refresh_token || cur.r; n.exp = Date.now() + (r.expires_in || 14400) * 1000; jset(MK, n); return n.a; } }
    const now = M(); if (!now) return null; if (now.r !== cur.r) continue; /* another tab renewed meanwhile: use its token */
    if ((status === 400 || status === 401 || status === 403) && k >= 1) { localStorage.removeItem(MK); refreshUI(); return null; } /* refresh token really revoked or expired */
    await nap(1200 * (k + 1)); }
  return null; /* still offline or Wix busy: stay logged in and try again next time */
}
async function mtoken() {
  const m = M(); if (!m) return null; if (m.exp > Date.now() + 60000) return m.a;
  if (!REF) REF = (navigator.locks && navigator.locks.request ? navigator.locks.request('tw-member-refresh', () => renew()) : renew()).finally(() => { REF = null; });
  return REF;
}
async function login(mode) {
  const v = rand(48), ch = b64u(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))), state = rand(16), ret = location.hash && !/code=|state=/.test(location.hash) ? location.hash : '#/account';
  jset(PK, { v, state, ret, mode, ru: redirectUri() });
  const body = { auth: { authRequest: { redirectUri: redirectUri(), clientId: CID, codeChallenge: ch, codeChallengeMethod: 'S256', responseMode: 'fragment', responseType: 'code', scope: 'offline_access', state } } };
  const r = await fetch(API + '/_api/redirects-api/v1/redirect-session', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: await visitor() }, body: JSON.stringify(body) }).then(x => x.json()).catch(e => ({ e: String(e) }));
  const url = r.redirectSession && r.redirectSession.fullUrl; if (!url) { alert('Sorry, login is not available right now. Please try again in a minute.'); return; }
  location.href = url;
}
async function callback() {
  const h = location.hash.replace(/^#\/?/, ''); if (!/(^|&)(code|error)=/.test(h)) return false;
  const q = new URLSearchParams(h), pk = jget(PK, null); localStorage.removeItem(PK);
  if (q.get('error') || !pk || q.get('state') !== pk.state) { history.replaceState(null, '', location.pathname + '#/'); toast('Login was cancelled or expired. Please try again.'); return true; }
  history.replaceState(null, '', location.pathname + '#/');
  const r = await fetch(API + '/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId: CID, grantType: 'authorization_code', redirectUri: pk.ru, code: q.get('code'), codeVerifier: pk.v }) }).then(x => x.json()).catch(() => null);
  if (!r || !r.access_token) { toast('We could not complete the login. Please try again.'); return true; }
  const m = { a: r.access_token, r: r.refresh_token, exp: Date.now() + (r.expires_in || 14400) * 1000 };
  try { const me = await fetch(API + '/members/v1/members/my?fieldsets=FULL', { headers: { Authorization: m.a } }).then(x => x.json()); const mm = me.member || {};
    m.id = mm.id || mm.contactId; m.email = mm.loginEmail || ((mm.contact || {}).emails || [])[0] || ''; m.nick = (mm.profile || {}).nickname || [((mm.contact || {}).firstName || ''), ((mm.contact || {}).lastName || '')].join(' ').trim() || (m.email || 'Member').split('@')[0]; m.photo = ((mm.profile || {}).photo || {}).url || ''; m.since = (mm.createdDate || '').slice(0, 10); } catch (e) {}
  jset(MK, m); await sync(true); await referral();
  location.hash = pk.ret || '#/account'; location.reload(); return true;
}
function logout() { localStorage.removeItem(MK); refreshUI(); toast('You are logged out. Your data stays saved in your account.'); if (/^#\/account/.test(location.hash)) location.hash = '#/'; }

/* ---------- sync (one private item per member) ---------- */
let ITEM = null, pushing = 0, lastSync = jget('tw_sync_at', null);
const mh = async () => ({ 'Content-Type': 'application/json', Authorization: await mtoken() });
/* Fixed December 26th, 2026: Zev logged in on his phone and My Portfolio was empty. Wix had refused the read ("requests per minute exceeded"), the old code took that
   for "nothing saved yet" and created a NEW, nearly empty record; the next login then picked that one. Rules since then:
   1. a failed read throws: nothing is merged, created or saved;  2. push() never runs before a good read on this page (READ);
   3. with several records, the fullest and newest one wins, never simply the first;  4. an empty device can never replace a filled account (first merge until tw_sync_ok). */
let READ = false; const good = x => Object.keys((x.data || {}).data || {}).length, stampOf = x => Math.max(0, ...['tw_port_at', 'tw_wl_at', 'tw_agents_at', 'tw_guards_at', 'tw_strat_at', 'tw_built_at'].map(k => +((x.data || {}).data || {})[k] || 0)), upd = x => { const u = (x.data || {})._updatedDate; return +new Date((u && u.$date) || u || 0) || 0; };
async function ask(limit) { const h = await mh(); if (!h.Authorization) throw new Error('sync: no token'); let res;
  for (let k = 0; k < 4; k++) { res = await fetch(API + '/wix-data/v2/items/query', { method: 'POST', headers: h, body: JSON.stringify({ dataCollectionId: 'MemberSync', query: { sort: [{ fieldName: '_updatedDate', order: 'DESC' }], paging: { limit } } }) }); if (res.ok) break; if (res.status !== 429 && res.status < 500) break; await nap(3000 * (k + 1)); }
  if (!res.ok) throw new Error('sync: read refused ' + res.status); const j = await res.json(); if (!Array.isArray(j.dataItems)) throw new Error('sync: no list'); return j.dataItems; }
async function pull() { let L = await ask(12); if (L.length === 12 && !L.some(x => good(x) > 5)) L = await ask(100);
  L.sort((a, b) => stampOf(b) - stampOf(a) || good(b) - good(a) || upd(b) - upd(a)); const it = L[0]; ITEM = it ? it.id : null; READ = true; return it ? (it.data.data || {}) : null; }
function merge(k, a, b) { // a = remote, b = local
  if (a == null) return b; if (b == null) return a;
  if (k === 'tw-watchlist') return [...new Set(a.concat(b))];
  if (k === 'tw_alerts' || k === 'tw_alert_log') { const o = {}; a.concat(b).forEach(x => { o[x.id] = Object.assign(o[x.id] || {}, x); }); return Object.values(o); }
  if (k === 'tw_paper') { const L = {}; (a.list || []).concat(b.list || []).forEach(P => { const ex = L[P.id]; if (!ex || (P.lots || []).length >= (ex.lots || []).length) L[P.id] = P; }); return { prof: b.prof || a.prof, list: Object.values(L) }; }
  if (k === 'tw_replay') return { runs: Math.max(a.runs || 0, b.runs || 0), best: Math.max(nz(a.best) ? a.best : -1e9, nz(b.best) ? b.best : -1e9), beat: Math.max(a.beat || 0, b.beat || 0) };
  if (k === 'tw_streak') return b.d >= (a.d || '') ? Object.assign(b, { best: Math.max(a.best || 0, b.best || 0) }) : Object.assign(a, { best: Math.max(a.best || 0, b.best || 0) });
  if (Array.isArray(a) || Array.isArray(b)) return [...new Set([].concat(a, b).map(x => JSON.stringify(x)))].map(x => JSON.parse(x));
  if (typeof a === 'object' && typeof b === 'object') return Object.assign({}, a, b);
  return b;
}
/* Watchlist sync by newest change (Dec 3, 2026): the old union merge brought removed stocks back from the other device.
   First login merges the guest list into the account; after that the side changed most recently wins. */
const AT = { 'tw-watchlist': 'tw_wl_at', tw_port: 'tw_port_at', tw_agents: 'tw_agents_at', tw_guards: 'tw_guards_at', tw_strat: 'tw_strat_at', tw_built: 'tw_built_at' }; /* My Portfolio (app31) syncs the same way */
function mergeK(k, remote, first) { const r = remote[k], l = jget(k, null);
  if (k === 'tw_wl_at' || k === 'tw_port_at' || k === 'tw_agents_at' || k === 'tw_guards_at' || k === 'tw_strat_at' || k === 'tw_built_at') return Math.max(+r || 0, +l || 0) || null;
  if (!AT[k]) return merge(k, r, l);
  if (r == null) return l; if (l == null) return r;
  if (k === 'tw_port' && !(l.list || []).some(p => (p.tx || []).length) && (r.list || []).some(p => (p.tx || []).length) && !(+jget('tw_port_at', 0) > (+remote.tw_port_at || 0) && !first)) return r;
  if (first && (k === 'tw_agents' || k === 'tw_guards')) { const ids = new Set(l.map(x => x.id)); return l.concat(r.filter(x => !ids.has(x.id))); }
  if (first) { if (k === 'tw-watchlist') return [...new Set(r.concat(l))];
    const L = {}; (r.list || []).concat(l.list || []).forEach(P => { const ex = L[P.id]; if (!ex) { L[P.id] = JSON.parse(JSON.stringify(P)); return; }
      ['tx', 'div'].forEach(f => { const ids = new Set((ex[f] || []).map(x => x.id)); ex[f] = (ex[f] || []).concat((P[f] || []).filter(x => !ids.has(x.id))); }); });
    return Object.assign({}, r, { list: Object.values(L) }); }
  return (+remote[AT[k]] || 0) > (+jget(AT[k], 0) || 0) ? r : l; }
async function push() { if (!M() || !READ) return; const data = {}; KEYS.forEach(k => { const v = jget(k, null); if (v != null) data[k] = v; });
  const item = { nick: M().nick || '', data }, h = await mh(); if (!h.Authorization) return;
  const r = ITEM ? await fetch(API + '/wix-data/v2/items/' + ITEM, { method: 'PUT', headers: h, body: JSON.stringify({ dataCollectionId: 'MemberSync', dataItem: { id: ITEM, data: item } }) })
    : await fetch(API + '/wix-data/v2/items', { method: 'POST', headers: h, body: JSON.stringify({ dataCollectionId: 'MemberSync', dataItem: { data: item } }) });
  if (r.ok) { const j = await r.json().catch(() => ({})); if (j.dataItem) ITEM = j.dataItem.id; lastSync = new Date().toISOString(); jset('tw_sync_at', lastSync); } }
let BUSY = null; const sync = first => BUSY || (BUSY = sync1(first).finally(() => { BUSY = null; })); /* one at a time */
async function sync1(first) { if (!M()) return false; try { const remote = await pull(); if (!jget('tw_sync_ok', 0)) first = true; if (remote) KEYS.forEach(k => { const v = mergeK(k, remote, first); if (v != null) { SKIP = 1; jset(k, v); SKIP = 0; } }); jset('tw_sync_ok', 1); await push(); return true; } catch (e) { if (window.console) console.warn(e); return false; } }
let SKIP = 0, T = null; const _set = Storage.prototype.setItem;
/* Watchlist limits (Zev, Dec 3, 2026): 3 stocks without an account (saved in this browser only), 100 on a free account,
   unlimited on Pro/Premium (window.TW_PLAN, once paid plans exist). A blocked add shows the sign-up / upgrade pop-up. */
const WL_GUEST = 3, WL_FREE = 100;
const wlLimit = () => !M() ? WL_GUEST : (/pro|premium/i.test(window.TW_PLAN || '') ? Infinity : WL_FREE);
function wlBlock(v) { let n, o; try { n = JSON.parse(v) || []; o = JSON.parse(localStorage.getItem('tw-watchlist') || '[]') || []; } catch (e) { return false; }
  const lim = wlLimit(); if (!Array.isArray(n) || n.length <= lim || !n.some(t => !o.includes(t))) return false;
  setTimeout(() => wlPop(lim), 0); return true; }
/* Shared limit pop-up (Dec 3, 2026): kind 'portfolio' (My Portfolio holdings) and 'portfolios' (more than one portfolio) reuse it */
function limitPop(kind, lim) { if (kind === 'watchlist' || !kind) return wlPop(lim); if ($('.ta-ov.wl')) return; const g = !M(), o = document.createElement('div'); o.className = 'ta-ov wl';
  const many = kind === 'portfolios';
  o.innerHTML = `<div class="ta-m" role="dialog" aria-modal="true"><button class="ta-x" aria-label="Close">×</button>` + (many
    ? `<h3>More Than One Portfolio</h3><p>Pro and Premium plans let you keep several portfolios, such as an IRA, a taxable account and the kids' accounts, each with its own gains and charts.</p><button class="ta-b" data-plans>See Pro and Premium Plans</button>`
    : g ? `<h3>Save Your Full Portfolio</h3><p>Without an account, My Portfolio holds ${lim} stocks and is saved in this browser only. Clearing your browser data (cookies) erases it, and it won't show on your other devices.</p>
       <ul><li><b>Create a free account</b> to track up to ${WL_FREE} stocks</li><li>Your trades stay safe in your account, even if you clear cookies</li><li>See your portfolio on your phone, laptop and any browser</li><li>Pro and Premium plans: unlimited stocks and several portfolios</li></ul>
       <button class="ta-b" data-go="up">Sign Up Free</button><button class="ta-b g" data-go="in">I Already Have an Account</button>`
    : `<h3>Your Portfolio Is Full</h3><p>Free accounts can track up to ${WL_FREE} stocks. Upgrade for unlimited stocks and several portfolios.</p><button class="ta-b" data-plans>See Pro and Premium Plans</button>`) + `<button class="ta-b g" data-no>Not Now</button></div>`;
  document.body.appendChild(o); const close = () => o.remove();
  $('.ta-x', o).onclick = close; $('[data-no]', o).onclick = close; o.onclick = e => { if (e.target === o) close(); };
  $$('[data-go]', o).forEach(b => b.onclick = () => { b.textContent = 'Opening Secure Login…'; login(b.dataset.go); });
  const pl = $('[data-plans]', o); if (pl) pl.onclick = () => { o.remove(); location.hash = '#/plans'; }; }
function wlPop(lim) { if ($('.ta-ov.wl')) return; const g = !M(), o = document.createElement('div'); o.className = 'ta-ov wl';
  o.innerHTML = `<div class="ta-m" role="dialog" aria-modal="true"><button class="ta-x" aria-label="Close">×</button>` + (g
    ? `<h3>Save Your Full Watchlist</h3><p>Without an account, your watchlist holds ${WL_GUEST} stocks and is saved in this browser only. Clearing your browser data (cookies) erases it, and it won't show on your other devices.</p>
       <ul><li><b>Create a free account</b> to save up to ${WL_FREE} stocks</li><li>Your watchlist stays safe in your account, even if you clear cookies</li><li>See it on your phone, laptop and any browser</li><li>Pro and Premium plans: unlimited watchlist</li></ul>
       <button class="ta-b" data-go="up">Sign Up Free</button><button class="ta-b g" data-go="in">I Already Have an Account</button>`
    : `<h3>Your Watchlist Is Full</h3><p>Free accounts can save up to ${WL_FREE} stocks. Remove a stock to add another, or upgrade for an unlimited watchlist.</p>
       <button class="ta-b" data-plans>See Pro and Premium Plans</button>`) + `<button class="ta-b g" data-no>Not Now</button></div>`;
  document.body.appendChild(o);
  const close = () => { o.remove(); location.reload(); }; /* reload so every page shows the saved list again */
  $('.ta-x', o).onclick = close; $('[data-no]', o).onclick = close; o.onclick = e => { if (e.target === o) close(); };
  $$('[data-go]', o).forEach(b => b.onclick = () => { b.textContent = 'Opening Secure Login…'; login(b.dataset.go); });
  const pl = $('[data-plans]', o); if (pl) pl.onclick = () => { o.remove(); location.hash = '#/plans'; location.reload(); };
  const st = $('#star'); if (st) { st.classList.remove('on'); st.textContent = '☆ Add to watchlist'; } }
Storage.prototype.setItem = function (k, v) { const wl = k === 'tw-watchlist' && !SKIP && this === window.localStorage; if (wl && wlBlock(v)) return; _set.call(this, k, v); if (wl) _set.call(this, 'tw_wl_at', String(Date.now())); if (k === 'tw_port' && !SKIP && this === window.localStorage) _set.call(this, 'tw_port_at', String(Date.now())); if (!SKIP && this === window.localStorage && KEYS.includes(k) && M() && READ) { clearTimeout(T); T = setTimeout(() => push().catch(() => {}), 2500); } };

/* ---------- referrals: ?ref= or #/r/CODE ---------- */
const myCode = () => { const m = M(); if (!m || !m.id) return ''; let h = 0; for (const c of m.id) h = (h * 33 + c.charCodeAt(0)) >>> 0; return (m.nick || 'tw').replace(/[^A-Za-z]/g, '').slice(0, 6).toUpperCase() + h.toString(36).slice(0, 4).toUpperCase(); };
(() => { const m = location.search.match(/[?&]ref=([A-Za-z0-9]{4,16})/) || location.hash.match(/^#\/r\/([A-Za-z0-9]{4,16})/); if (m) { if (!jget('tw_ref', null)) jset('tw_ref', m[1]); if (/^#\/r\//.test(location.hash)) history.replaceState(null, '', location.pathname + '#/'); } })();
async function referral() { const ref = jget('tw_ref', null); if (!ref || jget('tw_ref_done', 0) || ref === myCode()) return; try { const r = await fetch(API + '/wix-data/v2/items', { method: 'POST', headers: await mh(), body: JSON.stringify({ dataCollectionId: 'Referrals', dataItem: { data: { ref, nick: (M() || {}).nick || '' } } }) }); if (r.ok) jset('tw_ref_done', 1); } catch (e) {} }

/* ---------- UI ---------- */
const css = document.createElement('style'); css.textContent = `
.ta-ov{position:fixed;inset:0;z-index:1000;background:rgba(7,19,52,.55);backdrop-filter:blur(4px);display:grid;place-items:center;padding:16px}
.ta-m{background:#fff;border-radius:22px;max-width:440px;width:100%;padding:26px;box-shadow:0 40px 80px rgba(0,0,0,.35);position:relative}
.ta-m h3{margin:0 0 6px;font:800 24px 'Space Grotesk',sans-serif}.ta-m p{margin:0 0 14px;color:var(--mut);font-size:14px;line-height:1.55}.ta-m ul{margin:0 0 16px;padding-left:18px;font-size:14px;line-height:1.8}
.ta-b{display:block;width:100%;cursor:pointer;border:0;border-radius:12px;padding:13px 16px;font:700 15px Inter,sans-serif;background:linear-gradient(90deg,#00C176,#0EA5E9);color:#fff;margin-top:8px}.ta-b.g{background:#fff;color:#0B1B3F;border:1.5px solid var(--line)}
.ta-x{position:absolute;right:14px;top:12px;border:0;background:none;font-size:22px;cursor:pointer;color:#64748B}
.ta-own{display:block;text-align:center;margin-top:14px;font-size:12.5px;color:#94A3B8;cursor:pointer}
.ta-chip{display:inline-flex;align-items:center;gap:8px;pointer-events:none}.ta-menu a.ta-ag{box-sizing:border-box;white-space:nowrap;display:flex;align-items:center;justify-content:space-between;gap:10px}.ta-ag em{font:700 12.5px Inter,sans-serif;background:#DCF5E7;color:#00603C;border-radius:999px;padding:3px 9px}.ta-ag em.bad{background:#FDE1DE;color:#A3201A}.ta-av{width:26px;height:26px;border-radius:50%;display:inline-grid;place-items:center;background:linear-gradient(135deg,#1E4FD8,#00794A);color:#fff;font:800 12px Inter,sans-serif;overflow:hidden}.ta-av img{width:100%;height:100%;object-fit:cover}
.ta-menu{position:fixed;z-index:1001;background:#fff;border:1.5px solid var(--line);border-radius:14px;box-shadow:0 20px 40px rgba(11,27,63,.18);padding:6px;min-width:220px}.ta-menu a,.ta-menu button{display:block;width:100%;text-align:left;padding:10px 12px;border-radius:10px;border:0;background:none;font:600 14px Inter,sans-serif;color:#0B1B3F;cursor:pointer;text-decoration:none}.ta-menu a:hover,.ta-menu button:hover{background:#F1F5F9}
.ta-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}.ta-k>div{background:#fff;border:1.5px solid var(--line);border-radius:14px;padding:12px 14px}.ta-k span{display:block;font-size:12px;color:var(--mut);font-weight:600}.ta-k b{display:block;font:800 20px 'Space Grotesk',sans-serif;overflow:hidden;text-overflow:ellipsis}
.tw-up{display:inline-block;background:linear-gradient(90deg,#7C3AED,#2F6BFF);color:#fff;font:700 11px Inter,sans-serif;padding:3px 9px;border-radius:999px;letter-spacing:.02em}
.ta-ref{display:flex;gap:8px;flex-wrap:wrap}.ta-ref input{flex:1 1 260px;min-width:0;padding:10px 12px;border:1.5px solid var(--line);border-radius:10px;font:500 14px Inter,sans-serif}
`; document.head.appendChild(css);
function toast(h) { const t = document.createElement('div'); t.className = 'tt-toast'; t.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:1002;max-width:min(360px,calc(100vw - 32px));background:#0B1B3F;color:#fff;border-radius:14px;padding:14px 16px;box-shadow:0 20px 40px rgba(0,0,0,.3);font-size:14px'; t.innerHTML = h; document.body.appendChild(t); setTimeout(() => t.remove(), 6000); t.onclick = () => t.remove(); }
function modal(mode) {
  const o = document.createElement('div'); o.className = 'ta-ov'; o.innerHTML = `<div class="ta-m" role="dialog" aria-modal="true"><button class="ta-x" aria-label="Close">×</button><h3>${mode === 'in' ? 'Welcome Back' : 'Create Your Free Account'}</h3><p>Free forever. Your account keeps everything in sync on every device:</p>
    <ul><li>Watchlist, alerts and Portfolio X-Ray</li><li>Paper Trading portfolios, badges and journal</li><li>Leagues, Community posts and replay scores</li><li>Investors and Lead Traders you follow</li></ul>
    <button class="ta-b" data-go="up">${mode === 'in' ? 'Log In' : 'Sign Up Free'}</button><button class="ta-b g" data-go="in">${mode === 'in' ? 'New Here? Sign Up Free' : 'I Already Have an Account'}</button>
    <p style="margin:12px 0 0;font-size:12px">Sign-up and log-in happen on a secure Wix page (email, Google or Facebook), then bring you right back.</p><a class="ta-own" data-own>Site Owner Access</a></div>`;
  document.body.appendChild(o); const close = () => o.remove(); $('.ta-x', o).onclick = close; o.onclick = e => { if (e.target === o) close(); };
  $$('[data-go]', o).forEach(b => b.onclick = () => { b.textContent = 'Opening Secure Login…'; login(b.dataset.go); });
  $('[data-own]', o).onclick = () => { close(); window.__twOwner = 1; const b = document.createElement('button'); b.id = 'tw-in'; b.style.display = 'none'; document.body.appendChild(b); b.click(); b.remove(); window.__twOwner = 0; };
}
/* the member's agents in the account menu: how many are working, or how many need a look (December 24th, 2026) */
const agents = () => { const on = k => { const a = jget(k, []); return Array.isArray(a) ? a.filter(x => x && x.on) : []; }, n = on('tw_agents').length + on('tw_guards').length; let bad = 0; try { bad = window.TWGD && TWGD.worst ? TWGD.list().filter(g => g.on && TWGD.worst(g) === 'bad').length : 0; } catch (e) {} return bad ? `<em class="bad">${bad} ${bad === 1 ? 'Needs' : 'Need'} A Look</em>` : n ? `<em>${n} Working</em>` : ''; };
function menu(anchor) { const was = $('.ta-menu'); if (was) { was.__x(); return; } const m = M(), r = anchor.getBoundingClientRect(), d = document.createElement('div'); d.className = 'ta-menu'; d.style.top = (r.bottom + 6) + 'px'; d.style.right = Math.max(8, innerWidth - r.right) + 'px';
  d.innerHTML = `<div style="padding:8px 12px 10px;border-bottom:1px solid var(--line);margin-bottom:4px"><b>${esc(m.nick || 'Member')}</b><div class="muted" style="font-size:12px">${esc(m.email || '')}</div></div><a href="#/account">👤 My Account</a><a href="#/my-agents" class="ta-ag"><span>🤖 My Agents</span>${agents()}</a><a href="#/watchlist">⭐ Watchlist</a><a href="#/myportfolio">💼 My Portfolio</a><a href="#/build-my-portfolio/saved" class="ta-ag"><span>🏗️ My Built Portfolios</span>${(n => n ? `<em>${n} Saved</em>` : '')(((jget('tw_built', null) || {}).list || []).length)}</a><a href="#/paper">📈 Paper Trading</a><a href="#/alerts">🔔 Alerts</a><button data-sync>🔄 Sync Now</button><button data-out>↩ Log Out</button>`;
  document.body.appendChild(d); const shut = () => { d.remove(); document.removeEventListener('click', close, true); document.removeEventListener('keydown', key, true); anchor.setAttribute('aria-expanded', 'false'); }, close = e => { if (!d.contains(e.target)) shut(); }, key = e => { if (e.key === 'Escape') { shut(); anchor.focus(); } }; d.__x = shut; anchor.setAttribute('aria-expanded', 'true'); document.addEventListener('keydown', key, true); $$('a', d).forEach(a => a.addEventListener('click', () => setTimeout(shut, 0))); setTimeout(() => document.addEventListener('click', close, true), 0);
  $('[data-out]', d).onclick = () => { shut(); logout(); }; $('[data-sync]', d).onclick = async () => { shut(); toast(await sync() ? '✓ Synced' : 'Our server is busy. Your data is safe; please try again in a minute.'); }; }
const av = m => `<span class="ta-av">${m.photo ? `<img src="${esc(m.photo)}" alt="">` : esc((m.nick || 'M').slice(0, 1).toUpperCase())}</span>`;
function refreshUI() { const m = M(); $$('#tw-in').forEach(b => { if (b.closest('.tw-lock') || b.style.display === 'none') return; if (m) { if (!b.__mem) { b.__mem = 1; b.dataset.label = b.textContent; } const h = `<span class="ta-chip" title="${esc(m.nick || "My Account")}">${av(m)}</span>`; if (b.__h !== h || !b.querySelector('.ta-chip')) { b.innerHTML = b.__h = h; b.setAttribute('aria-label', 'My Account menu'); b.setAttribute('aria-haspopup', 'true'); } /* only when it changed: rewriting it re-fired the header watcher every 200 ms, and a click on the picture was lost whenever the picture was swapped mid-click (Zev, December 24th, 2026) */ } else if (b.__mem) { b.__mem = 0; b.textContent = b.dataset.label || 'Log In'; } }); }
window.addEventListener('click', e => {
  if (window.__twOwner) return; const b = e.target.closest('#tw-in, [data-login]'); if (!b || b.closest('.tw-lock')) return;
  e.preventDefault(); e.stopImmediatePropagation(); if (M()) { if (b.id === 'tw-in') menu(b); else location.hash = '#/account'; } else modal(b.dataset.login === 'in' ? 'in' : 'up');
}, true);

/* ---------- account page ---------- */
function account() {
  const m = M(); if (!m) { app.innerHTML = `<section class="page-h"><div class="wrap"><h1>Your Account</h1><p>Create a free account to keep your watchlist, paper portfolios, alerts and badges on every device.</p></div></section><section class="sec"><div class="wrap"><button class="btn primary" data-login="up">Sign Up Free</button> <button class="btn ghost" data-login="in">Log In</button></div></section>`; return; }
  const P = jget('tw_paper', { list: [] }).list || [], W = jget('tw-watchlist', []), A = (jget('tw_alerts', []) || []).filter(a => !a.del), s = jget('tw_streak', { n: 1, best: 1 }), link = location.origin + location.pathname + '#/r/' + myCode();
  app.innerHTML = `<section class="page-h"><div class="wrap" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">${av(m).replace('ta-av', 'ta-av" style="width:64px;height:64px;font-size:26px')}<div><h1>${esc(m.nick || 'Your Account')}</h1><p>${esc(m.email || '')}${m.since ? ' · member since ' + esc(dfmt(m.since)) : ''}</p></div></div></section>
  <section class="sec" style="padding-top:22px"><div class="wrap" style="display:flex;flex-direction:column;gap:18px">
    <div class="ta-k"><div><span>Watchlist</span><b>${W.length}</b></div><div><span>Paper portfolios</span><b>${P.length}</b></div><div><span>Alerts</span><b>${A.length}</b></div><div><span>Streak</span><b>🔥 ${s.n} day${s.n === 1 ? '' : 's'}</b></div><div><span>Last synced</span><b style="font-size:15px">${lastSync ? new Date(lastSync).toLocaleString() : 'Not yet'}</b></div></div>
    <div class="card"><div class="card-h"><h3>Invite Friends</h3><span>your personal link</span></div><p style="margin:0 0 10px">Share Tickerwise with friends. When paid plans launch, every friend who joins earns you both a free month of Pro.</p><div class="ta-ref"><input id="ta-rl" value="${esc(link)}" readonly><button class="btn primary" id="ta-cp">Copy Link</button></div></div>
    <div class="card"><div class="card-h"><h3>Your Data</h3><span>synced automatically</span></div><p style="margin:0 0 10px;line-height:1.6">Your watchlist, Paper Trading portfolios, alerts, journal, badges, follows and X-Ray holdings save to your account a few seconds after any change, and load on every device you log in on.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost" id="ta-sy">🔄 Sync Now</button><button class="btn ghost" id="ta-lo">↩ Log Out</button></div></div>
    <div class="card"><div class="card-h"><h3>Upgraded Plan Features</h3><a class="tw-up" href="#/plans">Upgraded Plan</a></div><p style="margin:0;line-height:1.6">Email and phone alerts, the daily briefing by email, AI research chat and broker linking require the upgraded plan.</p></div>
  </div></section>`;
  $('#ta-cp').onclick = () => { const i = $('#ta-rl'); i.select(); try { navigator.clipboard.writeText(i.value); } catch (e) { document.execCommand('copy'); } toast('✓ Link copied'); };
  $('#ta-sy').onclick = async () => { const ok = await sync(); account(); toast(ok ? '✓ Synced' : 'Our server is busy. Your data is safe; please try again in a minute.'); }; $('#ta-lo').onclick = logout; document.title = 'Your Account — Tickerwise';
}

/* ---------- score history on the stock Report Card ---------- */
let SH = null; const base = () => window.TW_BASE != null ? window.TW_BASE : 'https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/';
async function hist() { if (SH) return SH; try { SH = await fetch(base() + 'scores_hist.json' + (window.TW_BASE ? '' : '?t=' + Math.floor(Date.now() / 36e5)), { cache: 'no-store' }).then(x => x.json()); } catch (e) { SH = { d: [], T: {} }; } if (SH.adj) { /* older days in today's method (new Financial Health grade, December 28th, 2026), so a change of method never looks like news about the company; the file itself keeps the real days */ const k = SH.d.indexOf(SH.adj.to), c = (v, a, b) => Math.max(a, Math.min(b, v)); Object.entries(SH.adj.T).forEach(([t, z]) => { const r = SH.T[t]; if (r) for (let i = 0; i <= k && i < r.length; i++) if (r[i]) { r[i] = r[i].slice(); if (r[i][0] != null) r[i][0] = c(r[i][0] + z[0], 1, 10); if (r[i][5] != null) r[i][5] = c(r[i][5] + z[1], 0, 100); } }); delete SH.adj; } { /* funds are graded by the companies inside them since kit/etf.py (December 29th, 2026): older fund scores used another method, so they are not shown */ const EF = ((window.TW || {}).NX || {}).EF; if (EF) Object.keys(EF.T).forEach(t => { const r = SH.T[t]; if (r) SH.T[t] = r.map((v, i) => SH.d[i] < EF.from ? null : v); }); } return SH; }
async function scoreHist(t) { const rc = $('#tt-rc'); if (!rc || $('#ta-sh', rc)) return; const H = await hist(), row = (H.T || {})[t]; if (!row || !$('#tt-rc') || $('#ta-sh', rc)) return;
  const pts = H.d.map((d, i) => [d, row[i] ? row[i][0] : null]).filter(p => p[1] != null), el = document.createElement('div'); el.id = 'ta-sh'; el.style.cssText = 'border-top:1px solid var(--line);margin-top:12px;padding-top:10px;font-size:13.5px';
  if (pts.length < 2) el.innerHTML = `<b>📈 Score history</b> <span class="muted">· tracking every night since ${esc(dfmt(H.d[0]))}. The chart fills in as days pass.</span>`;
  else { const W = 600, Hh = 70, X = i => i / (pts.length - 1) * W, Y = v => Hh - 6 - (v - 1) / 9 * (Hh - 12); const ch = pts.map((p, i) => i && p[1] !== pts[i - 1][1] ? { d: p[0], a: pts[i - 1][1], b: p[1] } : null).filter(Boolean);
    el.innerHTML = `<b>📈 Score history</b> <span class="muted">· ${pts.length} nightly snapshots since ${esc(dfmt(pts[0][0]))}${ch.length ? ' · last change ' + esc(dfmt(ch[ch.length - 1].d)) + ': ' + ch[ch.length - 1].a + ' → ' + ch[ch.length - 1].b : ' · unchanged'}</span><svg viewBox="0 0 ${W} ${Hh}" width="100%" height="${Hh}" preserveAspectRatio="none"><path d="${pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('')}" fill="none" stroke="#2F6BFF" stroke-width="2.5"/>${pts.map((p, i) => `<rect x="${(X(i) - W / (pts.length - 1) / 2).toFixed(1)}" y="0" width="${(W / (pts.length - 1)).toFixed(1)}" height="${Hh}" fill="transparent" data-tip="${esc(dfmt(p[0]) + '|Tickerwise Score: ' + p[1] + ' / 10')}"/>`).join('')}</svg>`; }
  rc.appendChild(el); }

/* ---------- router ---------- */
/* Paper Trading and Social Trading need a free account (Zev, Dec 3, 2026): their data must live in the account, not the browser.
   Visitors see a sign-up page instead; the site owner (owner key) and members get the real page. */
const GATED = { paper: ['📈', 'Paper Trading', 'Practice with $100,000 of pretend money on real prices, climb the leaderboard and join contests.', ['Your practice portfolios, trades and badges', 'The public leaderboard and Lead Trader path', 'Contests, leagues and challenges']],
  social: ['👥', 'Social Trading', 'Follow investors who show their work: full portfolios, cost per share and every trade.', ['Follow Lead Traders, superinvestors and Congress', 'Trade alerts and your follow list', 'Copy a trader into a paper portfolio']] };
function gate(p0) { const g = GATED[p0]; if (!g || M() || window.TW_AUTH) return false;
  app.innerHTML = `<section class="page-h"><div class="wrap"><h1>${g[0]} ${g[1]}</h1><p>${g[2]}</p></div></section><section class="sec" style="padding-top:22px"><div class="wrap"><div class="card" style="max-width:620px;margin:0 auto;text-align:center;padding:28px 22px">
    <div style="font-size:42px">🔒</div><h2 style="margin:6px 0 8px;font:800 26px 'Space Grotesk',sans-serif">Create A Free Account To Use ${g[1]}</h2>
    <p class="muted" style="margin:0 0 14px;line-height:1.6">${g[1]} is free, but it needs an account so everything is saved safely in your login, on every device, and never lost when you clear your browser.</p>
    <ul style="text-align:left;display:inline-block;margin:0 0 18px;padding-left:18px;line-height:1.9;font-size:14.5px">${g[3].map(x => `<li>${x}</li>`).join('')}</ul>
    <div style="display:flex;flex-direction:column;gap:8px;max-width:340px;margin:0 auto"><button class="ta-b" data-gate="up" type="button">Sign Up Free</button><button class="ta-b g" data-gate="in" type="button">I Already Have an Account</button></div>
    <p style="margin:14px 0 0;font-size:12px;color:#94A3B8">Free forever. Sign-up happens on a secure Wix page (email, Google or Facebook), then brings you right back here.</p></div></div></section>`;
  $$('[data-gate]', app).forEach(b => b.onclick = () => { b.textContent = 'Opening Secure Login…'; login(b.dataset.gate); });
  document.title = g[1] + ' — Tickerwise'; window.scrollTo(0, 0); return true; }
let GT = null; new MutationObserver(() => { const q = location.hash.replace(/^#\/?/, '').split('#')[0].split('/'); if (!GATED[q[0]] || M() || window.TW_AUTH || $('[data-gate]', app)) return; clearTimeout(GT); GT = setTimeout(() => { if (!$('[data-gate]', app)) gate(q[0]); }, 30); }).observe(app, { childList: true, subtree: true });
function route() { refreshUI(); const p = location.hash.replace(/^#\/?/, '').split('#')[0].split('/');
  if (GATED[p[0]] && !M() && !window.TW_AUTH) { [60, 250, 700].forEach(ms => setTimeout(() => { const q = location.hash.replace(/^#\/?/, '').split('#')[0].split('/'); if (q[0] === p[0] && !$('[data-gate]', app)) gate(p[0]); }, ms)); }
  if (p[0] === 'account') { account(); return; }
  if (p[0] === 'stock' && p[1] && (!p[2] || p[2] === 'overview')) { let n = 0; const go = () => { if ($('#tt-rc')) scoreHist(decodeURIComponent(p[1]).toUpperCase()); else if (n++ < 30) setTimeout(go, 200); }; setTimeout(go, 500); } }
new MutationObserver(() => refreshUI()).observe(document.body, { childList: true, subtree: false });
let pend = 0; new MutationObserver(() => { if (pend) return; pend = 1; setTimeout(() => { pend = 0; refreshUI(); }, 200); }).observe($('header') || document.body, { childList: true, subtree: true });
window.addEventListener('hashchange', () => { if (/^#\/?(code|error)=/.test(location.hash)) { callback(); return; } setTimeout(route, 50); });
callback().then(done => { if (done) return; route(); if (M()) { const was = localStorage.getItem('tw_port') + '|' + localStorage.getItem('tw-watchlist'); let n = 0;
    const go = async () => { const ok = await sync(); if (!ok) { if (M() && n++ < 8) setTimeout(go, 15000 + n * 5000); return; } /* Wix was busy: keep trying, nothing is overwritten meanwhile */
      if (localStorage.getItem('tw_port') + '|' + localStorage.getItem('tw-watchlist') !== was && /^#\/(myportfolio|watchlist)/.test(location.hash)) location.reload(); }; go();
    setInterval(() => { if (document.visibilityState === 'visible') sync(); }, 5 * 60 * 1000); } });
window.TWA = { member: M, token: mtoken, login, logout, sync, push, hist, toast, limitPop, limits: { guest: WL_GUEST, free: WL_FREE }, paid: () => /pro|premium/i.test(window.TW_PLAN || '') };
})();
