/* Tickerwise app52 (Dec 13, 2026): User Feedback (#/feedback), linked in gold from the footer.
   Zev: we launch as a beta and user feedback is key. A beautiful, friendly, respectful page that says the site is here for them and we are
   open to changes; a form with their details, a multi-select of subjects and a text box. Messages go to the Wix collection "UserFeedback"
   (anyone may insert, only admins read). Also records which page they came from and their screen size, so bug reports are actionable. */
(function () {
if (window.TWP52) return; window.TWP52 = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, PP = window.TWPP || {}, app = $('#app'); if (!app) return;
const esc = X.esc || (s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
const API = 'https://www.wixapis.com', ROUTES = ['feedback', 'user-feedback'];
const KINDS = [['idea', '💡', 'An Idea Or Wish', 'Something you’d love us to add'], ['better', '🔧', 'Make It Better', 'Something that could work better'], ['bug', '🐞', 'Something’s Broken', 'A page, number or button that’s off'], ['love', '❤️', 'Something I Love', 'Tell us what to keep doing'], ['other', '💬', 'Something Else', 'Anything on your mind']];
const TOPICS = ['Home Page', 'Stock Pages', 'Tickerwise Score', 'Screener', 'Markets & Fed Watch', 'Market Risks & Worries', 'Research Pages', 'Compare', 'Paper Trading', 'Watchlist & Portfolio', 'Alerts', 'News', 'Charts & Graphs', 'Phone Experience', 'Design & Ease Of Use', 'Data Accuracy', 'Speed', 'Plans & Pricing', 'A New Feature', 'Something Else'];
const css = `.fb{--g:#C9971C;--g2:#F5D06F}
.fb-hero{position:relative;overflow:hidden;background:radial-gradient(1200px 400px at 85% -10%,rgba(245,208,111,.28),transparent 60%),linear-gradient(135deg,#0B1B3F,#152B63 60%,#1D3A80);color:#fff;padding:64px 0 70px}
.fb-hero:after{content:'';position:absolute;right:-80px;bottom:-120px;width:420px;height:420px;border-radius:50%;background:radial-gradient(circle,rgba(0,184,107,.22),transparent 65%)}
.fb-hero .wrap{position:relative;z-index:1}.fb-beta{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(245,208,111,.16);border:1px solid rgba(245,208,111,.45);color:var(--g2);font:800 12.5px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase}
.fb-hero h1{margin:16px 0 14px;font:800 clamp(32px,5vw,52px)/1.06 'Space Grotesk',Inter,sans-serif;letter-spacing:-.02em;max-width:780px;color:#fff}.fb-hero h1 em{display:block;font-style:normal;background:linear-gradient(90deg,var(--g2),#FFE7A3);-webkit-background-clip:text;background-clip:text;color:transparent}
.fb-hero p.l{margin:0;max-width:680px;font-size:18px;line-height:1.65;color:#C9D6F2}.fb-hero .cta{display:inline-flex;align-items:center;gap:8px;margin-top:26px;padding:13px 22px;border-radius:12px;background:linear-gradient(135deg,#E9B94A,#C9971C);color:#1A1203;font:800 15px Inter,sans-serif;text-decoration:none;box-shadow:0 10px 26px -8px rgba(201,151,28,.7)}
.fb-pr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:-34px;position:relative;z-index:2}.fb-pr>div{background:#fff;border:1px solid #E6EBF3;border-radius:16px;padding:20px;box-shadow:0 14px 34px -18px rgba(11,27,63,.35);min-width:0}
.fb-pr i{font-style:normal;font-size:26px}.fb-pr b{display:block;margin:8px 0 4px;font:800 16.5px Inter,sans-serif;color:#0B1B3F}.fb-pr span{display:block;color:#475569;font-size:14.5px;line-height:1.55}
.fb-sec{padding:44px 0 10px}.fb-h2{margin:0 0 6px;font:800 28px/1.15 'Space Grotesk',Inter,sans-serif;color:#0B1B3F}.fb-sub{margin:0 0 22px;color:#475569;font-size:16px;line-height:1.6;max-width:720px}
.fb-grid{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:24px;align-items:start}
.fb-card{background:#fff;border:1px solid #E6EBF3;border-radius:18px;padding:24px;box-shadow:0 6px 20px -12px rgba(11,27,63,.2);min-width:0}
.fb-lab{display:block;font:800 14px Inter,sans-serif;color:#0B1B3F;margin:0 0 8px}.fb-lab small{font-weight:500;color:#64748B}.fb-row{margin-bottom:20px}
.fb-kinds{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}@media(max-width:1100px) and (min-width:621px){.fb-kinds{grid-template-columns:repeat(3,minmax(0,1fr))}}.fb-k{position:relative;display:block;cursor:pointer}.fb-k input{position:absolute;opacity:0;pointer-events:none}
.fb-k span{display:block;height:100%;padding:12px 12px 11px;border:1.5px solid #E2E8F0;border-radius:14px;background:#FBFCFE;transition:all .15s}.fb-k span i{font-style:normal;font-size:20px}.fb-k span b{display:block;margin-top:4px;font:800 13.5px Inter,sans-serif;color:#0B1B3F}.fb-k span small{display:block;font-size:12px;color:#64748B;line-height:1.35;margin-top:2px}
.fb-k:hover span{border-color:#BFD3FF}.fb-k input:checked+span{border-color:var(--g);background:#FFFAEB;box-shadow:0 0 0 3px rgba(233,185,74,.25)}
.fb-stars{display:flex;gap:6px;align-items:center}.fb-stars button{border:0;background:none;font-size:30px;line-height:1;cursor:pointer;color:#CBD5E1;padding:0 2px;transition:transform .12s,color .12s}.fb-stars button.on{color:#E9B94A}.fb-stars button:hover{transform:scale(1.15)}.fb-stars small{margin-left:10px;color:#64748B;font-size:13px}
.fb-dd{position:relative}.fb-dd>button{width:100%;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 14px;border:1.5px solid #CBD5E1;border-radius:12px;background:#fff;font:600 15px Inter,sans-serif;color:#0B1B3F;cursor:pointer;text-align:left}.fb-dd>button span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fb-dd.open>button{border-color:#2F6BFF}
.fb-ddp{display:none;position:absolute;z-index:30;left:0;right:0;top:calc(100% + 6px);max-height:320px;overflow:auto;background:#fff;border:1px solid #E2E8F0;border-radius:14px;box-shadow:0 16px 38px -10px rgba(11,27,63,.3);padding:8px}.fb-dd.open .fb-ddp{display:block}
.fb-ddp label{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:9px;cursor:pointer;font:500 14.5px Inter,sans-serif;color:#1E293B}.fb-ddp label:hover{background:#F1F5F9}.fb-ddp input{width:17px;height:17px;accent-color:#C9971C;flex:none}
.fb-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.fb-chips span{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;background:#FFF6DD;border:1px solid #F3D88B;font:700 12.5px Inter,sans-serif;color:#7A5A06}.fb-chips span b{cursor:pointer;font-size:14px;line-height:1}
.fb textarea,.fb input[type=text],.fb input[type=email]{width:100%;box-sizing:border-box;padding:12px 14px;border:1.5px solid #CBD5E1;border-radius:12px;font:500 15px Inter,sans-serif;color:#0B1B3F;background:#fff}.fb textarea{min-height:150px;resize:vertical;line-height:1.55}.fb textarea:focus,.fb input:focus{outline:none;border-color:#2F6BFF;box-shadow:0 0 0 3px rgba(47,107,255,.15)}
.fb-cnt{text-align:right;font-size:12px;color:#94A3B8;margin-top:4px}.fb-two{display:grid;grid-template-columns:1fr 1fr;gap:14px}.fb-chk{display:flex;gap:10px;align-items:flex-start;font-size:14px;color:#334155;line-height:1.5;margin:4px 0 18px}.fb-chk input{width:17px;height:17px;margin-top:2px;accent-color:#C9971C;flex:none}
.fb-send{display:inline-flex;align-items:center;gap:8px;border:0;cursor:pointer;padding:14px 26px;border-radius:12px;background:linear-gradient(135deg,#E9B94A,#C9971C);color:#1A1203;font:800 16px Inter,sans-serif;box-shadow:0 10px 24px -10px rgba(201,151,28,.8)}.fb-send:disabled{opacity:.6;cursor:wait}
.fb-msg{margin-top:12px;font:600 14px Inter,sans-serif}.fb-msg.er{color:#DC2626}.fb-note{margin:10px 0 0;font-size:12.5px;color:#64748B}
.fb-side h3{margin:0 0 12px;font:800 18px Inter,sans-serif;color:#0B1B3F}.fb-side ul{margin:0;padding:0;list-style:none}.fb-side li{display:flex;gap:10px;padding:9px 0;border-bottom:1px solid #F1F5F9;font-size:14.5px;line-height:1.5;color:#334155}.fb-side li:last-child{border:0}.fb-side li i{font-style:normal;flex:none}
.fb-quote{margin-top:16px;padding:18px;border-radius:16px;background:linear-gradient(135deg,#FFF8E1,#FFFDF6);border:1px solid #F3D88B}.fb-quote p{margin:0;font:600 15.5px/1.6 Inter,sans-serif;color:#5C4505}.fb-quote small{display:block;margin-top:8px;color:#8A6B12;font-weight:700}
.fb-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.fb-steps>div{background:#fff;border:1px solid #E6EBF3;border-radius:16px;padding:18px;min-width:0}.fb-steps b{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#0B1B3F;color:var(--g2);font:800 14px Inter,sans-serif}.fb-steps h4{margin:10px 0 4px;font:800 15px Inter,sans-serif;color:#0B1B3F}.fb-steps p{margin:0;font-size:14px;color:#475569;line-height:1.55}
.fb-faq details{background:#fff;border:1px solid #E6EBF3;border-radius:14px;padding:14px 18px;margin-bottom:10px}.fb-faq summary{cursor:pointer;font:800 15px Inter,sans-serif;color:#0B1B3F}.fb-faq p{margin:10px 0 0;color:#475569;line-height:1.6;font-size:14.5px}
.fb-done{text-align:center;padding:30px 10px}.fb-done .ck{width:76px;height:76px;margin:0 auto 14px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#E9B94A,#C9971C);color:#fff;font-size:38px;box-shadow:0 12px 30px -10px rgba(201,151,28,.8);animation:fbPop .5s cubic-bezier(.2,1.4,.4,1)}@keyframes fbPop{from{transform:scale(.3);opacity:0}to{transform:scale(1);opacity:1}}
.fb-done h3{margin:0 0 8px;font:800 24px 'Space Grotesk',Inter,sans-serif;color:#0B1B3F}.fb-done p{margin:0 auto 18px;max-width:440px;color:#475569;line-height:1.6}.fb-done button{border:1.5px solid #CBD5E1;background:#fff;border-radius:12px;padding:11px 18px;font:700 14px Inter,sans-serif;cursor:pointer}
footer.foot a.tw-fb-gold{display:inline-flex!important;align-items:center;gap:6px;width:max-content;max-width:100%;padding:4px 10px!important;margin:2px 0 4px -10px;border-radius:999px;background:linear-gradient(135deg,rgba(245,208,111,.22),rgba(201,151,28,.18));border:1px solid rgba(233,185,74,.6);color:#F5D06F!important;font-weight:800!important;box-shadow:0 0 14px -4px rgba(245,208,111,.55);text-decoration:none}
footer.foot a.tw-fb-gold:hover{background:linear-gradient(135deg,#F5D06F,#E9B94A);color:#1A1203!important}
@media(max-width:900px){.fb-grid{grid-template-columns:minmax(0,1fr)}.fb-steps{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:620px){.fb-hero{padding:44px 0 60px}.fb-hero p.l{font-size:16px}.fb-pr{grid-template-columns:minmax(0,1fr);margin-top:-28px}.fb-two{grid-template-columns:minmax(0,1fr)}.fb-card{padding:18px}.fb-steps{grid-template-columns:minmax(0,1fr)}.fb-kinds{grid-template-columns:repeat(2,minmax(0,1fr))}.fb-k:last-child{grid-column:1/-1}.fb-stars button{font-size:34px}}`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
const from = () => { try { return sessionStorage.getItem('fb-from') || ''; } catch (e) { return ''; } };
let lastHash = location.hash; window.addEventListener('hashchange', () => { const r = lastHash.replace(/^#\/?/, '').split(/[?#]/)[0]; if (!ROUTES.includes(r.split('/')[0])) { try { sessionStorage.setItem('fb-from', lastHash || '#/'); } catch (e) {} } lastHash = location.hash; });
function form() { return `<form class="fb-card" id="fb-f" novalidate>
  <div class="fb-row"><span class="fb-lab">What kind of feedback is it?</span><div class="fb-kinds">${KINDS.map((k, i) => `<label class="fb-k"><input type="radio" name="kind" value="${k[0]}"${i ? '' : ' checked'}><span><i>${k[1]}</i><b>${esc(k[2])}</b><small>${esc(k[3])}</small></span></label>`).join('')}</div></div>
  <div class="fb-row"><span class="fb-lab">How is Tickerwise working for you so far? <small>(optional)</small></span><div class="fb-stars" id="fb-st">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" aria-label="${n} star${n > 1 ? 's' : ''}">★</button>`).join('')}<small id="fb-stl">Tap a star</small></div></div>
  <div class="fb-row"><span class="fb-lab">What is it about? <small>(pick as many as you like)</small></span><div class="fb-dd" id="fb-dd"><button type="button" aria-haspopup="listbox"><span>Choose subjects</span><i>▾</i></button><div class="fb-ddp">${TOPICS.map(t => `<label><input type="checkbox" value="${esc(t)}"> ${esc(t)}</label>`).join('')}</div></div><div class="fb-chips" id="fb-ch"></div></div>
  <div class="fb-row"><label class="fb-lab" for="fb-m">Tell us everything</label><textarea id="fb-m" name="m" maxlength="3000" placeholder="What would make Tickerwise more useful for you? What’s missing, confusing or broken? What do you love? The more detail, the better."></textarea><div class="fb-cnt"><span id="fb-c">0</span> / 3,000</div></div>
  <div class="fb-two fb-row"><div><label class="fb-lab" for="fb-n">Your name</label><input type="text" id="fb-n" name="n" autocomplete="name" placeholder="First and last name"></div><div><label class="fb-lab" for="fb-e">Your email</label><input type="email" id="fb-e" name="e" autocomplete="email" placeholder="you@example.com"></div></div>
  <label class="fb-chk"><input type="checkbox" name="ok" checked> It’s fine to email me if you have a question about my feedback or want to tell me when it’s done.</label>
  <button type="submit" class="fb-send">Send My Feedback →</button><div class="fb-msg" id="fb-msg" role="status"></div>
  <p class="fb-note">Please don’t include passwords, card numbers or account numbers. We also save the page you came from and your screen size, to help us find any problem you mention.</p></form>`; }
function render() {
  document.title = 'User Feedback — Tickerwise';
  app.innerHTML = `<div class="fb"><section class="fb-hero"><div class="wrap"><span class="fb-beta">✦ Beta · Built With You</span><h1>Tickerwise Is Here For You. <em>Help Us Shape It.</em></h1>
    <p class="l">We built Tickerwise for investors like you, and it’s still growing. Every page, chart and feature can change based on what you tell us. Wishes, ideas, frustrations, the smallest detail: we want to hear all of it, and we read every message.</p><a class="cta" href="#/feedback" id="fb-go">Share Your Feedback ↓</a></div></section>
  <section><div class="wrap"><div class="fb-pr"><div><i>👀</i><b>We Read Every Message</b><span>A real person on our team reads each note. Nothing goes into a void.</span></div><div><i>🛠️</i><b>We Act On It</b><span>Your feedback decides what we fix first and what we build next.</span></div><div><i>🤝</i><b>No Idea Is Too Small</b><span>A confusing label, a missing number, a dream feature: it all matters to us.</span></div></div></div></section>
  <section class="fb-sec" id="fb-form" style="scroll-margin-top:90px"><div class="wrap"><h2 class="fb-h2">Send Us Your Feedback</h2><p class="fb-sub">It takes about a minute. Thank you for helping us make Tickerwise better for everyone.</p>
    <div class="fb-grid"><div id="fb-box">${form()}</div><aside class="fb-side"><div class="fb-card"><h3>Not Sure What To Write?</h3><ul>
      <li><i>💡</i><span>A feature you wish we had, or a tool you use elsewhere and miss here.</span></li><li><i>🧭</i><span>A page that was hard to find or hard to understand.</span></li><li><i>🔢</i><span>A number, chart or date that looks wrong (tell us the ticker and page).</span></li>
      <li><i>📱</i><span>Anything awkward on your phone: tiny text, a button you can’t reach.</span></li><li><i>⚡</i><span>Pages that feel slow, or steps that take too many clicks.</span></li><li><i>❤️</i><span>What you love, so we keep it and do more of it.</span></li></ul>
      <div class="fb-quote"><p>“The best features we have started as someone’s suggestion. Yours could be next.”</p><small>The Tickerwise Team</small></div></div></aside></div></div></section>
  <section class="fb-sec"><div class="wrap"><h2 class="fb-h2">What Happens After You Send It</h2><p class="fb-sub">No black box. Here’s exactly where your feedback goes.</p>
    <div class="fb-steps"><div><b>1</b><h4>We Read It</h4><p>Every message is read by our team, usually within a few days.</p></div><div><b>2</b><h4>We Sort And Weigh It</h4><p>We group similar requests, so the most wanted changes rise to the top.</p></div><div><b>3</b><h4>We Build Or Fix It</h4><p>Ideas we can act on go into our plan. Broken things get fixed first.</p></div><div><b>4</b><h4>We Tell You</h4><p>If you said it’s fine to email you, we’ll let you know when it’s done.</p></div></div></div></section>
  <section class="fb-sec" style="padding-bottom:56px"><div class="wrap"><h2 class="fb-h2">Questions About Feedback</h2><div class="fb-faq">
    <details><summary>Will someone actually read my feedback?</summary><p>Yes. Every message comes straight to our team, and we read each one. We can’t always reply to everyone, but nothing is ignored.</p></details>
    <details><summary>Can I send feedback more than once?</summary><p>Please do. Send a note whenever something comes to mind. Many small notes are more helpful than one long one.</p></details>
    <details><summary>Do you build everything people ask for?</summary><p>We can’t promise every request, but every one shapes our plan. Requests many people share, and fixes to things that are broken, come first.</p></details>
    <details><summary>I need help with my account or a charge. Is this the right place?</summary><p>For account, billing or privacy requests, please use our <a href="#/contact">Contact Us</a> page, so the right person can reply to you directly.</p></details></div></div></section></div>`;
  const g = $('#fb-go'); if (g) g.onclick = e => { e.preventDefault(); $('#fb-form').scrollIntoView({ behavior: 'smooth' }); };
  wire(); }
function wire() {
  const f = $('#fb-f'); if (!f) return; let rating = 0; const sel = new Set();
  const stl = $('#fb-stl'), LBL = ['', 'Not great yet', 'Needs work', 'It’s okay', 'Pretty good', 'Love it'];
  const paint = n => $$('#fb-st button').forEach(b => b.classList.toggle('on', +b.dataset.n <= n));
  $$('#fb-st button').forEach(b => { b.onclick = () => { rating = +b.dataset.n; paint(rating); stl.textContent = LBL[rating]; }; b.onmouseenter = () => paint(+b.dataset.n); b.onmouseleave = () => paint(rating); });
  const dd = $('#fb-dd'), chips = $('#fb-ch');
  const sync = () => { $('span', dd.firstElementChild).textContent = sel.size ? sel.size + (sel.size === 1 ? ' subject chosen' : ' subjects chosen') : 'Choose subjects';
    chips.innerHTML = [...sel].map(t => `<span>${esc(t)}<b data-t="${esc(t)}" title="Remove">×</b></span>`).join(''); $$('b', chips).forEach(x => x.onclick = () => { sel.delete(x.dataset.t); $$('input', dd).forEach(i => { if (i.value === x.dataset.t) i.checked = false; }); sync(); }); };
  dd.firstElementChild.onclick = () => dd.classList.toggle('open');
  $$('input', dd).forEach(i => i.onchange = () => { i.checked ? sel.add(i.value) : sel.delete(i.value); sync(); });
  document.addEventListener('click', e => { if (dd.isConnected && !dd.contains(e.target)) dd.classList.remove('open'); });
  const ta = $('#fb-m'), cn = $('#fb-c'); ta.oninput = () => { cn.textContent = ta.value.length.toLocaleString('en-US'); };
  const m = $('#fb-msg'), bad = s => { m.className = 'fb-msg er'; m.textContent = s; };
  f.onsubmit = async e => { e.preventDefault(); m.className = 'fb-msg'; m.textContent = '';
    const name = $('#fb-n').value.trim(), email = $('#fb-e').value.trim(), msg = ta.value.trim(), kind = (f.querySelector('input[name=kind]:checked') || {}).value || 'other';
    if (msg.length < 5) { ta.focus(); return bad('Please write a few words about your feedback.'); }
    if (!name) { $('#fb-n').focus(); return bad('Please add your name.'); }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { $('#fb-e').focus(); return bad('Please enter a valid email, so we can follow up if needed.'); }
    const btn = $('.fb-send', f); btn.disabled = true; btn.textContent = 'Sending…';
    try { const tk = PP.token ? await PP.token() : null;
      const r = await fetch(API + '/wix-data/v2/items', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: tk || '' }, body: JSON.stringify({ dataCollectionId: 'UserFeedback', dataItem: { data: {
        name, email, kind: (KINDS.find(k => k[0] === kind) || KINDS[4])[2], topics: [...sel].join(', '), rating: rating || null, message: msg, page: from(), device: navigator.userAgent + ' · ' + innerWidth + '×' + innerHeight, contactOk: f.ok.checked ? 'Yes' : 'No' } } }) });
      if (!r.ok) throw 0;
      $('#fb-box').innerHTML = `<div class="fb-card fb-done"><div class="ck">✓</div><h3>Thank You, ${esc(name.split(' ')[0])}!</h3><p>Your feedback is in, and our team will read it. Ideas like yours are exactly how Tickerwise gets better.${f.ok.checked ? ' If we have a question, or when it’s done, we’ll email you.' : ''}</p><button type="button" id="fb-again">Send More Feedback</button></div>`;
      $('#fb-again').onclick = () => { $('#fb-box').innerHTML = form(); wire(); };
      $('#fb-box').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    catch (x) { btn.disabled = false; btn.textContent = 'Send My Feedback →'; bad('Something went wrong sending it. Please try again in a moment.'); } }; }
/* Footer: gold "User Feedback" link at the top of the Company column */
function foot() { const f = $('footer.foot'); if (!f || $('a.tw-fb-gold', f)) return; const cols = $$('.foot-in > div', f), co = cols.find(c => /Company/i.test((c.querySelector('h4') || {}).textContent || '')) || cols[cols.length - 1]; if (!co) return;
  const a = document.createElement('a'); a.href = '#/feedback'; a.className = 'tw-fb-gold'; a.innerHTML = '★ User Feedback'; const h = co.querySelector('h4'); if (h) h.after(a); else co.prepend(a); }
foot(); new MutationObserver(foot).observe(document.body, { childList: true });
const on = () => ROUTES.includes(location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0]);
window.addEventListener('hashchange', () => { if (on()) { render(); window.scrollTo(0, 0); } });
if (on()) render();
})();
