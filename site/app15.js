/* Tickerwise app15: the rest of the wish list.
   Live Community (posts, weekly polls, holder badges, Q&A), private Leagues, Replay leaderboard + daily challenge, Groups,
   Creator program, paper Limit/Stop orders, simulated paper Options (Black-Scholes), score widgets (#/embed/T), custom Dashboard,
   Broker comparison, Fair Value calculator, Fund Letters library, Sector Rotation of the legends, and "Upgraded Plan" gates
   for everything that needs a backend (email/SMS alerts, AI chat, broker linking, native apps, real options chains, transcripts). */
(function () {
if (window.TWZ) return;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, { S, BY, esc, nz, dfmt } = X, PP = window.TWPP || {}, app = $('#app'); if (!app || !esc || !S) return;
const API = 'https://www.wixapis.com', jget = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const ser = t => (X.pxSeries ? X.pxSeries(t) || [] : []).filter(p => nz(p.c)), last = t => { const z = ser(t); return z[z.length - 1]; };
const pct = (v, d = 1) => !nz(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d) + '%', usd = (v, d = 2) => !nz(v) ? '—' : (v < 0 ? '−$' : '$') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const gcol = v => v > 0 ? 'up' : v < 0 ? 'dn' : '';
const card = (t, s, inner, id) => `<div class="card"${id ? ` id="${id}"` : ''}><div class="card-h"><h3>${t}</h3>${s ? `<span>${s}</span>` : ''}</div>${inner}</div>`;
const head = (t, sub, extra) => `<section class="page-h"><div class="wrap"><h1>${t}</h1><p>${sub}</p>${extra || ''}</div></section>`;
const wrap = h => `<section class="sec" style="padding-top:22px"><div class="wrap" style="display:flex;flex-direction:column;gap:18px">${h}</div></section>`;
const tl = t => BY[t] ? `<a href="#/stock/${esc(t)}"><b>${esc(t)}</b></a>` : `<b>${esc(t)}</b>`;
const UP = '<span class="tw-up">Upgraded Plan</span>', DEMO = '<span class="tz-demo">Simulated</span>';
const toast = h => (window.TWA ? window.TWA.toast(h) : alert(h.replace(/<[^>]+>/g, '')));
const member = () => window.TWA && window.TWA.member ? window.TWA.member() : null;
const needLogin = () => { const b = document.createElement('a'); b.setAttribute('data-login', 'up'); b.style.display = 'none'; document.body.appendChild(b); b.click(); b.remove(); };
const nick = () => (member() || {}).nick || 'Member';
const opts = (a, v) => a.map(x => `<option value="${esc(x[0])}"${x[0] === v ? ' selected' : ''}>${esc(x[1])}</option>`).join('');
const tickOpts = v => opts(S.slice().sort((a, b) => a.t < b.t ? -1 : 1).map(s => [s.t, s.t + ' · ' + (s.n || '')]), v);

/* ---------- Wix Data (public reads with a visitor token; writes need a member) ---------- */
async function tok(write) { if (member() && window.TWA.token) { const t = await window.TWA.token(); if (t) return t; } if (write) return null; return PP.token ? PP.token() : null; }
async function q(coll, filter, sort, limit) { try { const t = await tok(); const r = await fetch(API + '/wix-data/v2/items/query', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: t || '' }, body: JSON.stringify({ dataCollectionId: coll, query: { filter: filter || {}, sort: sort || [{ fieldName: '_createdDate', order: 'DESC' }], cursorPaging: { limit: limit || 50 } } }) }); if (!r.ok) return null; const j = await r.json(); return (j.dataItems || []).map(i => Object.assign({ _id: i.id, _at: i.data._createdDate && (i.data._createdDate.$date || i.data._createdDate) }, i.data)); } catch (e) { return null; } }
async function ins(coll, data) { if (!member()) { needLogin(); return null; } const t = await tok(true); if (!t) { needLogin(); return null; } try { const r = await fetch(API + '/wix-data/v2/items', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: t }, body: JSON.stringify({ dataCollectionId: coll, dataItem: { data } }) }); if (!r.ok) { toast('Sorry, that did not save. Please try again.'); return null; } return (await r.json()).dataItem; } catch (e) { toast('Sorry, that did not save. Please try again.'); return null; } }
const ago = s => { if (!s) return ''; const m = (Date.now() - new Date(s)) / 6e4; return m < 1 ? 'just now' : m < 60 ? Math.floor(m) + 'm ago' : m < 1440 ? Math.floor(m / 60) + 'h ago' : Math.floor(m / 1440) + 'd ago'; };
const wk = () => { const d = new Date(), j = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)); return d.getUTCFullYear() + '-W' + String(Math.ceil(((d - j) / 864e5 + j.getUTCDay() + 1) / 7)).padStart(2, '0'); };
const holds = t => (jget('tw_paper', { list: [] }).list || []).some(P => (P.lots || []).some(l => l.t === t && !l.sd));
const offline = '<p class="muted" style="margin:0">Live posts could not load right now. Please try again in a minute.</p>';

const css = document.createElement('style'); css.textContent = `
.tw-up{display:inline-block;background:linear-gradient(90deg,#7C3AED,#2F6BFF);color:#fff;font:700 11px Inter,sans-serif;padding:3px 9px;border-radius:999px;letter-spacing:.02em;white-space:nowrap;vertical-align:middle}
.tz-demo{display:inline-block;background:#FEF3C7;color:#92400E;font:700 11px Inter,sans-serif;padding:3px 9px;border-radius:999px;vertical-align:middle}
.tz-f{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end}.tz-f label{display:flex;flex-direction:column;gap:4px;font:600 12px Inter,sans-serif;color:var(--mut);flex:1 1 140px;min-width:0}
.tz-f input,.tz-f select,.tz-f textarea,.tz-in{padding:10px 12px;border:1.5px solid var(--line);border-radius:10px;font:500 14px Inter,sans-serif;background:#fff;color:#0B1B3F;min-width:0;width:100%;box-sizing:border-box}
.tz-f textarea{min-height:70px;resize:vertical}.tz-f .btn{flex:0 0 auto}
.tz-t{width:100%;border-collapse:collapse;font-size:14px}.tz-t th{text-align:left;font:700 12px Inter,sans-serif;color:var(--mut);padding:8px;border-bottom:1.5px solid var(--line);white-space:nowrap}.tz-t td{padding:9px 8px;border-bottom:1px solid var(--line);vertical-align:top}.tz-t td.n,.tz-t th.n{text-align:right;white-space:nowrap}
.tz-sc{overflow-x:auto;-webkit-overflow-scrolling:touch}
.tz-post{border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;background:#fff}.tz-post+.tz-post{margin-top:10px}.tz-post .h{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px;color:var(--mut);margin-bottom:6px}.tz-post .h b{color:#0B1B3F}.tz-post p{margin:0;white-space:pre-wrap;word-wrap:break-word;line-height:1.55}
.tz-side{font:800 11px Inter,sans-serif;padding:2px 8px;border-radius:999px}.tz-side.bull{background:#DCFCE7;color:#047857}.tz-side.bear{background:#FEE2E2;color:#B91C1C}.tz-hold{background:#DBEAFE;color:#1E40AF;font:700 11px Inter,sans-serif;padding:2px 8px;border-radius:999px}
.tz-poll{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.tz-bar{flex:1 1 220px;height:14px;border-radius:999px;background:#FEE2E2;overflow:hidden}.tz-bar i{display:block;height:100%;background:linear-gradient(90deg,#00C176,#10B981)}
.tz-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
.tz-tile{position:relative;display:flex;flex-direction:column;gap:6px;padding:18px;border:1.5px solid var(--line);border-radius:18px;background:#fff;text-decoration:none;color:#0B1B3F}.tz-tile i{font-style:normal;font-size:26px}.tz-tile b{font:800 17px 'Space Grotesk',sans-serif}.tz-tile span{font-size:13.5px;color:var(--mut);line-height:1.5}.tz-tile .tw-up{position:absolute;right:12px;top:12px}
.tz-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.tz-k>div{background:#fff;border:1.5px solid var(--line);border-radius:14px;padding:12px 14px}.tz-k span{display:block;font-size:12px;color:var(--mut);font-weight:600}.tz-k b{display:block;font:800 20px 'Space Grotesk',sans-serif}
.tz-code{font:700 15px ui-monospace,Menlo,monospace;background:#0B1B3F;color:#fff;padding:3px 10px;border-radius:8px;letter-spacing:.08em}
.tz-lock{display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:14px 16px;border-radius:14px;background:linear-gradient(90deg,#F5F3FF,#EFF6FF);border:1.5px dashed #A78BFA}
.tz-lock p{margin:0;flex:1 1 240px;font-size:14px;line-height:1.5}
.tz-ch{display:flex;gap:6px;flex-wrap:wrap}.tz-ch button{border:1.5px solid var(--line);background:#fff;border-radius:999px;padding:7px 12px;font:600 13px Inter,sans-serif;cursor:pointer}.tz-ch button.on{background:#0B1B3F;color:#fff;border-color:#0B1B3F}
.tz-w{border:1.5px solid var(--line);border-radius:18px;padding:16px;background:#fff;max-width:340px;font-family:Inter,sans-serif}
body.tz-embed header,body.tz-embed footer,body.tz-embed .ticker,body.tz-embed .tape,body.tz-embed nav.top{display:none!important}body.tz-embed{background:transparent!important}
.up{color:#059669}.dn{color:#DC2626}
@media(max-width:640px){.tz-hm{display:none}}
`; document.head.appendChild(css);
const lock = (what, extra) => `<div class="tz-lock"><p>${UP} <b>${what}</b> ${extra || 'requires the upgraded plan.'}</p><a class="btn primary" href="#/plans">See Plans</a></div>`;

/* ============ LIVE COMMUNITY on stock pages ============ */
async function stockCommunity(t) {
  const m = $('.main'); if (!m || $('#tz-com', m)) return; const el = document.createElement('div'); el.className = 'card'; el.id = 'tz-com';
  const after = $('#tt-rc', m) || $('#ta-sh', m); after ? after.after(el) : m.appendChild(el); const voted = jget('tw_votes', {})[t + wk()];
  el.innerHTML = `<div class="card-h"><h3>Live Community</h3><span>members across Tickerwise · ${esc(t)}</span></div>
   <div id="tz-poll" class="tz-poll"><span class="muted">Loading this week's poll…</span></div>
   <form class="tz-f" id="tz-pf" style="margin:14px 0"><label style="flex:0 1 150px">Your view<select name="side"><option value="bull">🐂 Bullish</option><option value="bear">🐻 Bearish</option><option value="">Neutral</option></select></label><label style="flex:1 1 100%">Post<textarea name="text" maxlength="600" placeholder="Share your thesis, a catalyst, or a question about ${esc(t)}…"></textarea></label><button class="btn primary">Post</button>${holds(t) ? '<span class="tz-hold">✓ You hold it in Paper Trading</span>' : ''}</form>
   <div id="tz-pl"><p class="muted">Loading posts…</p></div>`;
  $('#tz-pf', el).onsubmit = async e => { e.preventDefault(); const f = e.target, text = f.text.value.trim(); if (text.length < 3) return; const r = await ins('CommunityPosts', { t, kind: 'post', text, side: f.side.value, nick: nick(), holder: holds(t), parent: '' }); if (r) { f.text.value = ''; toast('✓ Posted'); loadPosts(t); } };
  loadPoll(t, voted); loadPosts(t);
}
async function loadPoll(t) {
  const box = $('#tz-poll'); if (!box) return; const L = await q('PollVotes', { t: { $eq: t }, wk: { $eq: wk() } }, null, 1000), me = jget('tw_votes', {})[t + wk()];
  if (!L) { box.innerHTML = ''; return; } const b = L.filter(x => x.vote === 'bull').length, n = L.length, sh = n ? Math.round(b / n * 100) : 50;
  box.innerHTML = `<b style="flex:0 0 auto">This week: ${esc(t)} up or down?</b>${me ? `<div class="tz-bar" title="${b} bullish, ${n - b} bearish"><i style="width:${sh}%"></i></div><span class="muted" style="font-size:13px">${sh}% bullish · ${n} vote${n === 1 ? '' : 's'} · you voted ${me === 'bull' ? '🐂' : '🐻'}</span>` : `<button class="btn ghost" data-v="bull">🐂 Up</button><button class="btn ghost" data-v="bear">🐻 Down</button><span class="muted" style="font-size:13px">${n} vote${n === 1 ? '' : 's'} so far · results show after you vote</span>`}`;
  $$('[data-v]', box).forEach(x => x.onclick = async () => { const l = last(t), r = await ins('PollVotes', { t, vote: x.dataset.v, wk: wk(), px: l ? l.c : null }); if (r) { const V = jget('tw_votes', {}); V[t + wk()] = x.dataset.v; jset('tw_votes', V); loadPoll(t); } });
}
const postHTML = p => `<div class="tz-post" data-id="${esc(p._id || '')}"><div class="h"><b>${esc(p.nick || 'Member')}</b>${p.side ? `<span class="tz-side ${p.side}">${p.side === 'bull' ? '🐂 Bullish' : '🐻 Bearish'}</span>` : ''}${p.holder ? '<span class="tz-hold">✓ Holds in Paper</span>' : ''}${p.t && p.t !== 'QA' ? `<a href="#/stock/${esc(p.t)}">$${esc(p.t)}</a>` : ''}<span>${ago(p._at)}</span></div><p>${esc(p.text || '')}</p></div>`;
async function loadPosts(t) { const box = $('#tz-pl'); if (!box) return; const L = await q('CommunityPosts', { t: { $eq: t }, kind: { $eq: 'post' } }, null, 30); if (!$('#tz-pl')) return; box.innerHTML = L == null ? offline : L.length ? L.map(postHTML).join('') : `<p class="muted" style="margin:0">No posts on ${esc(t)} yet. Be the first.</p>`; }

/* ============ COMMUNITY HUB + TRADER Q&A ============ */
async function community() {
  app.innerHTML = head('Community', 'What members are saying across every stock, plus questions for the community and our Lead Traders.') + wrap(`
    ${card('Ask the Community', 'questions get answers from members and Lead Traders', `<form class="tz-f" id="tz-qf"><label style="flex:1 1 100%">Your question<textarea name="text" maxlength="600" placeholder="e.g. How do you decide when to take profits on a big winner?"></textarea></label><button class="btn primary">Ask</button></form><div id="tz-qa" style="margin-top:14px"><p class="muted">Loading…</p></div>`)}
    ${card('Latest Posts', 'from every stock page', '<div id="tz-all"><p class="muted">Loading…</p></div>')}`);
  document.title = 'Community — Tickerwise';
  $('#tz-qf').onsubmit = async e => { e.preventDefault(); const text = e.target.text.value.trim(); if (text.length < 5) return; if (await ins('CommunityPosts', { t: 'QA', kind: 'qa', text, side: '', nick: nick(), holder: false, parent: '' })) { e.target.text.value = ''; loadQA(); } };
  loadQA(); const L = await q('CommunityPosts', { kind: { $eq: 'post' } }, null, 40); const b = $('#tz-all'); if (b) b.innerHTML = L == null ? offline : L.length ? L.map(postHTML).join('') : '<p class="muted" style="margin:0">No posts yet. Open any stock page to start the conversation.</p>';
}
async function loadQA() {
  const box = $('#tz-qa'); if (!box) return; const L = await q('CommunityPosts', { kind: { $in: ['qa', 'ans'] } }, null, 200); if (L == null) { box.innerHTML = offline; return; }
  const Qs = L.filter(x => x.kind === 'qa'), A = L.filter(x => x.kind === 'ans');
  box.innerHTML = Qs.length ? Qs.map(x => `<div class="tz-post"><div class="h"><b>${esc(x.nick || 'Member')}</b><span>asked ${ago(x._at)}</span></div><p><b>${esc(x.text)}</b></p>
    ${A.filter(a => a.parent === x._id).reverse().map(a => `<div style="margin:10px 0 0 14px;padding-left:12px;border-left:3px solid var(--line)"><div class="h"><b>${esc(a.nick || 'Member')}</b><span>${ago(a._at)}</span></div><p>${esc(a.text)}</p></div>`).join('')}
    <form class="tz-f" data-p="${esc(x._id)}" style="margin-top:10px"><label style="flex:1 1 200px"><input name="text" maxlength="600" placeholder="Write an answer…"></label><button class="btn ghost">Answer</button></form></div>`).join('') : '<p class="muted" style="margin:0">No questions yet. Ask the first one.</p>';
  $$('form[data-p]', box).forEach(f => f.onsubmit = async e => { e.preventDefault(); const text = f.text.value.trim(); if (text.length < 2) return; if (await ins('CommunityPosts', { t: 'QA', kind: 'ans', text, side: '', nick: nick(), holder: false, parent: f.dataset.p })) loadQA(); });
}

/* ============ LEAGUES ============ */
const myL = () => jget('tw_leagues', []), papers = () => (jget('tw_paper', { list: [] }).list || []);
const code6 = () => Array.from(crypto.getRandomValues(new Uint8Array(6))).map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
async function leagues(c) {
  if (c) return league(c.toUpperCase());
  const L = myL();
  app.innerHTML = head('Leagues', 'Private Paper Trading leagues for friends, families, classes and clubs. Create one, share the code, and race on real prices.') + wrap(`
    ${window.TWQ ? window.TWQ.banner('candles', 'Private leagues', 'Your own <em>trading league</em>.', 'Everyone starts with $100,000 of paper money. Members post their Paper Trading results to the league board, which ranks by return.', [[L.length, 'leagues you are in']]) : ''}
    <div class="tz-g" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
    ${card('Create a League', 'free for members', `<form class="tz-f" id="tz-lc"><label style="flex:1 1 100%">League name<input name="name" maxlength="40" placeholder="e.g. Dobuler Family Cup" required></label><label>Ends on<input type="date" name="end" value="${new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10)}"></label><label>Max positions<select name="max"><option>5</option><option selected>10</option><option>20</option><option value="0">No limit</option></select></label><button class="btn primary">Create</button></form>`)}
    ${card('Join a League', 'enter the code a friend sent you', `<form class="tz-f" id="tz-lj"><label>League code<input name="code" maxlength="6" placeholder="ABC123" style="text-transform:uppercase" required></label><button class="btn primary">Join</button></form>`)}
    </div>
    ${card('Your Leagues', '', L.length ? `<div class="tz-sc"><table class="tz-t"><tr><th>League</th><th>Code</th><th></th></tr>${L.map(x => `<tr><td><b>${esc(x.name)}</b></td><td><span class="tz-code">${esc(x.code)}</span></td><td class="n"><a class="btn ghost" href="#/leagues/${esc(x.code)}">Open</a></td></tr>`).join('')}</table></div>` : '<p class="muted" style="margin:0">You have not joined a league yet.</p>')}`);
  document.title = 'Leagues — Tickerwise'; if (window.TWQ) window.TWQ.wake(app);
  $('#tz-lc').onsubmit = async e => { e.preventDefault(); const f = e.target, code = code6(), name = f.name.value.trim(); const r = await ins('Leagues', { code, name, nick: nick(), rules: { start: 100000, end: f.end.value, max: +f.max.value } }); if (r) { jset('tw_leagues', myL().concat([{ code, name }])); location.hash = '#/leagues/' + code; } };
  $('#tz-lj').onsubmit = async e => { e.preventDefault(); const code = e.target.code.value.trim().toUpperCase(); const r = await q('Leagues', { code: { $eq: code } }, null, 1); if (!r || !r.length) { toast('No league found with code ' + esc(code)); return; } if (!myL().some(x => x.code === code)) jset('tw_leagues', myL().concat([{ code, name: r[0].name }])); location.hash = '#/leagues/' + code; };
}
async function league(code) {
  app.innerHTML = head('League', 'Loading…') + wrap('<p class="muted">Loading…</p>'); const r = await q('Leagues', { code: { $eq: code } }, null, 1); const Lg = r && r[0];
  if (!Lg) { app.innerHTML = head('League Not Found', 'Check the code and try again.') + wrap('<a class="btn primary" href="#/leagues">Back to Leagues</a>'); return; }
  const E = await q('LeagueEntries', { code: { $eq: code } }, null, 500) || [], best = {}; E.forEach(x => { const k = x.nick + '|' + x.pid; if (!best[k]) best[k] = x; });
  const rows = Object.values(best).sort((a, b) => (b.data.ret || 0) - (a.data.ret || 0)), R = Lg.rules || {}, P = papers();
  app.innerHTML = head(esc(Lg.name), `League code <span class="tz-code">${esc(code)}</span> · started by ${esc(Lg.nick || 'a member')} · ends ${esc(dfmt(R.end) || R.end || '—')} · $100,000 start${R.max ? ' · up to ' + R.max + ' positions' : ''}`) + wrap(`
    ${card('Post Your Result', 'pick one of your Paper Trading portfolios', P.length ? `<form class="tz-f" id="tz-le"><label>Portfolio<select name="pid">${opts(P.map(p => [p.id, p.name || 'Portfolio']))}</select></label><button class="btn primary">Post to the Board</button><a class="btn ghost" id="tz-inv">Copy Invite Link</a></form><p class="muted" style="margin:8px 0 0;font-size:13px">Post again any time to update your line. Results use the same real closing prices as Paper Trading.</p>` : '<p style="margin:0">Start a <a href="#/paper">Paper Trading portfolio</a> first, then post it here.</p>')}
    ${card('Leaderboard', rows.length + ' entr' + (rows.length === 1 ? 'y' : 'ies'), rows.length ? `<div class="tz-sc"><table class="tz-t"><tr><th>#</th><th>Player</th><th class="n">Return</th><th class="n tz-hm">Value</th><th class="n tz-hm">Positions</th><th class="n">Updated</th></tr>${rows.map((x, i) => `<tr><td>${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</td><td><b>${esc(x.nick)}</b>${x.data.pname ? ` <span class="muted">· ${esc(x.data.pname)}</span>` : ''}${R.max && x.data.n > R.max ? ' <span class="tz-side bear">over limit</span>' : ''}</td><td class="n ${gcol(x.data.ret)}"><b>${pct(x.data.ret)}</b></td><td class="n tz-hm">${usd(x.data.total, 0)}</td><td class="n tz-hm">${x.data.n}</td><td class="n muted">${ago(x._at)}</td></tr>`).join('')}</table></div>` : '<p class="muted" style="margin:0">No one has posted yet.</p>')}`);
  document.title = Lg.name + ' — Tickerwise Leagues'; if (!myL().some(x => x.code === code)) jset('tw_leagues', myL().concat([{ code, name: Lg.name }]));
  const inv = $('#tz-inv'); if (inv) inv.onclick = () => { const u = location.origin + location.pathname + '#/leagues/' + code; try { navigator.clipboard.writeText(u); } catch (e) {} toast('✓ Invite link copied'); };
  const f = $('#tz-le'); if (f) f.onsubmit = async e => { e.preventDefault(); const p = P.find(x => x.id === f.pid.value); if (!p || !PP.calc) return; const c = PP.calc(Object.assign({}, p, { start: 100000 })), s0 = p.start || 100000, k = PP.calc(p), ret = k.ret, total = 100000 * (1 + ret / 100);
    if (await ins('LeagueEntries', { code, nick: nick(), pid: p.id, data: { ret: +ret.toFixed(2), total: Math.round(total), n: k.open.length, pname: p.name || '', s0 } })) league(code); };
}

/* ============ REPLAY LEADERBOARD + DAILY CHALLENGE ============ */
function daily() { const ok = S.filter(s => ser(s.t).length > 300), d = new Date().toISOString().slice(0, 10); let h = 0; for (const c of d) h = (h * 31 + c.charCodeAt(0)) >>> 0; const s = ok[h % ok.length], z = ser(s.t), i = 200 + (h >> 7) % Math.max(1, z.length - 260); return { t: s.t, n: s.n, day: PP.iso ? PP.iso(z[i].d) : '', d }; }
async function replayBoard() {
  const D = daily(), R = jget('tw_replay', {}), L = await q('ReplayScores', {}, [{ fieldName: 'ret', order: 'DESC' }], 100);
  const today = (L || []).filter(x => x.mode === 'daily' && x.day === D.d), all = (L || []).filter(x => x.mode !== 'daily');
  const tbl = (A, e) => A.length ? `<div class="tz-sc"><table class="tz-t"><tr><th>#</th><th>Player</th><th>Stock</th><th class="n">Return</th><th class="n tz-hm">Buy & hold</th><th class="n">Edge</th></tr>${A.slice(0, 25).map((x, i) => `<tr><td>${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</td><td><b>${esc(x.nick)}</b></td><td>${tl(x.ticker)}</td><td class="n ${gcol(x.ret)}"><b>${pct(x.ret)}</b></td><td class="n tz-hm">${pct(x.bh)}</td><td class="n ${gcol(x.ret - x.bh)}">${pct(x.ret - x.bh)}</td></tr>`).join('')}</table></div>` : `<p class="muted" style="margin:0">${e}</p>`;
  app.innerHTML = head('Market Replay Leaderboard', 'Trade real past sessions bar by bar, then post your score. The edge column is what you made beyond simply buying and holding.') + wrap(`
    ${card('Today\'s Challenge', esc(dfmt(D.d)), `<div class="tz-k"><div><span>Stock</span><b>${tl(D.t)}</b></div><div><span>Session starts</span><b style="font-size:16px">${esc(dfmt(D.day))}</b></div><div><span>Players today</span><b>${today.length}</b></div></div><p style="margin:12px 0">Everyone plays the same stock from the same day. Open Market Replay, pick <b>${esc(D.t)}</b> and the date above, trade it, then post your result here.</p>
      <form class="tz-f" id="tz-rd"><a class="btn ghost" href="#/paper/replay">Open Market Replay</a><label>Your return %<input name="ret" type="number" step="0.01" required></label><label>Buy & hold %<input name="bh" type="number" step="0.01" required></label><button class="btn primary">Post Score</button></form>`)}
    ${card('Today\'s Board', 'daily challenge', tbl(today.sort((a, b) => b.ret - a.ret), 'No scores yet today.'))}
    ${card('All-Time Best Runs', 'free play', `${R.runs ? `<p style="margin:0 0 12px">Your best run: <b class="${gcol(R.best)}">${pct(R.best)}</b> over ${R.runs} run${R.runs === 1 ? '' : 's'}. <button class="btn ghost" id="tz-rb">Post My Best</button></p>` : ''}${L == null ? offline : tbl(all, 'No scores yet. Play Market Replay and post your best run.')}`)}`);
  document.title = 'Replay Leaderboard — Tickerwise';
  $('#tz-rd').onsubmit = async e => { e.preventDefault(); const f = e.target; if (await ins('ReplayScores', { nick: nick(), day: D.d, ret: +f.ret.value, bh: +f.bh.value, ticker: D.t, mode: 'daily' })) replayBoard(); };
  const b = $('#tz-rb'); if (b) b.onclick = async () => { if (await ins('ReplayScores', { nick: nick(), day: new Date().toISOString().slice(0, 10), ret: +R.best, bh: 0, ticker: R.t || '', mode: 'free' })) replayBoard(); };
}

/* ============ GROUPS (family / club) ============ */
const myG = () => jget('tw_groups', []);
async function groups(c) {
  if (c) return group(c.toUpperCase()); const G = myG();
  app.innerHTML = head('Groups', 'A private space for a family, an investment club or a class: share stock picks and notes, and see everyone\'s ideas in one watchlist.') + wrap(`
    <div class="tz-g" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
    ${card('Start a Group', '', `<form class="tz-f" id="tz-gc"><label style="flex:1 1 100%">Group name<input name="name" maxlength="40" placeholder="e.g. Sunday Investment Club" required></label><button class="btn primary">Create</button></form>`)}
    ${card('Join a Group', '', `<form class="tz-f" id="tz-gj"><label>Group code<input name="code" maxlength="6" style="text-transform:uppercase" required></label><button class="btn primary">Join</button></form>`)}</div>
    ${card('Your Groups', '', G.length ? `<div class="tz-sc"><table class="tz-t">${G.map(x => `<tr><td><b>${esc(x.name)}</b></td><td><span class="tz-code">${esc(x.code)}</span></td><td class="n"><a class="btn ghost" href="#/groups/${esc(x.code)}">Open</a></td></tr>`).join('')}</table></div>` : '<p class="muted" style="margin:0">No groups yet.</p>')}`);
  document.title = 'Groups — Tickerwise';
  $('#tz-gc').onsubmit = async e => { e.preventDefault(); const code = code6(), name = e.target.name.value.trim(); if (await ins('GroupItems', { code, kind: 'group', t: '', nick: nick(), text: name })) { jset('tw_groups', myG().concat([{ code, name }])); location.hash = '#/groups/' + code; } };
  $('#tz-gj').onsubmit = async e => { e.preventDefault(); const code = e.target.code.value.trim().toUpperCase(), r = await q('GroupItems', { code: { $eq: code }, kind: { $eq: 'group' } }, null, 1); if (!r || !r.length) { toast('No group found with code ' + esc(code)); return; } if (!myG().some(x => x.code === code)) jset('tw_groups', myG().concat([{ code, name: r[0].text }])); location.hash = '#/groups/' + code; };
}
async function group(code) {
  const L = await q('GroupItems', { code: { $eq: code } }, null, 500); const g = (L || []).find(x => x.kind === 'group');
  if (!g) { app.innerHTML = head('Group Not Found', 'Check the code and try again.') + wrap('<a class="btn primary" href="#/groups">Back to Groups</a>'); return; }
  const picks = L.filter(x => x.kind === 'pick'), notes = L.filter(x => x.kind === 'note'), agg = {}; picks.forEach(p => { (agg[p.t] = agg[p.t] || { t: p.t, who: new Set(), why: [] }).who.add(p.nick); if (p.text) agg[p.t].why.push(p); });
  const rows = Object.values(agg).sort((a, b) => b.who.size - a.who.size);
  app.innerHTML = head(esc(g.text), `Group code <span class="tz-code">${esc(code)}</span> · ${new Set(L.map(x => x.nick)).size} member${new Set(L.map(x => x.nick)).size === 1 ? '' : 's'} · share the code to invite people`) + wrap(`
    ${card('Add a Pick', '', `<form class="tz-f" id="tz-gp"><label>Stock<select name="t">${tickOpts('')}</select></label><label style="flex:2 1 220px">Why (optional)<input name="text" maxlength="200" placeholder="One line on why you like it"></label><button class="btn primary">Add</button></form>`)}
    ${card('Group Watchlist', rows.length + ' stocks', rows.length ? `<div class="tz-sc"><table class="tz-t"><tr><th>Stock</th><th class="n">Score</th><th class="n">1M</th><th>Picked by</th><th class="tz-hm">Why</th></tr>${rows.map(r => { const s = BY[r.t] || {}; return `<tr><td>${tl(r.t)} <span class="muted tz-hm">${esc(s.n || '')}</span></td><td class="n"><b>${s.ws != null ? s.ws : '—'}</b></td><td class="n ${gcol((s.ret || {}).r1m)}">${pct((s.ret || {}).r1m)}</td><td>${[...r.who].map(esc).join(', ')}</td><td class="tz-hm muted" style="font-size:13px">${r.why.slice(0, 2).map(p => esc(p.text)).join(' · ')}</td></tr>`; }).join('')}</table></div><p style="margin:10px 0 0"><button class="btn ghost" id="tz-gw">☆ Add All to My Watchlist</button></p>` : '<p class="muted" style="margin:0">No picks yet.</p>')}
    ${card('Notes', '', `<form class="tz-f" id="tz-gn"><label style="flex:1 1 100%"><textarea name="text" maxlength="600" placeholder="Meeting notes, ideas, links…"></textarea></label><button class="btn primary">Post</button></form><div style="margin-top:12px">${notes.map(n => `<div class="tz-post"><div class="h"><b>${esc(n.nick)}</b><span>${ago(n._at)}</span></div><p>${esc(n.text)}</p></div>`).join('') || '<p class="muted" style="margin:0">No notes yet.</p>'}</div>`)}`);
  document.title = g.text + ' — Tickerwise Groups'; if (!myG().some(x => x.code === code)) jset('tw_groups', myG().concat([{ code, name: g.text }]));
  $('#tz-gp').onsubmit = async e => { e.preventDefault(); if (await ins('GroupItems', { code, kind: 'pick', t: e.target.t.value, nick: nick(), text: e.target.text.value.trim() })) group(code); };
  $('#tz-gn').onsubmit = async e => { e.preventDefault(); const t = e.target.text.value.trim(); if (t && await ins('GroupItems', { code, kind: 'note', t: '', nick: nick(), text: t })) group(code); };
  const w = $('#tz-gw'); if (w) w.onclick = () => { const W = jget('tw-watchlist', []); jset('tw-watchlist', [...new Set(W.concat(rows.map(r => r.t).filter(t => BY[t])))]); toast('✓ Added to your watchlist'); setTimeout(() => location.reload(), 900); };
}

/* ============ CREATOR PROGRAM ============ */
function creators() {
  const T = [['🌱', 'Rising Trader', 'Top 25% of Paper Trading players for 3 straight months', 'Profile badge, featured on Social Trading, followers'], ['⭐', 'Lead Trader', 'Top 10% for 6 months, 20+ trades, max drawdown under 25%', 'Copy button on your profile, monthly share of Pro revenue from your copiers'], ['💎', 'Elite Lead Trader', 'Top 2% for 12 months with 500+ copiers', 'Higher revenue share, Premium articles, live Q&A sessions']];
  app.innerHTML = head('Creator Program', 'Great paper traders become Lead Traders: a public track record, followers and copiers, and a share of revenue once paid plans launch.') + wrap(`
    <div class="tz-g">${T.map((x, i) => `<div class="tz-tile"><i>${x[0]}</i><b>${x[1]}</b><span><b style="font:600 13px Inter">How to qualify:</b> ${x[2]}</span><span><b style="font:600 13px Inter">What you get:</b> ${x[3]}</span>${i ? UP : ''}</div>`).join('')}</div>
    ${card('How Payouts Work', '', `<p style="margin:0 0 10px;line-height:1.6">Lead Traders earn a share of the subscription revenue from the members who copy them, paid monthly. Rankings use the same Paper Trading results everyone sees, so there are no self-reported numbers.</p>${lock('Payouts', 'require the upgraded plan, which adds payment accounts and tax forms.')}`)}
    ${card('Start Now', '', '<p style="margin:0 0 12px">Every track record starts in Paper Trading. Build yours today.</p><a class="btn primary" href="#/paper">Open Paper Trading</a> <a class="btn ghost" href="#/social">See Lead Traders</a>')}`);
  document.title = 'Creator Program — Tickerwise';
}

/* ============ PAPER LIMIT / STOP ORDERS (fill at the daily close) ============ */
const rdO = () => jget('tw_orders', []), wrO = o => jset('tw_orders', o);
function runOrders() {
  if (!PP.closeOn || !PP.lastDay) return []; const O = rdO(), today = PP.lastDay(), done = []; if (!today) return [];
  const o2 = jget('tw_paper', { prof: null, list: [] }); let ch = 0;
  O.filter(o => o.st === 'open').forEach(o => {
    const P = o2.list.find(x => x.id === o.pid); if (!P) { o.st = 'cancelled'; o.note = 'Portfolio not found'; ch = 1; return; }
    if (o.exp && PP.dnum(o.exp) < today) { const z0 = ser(o.t).filter(p => p.d > PP.dnum(o.at) && p.d <= PP.dnum(o.exp)); if (!z0.some(p => hit(o, p.c))) { o.st = 'expired'; ch = 1; return; } }
    const z = ser(o.t).filter(p => p.d > PP.dnum(o.at) && (!o.exp || p.d <= PP.dnum(o.exp))), f = z.find(p => hit(o, p.c)); if (!f) return;
    const d = PP.iso(f.d), px = +f.c.toFixed(4);
    if (o.side === 'buy') { const cash = PP.calc(P).cash; if (cash < o.q * px) { o.st = 'cancelled'; o.note = 'Not enough cash on ' + d; ch = 1; return; } P.lots = (P.lots || []).concat([{ id: uid(), t: o.t, q: o.q, bd: d, bp: px, sd: null, sp: null }]); }
    else { let need = o.q; const open = (P.lots || []).filter(l => l.t === o.t && !l.sd && PP.dnum(l.bd) <= f.d); if (open.reduce((a, l) => a + l.q, 0) < need) { o.st = 'cancelled'; o.note = 'Not enough shares'; ch = 1; return; }
      open.forEach(l => { if (need <= 0) return; if (l.q <= need) { l.sd = d; l.sp = px; need -= l.q; } else { P.lots.push({ id: uid(), t: l.t, q: l.q - need, bd: l.bd, bp: l.bp, sd: null, sp: null }); l.q = need; l.sd = d; l.sp = px; need = 0; } }); }
    o.st = 'filled'; o.fd = d; o.fp = px; ch = 1; done.push(o);
  });
  if (ch) { jset('tw_paper', o2); wrO(O); } return done;
}
function hit(o, c) { return o.type === 'limit' ? (o.side === 'buy' ? c <= o.px : c >= o.px) : (o.side === 'buy' ? c >= o.px : c <= o.px); }
function orders() {
  const P = papers(), O = rdO();
  const lbl = o => (o.side === 'buy' ? 'Buy' : 'Sell') + ' ' + (o.type === 'limit' ? 'Limit' : 'Stop');
  app.innerHTML = head('Limit & Stop Orders', 'Place orders on your Paper Trading portfolios. They fill automatically at the first daily close that reaches your price.') + wrap(`
    ${P.length ? card('New Order', 'paper money', `<form class="tz-f" id="tz-of"><label>Portfolio<select name="pid">${opts(P.map(p => [p.id, p.name || 'Portfolio']))}</select></label><label>Stock<select name="t" id="tz-ot">${tickOpts('NVDA')}</select></label><label>Order<select name="k">${opts([['buy-limit', 'Buy Limit (buy at or below)'], ['buy-stop', 'Buy Stop (buy at or above)'], ['sell-limit', 'Sell Limit (take profit)'], ['sell-stop', 'Sell Stop (stop loss)']], 'buy-limit')}</select></label><label>Price $<input name="px" type="number" step="0.01" min="0.01" required></label><label>Shares<input name="q" type="number" min="1" step="1" value="10" required></label><label>Good until<input name="exp" type="date" value="${new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10)}"></label><button class="btn primary">Place Order</button></form><p class="muted" id="tz-olp" style="margin:8px 0 0;font-size:13px"></p>`) : card('New Order', '', '<p style="margin:0">Start a <a href="#/paper">Paper Trading portfolio</a> first.</p>')}
    ${card('Your Orders', O.length + ' total', O.length ? `<div class="tz-sc"><table class="tz-t"><tr><th>Order</th><th>Stock</th><th class="n">Shares</th><th class="n">Price</th><th>Status</th><th class="tz-hm">Placed</th><th></th></tr>${O.slice().reverse().map(o => `<tr><td><b>${lbl(o)}</b></td><td>${tl(o.t)}</td><td class="n">${o.q}</td><td class="n">${usd(o.px)}</td><td>${o.st === 'filled' ? `<span class="tz-side bull">Filled ${esc(dfmt(o.fd))} at ${usd(o.fp)}</span>` : o.st === 'open' ? '<b>Open</b>' : `<span class="muted">${esc(o.st[0].toUpperCase() + o.st.slice(1))}${o.note ? ' · ' + esc(o.note) : ''}</span>`}</td><td class="tz-hm muted">${esc(dfmt(o.at))}</td><td class="n">${o.st === 'open' ? `<button class="btn ghost" data-x="${o.id}">Cancel</button>` : ''}</td></tr>`).join('')}</table></div>` : '<p class="muted" style="margin:0">No orders yet.</p>')}
    ${lock('Intraday fills and alerts when an order fills', 'require the upgraded plan. Paper orders here fill at the daily close.')}`);
  document.title = 'Limit & Stop Orders — Tickerwise';
  const f = $('#tz-of'); if (f) { const hint = () => { const l = last(f.t.value); $('#tz-olp').textContent = l ? `Last close for ${f.t.value}: ${usd(l.c)} on ${dfmt(PP.iso(l.d))}.` : ''; if (l && !f.px.value) f.px.value = l.c.toFixed(2); }; f.t.onchange = () => { f.px.value = ''; hint(); }; hint();
    f.onsubmit = e => { e.preventDefault(); const [side, type] = f.k.value.split('-'), today = PP.lastDay ? PP.iso(PP.lastDay()) : new Date().toISOString().slice(0, 10); wrO(rdO().concat([{ id: uid(), pid: f.pid.value, t: f.t.value, side, type, px: +f.px.value, q: Math.floor(+f.q.value), exp: f.exp.value, at: today, st: 'open' }])); runOrders(); orders(); toast('✓ Order placed'); }; }
  $$('[data-x]').forEach(b => b.onclick = () => { const O2 = rdO(); const o = O2.find(x => x.id === b.dataset.x); if (o) o.st = 'cancelled'; wrO(O2); orders(); });
}

/* ============ SIMULATED PAPER OPTIONS (Black-Scholes) ============ */
const ncdf = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989423 * Math.exp(-x * x / 2), p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
function bs(S0, K, T, v, call, r = .04) { if (T <= 0) return Math.max(0, call ? S0 - K : K - S0); const d1 = (Math.log(S0 / K) + (r + v * v / 2) * T) / (v * Math.sqrt(T)), d2 = d1 - v * Math.sqrt(T); return call ? S0 * ncdf(d1) - K * Math.exp(-r * T) * ncdf(d2) : K * Math.exp(-r * T) * ncdf(-d2) - S0 * ncdf(-d1); }
function hv(t) { const z = ser(t).slice(-61); if (z.length < 20) return .4; const r = []; for (let i = 1; i < z.length; i++) r.push(Math.log(z[i].c / z[i - 1].c)); const m = r.reduce((a, x) => a + x, 0) / r.length; return Math.max(.1, Math.sqrt(r.reduce((a, x) => a + (x - m) ** 2, 0) / (r.length - 1) * 252)); }
function options() {
  const O = jget('tw_opts', []), today = PP.lastDay ? PP.lastDay() : null;
  const val = o => { const l = last(o.t); if (!l) return null; const T = Math.max(0, (PP.dnum(o.exp) - l.d) / 365); return bs(l.c, o.k, T, hv(o.t), o.call) * 100 * o.n; };
  const tot = O.reduce((a, o) => { const v = val(o); return v == null ? a : { c: a.c + o.p * 100 * o.n, v: a.v + v }; }, { c: 0, v: 0 });
  app.innerHTML = head('Paper Options ' + DEMO, 'Practice calls and puts with paper money. Prices are simulated with the Black-Scholes model from each stock\'s real price and its recent volatility.') + wrap(`
    ${card('Price an Option', 'simulated, not a real quote', `<form class="tz-f" id="tz-xf"><label>Stock<select name="t">${tickOpts('NVDA')}</select></label><label>Type<select name="c"><option value="1">Call (bet it rises)</option><option value="0">Put (bet it falls)</option></select></label><label>Strike $<input name="k" type="number" step="0.5" required></label><label>Expires<select name="e">${[7, 14, 30, 60, 90, 180, 365].map(d => `<option value="${d}"${d === 30 ? ' selected' : ''}>${d} days</option>`).join('')}</select></label><label>Contracts<input name="n" type="number" min="1" value="1"></label></form>
      <div class="tz-k" id="tz-xq" style="margin-top:12px"></div><p style="margin:12px 0 0"><button class="btn primary" id="tz-xb">Buy (Paper)</button> <span class="muted" style="font-size:13px">1 contract = 100 shares. Uses volatility from the last 60 trading days and a 4% interest rate.</span></p>`)}
    ${card('Your Option Positions', O.length ? `cost ${usd(tot.c, 0)} · value ${usd(tot.v, 0)} · <b class="${gcol(tot.v - tot.c)}">${pct(tot.c ? (tot.v / tot.c - 1) * 100 : 0)}</b>` : '', O.length ? `<div class="tz-sc"><table class="tz-t"><tr><th>Option</th><th class="n">Contracts</th><th class="n">Paid</th><th class="n">Now</th><th class="n">P/L</th><th></th></tr>${O.map(o => { const v = val(o), c = o.p * 100 * o.n, exp = today && PP.dnum(o.exp) <= today; return `<tr><td><b>${esc(o.t)} ${usd(o.k, o.k % 1 ? 2 : 0)} ${o.call ? 'Call' : 'Put'}</b><div class="muted" style="font-size:12px">${exp ? 'Expired ' : 'Expires '}${esc(dfmt(o.exp))}</div></td><td class="n">${o.n}</td><td class="n">${usd(c, 0)}</td><td class="n">${usd(v, 0)}</td><td class="n ${gcol(v - c)}"><b>${usd(v - c, 0)}</b></td><td class="n"><button class="btn ghost" data-cl="${o.id}">Close</button></td></tr>`; }).join('')}</table></div>` : '<p class="muted" style="margin:0">No option positions yet.</p>')}
    ${lock('Real options chains, live bid/ask and the Greeks from the market', 'require the upgraded plan.')}`);
  document.title = 'Paper Options — Tickerwise';
  const f = $('#tz-xf'); let cur = null;
  const upd = () => { const l = last(f.t.value); if (!l) return; if (!f.k.value || f.k.dataset.t !== f.t.value) { f.k.value = (Math.round(l.c / (l.c > 100 ? 5 : 1)) * (l.c > 100 ? 5 : 1)).toFixed(l.c > 100 ? 0 : 1); f.k.dataset.t = f.t.value; }
    const v = hv(f.t.value), call = f.c.value === '1', K = +f.k.value, T = +f.e.value / 365, p = bs(l.c, K, T, v, call), be = call ? K + p : K - p; cur = { p, l };
    $('#tz-xq').innerHTML = `<div><span>${esc(f.t.value)} last close</span><b>${usd(l.c)}</b></div><div><span>Option price (per share)</span><b>${usd(p)}</b></div><div><span>Cost for ${f.n.value} contract${+f.n.value === 1 ? '' : 's'}</span><b>${usd(p * 100 * f.n.value, 0)}</b></div><div><span>Break-even at expiry</span><b>${usd(be)}</b></div><div><span>Volatility used</span><b>${Math.round(v * 100)}%</b></div>`; };
  f.oninput = f.onchange = upd; upd();
  $('#tz-xb').onclick = () => { if (!cur) return; const l = cur.l, exp = PP.iso(l.d + Math.round(+f.e.value * 365 / 365)); jset('tw_opts', jget('tw_opts', []).concat([{ id: uid(), t: f.t.value, call: f.c.value === '1', k: +f.k.value, exp, n: Math.max(1, Math.floor(+f.n.value)), p: +cur.p.toFixed(4), at: PP.iso(l.d) }])); toast('✓ Option added'); options(); };
  $$('[data-cl]').forEach(b => b.onclick = () => { const O2 = jget('tw_opts', []), o = O2.find(x => x.id === b.dataset.cl), v = o && val(o); jset('tw_opts', O2.filter(x => x.id !== b.dataset.cl)); if (o) toast(`Closed ${esc(o.t)} ${o.call ? 'call' : 'put'} for ${usd(v, 0)} (${usd(v - o.p * 100 * o.n, 0)} P/L)`); options(); });
}

/* ============ EMBEDDABLE SCORE WIDGET ============ */
function widgetHTML(t) { const s = BY[t]; if (!s) return '<p>Stock not covered.</p>'; const l = last(t), P = s.P || {}, pil = [['Momentum', P.m], ['Earnings', P.e], ['Growth', P.g], ['Profitability', P.p], ['Balance', P.b]];
  return `<div class="tz-w"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><b style="font:800 20px 'Space Grotesk',sans-serif">${esc(t)}</b><div style="font-size:12.5px;color:#64748B">${esc(s.n || '')}</div></div><div style="text-align:center;background:linear-gradient(135deg,#00C176,#0EA5E9);color:#fff;border-radius:14px;padding:6px 12px"><b style="font:800 26px 'Space Grotesk',sans-serif;display:block;line-height:1">${s.ws != null ? s.ws : '—'}</b><span style="font-size:10px;font-weight:700">of 10</span></div></div>
   ${l ? `<div style="margin:8px 0;font-size:14px"><b>${usd(l.c)}</b> <span class="${gcol((s.ret || {}).r1m)}">${pct((s.ret || {}).r1m)} 1M</span></div>` : ''}
   ${pil.map(([n, v]) => `<div style="display:flex;align-items:center;gap:8px;font-size:12px;margin:4px 0"><span style="width:84px;color:#475569">${n}</span><div style="flex:1;height:7px;border-radius:9px;background:#E2E8F0"><div style="height:100%;border-radius:9px;width:${(v || 0) * 10}%;background:#2F6BFF"></div></div><b style="width:18px;text-align:right">${v != null ? v : '—'}</b></div>`).join('')}
   <a href="${esc(location.origin + location.pathname)}#/stock/${esc(t)}" target="_blank" rel="noopener" style="display:block;margin-top:10px;font-size:12px;color:#2F6BFF;text-decoration:none;font-weight:700">Tickerwise Score · full analysis →</a></div>`; }
function embed(t) { document.body.classList.add('tz-embed'); app.innerHTML = `<div style="padding:8px">${widgetHTML((t || '').toUpperCase())}</div>`; document.title = (t || '') + ' — Tickerwise Score'; }
function widgets() {
  app.innerHTML = head('Score Widgets', 'Put a live Tickerwise Score card on your blog, newsletter or club site. Pick a stock and copy the code.') + wrap(card('Build a Widget', 'free', `<form class="tz-f" id="tz-wf"><label>Stock<select name="t">${tickOpts('NVDA')}</select></label></form><div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:14px;align-items:flex-start"><div id="tz-wp" style="flex:0 1 340px;min-width:0"></div><div style="flex:1 1 260px;min-width:0"><b style="font-size:13px">Embed code</b><textarea id="tz-wc" class="tz-in" readonly style="height:120px;margin-top:6px;font:12px ui-monospace,Menlo,monospace"></textarea><button class="btn primary" id="tz-wcp" style="margin-top:8px">Copy Code</button></div></div>`));
  document.title = 'Score Widgets — Tickerwise'; const f = $('#tz-wf');
  const up = () => { const t = f.t.value; $('#tz-wp').innerHTML = widgetHTML(t); $('#tz-wc').value = `<iframe src="${location.origin + location.pathname}#/embed/${t}" width="360" height="330" style="border:0;max-width:100%" title="${t} Tickerwise Score" loading="lazy"></iframe>`; };
  f.onchange = up; up(); $('#tz-wcp').onclick = () => { const c = $('#tz-wc'); c.select(); try { navigator.clipboard.writeText(c.value); } catch (e) { document.execCommand('copy'); } toast('✓ Code copied'); };
}

/* ============ CUSTOM DASHBOARD ============ */
const WID = [['wl', '☆ Watchlist'], ['mv', '🚀 Top Movers'], ['er', '📅 Earnings Next 14 Days'], ['pp', '📈 Paper Portfolios'], ['al', '🔔 Alerts'], ['lg', '🏛️ What the Legends Bought'], ['sg', '📡 Signals'], ['or', '🧾 Open Orders']];
function dash() {
  const on = jget('tw_dash', ['wl', 'mv', 'er', 'pp', 'lg']), W = jget('tw-watchlist', []);
  const tbl = (L, cols) => `<div class="tz-sc"><table class="tz-t">${L.map(cols).join('')}</table></div>`;
  const R = {
    wl: () => W.length ? tbl(W.filter(t => BY[t]).slice(0, 12), t => { const s = BY[t], l = last(t); return `<tr><td>${tl(t)}</td><td class="n">${l ? usd(l.c) : '—'}</td><td class="n ${gcol((s.ret || {}).r1m)}">${pct((s.ret || {}).r1m)}</td><td class="n"><b>${s.ws != null ? s.ws : '—'}</b></td></tr>`; }) : '<p class="muted" style="margin:0">Add stocks with the ☆ on any stock page.</p>',
    mv: () => tbl(S.filter(s => nz((s.ret || {}).r1m)).sort((a, b) => b.ret.r1m - a.ret.r1m).slice(0, 8), s => `<tr><td>${tl(s.t)}</td><td class="muted tz-hm">${esc(s.n || '')}</td><td class="n up"><b>${pct(s.ret.r1m)}</b></td></tr>`),
    er: () => { const now = new Date(new Date().toDateString()), L = S.filter(s => s.earn && s.earn.next).map(s => [s, Math.round((new Date(s.earn.next + 'T00:00:00') - now) / 864e5)]).filter(x => x[1] >= 0 && x[1] <= 14).sort((a, b) => a[1] - b[1]); return L.length ? tbl(L.slice(0, 10), ([s, d]) => `<tr><td>${tl(s.t)}</td><td>${esc(erOf(s))}</td><td class="n muted">${d ? 'in ' + d + 'd' : 'today'}</td></tr>`) : '<p class="muted" style="margin:0">No covered stocks report in the next 14 days.</p>'; },
    pp: () => { const P = papers(); return P.length && PP.calc ? tbl(P, p => { const c = PP.calc(p); return `<tr><td><b>${esc(p.name || 'Portfolio')}</b></td><td class="n">${usd(c.total, 0)}</td><td class="n ${gcol(c.ret)}"><b>${pct(c.ret)}</b></td></tr>`; }) : '<p class="muted" style="margin:0"><a href="#/paper">Start Paper Trading</a></p>'; },
    al: () => { const A = (jget('tw_alerts', []) || []).filter(a => !a.del).map(a => a.L && !a.msg && window.TWAL ? Object.assign(a, { msg: a.log && a.log[0] ? a.log[0].msg : 'Watching: ' + a.L.map(l => window.TWAL.words(l, a.t)).join(', ') }) : a); return A.length ? tbl(A.slice(0, 8), a => `<tr><td>${window.TWAL && !BY[a.t] ? `<b>${esc(window.TWAL.nm(a.t))}</b>` : tl(a.t)}</td><td>${esc(a.msg || a.kind || '')}</td><td class="n">${a.unread ? '<span class="tz-side bull">New</span>' : ''}</td></tr>`) : '<p class="muted" style="margin:0">Set alerts from any stock page\'s Report Card.</p>'; },
    lg: () => { const F = window.TWFI; if (!F || !F.ACT) return '<p class="muted" style="margin:0">Loading…</p>'; return tbl(Object.values(F.ACT).filter(o => o.buy.length).sort((a, b) => b.buy.length - a.buy.length).slice(0, 8), o => `<tr><td>${tl(o.t)}</td><td class="muted">${o.buy.length} legend${o.buy.length === 1 ? '' : 's'} bought</td><td class="n"><a href="#/investors/stock/${esc(o.t)}">Who</a></td></tr>`); },
    sg: () => { const T = window.TWT; if (!T || !T.sigAll) return '<p class="muted" style="margin:0">Loading…</p>'; return tbl(T.sigAll().filter(x => x.L.length), x => `<tr><td><b>${esc(x.n || x.k)}</b></td><td>${x.L.slice(0, 6).map(r => tl(r.t || r.s && r.s.t || r)).join(' ')}</td></tr>`); },
    or: () => { const O = rdO().filter(o => o.st === 'open'); return O.length ? tbl(O, o => `<tr><td>${tl(o.t)}</td><td>${o.side === 'buy' ? 'Buy' : 'Sell'} ${o.type}</td><td class="n">${o.q} @ ${usd(o.px)}</td></tr>`) : '<p class="muted" style="margin:0"><a href="#/orders">Place a limit or stop order</a></p>'; }
  };
  app.innerHTML = head('My Dashboard', 'Your own home base. Choose the panels you want; your choice is saved, and syncs when you are logged in.') + wrap(`
    <div class="tz-ch" id="tz-dc">${WID.map(w => `<button data-w="${w[0]}" class="${on.includes(w[0]) ? 'on' : ''}">${w[1]}</button>`).join('')}</div>
    <div class="tz-g" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));align-items:start">${WID.filter(w => on.includes(w[0])).map(w => { let h; try { h = R[w[0]](); } catch (e) { h = '<p class="muted" style="margin:0">Not available right now.</p>'; } return card(w[1], '', h); }).join('')}</div>`);
  document.title = 'My Dashboard — Tickerwise';
  $$('[data-w]').forEach(b => b.onclick = () => { const k = b.dataset.w, o = jget('tw_dash', ['wl', 'mv', 'er', 'pp', 'lg']); jset('tw_dash', o.includes(k) ? o.filter(x => x !== k) : o.concat([k])); dash(); });
}

/* ============ BROKER COMPARISON ============ */
const BRK = [
  ['Charles Schwab', '$0', '$0.65', 'No', 'Yes', 'Full service, branches, thinkorswim', 'https://www.schwab.com/pricing'],
  ['Fidelity', '$0', '$0.65', 'Yes', 'Yes', 'Strong research, fractional shares, no-fee index funds', 'https://www.fidelity.com/trading/commissions-margin-rates'],
  ['Interactive Brokers', '$0 (Lite)', 'up to $0.65', 'Yes', 'Yes', 'Global markets, lowest margin rates', 'https://www.interactivebrokers.com/en/pricing/commissions-home.php'],
  ['Robinhood', '$0', '$0', 'Yes', 'Yes', 'Simple app, 24-hour trading on many stocks', 'https://robinhood.com/us/en/support/articles/robinhood-fee-schedule/'],
  ['Webull', '$0', '$0', 'Yes', 'Yes', 'Charting tools, extended hours', 'https://www.webull.com/pricing'],
  ['E*TRADE (Morgan Stanley)', '$0', '$0.65 ($0.50 active)', 'No', 'Yes', 'Power E*TRADE platform', 'https://us.etrade.com/what-we-offer/pricing-and-rates'],
  ['Vanguard', '$0', '$1 (free for top tiers)', 'ETFs only', 'Limited', 'Best for long-term index investing', 'https://investor.vanguard.com/investor-resources-education/understanding-investment-types/commissions-and-fees'],
  ['Public', '$0', '$0 (with rebates)', 'Yes', 'Yes', 'Social features, bonds and treasuries', 'https://public.com/disclosures/fee-schedule'],
  ['SoFi Invest', '$0', '$0', 'Yes', 'Yes', 'Banking and investing in one app', 'https://www.sofi.com/invest/'],
  ['Merrill Edge', '$0', '$0.65', 'No', 'Yes', 'Bank of America rewards tie-in', 'https://www.merrilledge.com/pricing']];
function brokers() {
  app.innerHTML = head('Broker Comparison', 'Where to open a real account once you are ready. Fees for U.S. online stock and ETF trades.') + wrap(`
    ${card('Fees at a Glance', 'from each broker\'s public price page', `<div class="tz-sc"><table class="tz-t"><tr><th>Broker</th><th class="n">Stock / ETF trades</th><th class="n">Options per contract</th><th class="n tz-hm">Fractional shares</th><th class="n tz-hm">Options</th><th class="tz-hm">Best for</th><th></th></tr>${BRK.map(b => `<tr><td><b>${b[0]}</b></td><td class="n">${b[1]}</td><td class="n">${b[2]}</td><td class="n tz-hm">${b[3]}</td><td class="n tz-hm">${b[4]}</td><td class="tz-hm muted" style="font-size:13px">${b[5]}</td><td class="n"><a href="${b[6]}" target="_blank" rel="noopener nofollow">Fees ↗</a></td></tr>`).join('')}</table></div><p class="muted" style="margin:10px 0 0;font-size:12.5px">Fees change often. Always confirm on the broker's own page before opening an account. Tickerwise is not paid by any broker listed here.</p>`)}
    ${lock('Link your broker account to import real holdings', 'requires the upgraded plan.')}`);
  document.title = 'Broker Comparison — Tickerwise';
}

/* ============ FAIR VALUE CALCULATORS ============ */
/* January 1st, 2027 (Zev: "build all these calculators"). One stock box on top, six calculators underneath, all pre-filled from our data and all editable:
   Earnings Model, Forward P/E Path, Reverse Calculator, Revenue Model, Cash Flow (DCF), Dividends.
   Fix: the old growth box used the latest revenue jump (Applied Materials 53%, Nvidia 103%) as five years of earnings growth. Growth now comes from
   analysts' next-year earnings step (forward P/E ÷ 2-year forward P/E) for years 1 and 2, and half of that (kept between 3% and 15%) for years 3 to 5.
   January 1st, 2027, later (Zev: "I don't believe in growth that looks like this"): years 1 and 2 are analysts' EPS estimates in dollars (next 12 months
   from the forward P/E, year 2 from the 2-year forward P/E), never a growth rate applied twice. Years 3, 4 and 5 are the user's, each its own box,
   starting cautiously. Every column says where its number comes from.
   Pop-ups use the class fv-pop (not "-tip") so the site's percent colouring leaves them alone; their text sits in <small> so Title Case leaves it alone. */
let FVDIV = null, FVTAB = 'earn';
const fvDivs = () => FVDIV ? Promise.resolve(FVDIV) : fetch((window.TW_BASE || 'https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/') + 'divs.json?h=' + Math.floor(Date.now() / 36e5)).then(r => r.ok ? r.json() : null).then(j => (FVDIV = j)).catch(() => null);
function fairvalue(t0) {
  const t = (t0 || 'NVDA').toUpperCase(), T0 = BY[t] ? t : 'NVDA';
  if (!$('#fv-css')) { const c = document.createElement('style'); c.id = 'fv-css'; c.textContent = `.fv-l{position:relative}.fv-i{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;margin-left:3px;border-radius:50%;background:#E8EEFA;color:#2F6BFF;font:italic 700 10.5px Georgia,serif;vertical-align:1px;cursor:help}.fv-i:after{content:'i'}.fv-pop{display:none;position:absolute;left:0;bottom:calc(100% + 8px);z-index:50;width:max(100%,300px);max-width:calc(100vw - 32px);box-sizing:border-box;background:#0B1B3F;color:#fff;border-radius:12px;padding:11px 13px;font:400 13px/1.5 Inter,sans-serif;text-transform:none;letter-spacing:0;box-shadow:0 14px 30px -8px rgba(11,27,63,.45);pointer-events:none}.fv-pop small{font:inherit}.fv-pop b{color:#fff;font-weight:700}.fv-pop:after{content:'';position:absolute;left:22px;top:100%;border:7px solid transparent;border-top-color:#0B1B3F}.fv-f .fv-l.rt .fv-pop{left:auto;right:0}.fv-f .fv-l.rt .fv-pop:after{left:auto;right:22px}@media(hover:hover){.fv-l:hover .fv-pop{display:block}}@media(max-width:700px){.fv-pop{position:static;width:auto;margin-top:6px;background:#EEF4FF;color:#0B1B3F;box-shadow:none}.fv-pop b{color:#0B1B3F}.fv-pop:after{display:none}.fv-l:focus-within .fv-pop{display:block}}@media(min-width:701px){.fv-l:focus-within .fv-pop{display:block}.fv-l:focus-within:not(:hover) .fv-pop{display:none}}
.fv-tabs{display:flex;gap:8px;flex-wrap:wrap}.fv-tabs button{border:1.5px solid var(--line);background:#fff;border-radius:999px;padding:9px 15px;font:700 14px Inter,sans-serif;color:#0B1B3F;cursor:pointer}.fv-tabs button.on{background:#0B1B3F;color:#fff;border-color:#0B1B3F}.fv-tabs button span{font-weight:500;opacity:.7;margin-left:6px}
.fv-src{margin:12px 0 0;font-size:13px;color:#51607A;background:#F6F8FC;border-radius:10px;padding:10px 12px;line-height:1.5}.fv-src b{color:#0B1B3F}.fv-lead{margin:0 0 14px;color:var(--mut);font-size:14.5px;max-width:860px}.fv-sum{display:flex;flex-wrap:wrap;gap:8px 22px;margin-top:12px;font-size:14px;color:var(--mut)}.fv-sum b{color:#0B1B3F}
.fv-tw{overflow-x:auto;margin-top:14px}.fv-t{width:100%;border-collapse:collapse;font-size:14px;min-width:520px}.fv-t th,.fv-t td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}.fv-t th:first-child,.fv-t td:first-child{text-align:left}.fv-t th{font-size:12px;color:var(--mut);font-weight:700}.fv-t tr.hl td{background:#F3F7FF;font-weight:700}.fv-t .src{font-size:11.5px;font-weight:700;border-radius:999px;padding:2px 8px}.fv-t .src.a{background:#E1F5EC;color:#05603A}.fv-t .src.p{background:#EEF1F6;color:#51607A}
.fv-bars{display:flex;align-items:flex-end;gap:12px;height:170px;margin-top:16px;padding:0 4px;border-bottom:1.5px solid var(--line)}.fv-bars>div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;min-width:0}.fv-bars i{display:block;width:100%;max-width:70px;border-radius:10px 10px 0 0;background:#2F6BFF}.fv-bars i.p{background:repeating-linear-gradient(45deg,#9DB7FF,#9DB7FF 6px,#B9CCFF 6px,#B9CCFF 12px)}.fv-bars b{font:800 16px 'Space Grotesk',sans-serif;margin-bottom:4px}.fv-bl{display:flex;gap:12px;padding:6px 4px 0}.fv-bl span{flex:1;text-align:center;font-size:12px;color:var(--mut);font-weight:600;min-width:0}
.fv-big{font:800 22px/1.35 'Space Grotesk',sans-serif;color:#0B1B3F;margin:4px 0 0}.fv-ck{display:flex!important;flex-direction:row!important;align-items:center;gap:8px;font-size:14px!important;color:#0B1B3F!important;align-self:flex-end;min-height:44px}.fv-ck input{width:18px;height:18px}
@media(max-width:620px){.fv-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px}.fv-tabs button{padding:9px 8px;font-size:13px;border-radius:12px}.fv-tabs button span{display:none}.fv-bars{height:130px;gap:6px}.fv-bars b{font-size:13px}.fv-bl{gap:6px}.fv-bl span{font-size:10.5px}.fv-big{font-size:18px}}`; document.head.appendChild(c); }
  const TABS = [['earn', 'Earnings Model', 'most stocks'], ['path', 'Forward P/E Path', 'years 1 to 5'], ['rev', 'Reverse', 'what the price assumes'], ['sales', 'Revenue Model', 'young or low-profit companies'], ['dcf', 'Cash Flow (DCF)', 'free cash flow'], ['div', 'Dividends', 'income stocks']];
  const pop = id => `<span class="fv-pop" id="fv-p-${id}"></span>`, L = (name, label, step, id, extra) => `<label class="fv-l${extra || ''}"><span>${label} <i class="fv-i" aria-hidden="true"></i></span><input name="${name}" type="number" step="${step}" inputmode="decimal">${pop(id || name)}</label>`;
  app.innerHTML = head('Fair Value Calculators', 'Six simple ways investors value a stock. Everything is filled in from our data for the stock you pick; change any number to test your own view.') + wrap(`
    ${card('Pick A Stock', 'type a ticker or a company name', `<form class="tz-f" id="fv-pick" onsubmit="return false"><label style="flex:1 1 280px">Stock<input id="tz-fq" data-twpick placeholder="Type a ticker or a company name" autocomplete="off"></label></form><div class="fv-sum" id="fv-sum"></div>`)}
    <div class="fv-tabs" role="tablist" aria-label="Calculator">${TABS.map(x => `<button type="button" role="tab" data-fv="${x[0]}">${x[1]}<span>${x[2]}</span></button>`).join('')}</div>
    <div data-fvp="earn">${card('Earnings Model', 'pre-filled from our data; change anything', `<p class="fv-lead">Start from analysts' earnings estimates for the next two years, add your own growth for years 3 to 5, put a P/E on year 5, and discount back to today at the return you want.</p><form class="tz-f fv-f" id="tz-ff" onsubmit="return false"><input type="hidden" name="t" value="${T0}">${L('eps', 'EPS Year 1 $', '0.01')}${L('e2', 'EPS Year 2 $', '0.01')}${L('g3', 'Growth Year 3 %', '0.5')}${L('g4', 'Growth Year 4 %', '0.5')}${L('g5', 'Growth Year 5 %', '0.5')}${L('pe', 'P/E In 5 Years', '0.5')}${L('r', 'Required Return %', '0.5', 'r', ' rt')}</form><p class="fv-src" id="fv-src"></p><div class="tz-k" id="tz-fo" style="margin-top:14px"></div><div class="fv-tw" id="fv-et"></div><p class="muted" style="margin:12px 0 0;font-size:12.5px">Educational model only, not a price target.</p>`)}</div>
    <div data-fvp="path" hidden>${card('Forward P/E Path', 'at today\'s price', `<p class="fv-lead">What you pay today for each year's earnings. A falling bar means the stock gets cheaper every year that earnings grow, if the price stays where it is.</p><form class="tz-f fv-f" id="fv-fp" onsubmit="return false">${L('e2', 'EPS Year 2 $', '0.01', 'pe2')}${L('g3', 'Growth Year 3 %', '0.5', 'pg3')}${L('g4', 'Growth Year 4 %', '0.5', 'pg4')}${L('g5', 'Growth Year 5 %', '0.5', 'pg5', ' rt')}</form><div id="fv-po"></div>`)}</div>
    <div data-fvp="rev" hidden>${card('Reverse Calculator', 'what today\'s price assumes', `<p class="fv-lead">Instead of guessing a fair value, start from today's price and work out the earnings growth it needs to give you your required return.</p><form class="tz-f fv-f" id="fv-fr" onsubmit="return false">${L('eps', 'EPS Year 1 $', '0.01', 'reps')}${L('pe', 'P/E In 5 Years', '0.5', 'rpe')}${L('r', 'Required Return %', '0.5', 'rr', ' rt')}</form><div id="fv-ro"></div>`)}</div>
    <div data-fvp="sales" hidden>${card('Revenue Model', 'for companies with little or no profit yet', `<p class="fv-lead">Grow sales, choose the profit margin the company reaches in five years, put a P/E on that profit, allow for new shares, and discount back to today.</p><form class="tz-f fv-f" id="fv-fs" onsubmit="return false">${L('rv', 'Revenue Last 12 Months $B', '0.01')}${L('rg', 'Revenue Growth Per Year %', '0.5')}${L('m5', 'Profit Margin In 5 Years %', '0.5')}${L('spe', 'P/E In 5 Years', '0.5')}${L('dil', 'New Shares Per Year %', '0.5')}${L('sr', 'Required Return %', '0.5', 'sr', ' rt')}</form><div class="tz-k" id="fv-so" style="margin-top:14px"></div>`)}</div>
    <div data-fvp="dcf" hidden>${card('Cash Flow (DCF)', 'discounted free cash flow', `<p class="fv-lead">A company is worth the cash it will hand back over its life. Grow today's free cash flow for five years, let it grow slowly after that, and bring it all back to today.</p><form class="tz-f fv-f" id="fv-fd" onsubmit="return false">${L('fcf', 'Free Cash Flow Last 12 Months $B', '0.01')}${L('fg', 'Growth Years 1–5 %', '0.5')}${L('tg', 'Growth After Year 5 %', '0.25')}${L('dr', 'Discount Rate %', '0.25', 'dr', ' rt')}</form><div class="tz-k" id="fv-do" style="margin-top:14px"></div><p class="muted" style="margin:12px 0 0;font-size:12.5px" id="fv-dn"></p>`)}</div>
    <div data-fvp="div" hidden>${card('Dividends', 'what a position pays you over time', `<p class="fv-lead">See how the yearly income grows when the company raises its dividend, and what reinvesting it does.</p><form class="tz-f fv-f" id="fv-fv" onsubmit="return false">${L('amt', 'Amount Invested $', '100')}${L('yl', 'Dividend Yield %', '0.05')}${L('dg', 'Dividend Growth Per Year %', '0.5')}${L('pg', 'Price Growth Per Year %', '0.5')}${L('yr', 'Years', '1', 'yr', ' rt')}<label class="fv-ck"><input type="checkbox" name="re" checked> Reinvest dividends</label></form><div class="tz-k" id="fv-vo" style="margin-top:14px"></div><div class="fv-tw" id="fv-vt"></div>`)}</div>`);
  document.title = 'Fair Value Calculators — Tickerwise';
  const f = $('#tz-ff'), S = {}, F = [...$$('form.fv-f')], q = $('#tz-fq');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r1 = v => Math.round(v * 2) / 2, n1 = v => (+v).toLocaleString('en-US', { maximumFractionDigits: 1 }), bn = v => !nz(v) ? '—' : (v < 0 ? '−$' : '$') + (Math.abs(v) >= 1000 ? (Math.abs(v) / 1000).toFixed(2) + 'T' : Math.abs(v).toFixed(2) + 'B');
  const put = (k, v) => { S[k] = v; F.forEach(fm => { const i = fm.elements[k]; if (i && i.type !== 'hidden' && document.activeElement !== i) i.value = v == null || v === '' ? '' : v; }); };
  const P = (id, h) => { const e = $('#fv-p-' + id); if (e) e.innerHTML = '<small>' + h + '</small>'; };
  let C = {};
  /* ---- the stock: every default and every pop-up ---- */
  const fill = () => { const x = f.t.value, s = BY[x] || {}, l = last(x), px = l ? l.c : null, v = s.val || {}, fpe = v.fpe, fpe2 = v.fpe2, pe = v.pe, mg = s.mg || {}, ex = (s.earn || {}).x || {}, cap = (window.TWX && TWX.cap) ? TWX.cap(x) : null;
    const a1 = fpe > 0 && fpe2 > 0 ? (fpe / fpe2 - 1) * 100 : null, e1 = px && fpe > 0 ? px / fpe : null, e2 = px && fpe2 > 0 ? px / fpe2 : e1 ? e1 * 1.08 : null, g3 = a1 != null ? clamp(r1(a1 / 2), 3, 15) : 8, g4 = clamp(g3 - 2, 3, 15), g5 = clamp(g4 - 2, 3, 15), g1 = a1 != null ? a1 : 8, g2 = g3;
    const rq = (s.fq || []).filter(z => z.k === 'A' && nz(z.rev)).slice(-4), revB = rq.length === 4 ? rq.reduce((p, z) => p + z.rev, 0) / 1000 : null;
    const irv = nz(ex.ir) ? ex.ir : nz(s.rg) ? s.rg : null, rgD = irv != null ? (clamp(irv, 0, 40) + 5) / 2 : 8, prof = nz(mg.net) && mg.net > 0;
    const fcfB = revB != null ? revB * ((nz(mg.fcf) ? mg.fcf : nz(mg.net) ? mg.net : 0) / 100) : null;
    C = { x, px, fpe, fpe2, pe, a1, g1, e2d: e2 ? +e2.toFixed(2) : null, g3d: g3, revB, irv, mg, prof, cap, sh: cap && px ? cap / px : null, fcfB };
    put('eps', px && fpe > 0 ? +(px / fpe).toFixed(2) : ''); put('e2', e2 ? +e2.toFixed(2) : ''); put('g3', g3); put('g4', g4); put('g5', g5); put('pe', fpe > 0 ? Math.round(clamp(fpe * .8, 12, 35)) : 20); put('r', 10);
    put('rv', revB != null ? +revB.toFixed(2) : ''); put('rg', r1(rgD)); put('m5', prof ? Math.round(mg.net) : 10); put('spe', fpe > 0 ? Math.round(clamp(fpe * .8, 12, 35)) : 20); put('dil', prof ? 0 : 3); put('sr', 10);
    put('fcf', fcfB != null ? +fcfB.toFixed(2) : ''); put('fg', r1(clamp((g1 + g3) / 2, 0, 20))); put('tg', 2.5); put('dr', 9);
    put('amt', 10000); put('yr', 10);
    const nm = esc(x);
    P('eps', `<b>EPS year 1:</b> the profit per share analysts expect ${nm} to earn over the next 12 months. ${px && fpe > 0 ? `It comes from the forward P/E: ${usd(px)} ÷ ${n1(fpe)} = <b>${usd(px / fpe)}</b>.` : 'We have no analyst estimate for this stock, so type a number yourself.'} Source: analysts' consensus estimate.`);
    P('e2', `<b>EPS year 2:</b> the profit per share analysts expect for the year after. ${fpe2 > 0 ? `It comes from the 2-year forward P/E: ${usd(px)} ÷ ${n1(fpe2)} = <b>${usd(px / fpe2)}</b>, which is ${n1(Math.abs(a1))}% ${a1 < 0 ? 'less' : 'more'} than year 1. Source: analysts' consensus estimate.` : `We don't show an analyst figure for year 2 on this stock because its estimates don't match the same kind of earnings as year 1, so we start 8% above year 1. Change it to your own number.`}`);
    const G3 = `<b>Growth years 3 to 5:</b> analysts rarely publish estimates this far out, so these three are yours. ${a1 != null ? `We start year 3 at half of the analysts' year-2 growth (${n1(a1)}% ÷ 2), kept between 3% and 15%, and take 2 points off each year after,` : 'We start at 8%, then take 2 points off each year,'} because growth usually slows as a company gets bigger. Most big companies grow 5% to 15% a year.`;
    P('g3', G3); P('g4', G3); P('g5', G3); P('pg3', G3); P('pg4', G3); P('pg5', G3);
    P('pe', `<b>P/E in 5 years:</b> the price investors will pay for each $1 of profit five years from now. ${fpe > 0 ? `We start at 80% of today's forward P/E (${n1(fpe)}), kept between 12 and 35,` : 'We start at 20,'} because fast growers usually get cheaper multiples as they mature. A lower P/E here is the safer guess.`);
    const RR = `<b>Required return:</b> the yearly return you want for taking the risk of owning this stock. We shrink the price in five years back to today at this rate. 10% is close to the stock market's long-run average; use 12% to 15% for riskier stocks and 7% to 8% for steady ones. The higher this number, the lower the fair value.`;
    P('r', RR); P('rr', RR); P('sr', RR);
    P('reps', $('#fv-p-eps').innerHTML.replace(/^<small>|<\/small>$/g, '')); P('rpe', $('#fv-p-pe').innerHTML.replace(/^<small>|<\/small>$/g, ''));
    P('pe2', $('#fv-p-e2').innerHTML.replace(/^<small>|<\/small>$/g, ''));
    P('rv', `<b>Revenue last 12 months:</b> total sales over the last four reported quarters, in billions of dollars. ${revB != null ? `For ${nm}: <b>${bn(revB)}</b>.` : 'We don\'t have four quarters of sales for this stock, so type a number yourself.'}`);
    P('rg', `<b>Revenue growth per year:</b> the average yearly sales growth over the next five years. ${irv != null ? `Analysts expect ${nm}'s sales to grow about <b>${n1(irv)}%</b> next quarter versus a year ago. We assume that ${irv > 40 ? '(counted as 40%) ' : ''}fades to 5% by year five, which averages <b>${n1(rgD)}%</b> a year.` : 'We have no sales estimate for this stock, so we start at 8%.'}`);
    P('m5', `<b>Profit margin in 5 years:</b> how many cents of each sales dollar become profit once the company is grown up. ${prof ? `${nm} keeps about <b>${n1(mg.net)}%</b> today.` : `${nm} is not profitable today, so we start at 10%.`} Software leaders reach 25% to 35%; most companies sit between 5% and 15%.`);
    P('spe', `<b>P/E in 5 years:</b> the price for each $1 of profit in year five. Same starting point as the Earnings Model.`);
    P('dil', `<b>New shares per year:</b> companies that lose money often sell new shares or pay staff in stock, so each share owns a smaller slice. ${prof ? 'We start at 0% because the company is profitable.' : 'We start at 3% a year because the company is not profitable yet.'} Use a negative number for companies that buy back shares.`);
    P('fcf', `<b>Free cash flow:</b> the cash left after running the business and paying for new equipment, in billions of dollars. ${fcfB != null ? `For ${nm} we estimate <b>${bn(fcfB)}</b>: sales of ${bn(revB)} × a free cash flow margin of ${n1(nz(mg.fcf) ? mg.fcf : mg.net)}%.` : 'We can\'t estimate it for this stock, so type a number yourself.'}`);
    P('fg', `<b>Growth years 1–5:</b> how fast free cash flow grows each year for five years. We start at the average of the analysts' year-2 earnings growth and your year-3 growth, kept between 0% and 20%.`);
    P('tg', `<b>Growth after year 5:</b> the slow, forever growth after year five. Keep it at or below the economy's long-run growth, about 2% to 3%. It must be lower than the discount rate.`);
    P('dr', `<b>Discount rate:</b> the yearly return you need, used to bring future cash back to today. 8% to 10% is common for large companies; use more for riskier ones. A small change here moves the answer a lot.`);
    P('amt', `<b>Amount invested:</b> how much money you put in today.`); P('yr', `<b>Years:</b> how long you hold the stock.`);
    P('pg', `<b>Price growth per year:</b> how fast the share price rises. We start at the same rate as the dividend growth, since over long periods the two tend to move together.`);
    sum(); divFill(); calcAll(); };
  const divFill = () => { const x = C.x; put('yl', ''); put('dg', ''); put('pg', 6); P('yl', `<b>Dividend yield:</b> the yearly dividend ÷ today's price. Loading ${esc(x)}'s dividends…`); P('dg', `<b>Dividend growth:</b> how fast the company raises its dividend each year.`);
    fvDivs().then(D => { if (C.x !== x) return; const e = D && D.T && D.T[x], px = C.px; let yl = 0, dg = 0, note = '';
      if (e && px) { const an = e[1], H = String(e[2] || '').split(',').map(z => z.split(':')).filter(z => z.length >= 2 && z[1] !== '').map(z => [z[0], +z[1]]) /* some rows carry a third field, the pay date */; yl = an / px * 100;
        const by = d => { const s = H.filter(h => h[0] > d[0] && h[0] <= d[1]).reduce((p, h) => p + h[1], 0); return s; }, now = new Date(), ymd = y => String(y % 100).padStart(2, '0') + String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0');
        const yN = now.getFullYear(), s0 = by([ymd(yN - 1), ymd(yN)]), s5 = by([ymd(yN - 6), ymd(yN - 5)]); if (s0 > 0 && s5 > 0) { dg = (Math.pow(s0 / s5, 1 / 5) - 1) * 100; note = `Over the last five years ${esc(x)} raised its dividend by about <b>${n1(dg)}%</b> a year.`; } else note = `${esc(x)} hasn't paid dividends for five full years, so we start at 0%.`;
        P('yl', `<b>Dividend yield:</b> the yearly dividend ÷ today's price. ${esc(x)} pays about ${usd(an)} a share a year, which is <b>${n1(yl)}%</b> of ${usd(px)}.`); }
      else P('yl', `<b>Dividend yield:</b> the yearly dividend ÷ today's price. ${esc(x)} doesn't pay a dividend, so this starts at 0%. Type a yield to try the calculator anyway.`);
      P('dg', `<b>Dividend growth:</b> how fast the company raises its dividend each year. ${note || 'No history to go on, so we start at 0%.'}`);
      put('yl', +yl.toFixed(2)); put('dg', r1(clamp(dg, -10, 20))); put('pg', r1(clamp(dg || 6, 0, 15))); calcDiv(); }); };
  const sum = () => { const s = BY[C.x] || {}; $('#fv-sum').innerHTML = `<span>Last close <b>${usd(C.px)}</b></span><span>P/E <b>${C.pe > 0 ? n1(C.pe) : '—'}</b></span><span>Forward P/E <b>${C.fpe > 0 ? n1(C.fpe) : '—'}</b></span><span>2-Year Forward P/E <b>${C.fpe2 > 0 ? n1(C.fpe2) : '—'}</b></span><span>Net margin <b>${nz((s.mg || {}).net) ? n1(s.mg.net) + '%' : '—'}</b></span><span>Market cap <b>${C.cap ? TWX.capFmt(C.cap) : '—'}</b></span>`; };
  /* ---- the calculators ---- */
  /* five years of EPS: year 1 and 2 from analysts (or the user's change), years 3 to 5 grown by the user's three rates */
  const eps5 = () => { const E = [+S.eps, +S.e2]; [S.g3, S.g4, S.g5].forEach(g => E.push(E[E.length - 1] * (1 + (+g || 0) / 100))); return E; };
  const SRC = i => i === 0 ? (C.fpe > 0 && Math.abs(+S.eps - +(C.px / C.fpe).toFixed(2)) < .006 ? ['a', 'Analysts'] : ['u', 'Your number']) : i === 1 ? (C.fpe2 > 0 && Math.abs(+S.e2 - C.e2d) < .006 ? ['a', 'Analysts'] : ['u', Math.abs(+S.e2 - C.e2d) < .006 ? 'Our guess' : 'Your number']) : ['p', 'Your growth'];
  const srcLine = () => { const a = SRC(0)[0] === 'a', b = SRC(1)[0] === 'a'; $('#fv-src').innerHTML = `<b>Where these numbers come from.</b> ${a && b ? 'Years 1 and 2 are analysts’ consensus EPS estimates' : a ? 'Year 1 is the analysts’ consensus EPS estimate' : 'You changed the analysts’ estimates'}${a ? ' (year 1 is the next 12 months, from the forward P/E' + (b ? '; year 2 is the year after, from the 2-year forward P/E' : '') + ')' : ''}. Years 3 to 5 grow by the rates you choose. The P/E in 5 years and the required return are your assumptions too.`; };
  const LAB = ['Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5'], badge = i => { const z = SRC(i); return `<span class="src ${z[0] === 'a' ? 'a' : 'p'}">${z[1]}</span>`; };
  const calcEarn = () => { const eps = +S.eps, pe = +S.pe, r = +S.r / 100, px = C.px; srcLine(); if (!(eps > 0) || !(+S.e2 > 0) || !px) { $('#tz-fo').innerHTML = '<div><span>Result</span><b style="font-size:15px">Needs positive earnings</b></div>'; $('#fv-et').innerHTML = ''; window.TWFV = null; return; }
    const E = eps5(), e5 = E[4], p5 = e5 * pe, fv = p5 / Math.pow(1 + r, 5), up = (fv / px - 1) * 100; window.TWFV = { fv, e2: +S.e2, g3: +S.g3, g4: +S.g4, g5: +S.g5 };
    $('#tz-fo').innerHTML = `<div><span>Last close</span><b>${usd(px)}</b></div><div><span>EPS in year 5</span><b>${usd(e5)}</b></div><div><span>Price in 5 years</span><b>${usd(p5, 0)}</b></div><div><span>Fair value today</span><b>${usd(fv)}</b></div><div><span>Upside / downside</span><b class="${gcol(up)}">${pct(up)}</b></div>`;
    $('#fv-et').innerHTML = `<table class="fv-t"><tr><th></th>${LAB.map((x, i) => `<th>${x}${i ? '' : ' (Next 12 Months)'}</th>`).join('')}</tr><tr><td>EPS</td>${E.map(e => `<td>${usd(e)}</td>`).join('')}</tr><tr><td>Growth</td><td>—</td>${E.slice(1).map((e, i) => `<td>${pct((e / E[i] - 1) * 100)}</td>`).join('')}</tr><tr><td>Source</td>${E.map((_, i) => `<td>${badge(i)}</td>`).join('')}</tr></table>`; };
  const calcPath = () => { const px = C.px, o = $('#fv-po'), E = eps5(); if (!(E[0] > 0) || !(E[1] > 0) || !px) { o.innerHTML = '<p class="muted" style="margin:0">Needs positive earnings.</p>'; return; }
    const PE = E.map(e => px / e), mx = Math.max(...PE);
    o.innerHTML = `<div class="fv-bars">${PE.map((p, i) => `<div><b>${n1(p)}</b><i class="${SRC(i)[0] === 'a' ? '' : 'p'}" style="height:${Math.max(4, p / mx * 82)}%"></i></div>`).join('')}</div><div class="fv-bl">${LAB.map(x => `<span>${x}</span>`).join('')}</div>
      <div class="fv-tw"><table class="fv-t"><tr><th>Year</th><th>EPS</th><th>P/E at ${usd(px)}</th><th>Source</th></tr>${E.map((e, i) => `<tr><td>${LAB[i]}${i ? '' : ' (Next 12 Months)'}</td><td>${usd(e)}</td><td>${n1(PE[i])}</td><td>${badge(i)}</td></tr>`).join('')}</table></div>
      <p class="muted" style="margin:12px 0 0;font-size:12.5px">Solid bars use analysts' consensus estimates; striped bars use your numbers. Analysts rarely publish estimates past two years, so years 3 to 5 are projections, not forecasts.</p>`; };
  const calcRev = () => { const eps = +S.eps, pe = +S.pe, r = +S.r / 100, px = C.px, o = $('#fv-ro'); if (!(eps > 0) || !(pe > 0) || !px) { o.innerHTML = '<p class="muted" style="margin:0">Needs positive earnings and a P/E.</p>'; return; }
    const ig = p => (Math.pow(px * Math.pow(1 + r, 5) / (eps * p), 1 / 5) - 1) * 100, g = ig(pe), a = C.a1;
    o.innerHTML = `<p class="fv-big">At ${usd(px)}, ${esc(C.x)} needs earnings to grow <span class="${gcol(g)}">${pct(g)}</span> a year for five years to return ${n1(S.r)}% a year, if it ends at a P/E of ${n1(pe)}.</p>
      <p style="margin:10px 0 0;font-size:14.5px">${a != null ? `Analysts expect earnings to grow about <b>${n1(a)}%</b> from year 1 to year 2. ${g <= a ? 'So the price asks for less growth than analysts expect.' : 'So the price asks for more growth than analysts expect.'}` : 'We have no two-year analyst estimate to compare with.'}</p>
      <div class="fv-tw"><table class="fv-t"><tr><th>If the P/E in 5 years is</th>${[10, 15, 20, 25, 30, 35].map(p => `<th>${p}</th>`).join('')}</tr><tr><td>Growth needed per year</td>${[10, 15, 20, 25, 30, 35].map(p => `<td class="${gcol(ig(p))}">${pct(ig(p))}</td>`).join('')}</tr></table></div>`; };
  const calcSales = () => { const rv = +S.rv * 1e9, g = +S.rg / 100, m = +S.m5 / 100, pe = +S.spe, dl = +S.dil / 100, r = +S.sr / 100, px = C.px, sh = C.sh, o = $('#fv-so'); if (!(rv > 0) || !px || !sh) { o.innerHTML = '<div><span>Result</span><b style="font-size:15px">Needs sales and a share count</b></div>'; return; }
    const r5 = rv * Math.pow(1 + g, 5), ni = r5 * m, s5 = sh * Math.pow(1 + dl, 5), e5 = ni / s5, p5 = e5 * pe, fv = p5 / Math.pow(1 + r, 5), up = (fv / px - 1) * 100;
    o.innerHTML = `<div><span>Revenue in 5 years</span><b>${bn(r5 / 1e9)}</b></div><div><span>Profit in 5 years</span><b>${bn(ni / 1e9)}</b></div><div><span>EPS in 5 years</span><b>${usd(e5)}</b></div><div><span>Fair value today</span><b>${usd(fv)}</b></div><div><span>Upside / downside</span><b class="${gcol(up)}">${pct(up)}</b></div>`; };
  const calcDcf = () => { const c0 = +S.fcf * 1e9, g = +S.fg / 100, tg = +S.tg / 100, dr = +S.dr / 100, px = C.px, sh = C.sh, o = $('#fv-do'); $('#fv-dn').textContent = 'Educational model only. It leaves out the company\'s cash and debt, which can move the answer up or down.';
    if (!(c0 > 0) || !px || !sh) { o.innerHTML = '<div><span>Result</span><b style="font-size:15px">Needs positive free cash flow</b></div>'; return; } if (!(dr > tg)) { o.innerHTML = '<div><span>Result</span><b style="font-size:15px">The discount rate must be higher than growth after year 5</b></div>'; return; }
    let pv = 0, c = c0; for (let y = 1; y <= 5; y++) { c *= 1 + g; pv += c / Math.pow(1 + dr, y); } const tv = c * (1 + tg) / (dr - tg) / Math.pow(1 + dr, 5), tot = pv + tv, fv = tot / sh, up = (fv / px - 1) * 100;
    o.innerHTML = `<div><span>Cash flow in year 5</span><b>${bn(c / 1e9)}</b></div><div><span>Value of all cash flow</span><b>${bn(tot / 1e9)}</b></div><div><span>From after year 5</span><b>${Math.round(tv / tot * 100)}%</b></div><div><span>Fair value today</span><b>${usd(fv)}</b></div><div><span>Upside / downside</span><b class="${gcol(up)}">${pct(up)}</b></div>`; };
  const calcDiv = () => { const amt = +S.amt, yl = +S.yl / 100, dg = +S.dg / 100, pg = +S.pg / 100, yrs = clamp(Math.round(+S.yr || 10), 1, 40), re = ($('#fv-fv').elements.re || {}).checked, px = C.px, o = $('#fv-vo'); if (!(amt > 0) || !px) { o.innerHTML = ''; $('#fv-vt').innerHTML = ''; return; }
    let n = amt / px, tot = 0; const D0 = yl * px, R = [];
    for (let y = 1; y <= yrs; y++) { const d = D0 * Math.pow(1 + dg, y), p = px * Math.pow(1 + pg, y), inc = n * d; tot += inc; if (re) n += inc / p; R.push([y, inc, n * p]); }
    const lastR = R[R.length - 1], yoc = D0 * Math.pow(1 + dg, yrs) / px * 100;
    o.innerHTML = `<div><span>Income in year 1</span><b>${usd(R[0][1], 0)}</b></div><div><span>Income in year ${yrs}</span><b>${usd(lastR[1], 0)}</b></div><div><span>Yield on what you paid</span><b>${n1(yoc)}%</b></div><div><span>Total dividends</span><b>${usd(tot, 0)}</b></div><div><span>Value after ${yrs} years</span><b>${usd(lastR[2], 0)}</b></div>`;
    const show = R.filter(z => z[0] === 1 || z[0] % (yrs > 20 ? 5 : yrs > 10 ? 2 : 1) === 0 || z[0] === yrs);
    $('#fv-vt').innerHTML = yl > 0 ? `<table class="fv-t"><tr><th>Year</th><th>Dividend income</th><th>Position value</th></tr>${show.map(z => `<tr><td>Year ${z[0]}</td><td>${usd(z[1], 0)}</td><td>${usd(z[2], 0)}</td></tr>`).join('')}</table>` : ''; };
  const calcAll = () => { calcEarn(); calcPath(); calcRev(); calcSales(); calcDcf(); calcDiv(); };
  /* typing in any box updates every calculator that uses it */
  F.forEach(fm => fm.addEventListener('input', e => { const i = e.target; if (!i.name || i.type === 'hidden') return; if (i.type === 'checkbox') return calcDiv(); S[i.name] = i.value; F.forEach(o => { const j = o.elements[i.name]; if (j && j !== i && j.type !== 'hidden') j.value = i.value; }); calcAll(); }));
  $('#fv-fv').elements.re.onchange = calcDiv;
  /* tabs */
  const tab = k => { FVTAB = k; $$('.fv-tabs button').forEach(b => { const on = b.dataset.fv === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); }); $$('[data-fvp]').forEach(p => p.hidden = p.dataset.fvp !== k); };
  $$('.fv-tabs button').forEach(b => b.onclick = () => tab(b.dataset.fv)); tab(FVTAB);
  /* the stock box */
  const nmOf = x => x + ' · ' + String((BY[x] || {}).n || '').replace(/[<>&"]/g, ''), show = () => { q.value = nmOf(f.t.value); };
  const pick = () => { const x = q.value.trim().toUpperCase().replace(/^\$/, '').split(/\s/)[0]; if (BY[x] && x !== f.t.value) { f.t.value = x; f.t.dispatchEvent(new Event('change', { bubbles: true })); } show(); };
  q.onfocus = () => q.select(); q.onchange = e => { if (!e.isTrusted) pick(); }; q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); setTimeout(pick, 0); } }; q.addEventListener('blur', () => setTimeout(() => { if (q.isConnected && document.activeElement !== q) show(); }, 200));
  f.t.addEventListener('change', fill); show(); fill();
}

/* ============ FUND LETTERS LIBRARY ============ */
const LET = [['Warren Buffett', 'Berkshire Hathaway shareholder letters (1977 to today)', 'https://www.berkshirehathaway.com/letters/letters.html'], ['Howard Marks', 'Oaktree memos', 'https://www.oaktreecapital.com/insights/memos'], ['Bill Ackman', 'Pershing Square Holdings reports and letters', 'https://pershingsquareholdings.com/company-reports/'], ['Seth Klarman', 'Baupost (letters are private; read his book Margin of Safety)', 'https://en.wikipedia.org/wiki/Seth_Klarman'], ['Terry Smith', 'Fundsmith annual letters', 'https://www.fundsmith.co.uk/'], ['Chuck Akre', 'Akre Capital commentary', 'https://akrefund.com/'], ['Bruce Berkowitz', 'Fairholme Fund reports', 'https://www.fairholmefunds.com/'], ['Li Lu', 'Talks and essays (Himalaya Capital)', 'https://www.himcap.com/'], ['Mohnish Pabrai', 'Pabrai Funds letters and talks', 'https://www.pabraifunds.com/'], ['Bill Nygren', 'Oakmark Funds commentary', 'https://oakmark.com/news-insights/'], ['Tom Russo', 'Gardner Russo & Quinn', 'https://www.gardnerrusso.com/'], ['Joel Greenblatt', 'Gotham Asset Management', 'https://www.gothamfunds.com/']];
function letters() {
  app.innerHTML = head('Fund Letters Library', 'The best investors explain their thinking in their own words. Free, public letters and memos from the legends we track.') + wrap(`<div class="tz-g">${LET.map(l => `<a class="tz-tile" href="${l[2]}" target="_blank" rel="noopener nofollow"><i>📜</i><b>${l[0]}</b><span>${l[1]}</span><span style="color:#2F6BFF;font-weight:700">Read ↗</span></a>`).join('')}</div>
    ${lock('AI summaries of every new letter, delivered by email', 'require the upgraded plan.')}`);
  document.title = 'Fund Letters — Tickerwise';
}

/* ============ SECTOR ROTATION of the legends (appended to #/investors) ============ */
function rotation() {
  const F = window.TWFI; if (!F || !F.ACT || $('#tz-rot')) return; const anchor = $('#app .sec .wrap'); if (!anchor) return; const sec = {};
  Object.values(F.ACT).forEach(o => { const s = (BY[o.t] || {}).sec; if (!s) return; const x = sec[s] = sec[s] || { s, b: 0, sv: 0, n: 0 }; x.b += o.bv || 0; x.sv += o.sv || 0; x.n++; });
  const L = Object.values(sec).map(x => Object.assign(x, { net: x.b - x.sv })).sort((a, b) => b.net - a.net); if (!L.length) return; const mx = Math.max(...L.map(x => Math.abs(x.net))) || 1;
  const bn = v => (v < 0 ? '−' : '+') + '$' + (Math.abs(v) >= 1e9 ? (Math.abs(v) / 1e9).toFixed(1) + 'B' : (Math.abs(v) / 1e6).toFixed(0) + 'M');
  const el = document.createElement('div'); el.className = 'card'; el.id = 'tz-rot';
  el.innerHTML = `<div class="card-h"><h3>Sector Rotation</h3><span>where the 30 legends moved money last quarter · stocks we cover</span></div>${L.map(x => `<div style="display:grid;grid-template-columns:minmax(90px,170px) 1fr 80px;gap:10px;align-items:center;margin:7px 0;font-size:13.5px"><b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.s)}</b><div style="display:flex;height:14px"><div style="flex:1;display:flex;justify-content:flex-end">${x.net < 0 ? `<i style="display:block;height:100%;width:${Math.abs(x.net) / mx * 100}%;background:#EF4444;border-radius:7px 0 0 7px"></i>` : ''}</div><div style="flex:1">${x.net > 0 ? `<i style="display:block;height:100%;width:${x.net / mx * 100}%;background:#10B981;border-radius:0 7px 7px 0"></i>` : ''}</div></div><span class="n ${gcol(x.net)}" style="text-align:right;font-weight:700">${bn(x.net)}</span></div>`).join('')}`;
  anchor.appendChild(el);
}

/* ============ UPGRADED PLAN gates ============ */
function ask() {
  app.innerHTML = head('Ask Tickerwise AI', 'Ask anything about a stock, your portfolio or a term, and get an answer built on our scores and data.') + wrap(`
    ${card('AI Research Chat', '', `<div class="tz-f" style="opacity:.6;pointer-events:none"><label style="flex:1 1 100%"><input placeholder="e.g. Why did NVDA's score fall this month? Compare it with AMD."></label><button class="btn primary">Ask</button></div><div style="margin-top:14px">${lock('AI Research Chat', 'requires the upgraded plan.')}</div>`)}
    ${card('Free Right Now', '', '<p style="margin:0">Every stock page has a plain-English summary, a Report Card and Famous Investors ownership. <a href="#/learn">Learn & Glossary</a> explains every term.</p>')}`);
  document.title = 'Ask Tickerwise AI — Tickerwise';
}
function apps() {
  app.innerHTML = head('Tickerwise on Your Phone', 'Add Tickerwise to your home screen today. Native iPhone and Android apps with push alerts are part of the upgraded plan.') + wrap(`
    ${card('Add to Home Screen', 'free, works now', `<div class="tz-k"><div><span>iPhone (Safari)</span><b style="font-size:15px">Share ↑ → Add to Home Screen</b></div><div><span>Android (Chrome)</span><b style="font-size:15px">⋮ menu → Add to Home screen</b></div></div>${INST ? '<p style="margin:12px 0 0"><button class="btn primary" id="tz-ins">Install Tickerwise</button></p>' : ''}`)}
    ${lock('Native apps with push notifications', 'require the upgraded plan.')}`);
  document.title = 'Mobile App — Tickerwise'; const b = $('#tz-ins'); if (b) b.onclick = () => { INST.prompt(); INST = null; };
}
let INST = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); INST = e; });
(() => { if ($('link[rel=manifest]')) return; const m = { name: 'Tickerwise', short_name: 'Tickerwise', start_url: location.origin + location.pathname, display: 'standalone', background_color: '#0B1B3F', theme_color: '#0B1B3F', icons: [] };
  const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify(m)); document.head.appendChild(l);
  [['apple-mobile-web-app-capable', 'yes'], ['apple-mobile-web-app-title', 'Tickerwise'], ['theme-color', '#0B1B3F']].forEach(([n, c]) => { if (!$(`meta[name="${n}"]`)) { const x = document.createElement('meta'); x.name = n; x.content = c; document.head.appendChild(x); } }); })();
function alertsExtras() { const m = $('#app .sec .wrap'); if (!m || $('#tz-al')) return; const el = document.createElement('div'); el.id = 'tz-al'; el.innerHTML = card('Email & Phone Delivery', '', `<div class="tz-f" style="opacity:.6;pointer-events:none;margin-bottom:12px"><label><input placeholder="you@email.com"></label><label><input placeholder="Mobile number"></label><button class="btn ghost">Save</button></div>${lock('Alerts by email, text message and push notification', 'require the upgraded plan. Alerts on this page are checked every time you open Tickerwise.')}`); m.appendChild(el); }
function toolTiles() {
  const g = $('#app .tt-g'); if (!g || $('#tz-tt')) return; const mark = document.createElement('i'); mark.id = 'tz-tt'; mark.hidden = true; g.appendChild(mark);
  const T = [['🗂️', 'My Dashboard', 'Build your own home page from the panels you care about.', '#/dashboard'], ['👥', 'Community', 'Posts and weekly polls on every stock, plus Q&A with members and Lead Traders.', '#/community'], ['🏟️', 'Leagues', 'Private Paper Trading leagues for friends, family and classes.', '#/leagues'], ['🏁', 'Replay Leaderboard', 'A daily replay challenge and the best runs of all time.', '#/replay-board'], ['🫂', 'Groups', 'Shared picks and notes for families and investment clubs.', '#/groups'], ['🧾', 'Limit & Stop Orders', 'Paper orders that fill automatically at the close.', '#/orders'], ['🎲', 'Paper Options', 'Practice calls and puts with simulated Black-Scholes prices.', '#/options'], ['⚖️', 'Fair Value Calculator', 'What is a stock worth? Five inputs, one answer.', '#/fairvalue'], ['🧩', 'Score Widgets', 'Embed a live Tickerwise Score on your own site.', '#/widgets'], ['🏦', 'Broker Comparison', 'Fees at 10 popular brokers, side by side.', '#/brokers'], ['📜', 'Fund Letters', 'Letters and memos from Buffett, Marks, Ackman and more.', '#/letters'], ['🌟', 'Creator Program', 'How top paper traders become paid Lead Traders.', '#/creators'], ['🤖', 'Ask Tickerwise AI', 'Research chat on any stock or portfolio.', '#/ask', 1], ['📱', 'Mobile App', 'Home-screen app today; native apps with push alerts.', '#/app', 1]].filter(t => !twOffH(t[3]));
  g.insertAdjacentHTML('beforeend', T.map(t => `<a class="tt-tool" href="${t[3]}" style="position:relative">${t[4] ? '<em style="background:linear-gradient(90deg,#7C3AED,#2F6BFF);color:#fff">Upgraded Plan</em>' : '<em>New</em>'}<i>${t[0]}</i><b>${t[1]}</b><span>${t[2]}</span></a>`).join(''));
}

/* ============ router ============ */
const PAGES = { community, leagues, 'replay-board': replayBoard, groups, creators, orders, options, widgets, dashboard: dash, brokers, fairvalue, letters, ask, app: apps, embed };
function route() {
  const p = location.hash.replace(/^#\/?/, '').split('#')[0].split('?')[0].split('/'); if (p[0] !== 'embed') document.body.classList.remove('tz-embed');
  if (PAGES[p[0]]) { $$('#navlinks a').forEach(a => a.classList.toggle('on', a.dataset.r === 'tools')); try { PAGES[p[0]](p[1] && decodeURIComponent(p[1])); } catch (e) { if (window.console) console.error(e); } window.scrollTo(0, 0); return; }
  if (p[0] === 'tools') { let n = 0; const go = () => { if ($('#app .tt-g')) toolTiles(); else if (n++ < 20) setTimeout(go, 150); }; go(); }
  if (p[0] === 'alerts') { let n = 0; const go = () => { if ($('#app .sec .wrap')) alertsExtras(); else if (n++ < 20) setTimeout(go, 150); }; setTimeout(go, 200); }
  if (p[0] === 'investors' && !p[1]) { let n = 0; const go = () => { if (window.TWFI && $('#app .sec .wrap')) rotation(); else if (n++ < 30) setTimeout(go, 200); }; setTimeout(go, 400); }
  if (p[0] === 'stock' && p[1] && (!p[2] || p[2] === 'overview')) { const t = decodeURIComponent(p[1]).toUpperCase(); let n = 0; const go = () => { if ($('.main') && ($('#tt-rc') || n > 12)) stockCommunity(t); else if (n++ < 30) setTimeout(go, 200); }; setTimeout(go, 700); }
}
window.addEventListener('hashchange', () => setTimeout(route, 60));
const filled = runOrders(); if (filled.length) setTimeout(() => toast(`🧾 ${filled.length} paper order${filled.length === 1 ? '' : 's'} filled: ${esc(filled[0].side === 'buy' ? 'bought' : 'sold')} ${filled[0].q} ${esc(filled[0].t)} at ${usd(filled[0].fp)} <a href="#/orders">View</a>`), 2500);
setTimeout(route, 60);
window.TWZ = { bs, hv, runOrders, widgetHTML, daily };
})();
