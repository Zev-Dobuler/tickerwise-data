/* Tickerwise app44 (Dec 12, 2026): Affiliate Program (#/affiliates), linked from the footer only.
   Zev: an affiliate page like TipRanks and other competitors have, in our own words and our own pitch.
   Terms shown are PROPOSED (Zev to approve before launch): 30% recurring on Upgraded Plan payments for 12 months, 90-day tracking,
   monthly payouts from $50. Applications go to the Wix collection "AffiliateApplications" (anyone may insert, only admins read).
   Reuses the .adv-* styles from app43. */
(function () {
if (window.TWP44) return; window.TWP44 = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, PP = window.TWPP || {}, app = $('#app'); if (!app) return;
const esc = X.esc || (s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
const API = 'https://www.wixapis.com', ROUTES = ['affiliates', 'affiliate'];
const TERMS = [['30%', 'recurring commission', 'on every Upgraded Plan payment for the first 12 months'], ['90 days', 'tracking window', 'if someone signs up through you and upgrades within 90 days, it counts'], ['Monthly', 'payouts', 'paid each month once you pass $50'], ['$0', 'to join', 'free to apply, no minimum audience']];
const WHY = [
  ['🎁', 'Easy To Say Yes To', 'Your audience can start free, with Paper Trading and core research included. People who try it before paying are the ones who stay.'],
  ['🔁', 'Earn While They Stay', 'You are paid on every monthly payment for a full year, not just the first one. Loyal subscribers keep paying you.'],
  ['🧠', 'Research That Explains Itself', 'Every score shows its parts and every risk shows its reason, so you can recommend it to beginners and pros alike without overselling.'],
  ['🔗', 'Link To Anything', 'Send people to a single stock, a comparison, a theme or Market Risks & Worries. Every Tickerwise page can carry your partner tag.']];
const WHO = [['🎥', 'Finance creators', 'YouTube, TikTok, Instagram and podcasts'], ['📬', 'Newsletter writers', 'market, stock-pick and personal-finance letters'], ['✍️', 'Bloggers and educators', 'investing guides, courses and classrooms'], ['💬', 'Trading communities', 'Discord, Telegram, Reddit and investing clubs'], ['🧮', 'Fintech and tools', 'apps, calculators and finance comparison sites']];
const KIT = [['🏷️', 'Your Own Link And Code', 'A personal link plus a discount code your audience can use.'], ['🖼️', 'Ready-Made Assets', 'Banners, stock cards, screenshots and short copy you can use as is.'], ['📊', 'Live Dashboard', 'See clicks, sign-ups, upgrades and earnings as they happen.'], ['🙋', 'A Real Person', 'A partner manager to help with ideas, assets and questions.'], ['🚀', 'Early Access', 'Try new features before launch so your content is first.']];
const RULES = ['Always say that you are a Tickerwise affiliate.', 'Never promise returns or call anything a sure thing.', 'No spam, fake reviews or misleading claims.', 'Don’t bid on “Tickerwise” in search ads.'];
const FAQ = [
  ['Does it cost anything to join?', 'No. Applying and taking part are free.'],
  ['Do I need a big audience?', 'No. A small, engaged audience that trusts you often does better than a large one. Tell us how you plan to share Tickerwise and we will look at every application.'],
  ['When and how do I get paid?', 'Commissions are paid monthly once your balance passes $50. Payment methods are confirmed when you are approved.'],
  ['What exactly earns a commission?', 'Upgraded Plan payments from people who signed up through your link or code and upgraded within 90 days. Refunded or fraudulent payments don’t count.'],
  ['Can I join from outside the United States?', 'Yes. We accept partners from most countries.'],
  ['How long does approval take?', 'We aim to reply within 3 business days.']];
const KIND = ['YouTube', 'TikTok or Instagram', 'Podcast', 'Newsletter', 'Blog or website', 'Discord, Telegram or Reddit community', 'App or fintech tool', 'Other'];
const SIZE = ['Under 1,000', '1,000 – 10,000', '10,000 – 50,000', '50,000 – 250,000', '250,000 or more'];
const css = document.createElement('style'); css.textContent = `
.aff-t{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:12px}.aff-t>div{background:#fff;border:1.5px solid var(--line,#E5EAF3);border-radius:16px;padding:16px;min-width:0;text-align:center}
.aff-t b{display:block;font:800 30px 'Space Grotesk',Inter,sans-serif;background:linear-gradient(90deg,#7C3AED,#2F6BFF);-webkit-background-clip:text;background-clip:text;color:transparent}.aff-t span{display:block;font:800 14px Inter,sans-serif;color:#0B1B3F;margin-top:2px}.aff-t small{display:block;font-size:12.5px;color:#64748B;margin-top:4px;line-height:1.4}
.aff-faq details{border-bottom:1px solid #EEF2F7;padding:10px 0}.aff-faq summary{cursor:pointer;font:700 15px Inter,sans-serif;color:#0B1B3F}.aff-faq p{margin:8px 0 2px;font-size:14px;color:#475569;line-height:1.5}
.aff-ok{display:flex;gap:8px;align-items:flex-start;font-size:13.5px;color:#334155}.aff-ok input{width:auto;margin-top:3px;accent-color:#2F6BFF}
.aff-hero{background:linear-gradient(120deg,#062A22 0%,#0B5B45 50%,#00A86B 100%)}`;
document.head.appendChild(css);
function render() {
  document.title = 'Affiliate Program — Tickerwise';
  app.innerHTML = `<section class="sec" style="padding-top:26px"><div class="wrap" style="display:flex;flex-direction:column;gap:22px">
    <div class="adv-hero aff-hero"><div><h1>The Tickerwise Partner Program</h1><p>Recommend the stock research site you would use yourself, and get paid every month your audience stays with us. Built for creators, writers and communities who care about helping people invest smarter.</p><a href="#aff-form" id="aff-go">Apply To Join</a></div>
      <div class="adv-mock" aria-hidden="true"><div class="ad" style="background:#E6F8EF"><small style="color:#00794A">Your Partner Dashboard</small>12 new sign-ups · 4 upgrades</div><div style="width:70%"></div><div class="ad" style="background:#fff"><small style="color:#64748B">This Month</small>Commission earned: grows with every renewal</div><div style="width:50%"></div></div></div>
    <div><h2 class="adv-h2">The Terms At A Glance</h2><div class="aff-t">${TERMS.map(t => `<div><b>${esc(t[0])}</b><span>${esc(t[1])}</span><small>${esc(t[2])}</small></div>`).join('')}</div><p class="muted" style="margin:10px 0 0;font-size:13px">Proposed terms for our launch. Your final terms are confirmed in writing when you are approved.</p></div>
    <div><h2 class="adv-h2">Why Partners Choose Tickerwise</h2><div class="adv-g">${WHY.map(w => `<div><i>${w[0]}</i><b>${esc(w[1])}</b><p>${esc(w[2])}</p></div>`).join('')}</div></div>
    <div class="card"><h2 class="adv-h2">Who It’s For</h2><div class="adv-who">${WHO.map(w => `<div><i>${w[0]}</i><div><b>${esc(w[1])}</b><span>${esc(w[2])}</span></div></div>`).join('')}</div></div>
    <div><h2 class="adv-h2">What You Get</h2><div class="adv-g">${KIT.map(w => `<div><i>${w[0]}</i><b>${esc(w[1])}</b><p>${esc(w[2])}</p></div>`).join('')}</div></div>
    <div><h2 class="adv-h2">How It Works</h2><div class="adv-steps"><div><b>Apply</b><p>Tell us where you reach people and how you would share Tickerwise.</p></div><div><b>Get approved</b><p>We review your channel and send your link, code and starter kit.</p></div><div><b>Share</b><p>Use your link in videos, posts, emails and communities.</p></div><div><b>Get paid</b><p>Track results in your dashboard and receive payouts every month.</p></div></div></div>
    <div class="card"><h2 class="adv-h2">Promote It The Right Way</h2><ul class="adv-rules">${RULES.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
    <div class="card aff-faq"><h2 class="adv-h2">Questions</h2>${FAQ.map(q => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}</div>
    <div class="card" id="aff-form" style="scroll-margin-top:90px"><h2 class="adv-h2">Apply To Become A Partner</h2><p class="muted" style="margin:-4px 0 14px;font-size:14px">It takes about 2 minutes. We only use these details to review your application and reply.</p>
      <form class="adv-f" id="aff-f" novalidate>
        <div><label for="aff-n">Your Name</label><input id="aff-n" name="n" autocomplete="name" required></div>
        <div><label for="aff-e">Email</label><input id="aff-e" name="e" type="email" autocomplete="email" required></div>
        <div><label for="aff-u">Link To Your Main Channel</label><input id="aff-u" name="u" type="url" placeholder="https://" required></div>
        <div><label for="aff-k">Channel Type</label><select id="aff-k" name="k" required><option value="">Choose one</option>${KIND.map(b => `<option>${esc(b)}</option>`).join('')}</select></div>
        <div><label for="aff-s">Audience Size</label><select id="aff-s" name="s" required><option value="">Followers, subscribers or members</option>${SIZE.map(b => `<option>${esc(b)}</option>`).join('')}</select></div>
        <div><label for="aff-c">Country</label><input id="aff-c" name="c" autocomplete="country-name"></div>
        <div class="w"><label for="aff-p">How Would You Share Tickerwise? <em>(optional)</em></label><textarea id="aff-p" name="p" maxlength="3000" placeholder="For example: a monthly stock-pick video, a newsletter section, or a pinned post in my community."></textarea></div>
        <div class="w"><label class="aff-ok" style="font-weight:500"><input type="checkbox" name="ok" id="aff-ok"> I agree to promote Tickerwise honestly and to say that I am an affiliate.</label></div>
        <div class="w"><button type="submit">Send Application</button><div class="adv-m" id="aff-m" role="status"></div></div>
      </form></div>
  </div></section>`;
  bind();
}
function bind() {
  $('#aff-go').onclick = e => { e.preventDefault(); $('#aff-form').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const f = $('#aff-f'), m = $('#aff-m');
  f.onsubmit = async e => { e.preventDefault(); m.className = 'adv-m'; const v = k => (f[k] && f[k].value || '').trim(), em = v('e'), bad = t => { m.className = 'adv-m er'; m.textContent = t; };
    if (!v('n')) return bad('Please add your name.'); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return bad('Please enter a valid email.');
    if (!v('u')) return bad('Please add a link to your main channel.'); if (!v('k') || !v('s')) return bad('Please choose your channel type and audience size.'); if (!f.ok.checked) return bad('Please agree to the honest-promotion rule.');
    const btn = f.querySelector('button'); btn.disabled = true; m.textContent = 'Sending…';
    try { const t = PP.token ? await PP.token() : null;
      const r = await fetch(API + '/wix-data/v2/items', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: t || '' }, body: JSON.stringify({ dataCollectionId: 'AffiliateApplications', dataItem: { data: { name: v('n'), email: em, channel: v('u'), kind: v('k'), audience: v('s'), country: v('c'), plan: v('p') } } }) });
      if (!r.ok) throw 0; m.className = 'adv-m ok'; m.textContent = 'Thank you! Your application is in. We aim to reply within 3 business days.'; f.reset(); }
    catch (x) { btn.disabled = false; bad('Something went wrong. Please try again in a moment.'); } };
}
function foot() { const f = $('footer.foot'); if (!f || $('a[href="#/affiliates"]', f)) return; const cols = $$('.foot-in > div', f), co = cols.find(c => /Company/i.test((c.querySelector('h4') || {}).textContent || '')) || cols[cols.length - 1]; if (!co) return; const a = document.createElement('a'); a.href = '#/affiliates'; a.textContent = 'Affiliate Program'; co.appendChild(a); }
foot(); new MutationObserver(foot).observe(document.body, { childList: true });
const on = () => ROUTES.includes(location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0]);
window.addEventListener('hashchange', () => { if (on()) { render(); window.scrollTo(0, 0); } });
if (on()) render();
})();
