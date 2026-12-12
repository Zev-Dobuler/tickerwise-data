/* Tickerwise app46 (Dec 12, 2026): Careers (#/careers), linked from the footer.
   Zev: like competitors' careers pages, in our own words: a company that wants to change people's financial futures by giving them
   the data to make good decisions. No open positions yet, so the page says so and invites people to check back.
   Reuses the .adv-* / .aff-* styles from app43 and app44. */
(function () {
if (window.TWP46) return; window.TWP46 = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, app = $('#app'); if (!app) return;
const esc = X.esc || (s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
const ROUTES = ['careers', 'jobs'];
const WHY = [['🧭', 'Work That Changes Outcomes', 'A good decision about money can change a family’s next twenty years. What we build helps people make those decisions with clear eyes.'], ['🔓', 'Open The Doors', 'The research tools that used to sit behind expensive terminals should belong to everyone. We are here to put them in every pocket.'], ['📐', 'Truth Over Hype', 'We show the reasons behind every number, including the ones people don’t want to hear. No hot tips, no hype, no shortcuts.'], ['🌱', 'Learning Is The Product', 'Every page should leave someone a slightly better investor than they were when they arrived.']];
const VALUES = [['Show your work', 'Explain the why, in code reviews, in meetings and on every page we ship.'], ['Users first, always', 'If it helps the investor, we do it. If it only helps us, we don’t.'], ['Small team, big ownership', 'Everyone owns real problems from idea to launch, and sees their work in front of users fast.'], ['Simple beats clever', 'The best feature is the one a beginner understands in five seconds.'], ['Stay curious', 'Markets change every day. So do we.']];
const LIFE = [['🌍', 'Remote-friendly', 'Great work happens anywhere with a good connection.'], ['⏰', 'Flexible hours', 'We care about results, not about when you are online.'], ['📚', 'Room to grow', 'Learn markets, data and product alongside people who love them.'], ['🚀', 'Early-stage impact', 'Join while every decision still shapes what the company becomes.']];
const FUTURE = ['Engineering', 'Data and market research', 'Design', 'Content and education', 'Community', 'Growth and marketing', 'Partnerships'];
function render() {
  document.title = 'Careers — Tickerwise';
  app.innerHTML = `<section class="sec" style="padding-top:26px"><div class="wrap" style="display:flex;flex-direction:column;gap:24px">
    <div class="adv-hero" style="background:linear-gradient(120deg,#2A0B5E 0%,#5B21B6 50%,#2F6BFF 100%)"><div><h1>Help People Build Better Financial Futures</h1><p>Most people make big money decisions with too little information and too much noise. At Tickerwise, we are building the place where anyone can understand a company, weigh the risks and decide for themselves. If that sounds like work worth doing, you are in the right place.</p><a href="#car-open" id="car-go">See Open Positions</a></div>
      <div class="adv-mock" aria-hidden="true"><div class="ad" style="background:#fff"><small style="color:#64748B">Our Mission</small>Clear data. Better decisions. Stronger futures.</div><div style="width:65%"></div><div class="ad" style="background:#F1ECFF"><small style="color:#5B21B6">How</small>Research that explains itself, free at its core</div><div style="width:40%"></div></div></div>
    <div><h2 class="adv-h2">Why Work Here</h2><div class="adv-g">${WHY.map(w => `<div><i>${w[0]}</i><b>${esc(w[1])}</b><p>${esc(w[2])}</p></div>`).join('')}</div></div>
    <div class="card"><h2 class="adv-h2">How We Work</h2><ul class="adv-rules">${VALUES.map(v => `<li><b style="color:#0B1B3F">${esc(v[0])}.</b> ${esc(v[1])}</li>`).join('')}</ul></div>
    <div><h2 class="adv-h2">Life At Tickerwise</h2><div class="adv-g">${LIFE.map(w => `<div><i>${w[0]}</i><b>${esc(w[1])}</b><p>${esc(w[2])}</p></div>`).join('')}</div></div>
    <div class="card" id="car-open" style="scroll-margin-top:90px;text-align:center;padding:30px 20px"><div style="font-size:40px">🔭</div><h2 class="adv-h2" style="margin:6px 0 8px">Open Positions</h2>
      <p style="margin:0 auto 6px;max-width:560px;font-size:16px;line-height:1.6;color:#1E293B"><b>There are no open positions right now.</b></p>
      <p style="margin:0 auto;max-width:560px;font-size:15px;line-height:1.6;color:#475569">We are growing, and new roles will be posted here first.<br>Please check back in the future.</p>
      <p style="margin:18px 0 8px;font:700 13px Inter,sans-serif;color:#64748B">Teams we expect to grow</p><div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">${FUTURE.map(f => `<span style="background:#F1F5FB;border-radius:999px;padding:6px 12px;font-size:13.5px;color:#334155">${esc(f)}</span>`).join('')}</div></div>
    <div class="card"><h2 class="adv-h2">Other Ways To Get Involved</h2><div class="adv-g"><div><i>✍️</i><b>Write For Tickerwise</b><p>Love researching stocks? Publish your work for our readers.</p><a href="#/insights/write" style="display:inline-block;margin-top:8px;font:700 13.5px Inter,sans-serif;color:#2F6BFF;text-decoration:none">Become a contributor →</a></div><div><i>🤝</i><b>Affiliate Program</b><p>Recommend Tickerwise to your audience and earn every month they stay.</p><a href="#/affiliates" style="display:inline-block;margin-top:8px;font:700 13.5px Inter,sans-serif;color:#2F6BFF;text-decoration:none">Become a partner →</a></div><div><i>🏢</i><b>About Tickerwise</b><p>Learn what we build and why.</p><a href="#/about" style="display:inline-block;margin-top:8px;font:700 13.5px Inter,sans-serif;color:#2F6BFF;text-decoration:none">About us →</a></div></div></div>
    <p class="muted" style="margin:0;font-size:13px">Tickerwise is an equal opportunity employer. We welcome people of every background and hire on skills, curiosity and character.</p>
  </div></section>`;
  $('#car-go').onclick = e => { e.preventDefault(); $('#car-open').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
}
function foot() { const f = $('footer.foot'); if (!f || $('a[href="#/careers"]', f)) return; const cols = $$('.foot-in > div', f), co = cols.find(c => /Company/i.test((c.querySelector('h4') || {}).textContent || '')) || cols[cols.length - 1]; if (!co) return; const a = document.createElement('a'); a.href = '#/careers'; a.textContent = 'Careers'; const ab = $('a[href="#/about"]', co); if (ab) ab.after(a); else co.appendChild(a); }
foot(); new MutationObserver(foot).observe(document.body, { childList: true });
const on = () => ROUTES.includes(location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0]);
window.addEventListener('hashchange', () => { if (on()) { render(); window.scrollTo(0, 0); } });
if (on()) render();
})();
