/* Tickerwise app51 (Dec 12, 2026): Contact Us (#/contact), linked from the footer.
   Zev: a comprehensive contact page like competitors have (topic drop-down, the right questions for each topic), in our own words.
   Our take: pick a topic first; the form then asks only what that topic needs (a data error asks for the ticker and the correct
   figure, a bug fills in the page and device for you, a privacy request asks what you want done). Topics that have their own page
   (advertising, affiliates, writing, careers) send people there. No phone, email or street address is shown (we have none yet).
   Messages go to the Wix collection "ContactMessages" (anyone may insert, only admins read). Reuses .adv-* styles from app43. */
(function () {
if (window.TWP51) return; window.TWP51 = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, PP = window.TWPP || {}, app = $('#app'); if (!app) return;
const esc = X.esc || (s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
const API = 'https://www.wixapis.com', ROUTES = ['contact', 'contact-us', 'support'];
/* [id, icon, label, hint, extra fields, reply time, page to send them to instead] ; extra field = [key, label, type, options|placeholder] */
const T = [
  ['account', '🔑', 'My Account Or Login', 'Signing in, changing your email, syncing between devices.', [['d', 'What’s happening?', 'sel', ['I can’t log in', 'I didn’t get a sign-up or reset email', 'My watchlist or portfolio isn’t syncing', 'I want to change my email or name', 'Something else']]], '1 business day'],
  ['billing', '💳', 'Plans And Billing', 'Upgrades, charges, refunds and canceling.', [['d', 'What do you need?', 'sel', ['A question about the plans', 'A charge I don’t recognize', 'A refund', 'Canceling or changing my plan', 'Something else']]], '1 business day'],
  ['data', '🔢', 'Report A Data Error', 'A number, date or chart that looks wrong.', [['t', 'Ticker', 'text', 'e.g. AMD'], ['d', 'Which number or section?', 'text', 'e.g. Forward P/E on the stock page'], ['s', 'What should it be, and where did you see that? (optional)', 'text', 'e.g. 24.1, from the company’s latest 10-Q']], '2 business days'],
  ['bug', '🐞', 'Something Isn’t Working', 'A page won’t load, a button does nothing, the layout breaks.', [['d', 'Where did it happen?', 'sel', ['On my phone', 'On my computer', 'On a tablet']]], '2 business days', null, 1],
  ['idea', '💡', 'Suggest A Feature', 'An idea that would make Tickerwise better for you.', [['d', 'Which part of the site is it about?', 'sel', ['Stock pages', 'Screener', 'Markets and Fed Watch', 'Market Risks & Worries', 'Paper Trading and games', 'Watchlist and portfolio', 'AI Prompts', 'Something new']]], 'We read every one'],
  ['paper', '🎮', 'Paper Trading And Games', 'Trades, contests, leagues, points and leaderboards.', [['d', 'Which one?', 'sel', ['Paper Trading', 'Earnings Prediction Game', 'Pick 5', 'Challenges', 'Leagues']]], '2 business days'],
  ['privacy', '🛡️', 'Privacy And My Data', 'See, correct, download or delete what we hold about you.', [['d', 'What would you like us to do?', 'sel', ['Send me a copy of my data', 'Correct my data', 'Delete my account and data', 'Stop emails to me', 'A privacy question']]], 'Within 30 days, as required by law'],
  ['press', '📰', 'Press And Media', 'Interviews, quotes, data for a story.', [['d', 'Publication or outlet', 'text', 'e.g. Business news site'], ['s', 'Your deadline (optional)', 'text', 'e.g. Friday, December 18th, 2026']], '1 business day'],
  ['partner', '🤝', 'Partnerships And Data Licensing', 'Integrations, white-label tools, licensing our scores or content.', [['d', 'Company', 'text', 'Your company name'], ['s', 'Company website (optional)', 'text', 'https://']], '2 business days'],
  ['ads', '📣', 'Advertising', 'Reach investors on Tickerwise.', [], '', '#/advertise'],
  ['aff', '💸', 'Affiliate Program', 'Earn by recommending Tickerwise.', [], '', '#/affiliates'],
  ['write', '✍️', 'Write For Tickerwise', 'Publish your research for our readers.', [], '', '#/insights/write'],
  ['jobs', '🧭', 'Careers', 'Working at Tickerwise.', [], '', '#/careers'],
  ['other', '💬', 'Something Else', 'Anything that doesn’t fit above.', [], '2 business days']];
const FAQ = [['Can you tell me whether to buy a stock?', 'We can’t give personal investment advice, by message or anywhere else. Our pages, scores and tools are there to help you decide for yourself. See our <a href="#/disclaimer">Disclaimer</a>.'], ['How often is the data updated?', 'Most numbers update every trading day after the close. Each page shows when its data was last updated.'], ['How is the Tickerwise Score calculated?', 'Every ingredient is explained on <a href="#/method">How We Score</a>.'], ['What does a word on the site mean?', 'Our <a href="#/glossary">Glossary</a> explains 146 investing terms in plain English.'], ['Is Tickerwise free?', 'Yes. Research, watchlists, paper trading and games are free. AI features and power tools come with the Upgraded Plan.']];
let CUR = '';
const css = document.createElement('style'); css.textContent = `
.ct-lay{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:20px;align-items:start}
.ct-topics{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:10px}
.ct-topics button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:10px;align-items:flex-start;background:#fff;border:1.5px solid var(--line,#E5EAF3);border-radius:14px;padding:12px 13px;min-width:0}
.ct-topics button:hover{border-color:#B9C8F5}.ct-topics button.on{border-color:#2F6BFF;box-shadow:0 0 0 3px #EAF0FF}.ct-topics i{font-style:normal;font-size:22px;line-height:1}
.ct-topics b{display:block;font:800 14px Inter,sans-serif;color:#0B1B3F}.ct-topics small{display:block;font-size:12.5px;color:#64748B;line-height:1.4;margin-top:2px}.ct-topics em{display:block;font-style:normal;font:700 12px Inter,sans-serif;color:#2F6BFF;margin-top:4px}
.ct-side{display:flex;flex-direction:column;gap:14px;position:sticky;top:90px}.ct-faq details{border-bottom:1px solid #EEF2F7;padding:9px 0}.ct-faq summary{cursor:pointer;font:700 14px Inter,sans-serif;color:#0B1B3F}.ct-faq p{margin:6px 0 2px;font-size:13.5px;line-height:1.5;color:#475569}.ct-faq a{color:#2F6BFF}
.ct-rt{display:flex;flex-direction:column;gap:6px}.ct-rt div{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;color:#334155;border-bottom:1px dashed #E5EAF3;padding-bottom:6px}.ct-rt b{color:#0B1B3F;text-align:right}
.ct-hint{background:#EAF0FF;border-radius:12px;padding:10px 12px;font-size:13.5px;color:#1E3A8A}
@media(max-width:860px){.ct-lay{grid-template-columns:minmax(0,1fr)}.ct-side{position:static}}`;
document.head.appendChild(css);
const field = f => { const id = 'ct-' + f[0]; if (f[2] === 'sel') return `<div class="w"><label for="${id}">${esc(f[1])}</label><select id="${id}" name="${f[0]}"><option value="">Choose one</option>${f[3].map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}</select></div>`;
  return `<div class="w"><label for="${id}">${esc(f[1])}</label><input id="${id}" name="${f[0]}" placeholder="${esc(f[3] || '')}"${f[0] === 't' ? ' style="text-transform:uppercase" maxlength="10"' : ''}></div>`; };
function form() { const t = T.find(x => x[0] === CUR), box = $('#ct-form'); if (!box) return;
  if (!t) { box.innerHTML = `<p class="muted" style="margin:0">Choose a topic above and we will ask only what we need.</p>`; return; }
  if (t[6]) { box.innerHTML = `<div class="ct-hint">${esc(t[2])} has its own page with everything you need, including a form that goes straight to the right person.</div><p style="margin:14px 0 0"><a class="btn" href="${t[6]}" style="display:inline-block;padding:11px 18px;border-radius:12px;background:#0B1B3F;color:#fff;font:800 14px Inter,sans-serif;text-decoration:none">Go to ${esc(t[2])} →</a></p>`; return; }
  box.innerHTML = `<form class="adv-f" id="ct-f" novalidate>
    <div><label for="ct-n">Your Name</label><input id="ct-n" name="n" autocomplete="name"></div>
    <div><label for="ct-e">Email</label><input id="ct-e" name="e" type="email" autocomplete="email"></div>
    ${t[4].map(field).join('')}
    ${t[7] ? `<div class="w ct-hint">We will include the page you came from and your device details with your message, so we can see what you saw.</div>` : ''}
    <div class="w"><label for="ct-m">Your Message</label><textarea id="ct-m" name="m" maxlength="4000" placeholder="${t[0] === 'idea' ? 'What would you like to see, and how would you use it?' : t[0] === 'bug' ? 'What did you do, what did you expect, and what happened instead?' : 'Tell us as much as you can, so we can help the first time.'}"></textarea></div>
    <div class="w"><label class="aff-ok" style="font-weight:500;display:flex;gap:8px;align-items:flex-start"><input type="checkbox" name="ok" style="width:auto;margin-top:3px"> I agree that Tickerwise may use these details to reply to me.</label></div>
    <div class="w"><button type="submit">Send Message</button><div class="adv-m" id="ct-msg" role="status"></div><p class="muted" style="margin:8px 0 0;font-size:13px">Typical reply: <b>${esc(t[5])}</b>. Please don’t send passwords, card numbers or account numbers.</p></div></form>`;
  const f = $('#ct-f'), m = $('#ct-msg'), bad = s => { m.className = 'adv-m er'; m.textContent = s; };
  f.onsubmit = async e => { e.preventDefault(); m.className = 'adv-m'; const v = k => (f[k] && f[k].value || '').trim(), em = v('e');
    if (!v('n')) return bad('Please add your name.'); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return bad('Please enter a valid email.');
    for (const x of t[4]) if (!/optional/i.test(x[1]) && !v(x[0])) return bad('Please answer: ' + x[1]);
    if (v('m').length < 5) return bad('Please write a short message.'); if (!f.ok.checked) return bad('Please tick the box so we can reply to you.');
    const btn = f.querySelector('button'); btn.disabled = true; m.textContent = 'Sending…';
    const det = t[4].filter(x => x[0] !== 't').map(x => x[1].replace(/\s*\(optional\)/i, '') + ': ' + (v(x[0]) || '—')).join(' | ');
    try { const tk = PP.token ? await PP.token() : null;
      const r = await fetch(API + '/wix-data/v2/items', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: tk || '' }, body: JSON.stringify({ dataCollectionId: 'ContactMessages', dataItem: { data: { name: v('n'), email: em, topic: t[2], detail: det, ticker: v('t').toUpperCase(), page: t[7] ? (sessionStorage.getItem('ct-from') || '') : '', device: t[7] ? (navigator.userAgent + ' · ' + innerWidth + '×' + innerHeight) : '', message: v('m') } } }) });
      if (!r.ok) throw 0; m.className = 'adv-m ok'; m.textContent = 'Thank you. Your message is in, and we will reply by email.'; f.reset(); }
    catch (x) { btn.disabled = false; bad('Something went wrong. Please try again in a moment.'); } }; }
function render() {
  document.title = 'Contact Us — Tickerwise';
  app.innerHTML = `<section class="page-h"><div class="wrap"><h1>Contact Us</h1><p>Questions, problems, ideas or a number that looks off: tell us. Real people read every message.</p></div></section>
  <section class="sec" style="padding-top:18px"><div class="wrap"><div class="ct-lay"><div style="display:flex;flex-direction:column;gap:16px;min-width:0">
    <div class="card"><h2 class="adv-h2" style="font-size:19px">1. What Can We Help With?</h2><div class="ct-topics" id="ct-t">${T.map(t => `<button type="button" data-t="${t[0]}" class="${t[0] === CUR ? 'on' : ''}"><i>${t[1]}</i><span><b>${esc(t[2])}</b><small>${esc(t[3])}</small>${t[6] ? '<em>Has its own page →</em>' : ''}</span></button>`).join('')}</div></div>
    <div class="card" id="ct-box" style="scroll-margin-top:90px"><h2 class="adv-h2" style="font-size:19px">2. Tell Us More</h2><div id="ct-form"></div></div></div>
    <aside class="ct-side"><div class="card"><h2 class="adv-h2" style="font-size:17px">Quick Answers</h2><div class="ct-faq">${FAQ.map(q => `<details><summary>${esc(q[0])}</summary><p>${q[1]}</p></details>`).join('')}</div></div>
      <div class="card"><h2 class="adv-h2" style="font-size:17px">When You’ll Hear Back</h2><div class="ct-rt">${[['Account, plans and billing', '1 business day'], ['Press', '1 business day'], ['Data errors and bugs', '2 business days'], ['Partnerships', '2 business days'], ['Privacy requests', 'Within 30 days']].map(r => `<div><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join('')}</div><p class="muted" style="margin:10px 0 0;font-size:12.5px">Business days are Monday to Friday, excluding U.S. market holidays.</p></div>
      <div class="card"><h2 class="adv-h2" style="font-size:17px">Helpful Pages</h2><p style="margin:0;font-size:14px;line-height:1.9"><a href="#/method">How We Score</a> · <a href="#/glossary">Glossary</a> · <a href="#/disclaimer">Disclaimer</a> · <a href="#/about">About Us</a> · <a href="#/mobile-app">Mobile App</a></p></div></aside></div></div></section>`;
  form();
  $$('#ct-t button').forEach(b => b.onclick = () => { CUR = b.dataset.t; $$('#ct-t button').forEach(x => x.classList.toggle('on', x === b)); form(); $('#ct-box').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
}
/* remember the last non-contact page, so a bug report can say where it happened */
const remember = () => { if (!/^#\/(contact|contact-us|support)\b/.test(location.hash)) try { sessionStorage.setItem('ct-from', location.href); } catch (e) {} };
function foot() { const f = $('footer.foot'); if (!f || $('a[href="#/contact"]', f)) return; const cols = $$('.foot-in > div', f), co = cols.find(c => /Company/i.test((c.querySelector('h4') || {}).textContent || '')) || cols[cols.length - 1]; if (!co) return; const a = document.createElement('a'); a.href = '#/contact'; a.textContent = 'Contact Us'; const ab = $('a[href="#/about"]', co); if (ab) ab.after(a); else co.appendChild(a); }
foot(); new MutationObserver(foot).observe(document.body, { childList: true }); remember();
const on = () => ROUTES.includes(location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0]);
window.addEventListener('hashchange', () => { remember(); if (on()) { render(); window.scrollTo(0, 0); } });
if (on()) render();
})();
