/* Tickerwise app47 (Dec 12, 2026): Mobile (#/mobile-app), linked from the footer as "Mobile App".
   Zev: like TipRanks' mobile-app page but our own words, professional, with many real phone screenshots of our own views,
   especially what makes us unique. There is no native app yet, so the page is honest: Tickerwise runs in the phone's browser,
   can be added to the home screen today, and store apps are "coming soon" (no store badges until they exist).
   Screenshots: site/img/mobile/*.jpg (taken from the live site at phone size on Dec 12, 2026; no personal data in them). */
(function () {
if (window.TWP47) return; window.TWP47 = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, app = $('#app'); if (!app) return;
const esc = X.esc || (s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
const IMG = n => 'https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/site/img/mobile/' + n + '.jpg';
const ROUTES = ['mobile-app', 'mobile'];
const FEAT = [
  ['stock', 'Any Stock, Explained Before Your Coffee Cools', 'Logo, price, sector, trend and the full story of the company on one screen. Search a ticker and get the answer, not a wall of numbers.', ['Every stock we cover', 'Daily updates', 'Plain English'], '#/stock/AMD'],
  ['report-card', 'Grades, Not Guesswork', 'Momentum, earnings, growth, profitability and health, graded A to F against the rest of the sector, with the rank behind every grade.', ['Only on Tickerwise', 'Ranked within its sector'], '#/stock/AMD'],
  ['bull-bear', 'Hear Both Sides Before You Buy', 'The bull case and the bear case, built from the numbers, side by side. Then cast your own vote.', ['Only on Tickerwise', 'Both sides, every stock'], '#/stock/AMD'],
  ['worries', 'Know What Keeps The Market Up At Night', 'Every big worry ranked by how much it could hurt stocks and when its next key date lands. Tap one to read the whole story.', ['Only on Tickerwise', 'Reviewed every week'], '#/market-worries'],
  ['fed-watch', 'Read The Fed Like A Pro', 'Hike, hold or cut odds for every meeting through 2028, plus inflation, yields and rates back to 1954.', ['Every meeting', 'Rates since 1954'], '#/fed-watch'],
  ['crashes', 'History In Your Pocket When Markets Shake', 'Every drop since 1950: how deep it went, how long it lasted and how fast it came back. The calmest thing to read on a red day.', ['Only on Tickerwise', 'Since 1950'], '#/crashes'],
  ['compare', 'Settle The Debate In One Tap', 'Two stocks, 27 metrics, one clear scoreboard. Perfect for the group chat argument.', ['27 metrics', 'Any two stocks'], '#/compare/AMD,NVDA'],
  ['ai-prompts', 'Ask Better Questions', '210 ready-made questions on earnings, leadership, valuation and risk. Pick a stock, tap a question, get an answer.', ['Upgraded Plan', '14 topics'], '#/ai-prompts']];
const PERKS = [['⚡', 'Nothing to install', 'Open it in your phone’s browser and go.'], ['🔄', 'Synced everywhere', 'Your watchlist and portfolio follow your login.'], ['👍', 'Built for one thumb', 'Big targets, no sideways scrolling, nothing squeezed.'], ['🆓', 'Free to start', 'Research, watchlists and paper trading cost nothing.']];
const css = document.createElement('style'); css.textContent = `
.mob-hero{position:relative;overflow:hidden;border-radius:26px;background:radial-gradient(1200px 500px at 85% -10%,#7C4DFF55,transparent 60%),radial-gradient(900px 500px at -10% 110%,#00C17644,transparent 60%),linear-gradient(135deg,#071430,#0B1B3F 45%,#13285E);color:#fff;padding:40px 34px 0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;align-items:end}
.mob-hero h1{margin:0 0 14px;font:800 46px/1.03 'Space Grotesk',Inter,sans-serif;letter-spacing:-.02em;color:#fff}.mob-hero h1 em{font-style:normal;background:linear-gradient(90deg,#00E38C,#7CC4FF);-webkit-background-clip:text;background-clip:text;color:transparent}
.mob-hero p{margin:0 0 20px;font-size:17px;line-height:1.55;color:#C9D6F5;max-width:520px}.mob-hero>div:first-child{padding-bottom:40px}
.mob-cta{display:flex;flex-wrap:wrap;gap:10px}.mob-cta a{display:inline-flex;align-items:center;gap:8px;padding:13px 18px;border-radius:14px;font:800 15px Inter,sans-serif;text-decoration:none}
.mob-cta .p{background:#00E38C;color:#0B1B3F}.mob-cta .s{background:rgba(255,255,255,.1);color:#fff;border:1.5px solid rgba(255,255,255,.3)}
.mob-soon{display:inline-flex;gap:8px;margin-top:16px;flex-wrap:wrap}.mob-soon span{font:700 12.5px Inter,sans-serif;color:#C9D6F5;border:1px dashed rgba(255,255,255,.35);border-radius:999px;padding:6px 12px}
.mob-stage{position:relative;height:470px}.mob-ph{position:absolute;bottom:-40px;width:230px;border-radius:34px;background:#0A0F1F;padding:30px 9px 12px;box-shadow:0 30px 60px rgba(0,0,0,.45),0 0 0 1.5px rgba(255,255,255,.12) inset}
.mob-ph img{display:block;width:100%!important;height:auto!important;max-width:none;aspect-ratio:375/812;object-fit:cover;border-radius:26px}.mob-ph:before{content:'';position:absolute;top:9px;left:50%;transform:translateX(-50%);width:70px;height:18px;background:#0A0F1F;border-radius:12px;z-index:2}
.mob-ph.a{left:6%;transform:rotate(-8deg);z-index:1;opacity:.9}.mob-ph.b{left:30%;z-index:3;bottom:-20px}.mob-ph.c{left:56%;transform:rotate(8deg);z-index:2;opacity:.9}
.mob-perks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:12px}.mob-perks>div{background:#fff;border:1.5px solid var(--line,#E5EAF3);border-radius:16px;padding:16px;min-width:0}.mob-perks i{font-style:normal;font-size:24px}.mob-perks b{display:block;font:800 15px Inter,sans-serif;color:#0B1B3F;margin:6px 0 3px}.mob-perks p{margin:0;font-size:13.5px;color:#475569;line-height:1.45}
.mob-f{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:40px;align-items:center;background:#fff;border:1.5px solid var(--line,#E5EAF3);border-radius:24px;padding:30px 34px;overflow:hidden}
.mob-f.r{grid-template-columns:300px minmax(0,1fr)}.mob-f.r .mob-ft{order:2}
.mob-f h2{margin:6px 0 10px;font:800 30px/1.12 'Space Grotesk',Inter,sans-serif;color:#0B1B3F;letter-spacing:-.01em}.mob-f p{margin:0 0 14px;font-size:16px;line-height:1.6;color:#334155;max-width:520px}
.mob-n{font:800 13px Inter,sans-serif;color:#7C3AED;letter-spacing:.08em}.mob-tags{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}.mob-tags span{font:700 12.5px Inter,sans-serif;padding:5px 11px;border-radius:999px;background:#F1F5FB;color:#334155}.mob-tags span.u{background:linear-gradient(90deg,#7C3AED,#2F6BFF);color:#fff}
.mob-f a.go{font:800 14.5px Inter,sans-serif;color:#2F6BFF;text-decoration:none}
.mob-f .mob-ph{position:relative;bottom:auto;left:auto;width:250px;margin:0 auto;transform:none;opacity:1}
.mob-f:nth-of-type(odd){background:linear-gradient(180deg,#fff,#F7F9FF)}
.mob-strip{display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;padding:6px 4px 18px;-webkit-overflow-scrolling:touch}.mob-strip>div{flex:0 0 200px;scroll-snap-align:start;text-align:center}.mob-strip .mob-ph{position:relative;bottom:auto;left:auto;width:200px;transform:none;opacity:1;padding:24px 7px 10px;border-radius:28px}.mob-strip .mob-ph img{border-radius:22px}.mob-strip .mob-ph:before{top:7px;width:56px;height:14px}.mob-strip b{display:block;margin-top:10px;font:700 13.5px Inter,sans-serif;color:#0B1B3F}
.mob-how{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.mob-how>div{background:#fff;border:1.5px solid var(--line,#E5EAF3);border-radius:18px;padding:18px;min-width:0}.mob-how b{font:800 16px Inter,sans-serif;color:#0B1B3F}.mob-how ol{margin:10px 0 0;padding-left:20px;font-size:14.5px;line-height:1.7;color:#334155}
.mob-end{text-align:center;border-radius:26px;padding:40px 24px;background:linear-gradient(120deg,#0B1B3F,#1E3A8A 60%,#2F6BFF);color:#fff}.mob-end h2{margin:0 0 8px;font:800 34px/1.1 'Space Grotesk',Inter,sans-serif;color:#fff}.mob-end p{margin:0 0 20px;color:#C9D6F5;font-size:16px}
@media(max-width:860px){.mob-hero{grid-template-columns:minmax(0,1fr);padding:28px 20px 0}.mob-hero h1{font-size:34px}.mob-hero>div:first-child{padding-bottom:0}.mob-stage{height:340px;overflow:hidden;margin:0 -20px}.mob-ph{width:170px;top:16px;bottom:auto!important}.mob-ph.a{left:2%}.mob-ph.b{left:calc(50% - 90px)}.mob-ph.c{left:auto;right:2%}
  .mob-f,.mob-f.r{grid-template-columns:minmax(0,1fr);padding:22px 18px;gap:18px}.mob-f.r .mob-ft{order:0}.mob-f h2{font-size:24px}.mob-f .mob-ph{width:220px}.mob-how{grid-template-columns:minmax(0,1fr)}.mob-end h2{font-size:26px}}`;
document.head.appendChild(css);
const phone = (n, cls) => `<div class="mob-ph ${cls || ''}"><img src="${IMG(n)}" alt="Tickerwise on a phone: ${esc(n.replace(/-/g, ' '))}" loading="lazy" width="375" height="812"></div>`;
function render() {
  document.title = 'Tickerwise On Your Phone';
  app.innerHTML = `<section class="sec" style="padding-top:26px"><div class="wrap" style="display:flex;flex-direction:column;gap:26px">
    <div class="mob-hero"><div><h1>The Whole Market.<br><em>One Thumb Away.</em></h1><p>Research a stock in the checkout line. Check the Fed before your meeting. See what the market is worried about before the opening bell. Tickerwise was designed for your phone first, so nothing is squeezed, hidden or left out.</p>
      <div class="mob-cta"><a class="p" href="#/stock/AMD">Try It On Your Phone</a><a class="s" href="#mob-how">Add To Home Screen</a></div><div class="mob-soon"><span>📱 iPhone app: coming soon</span><span>🤖 Android app: coming soon</span></div></div>
      <div class="mob-stage">${phone('report-card', 'a')}${phone('stock', 'b')}${phone('worries', 'c')}</div></div>
    <div class="mob-perks">${PERKS.map(p => `<div><i>${p[0]}</i><b>${esc(p[1])}</b><p>${esc(p[2])}</p></div>`).join('')}</div>
    <div style="text-align:center;margin-top:6px"><h2 class="adv-h2" style="font-size:30px;margin:0">Made For The Moments Between Moments</h2><p class="muted" style="margin:6px 0 0;font-size:15.5px">Real screens from Tickerwise on a phone. The ones marked “Only on Tickerwise” you won’t find on the big finance sites.</p></div>
    ${FEAT.map((f, i) => `<div class="mob-f${i % 2 ? ' r' : ''}"><div class="mob-ft"><span class="mob-n">${String(i + 1).padStart(2, '0')}</span><h2>${esc(f[1])}</h2><p>${esc(f[2])}</p><div class="mob-tags">${f[3].map(t => `<span class="${/Only on/.test(t) ? 'u' : ''}">${/Only on/.test(t) ? '★ ' : ''}${esc(t)}</span>`).join('')}</div><a class="go" href="${f[4]}">See it live →</a></div>${phone(f[0])}</div>`).join('')}
    <div><h2 class="adv-h2" style="text-align:center;font-size:26px">Swipe Through Tickerwise</h2><div class="mob-strip">${FEAT.map(f => `<div>${phone(f[0])}<b>${esc(f[1].split(/[,.]/)[0])}</b></div>`).join('')}</div></div>
    <div id="mob-how" style="scroll-margin-top:90px"><h2 class="adv-h2" style="text-align:center;font-size:26px">Put Tickerwise On Your Home Screen In 10 Seconds</h2><p class="muted" style="text-align:center;margin:-4px 0 16px;font-size:15px">It sits on your home screen with its own icon, one tap away. No store, no download.</p>
      <div class="mob-how"><div><b>📱 On iPhone (Safari)</b><ol><li>Open Tickerwise in Safari.</li><li>Tap the Share button.</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol></div><div><b>🤖 On Android (Chrome)</b><ol><li>Open Tickerwise in Chrome.</li><li>Tap the ⋮ menu.</li><li>Choose <b>Add to Home screen</b>.</li></ol></div></div></div>
    <div class="mob-end"><h2>Your Next Good Decision Can Start Anywhere</h2><p>Free to start. No download. Just open Tickerwise on your phone.</p><div class="mob-cta" style="justify-content:center"><a class="p" href="#/screener">Find A Stock</a><a class="s" href="#" data-login="up">Create A Free Account</a></div></div>
  </div></section>`;
}
function foot() { const f = $('footer.foot'); if (!f || $('a[href="#/mobile-app"]', f)) return; const cols = $$('.foot-in > div', f), co = cols.find(c => /Company/i.test((c.querySelector('h4') || {}).textContent || '')) || cols[cols.length - 1]; if (!co) return; const a = document.createElement('a'); a.href = '#/mobile-app'; a.textContent = 'Mobile App'; const ca = $('a[href="#/careers"]', co); if (ca) ca.after(a); else co.appendChild(a); }
foot(); new MutationObserver(foot).observe(document.body, { childList: true });
const on = () => ROUTES.includes(location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0]);
window.addEventListener('hashchange', () => { if (on()) { render(); window.scrollTo(0, 0); } });
if (on()) render();
})();
