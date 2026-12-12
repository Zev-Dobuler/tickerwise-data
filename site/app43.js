/* Tickerwise app43 (Dec 12, 2026): Advertise With Us (#/advertise), linked from the footer only (not the user menus).
   Zev: like the advertiser pages at TipRanks, Yahoo and others, with an inquiry form, but in our own words.
   No audience numbers yet (we don't have them); the page says details are shared on request.
   Submissions go to the Wix collection "AdInquiries" (anyone may insert, only admins read: Wix dashboard → CMS). */
(function () {
if (window.TWP43) return; window.TWP43 = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, PP = window.TWPP || {}, app = $('#app'); if (!app) return;
const esc = X.esc || (s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
const API = 'https://www.wixapis.com', ROUTES = ['advertise', 'advertise-with-us'];
const WHY = [
  ['🔎', 'Investors In Research Mode', 'People come to Tickerwise to study a stock before they act. Your message reaches them while they are deciding, not while they scroll past.'],
  ['🧩', 'Placed Where It Fits', 'Show up next to the stocks, sectors and themes that match what you offer, so the ad feels useful instead of random.'],
  ['🧼', 'Clean, Honest Pages', 'No pop-ups, no auto-playing video, no clutter. Fewer ads on a page means yours gets noticed.'],
  ['📏', 'Budgets That Scale', 'Start with a small test, measure it, and grow what works. We build the plan around your goal, not a fixed package.']];
const WHO = [['📈', 'Active traders', 'checking setups, earnings and momentum'], ['🏦', 'Long-term investors', 'building and reviewing their portfolios'], ['🎓', 'New investors', 'learning how markets and companies work'], ['🧪', 'Practice traders', 'testing ideas with paper trading before using real money']];
const OPT = [
  ['🖼️', 'Display Placements', 'Banner and in-page placements on stock pages, the Markets section and the Screener, targeted by sector, theme or page.'],
  ['📰', 'Sponsored Insights', 'Articles and explainers written with you and clearly labeled as sponsored, shown alongside our research.'],
  ['✉️', 'Newsletter Sponsorship', 'Your brand in our daily market email and Market Risks & Worries alerts, read by people who asked to hear from us.'],
  ['🏷️', 'Theme And Sector Sponsorships', 'Become the presenting sponsor of a theme or sector page, such as AI chips, energy or cybersecurity.'],
  ['🧰', 'Tool Sponsorships', 'Put your name on a tool investors return to: the Screener, Compare, calculators or Paper Trading challenges.'],
  ['🤝', 'Custom Programs', 'Lead generation, product launches, webinars or something new. Tell us the goal and we will design it with you.']];
const RULES = ['Every ad and sponsored piece is clearly labeled.', 'Advertisers never influence our scores, ratings or research.', 'We review every advertiser and turn down offers we would not show our own family.', 'No ads that pretend to be news, and no misleading claims.'];
const BUDGET = ['Under $2,500 a month', '$2,500 – $10,000 a month', '$10,000 – $25,000 a month', '$25,000 – $50,000 a month', '$50,000 or more a month', 'Not sure yet'];
const WANT = ['Display placements', 'Sponsored insights', 'Newsletter sponsorship', 'Theme or sector sponsorship', 'Tool sponsorship', 'Lead generation', 'Something else'];
const WHEN = ['As soon as possible', 'Within a month', 'In 1–3 months', 'Just exploring'];
const css = document.createElement('style'); css.textContent = `
.adv-hero{background:linear-gradient(120deg,#0B1B3F 0%,#1E3A8A 55%,#2F6BFF 100%);color:#fff;border-radius:22px;padding:30px 28px;display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:24px;align-items:center}
.adv-hero h1{margin:0 0 10px;font:800 34px/1.1 'Space Grotesk',Inter,sans-serif;color:#fff}.adv-hero p{margin:0;font-size:16px;line-height:1.55;color:#D6E2FF}
.adv-hero a{display:inline-block;margin-top:18px;background:#00E38C;color:#0B1B3F;font:800 15px Inter,sans-serif;padding:12px 20px;border-radius:12px;text-decoration:none}
.adv-mock{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:14px;display:grid;gap:8px}.adv-mock div{background:rgba(255,255,255,.12);border-radius:8px;height:12px}.adv-mock .ad{height:auto;background:#FFF6CC;color:#0B1B3F;border-radius:10px;padding:10px 12px;font:700 13px Inter,sans-serif}.adv-mock .ad small{display:block;font:600 11px Inter,sans-serif;color:#8A5A00;margin-bottom:2px}
.adv-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px}.adv-g>div{background:#fff;border:1.5px solid var(--line,#E5EAF3);border-radius:16px;padding:16px;min-width:0}
.adv-g i{font-style:normal;font-size:24px}.adv-g b{display:block;font:800 15.5px Inter,sans-serif;color:#0B1B3F;margin:6px 0 4px}.adv-g p{margin:0;font-size:14px;line-height:1.5;color:#475569}
.adv-h2{margin:0 0 12px;font:800 22px 'Space Grotesk',Inter,sans-serif;color:#0B1B3F}.adv-who{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px}.adv-who>div{display:flex;gap:10px;align-items:flex-start;background:#F8FAFC;border-radius:14px;padding:12px 14px;min-width:0}.adv-who i{font-style:normal;font-size:22px}.adv-who b{display:block;font-size:14.5px;color:#0B1B3F}.adv-who span{font-size:13.5px;color:#475569}
.adv-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px;counter-reset:s}.adv-steps>div{position:relative;background:#fff;border:1.5px solid var(--line,#E5EAF3);border-radius:16px;padding:16px 16px 16px 58px;min-width:0}.adv-steps>div:before{counter-increment:s;content:counter(s);position:absolute;left:16px;top:16px;width:30px;height:30px;border-radius:50%;background:linear-gradient(90deg,#7C3AED,#2F6BFF);color:#fff;font:800 14px/30px Inter,sans-serif;text-align:center}.adv-steps b{display:block;color:#0B1B3F;font-size:15px}.adv-steps p{margin:3px 0 0;font-size:13.5px;color:#475569;line-height:1.45}
.adv-rules{margin:0;padding:0;list-style:none;display:grid;gap:8px}.adv-rules li{font-size:14.5px;color:#1E293B;padding-left:28px;position:relative}.adv-rules li:before{content:'✓';position:absolute;left:0;top:0;width:20px;height:20px;border-radius:50%;background:#E6F8EF;color:#00794A;font:800 12px/20px Inter,sans-serif;text-align:center}
.adv-f{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.adv-f .w{grid-column:1/-1}.adv-f label{display:block;font:700 13px Inter,sans-serif;color:#334155;margin-bottom:5px}.adv-f label em{font-style:normal;font-weight:500;color:#94A3B8}
.adv-f input,.adv-f select,.adv-f textarea{box-sizing:border-box;width:100%;padding:11px 13px;border-radius:11px;border:1.5px solid var(--line,#E5EAF3);font:500 14.5px Inter,sans-serif;background:#fff;color:#0B1B3F}.adv-f textarea{min-height:110px;resize:vertical}
.adv-f input:focus,.adv-f select:focus,.adv-f textarea:focus{outline:none;border-color:#2F6BFF;box-shadow:0 0 0 3px #EAF0FF}.adv-ck{display:flex;flex-wrap:wrap;gap:8px}.adv-ck span{display:inline-flex;gap:7px;align-items:center;background:#F8FAFC;border:1.5px solid var(--line,#E5EAF3);border-radius:999px;padding:7px 12px;font-size:13.5px;color:#1E293B;cursor:pointer}.adv-ck input{width:auto;margin:0;accent-color:#2F6BFF}
.adv-f button{padding:13px 22px;border-radius:12px;border:0;background:linear-gradient(90deg,#7C3AED,#2F6BFF);color:#fff;font:800 15px Inter,sans-serif;cursor:pointer}.adv-f button:disabled{opacity:.6;cursor:default}.adv-m{font-size:14px;margin-top:8px;min-height:20px}.adv-m.ok{color:#00794A;font-weight:700}.adv-m.er{color:#B01E36;font-weight:700}
@media(max-width:760px){.adv-hero{grid-template-columns:minmax(0,1fr);padding:24px 18px}.adv-hero h1{font-size:28px}.adv-mock{display:none}.adv-f{grid-template-columns:minmax(0,1fr)}}`;
document.head.appendChild(css);
function render() {
  document.title = 'Advertise With Us — Tickerwise';
  app.innerHTML = `<section class="sec" style="padding-top:26px"><div class="wrap" style="display:flex;flex-direction:column;gap:22px">
    <div class="adv-hero"><div><h1>Advertise On Tickerwise</h1><p>Reach investors at the moment they are researching their next move. Tickerwise is where people come to understand a stock, compare it with others and decide what to do. Your brand can be part of that decision.</p><a href="#adv-form" id="adv-go">Start A Conversation</a></div>
      <div class="adv-mock" aria-hidden="true"><div style="width:60%"></div><div></div><div style="width:85%"></div><div class="ad"><small>Sponsored</small>Your brand, next to the stocks your customers follow</div><div style="width:70%"></div><div style="width:45%"></div></div></div>
    <div><h2 class="adv-h2">Why Advertise With Us</h2><div class="adv-g">${WHY.map(w => `<div><i>${w[0]}</i><b>${esc(w[1])}</b><p>${esc(w[2])}</p></div>`).join('')}</div></div>
    <div class="card"><h2 class="adv-h2">Who You Will Reach</h2><div class="adv-who">${WHO.map(w => `<div><i>${w[0]}</i><div><b>${esc(w[1])}</b><span>${esc(w[2])}</span></div></div>`).join('')}</div><p class="muted" style="margin:12px 0 0;font-size:13.5px">Audience size, traffic and demographics are shared with advertisers on request.</p></div>
    <div><h2 class="adv-h2">Ways To Work With Us</h2><div class="adv-g">${OPT.map(w => `<div><i>${w[0]}</i><b>${esc(w[1])}</b><p>${esc(w[2])}</p></div>`).join('')}</div></div>
    <div><h2 class="adv-h2">How It Works</h2><div class="adv-steps"><div><b>Tell us your goal</b><p>Fill in the short form below: who you want to reach and roughly what you want to spend.</p></div><div><b>Get a plan</b><p>We reply within 2 business days with placements, timing and pricing that fit your goal.</p></div><div><b>Launch and measure</b><p>Your campaign goes live, and you get clear reporting on what it delivered.</p></div></div></div>
    <div class="card"><h2 class="adv-h2">Our Advertising Standards</h2><ul class="adv-rules">${RULES.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
    <div class="card" id="adv-form" style="scroll-margin-top:90px"><h2 class="adv-h2">Tell Us About Your Campaign</h2><p class="muted" style="margin:-4px 0 14px;font-size:14px">Fields marked optional can be left blank. We only use these details to reply to you.</p>
      <form class="adv-f" id="adv-f" novalidate>
        <div><label for="adv-n">Your Name</label><input id="adv-n" name="n" autocomplete="name" required></div>
        <div><label for="adv-c">Company</label><input id="adv-c" name="c" autocomplete="organization" required></div>
        <div><label for="adv-e">Work Email</label><input id="adv-e" name="e" type="email" autocomplete="email" required></div>
        <div><label for="adv-p">Phone <em>(optional)</em></label><input id="adv-p" name="p" type="tel" autocomplete="tel"></div>
        <div><label for="adv-w">Company Website <em>(optional)</em></label><input id="adv-w" name="w" type="url" placeholder="https://"></div>
        <div><label for="adv-b">Monthly Budget</label><select id="adv-b" name="b" required><option value="">Choose a range</option>${BUDGET.map(b => `<option>${esc(b)}</option>`).join('')}</select></div>
        <div class="w"><label>What Are You Interested In?</label><div class="adv-ck">${WANT.map((x, i) => `<label class="ck" style="margin:0;font-weight:500"><span><input type="checkbox" name="i" value="${esc(x)}" id="adv-i${i}">${esc(x)}</span></label>`).join('')}</div></div>
        <div><label for="adv-t">When Would You Like To Start?</label><select id="adv-t" name="t"><option value="">Choose one</option>${WHEN.map(b => `<option>${esc(b)}</option>`).join('')}</select></div>
        <div class="w"><label for="adv-msg">Tell Us More <em>(optional)</em></label><textarea id="adv-msg" name="m" maxlength="3000" placeholder="Your product, who you want to reach, and what success looks like."></textarea></div>
        <div class="w"><button type="submit">Send Inquiry</button><div class="adv-m" id="adv-m" role="status"></div></div>
      </form></div>
  </div></section>`;
  bind();
}
function bind() {
  $('#adv-go').onclick = e => { e.preventDefault(); $('#adv-form').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const f = $('#adv-f'), m = $('#adv-m');
  f.onsubmit = async e => { e.preventDefault(); m.className = 'adv-m';
    const v = k => (f[k] && f[k].value || '').trim(), em = v('e'), ints = $$('input[name=i]:checked', f).map(x => x.value);
    if (!v('n') || !v('c')) { m.className = 'adv-m er'; m.textContent = 'Please add your name and company.'; return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { m.className = 'adv-m er'; m.textContent = 'Please enter a valid email.'; return; }
    if (!v('b')) { m.className = 'adv-m er'; m.textContent = 'Please choose a budget range.'; return; }
    const btn = f.querySelector('button'); btn.disabled = true; m.textContent = 'Sending…';
    try { const t = PP.token ? await PP.token() : null;
      const r = await fetch(API + '/wix-data/v2/items', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: t || '' }, body: JSON.stringify({ dataCollectionId: 'AdInquiries', dataItem: { data: { name: v('n'), company: v('c'), email: em, phone: v('p'), website: v('w'), budget: v('b'), interests: ints.join(', '), timing: v('t'), message: v('m') } } }) });
      if (!r.ok) throw 0; m.className = 'adv-m ok'; m.textContent = 'Thank you. Your inquiry is in, and we will reply within 2 business days.'; f.reset(); }
    catch (x) { btn.disabled = false; m.className = 'adv-m er'; m.textContent = 'Something went wrong. Please try again in a moment.'; } };
}
/* Footer link: "Advertise With Us" in the Company column, on every page */
function foot() { const f = $('footer.foot'); if (!f || $('a[href="#/advertise"]', f)) return; const cols = $$('.foot-in > div', f), co = cols.find(c => /Company/i.test((c.querySelector('h4') || {}).textContent || '')) || cols[cols.length - 1]; if (!co) return; const a = document.createElement('a'); a.href = '#/advertise'; a.textContent = 'Advertise With Us'; co.appendChild(a); }
foot(); new MutationObserver(foot).observe(document.body, { childList: true });
const on = () => ROUTES.includes(location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0]);
window.addEventListener('hashchange', () => { if (on()) { render(); window.scrollTo(0, 0); } });
if (on()) render();
})();
