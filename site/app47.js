/* Tickerwise app47 (Dec 12, 2026): Mobile (#/mobile-app), linked from the footer as "Mobile App".
   v2 (Zev, Dec 12, 2026): "much more fancy, technologically advanced, futuristic": the one page on the site with heavy motion.
   - Phone screens SCROLL by themselves: each phone shows a tall, stitched screenshot of a real Tickerwise page (site/img/mobile/tall/*.jpg,
     taken at phone size on Dec 12, 2026; no personal data) that glides down and back up.
   - Phones float and tilt at different angles (some straight, some tilted), in 3D, and lean toward the mouse in the hero.
   - Background: a live particle network on a canvas, drifting aurora glows and a moving perspective grid.
   - Logo marquee of the companies we cover (two rows, opposite directions), animated counters, reveal-on-scroll, glowing CTA.
   - Everything stops for visitors who ask their device for reduced motion. No native app yet: "coming soon", no store badges. */
(function () {
if (window.TWP47) return; window.TWP47 = 1;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const X = window.TWX || {}, app = $('#app'); if (!app) return;
const esc = X.esc || (s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
const IMG = n => 'https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/site/img/mobile/tall/' + n + '.jpg';
const TALL = { stock: 2156, 'report-card': 2156, 'bull-bear': 1484, worries: 2156, 'fed-watch': 2156, crashes: 1484, compare: 2156, 'ai-prompts': 1484 };
const ROUTES = ['mobile-app', 'mobile'];
/* [image, title, text, tags, link, tilt (deg), lean (deg), accent] */
const FEAT = [
  ['stock', 'Any Stock, Explained Before Your Coffee Cools', 'Logo, price, sector, trend, the Tickerwise Score and the full story of the company, all on one screen. Search a ticker and get the answer, not a wall of numbers.', ['Every stock we cover', 'Daily updates', 'Plain English'], '#/stock/AMD', -6, 14, '#2F6BFF'],
  ['report-card', 'Grades, Not Guesswork', 'Momentum, earnings, growth, profitability and health, graded A to F against the rest of the sector, with the rank behind every grade.', ['Only on Tickerwise', 'Ranked within its sector'], '#/stock/AMD', 0, -12, '#7C3AED'],
  ['bull-bear', 'Hear Both Sides Before You Buy', 'The bull case and the bear case, built from the numbers, side by side. Then cast your own vote.', ['Only on Tickerwise', 'Both sides, every stock'], '#/stock/AMD', 7, 16, '#00C176'],
  ['worries', 'Know What Keeps The Market Up At Night', 'Every big worry ranked by how much it could hurt stocks and when its next key date lands. Tap one to read the whole story.', ['Only on Tickerwise', 'Reviewed every week'], '#/market-worries', -4, -16, '#F43F5E'],
  ['fed-watch', 'Read The Fed Like A Pro', 'Hike, hold or cut odds for every meeting through 2028, plus inflation, yields and rates back to 1954.', ['Every meeting', 'Rates since 1954'], '#/fed-watch', 0, 12, '#F5A524'],
  ['crashes', 'History In Your Pocket When Markets Shake', 'Every drop since 1950: how deep it went, how long it lasted and how fast it came back. The calmest thing to read on a red day.', ['Only on Tickerwise', 'Since 1950'], '#/crashes', 6, -14, '#06B6D4'],
  ['compare', 'Settle The Debate In One Tap', 'Two stocks, 27 metrics, one clear scoreboard. Perfect for the group chat argument.', ['27 metrics', 'Any two stocks'], '#/compare/AMD,NVDA', -7, 16, '#8B5CF6'],
  ['ai-prompts', 'Ask Better Questions', '210 ready-made questions on earnings, leadership, valuation and risk. Pick a stock, tap a question, get an answer.', ['Upgraded Plan', '14 topics'], '#/ai-prompts', 3, -12, '#22D3EE']];
const PERKS = [['⚡', 'Nothing to install', 'Open it in your phone’s browser and go.'], ['🔄', 'Synced everywhere', 'Your watchlist and portfolio follow your login.'], ['👍', 'Built for one thumb', 'Big targets, no sideways scrolling, nothing squeezed.'], ['🆓', 'Free to start', 'Research, watchlists and paper trading cost nothing.']];
const WORDS = ['Research', 'Compare', 'Predict', 'Practice', 'Decide'];
const css = document.createElement('style'); css.textContent = `
.mx{position:relative;isolation:isolate;background:#040A1C;color:#E6EDFF;overflow:hidden;font-family:Inter,sans-serif}
.mx canvas.net{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
.mx .aur{position:absolute;z-index:-2;border-radius:50%;filter:blur(80px);opacity:.55;pointer-events:none;animation:mxAur 18s ease-in-out infinite alternate}
.mx .aur.a{width:620px;height:620px;left:-160px;top:-120px;background:#3B2BFF}.mx .aur.b{width:520px;height:520px;right:-140px;top:220px;background:#00C176;animation-delay:-6s}.mx .aur.c{width:560px;height:560px;left:30%;top:1400px;background:#B020FF;animation-delay:-11s}.mx .aur.d{width:520px;height:520px;right:-120px;top:3000px;background:#0EA5E9;animation-delay:-3s}
@keyframes mxAur{0%{transform:translate(0,0) scale(1)}50%{transform:translate(60px,40px) scale(1.15)}100%{transform:translate(-40px,80px) scale(.95)}}
.mx-in{max-width:1200px;margin:0 auto;padding:0 max(16px,4vw);position:relative}
.mx-hero{position:relative;min-height:640px;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:20px;align-items:center;padding:56px 0 40px}
.mx-grid{position:absolute;left:-20%;right:-20%;bottom:-40px;height:280px;z-index:-1;background-image:linear-gradient(rgba(124,196,255,.22) 1px,transparent 1px),linear-gradient(90deg,rgba(124,196,255,.22) 1px,transparent 1px);background-size:56px 56px;transform:perspective(520px) rotateX(62deg);transform-origin:center top;mask-image:linear-gradient(to bottom,transparent,#000 30%,transparent);-webkit-mask-image:linear-gradient(to bottom,transparent,#000 30%,transparent);animation:mxGrid 6s linear infinite}
@keyframes mxGrid{to{background-position:0 56px,0 0}}
.mx-pill{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);font:700 13px Inter,sans-serif;color:#BFD0FF;backdrop-filter:blur(8px)}
.mx-pill i{width:8px;height:8px;border-radius:50%;background:#00E38C;box-shadow:0 0 0 0 #00E38C;animation:mxPing 1.8s infinite}@keyframes mxPing{0%{box-shadow:0 0 0 0 rgba(0,227,140,.7)}100%{box-shadow:0 0 0 12px rgba(0,227,140,0)}}
.mx h1{margin:18px 0 14px;font:800 60px/1.02 'Space Grotesk',Inter,sans-serif;letter-spacing:-.03em;color:#fff}
.mx-grad{background:linear-gradient(90deg,#00E38C,#7CC4FF,#B388FF,#00E38C);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:mxShift 6s linear infinite}@keyframes mxShift{to{background-position:300% 0}}
.mx-rot{display:inline-block;min-width:7ch;color:#7CC4FF}.mx-rot span{display:inline-block;animation:mxWord .5s ease both}@keyframes mxWord{from{opacity:0;transform:translateY(60%) rotateX(80deg)}to{opacity:1;transform:none}}
.mx-lead{font-size:18px;line-height:1.6;color:#C2CFEF;max-width:540px;margin:0 0 24px}
.mx-cta{display:flex;flex-wrap:wrap;gap:12px}.mx-cta a{position:relative;display:inline-flex;align-items:center;gap:8px;padding:14px 22px;border-radius:14px;font:800 15px Inter,sans-serif;text-decoration:none;transition:transform .2s}
.mx-cta a:hover{transform:translateY(-2px)}.mx-cta .p{background:linear-gradient(90deg,#00E38C,#22D3EE);color:#04122A;box-shadow:0 10px 30px rgba(0,227,140,.35)}.mx-cta .s{color:#fff;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(8px)}
.mx-soon{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}.mx-soon span{font:700 12.5px Inter,sans-serif;color:#9FB2DE;border:1px dashed rgba(255,255,255,.28);border-radius:999px;padding:6px 12px}
.mx-stage{position:relative;height:600px;perspective:1400px}
.mx-ph{position:absolute;width:250px;border-radius:40px;padding:12px;background:linear-gradient(145deg,#2A3350,#0B1020 40%,#1A2238);box-shadow:0 40px 80px rgba(0,0,0,.55),0 0 0 1.5px rgba(255,255,255,.14) inset,0 0 60px var(--glow,rgba(47,107,255,.35));transform-style:preserve-3d;animation:mxFloat 7s ease-in-out infinite;transition:transform .25s ease-out}
.mx-ph .scr{position:relative;border-radius:30px;overflow:hidden;aspect-ratio:375/812;background:#fff}
.mx-ph .scr img{position:absolute;left:0;top:0;display:block;width:100%!important;height:auto!important;max-width:none;animation:mxScroll var(--dur,16s) cubic-bezier(.65,0,.35,1) infinite;will-change:transform}
@keyframes mxScroll{0%,12%{transform:translateY(0)}44%,56%{transform:translateY(var(--s))}88%,100%{transform:translateY(0)}}
.mx-ph .isl{position:absolute;top:20px;left:50%;transform:translateX(-50%);width:78px;height:22px;border-radius:12px;background:#05070F;z-index:3}
.mx-ph .shine{position:absolute;inset:12px;border-radius:30px;background:linear-gradient(115deg,rgba(255,255,255,.18),transparent 35%);pointer-events:none;z-index:2}
@keyframes mxFloat{0%,100%{translate:0 0}50%{translate:0 -16px}}
.mx-ph.h1{left:2%;top:70px;width:210px;--r:-14deg;--ry:22deg;opacity:.92;animation-delay:-2s}.mx-ph.h2{left:30%;top:10px;z-index:3;--r:0deg;--ry:-6deg;width:260px}.mx-ph.h3{left:62%;top:90px;width:210px;--r:12deg;--ry:-24deg;opacity:.92;animation-delay:-4s}
.mx-ph.h1,.mx-ph.h2,.mx-ph.h3{transform:rotate(var(--r)) rotateY(calc(var(--ry) + var(--mx,0deg))) rotateX(var(--my,0deg))}
.mx-chip{position:absolute;z-index:5;padding:9px 13px;border-radius:14px;background:rgba(10,18,40,.72);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(10px);font:800 13px Inter,sans-serif;color:#fff;box-shadow:0 12px 30px rgba(0,0,0,.35);animation:mxFloat 5s ease-in-out infinite}
.mx-chip small{display:block;font:600 11px Inter,sans-serif;color:#9FB2DE}.mx-chip b.up{color:#00E38C}.mx-chip b.dn{color:#FF6B81}
.mx-band{position:relative;padding:22px 0;border-top:1px solid rgba(255,255,255,.08);border-bottom:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.02);overflow:hidden;mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.mx-row{display:flex;gap:14px;width:max-content;animation:mxMarq 60s linear infinite}.mx-row.r{animation-direction:reverse;margin-top:12px}
.mx-row span{display:inline-flex;align-items:center;gap:8px;padding:8px 14px 8px 8px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);font:800 13px Inter,sans-serif;color:#DCE6FF;white-space:nowrap}
.mx-row img{width:26px;height:26px;border-radius:8px;background:#fff;object-fit:contain;padding:2px}
@keyframes mxMarq{to{transform:translateX(-50%)}}
.mx-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:48px 0}
.mx-glass{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:20px;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
.mx-stats>div{padding:20px;text-align:center}.mx-stats b{display:block;font:800 40px 'Space Grotesk',Inter,sans-serif;color:#fff;letter-spacing:-.02em}.mx-stats span{font:600 13.5px Inter,sans-serif;color:#9FB2DE}
.mx-perks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.mx-perks>div{padding:18px}.mx-perks i{font-style:normal;font-size:26px}.mx-perks b{display:block;margin:8px 0 4px;font:800 15.5px Inter,sans-serif;color:#fff}.mx-perks p{margin:0;font-size:13.5px;color:#9FB2DE;line-height:1.5}
.mx-h2{text-align:center;margin:90px 0 10px;font:800 42px/1.1 'Space Grotesk',Inter,sans-serif;color:#fff;letter-spacing:-.02em}.mx-sub{text-align:center;margin:0 auto 20px;max-width:640px;color:#9FB2DE;font-size:16.5px;line-height:1.55}
.mx-f{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:40px;align-items:center;padding:60px 0;perspective:1400px}
.mx-f.r .mx-ft{order:2}.mx-ft .n{font:800 14px Inter,sans-serif;letter-spacing:.14em;color:var(--ac)}
.mx-ft h3{margin:8px 0 12px;font:800 38px/1.08 'Space Grotesk',Inter,sans-serif;color:#fff;letter-spacing:-.02em}.mx-ft p{margin:0 0 18px;font-size:17px;line-height:1.65;color:#C2CFEF;max-width:520px}
.mx-tags{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:20px}.mx-tags span{font:700 12.5px Inter,sans-serif;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);color:#DCE6FF}.mx-tags span.u{background:linear-gradient(90deg,#7C3AED,#2F6BFF);border-color:transparent;color:#fff;box-shadow:0 6px 20px rgba(124,58,237,.4)}
.mx-ft a.go{font:800 15px Inter,sans-serif;color:var(--ac);text-decoration:none}.mx-ft a.go:hover{text-decoration:underline}
.mx-fs{position:relative;display:flex;justify-content:center;padding:30px 0}
.mx-fs .ring{position:absolute;width:420px;height:420px;max-width:100%;border-radius:50%;top:50%;left:50%;translate:-50% -50%;background:conic-gradient(from 0deg,transparent,var(--ac),transparent 40%);opacity:.35;filter:blur(30px);animation:mxSpin 10s linear infinite}@keyframes mxSpin{to{rotate:360deg}}
.mx-fs .mx-ph{position:relative;width:270px;--glow:color-mix(in srgb,var(--ac) 55%,transparent);transform:rotate(var(--t)) rotateY(var(--ry));animation:mxFloat 6s ease-in-out infinite}
.mx-fs:hover .mx-ph{transform:rotate(0deg) rotateY(0deg) scale(1.03)}.mx-fs:hover .scr img{animation-play-state:paused}
.mx-strip{position:relative;overflow:hidden;padding:30px 0 10px;mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
.mx-strip .mx-row{gap:26px;animation-duration:70s}.mx-strip .mx-row:hover{animation-play-state:paused}
.mx-strip .mx-ph{position:relative;width:200px;padding:9px;border-radius:32px;animation:none;flex:none}.mx-strip .mx-ph .scr{border-radius:24px}.mx-strip .mx-ph .isl{top:15px;width:60px;height:17px}.mx-strip .mx-ph .shine{inset:9px;border-radius:24px}
.mx-strip figure{margin:0;flex:none;text-align:center}.mx-strip figcaption{margin-top:12px;font:700 13.5px Inter,sans-serif;color:#C2CFEF}
.mx-how{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.mx-how>div{padding:22px}.mx-how b{font:800 17px Inter,sans-serif;color:#fff}.mx-how ol{margin:12px 0 0;padding-left:20px;font-size:15px;line-height:1.8;color:#C2CFEF}.mx-how ol b{font-size:15px}
.mx-end{position:relative;margin:90px 0 70px;padding:56px 24px;text-align:center;border-radius:28px;overflow:hidden;background:radial-gradient(600px 300px at 50% 0%,rgba(124,58,237,.45),transparent 70%),rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.12)}
.mx-end:before{content:'';position:absolute;inset:-2px;border-radius:30px;padding:2px;background:conic-gradient(from var(--a,0deg),#00E38C,#2F6BFF,#B388FF,#00E38C);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:mxBorder 6s linear infinite}
@property --a{syntax:'<angle>';inherits:false;initial-value:0deg}@keyframes mxBorder{to{--a:360deg}}
.mx-end h2{margin:0 0 10px;font:800 44px/1.08 'Space Grotesk',Inter,sans-serif;color:#fff}.mx-end p{margin:0 0 24px;color:#C2CFEF;font-size:17px}
.mx-rv{opacity:1;transform:none;transition:opacity .8s ease,transform .8s cubic-bezier(.2,.8,.2,1)}.mx.js .mx-rv:not(.in){opacity:0;transform:translateY(40px)}
@media(max-width:900px){.mx-hero{grid-template-columns:minmax(0,1fr);padding:36px 0 10px;min-height:0}.mx h1{font-size:40px}.mx-stage{height:430px}.mx-ph.h1{left:-4%;top:60px;width:160px}.mx-ph.h2{left:calc(50% - 100px);width:200px;top:20px}.mx-ph.h3{left:auto;right:-4%;top:70px;width:160px}
  .mx-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.mx-stats b{font-size:30px}.mx-perks{grid-template-columns:repeat(2,minmax(0,1fr))}.mx-h2{font-size:30px;margin-top:60px}
  .mx-f,.mx-f.r{grid-template-columns:minmax(0,1fr);gap:10px;padding:36px 0}.mx-f.r .mx-ft{order:0}.mx-ft h3{font-size:28px}.mx-fs .mx-ph{width:230px}.mx-fs .ring{width:320px;height:320px}.mx-how{grid-template-columns:minmax(0,1fr)}.mx-end h2{font-size:30px}.mx-chip{display:none}}
@media(max-width:520px){.mx-perks{grid-template-columns:minmax(0,1fr)}.mx-stage{height:380px}.mx-ph.h1,.mx-ph.h3{width:130px}.mx-ph.h2{width:180px;left:calc(50% - 90px)}}
@media(prefers-reduced-motion:reduce){.mx *,.mx *:before{animation:none!important;transition:none!important}.mx.js .mx-rv:not(.in){opacity:1;transform:none}}`;
document.head.appendChild(css);
const phone = (n, cls, st) => { const H = TALL[n] || 812, s = ((H - 812) / H * 100).toFixed(2); return `<div class="mx-ph ${cls || ''}" style="${st || ''}"><div class="isl"></div><div class="shine"></div><div class="scr"><img src="${IMG(n)}" alt="Tickerwise on a phone: ${esc(n.replace(/-/g, ' '))}" loading="lazy" width="375" height="${H}" style="--s:-${s}%;--dur:${(10 + H / 160).toFixed(0)}s"></div></div>`; };
function logos() { const B = X.BY || (window.TWX || {}).BY || {}, T = Object.keys(B).filter(t => !/^(EUV|HBMX)$/.test(t)); if (!T.length) return ''; const half = Math.ceil(T.length / 2), row = L => L.map(t => `<span><img src="https://financialmodelingprep.com/image-stock/${encodeURIComponent(t)}.png" alt="" loading="lazy" onerror="this.remove()">${esc(t)}</span>`).join('');
  const a = T.slice(0, half), b = T.slice(half); return `<div class="mx-band"><div class="mx-row">${row(a)}${row(a)}</div><div class="mx-row r">${row(b)}${row(b)}</div></div>`; }
function render() {
  document.title = 'Tickerwise On Your Phone';
  const n = Object.keys(X.BY || (window.TWX || {}).BY || {}).length || 168;
  app.innerHTML = `<div class="mx js" id="mx"><canvas class="net" id="mx-net"></canvas><div class="aur a"></div><div class="aur b"></div><div class="aur c"></div><div class="aur d"></div>
  <div class="mx-in"><section class="mx-hero"><div class="mx-grid"></div><div>
      <span class="mx-pill"><i></i>Live on any phone, right now</span>
      <h1>The Whole Market.<br><span class="mx-grad">One Thumb Away.</span></h1>
      <p class="mx-lead"><b class="mx-rot" id="mx-rot"><span>${WORDS[0]}</span></b> anywhere. Research a stock in the checkout line, check the Fed before your meeting, see what the market is worried about before the opening bell. Tickerwise was designed for your phone first, so nothing is squeezed, hidden or left out.</p>
      <div class="mx-cta"><a class="p" href="#/stock/AMD">Try It On Your Phone →</a><a class="s" href="#mx-how">Add To Home Screen</a></div>
      <div class="mx-soon"><span>📱 iPhone app: coming soon</span><span>🤖 Android app: coming soon</span></div></div>
    <div class="mx-stage" id="mx-stage">${phone('report-card', 'h1')}${phone('stock', 'h2', '--glow:rgba(0,227,140,.35)')}${phone('worries', 'h3', '--glow:rgba(244,63,94,.35)')}
      <div class="mx-chip" style="left:0;top:20px">AMD <b class="up">+3.14%</b><small>close, December 11th, 2026</small></div>
      <div class="mx-chip" style="right:0;bottom:120px;animation-delay:-2s">Momentum <b class="up">A</b><small>#3 of 23 in its sector</small></div>
      <div class="mx-chip" style="left:8%;bottom:40px;animation-delay:-3.5s">Next Fed meeting<small>January 27th, 2027 · hike 75%</small></div></div></section></div>
  ${logos()}
  <div class="mx-in">
    <div class="mx-stats mx-rv">${[[n, 'stocks and funds covered'], [146, 'investing terms explained'], [210, 'ready-made AI questions'], [1950, 'market history since']].map(s => `<div class="mx-glass"><b data-n="${s[0]}">0</b><span>${esc(s[1])}</span></div>`).join('')}</div>
    <div class="mx-perks mx-rv">${PERKS.map(p => `<div class="mx-glass"><i>${p[0]}</i><b>${esc(p[1])}</b><p>${esc(p[2])}</p></div>`).join('')}</div>
    <h2 class="mx-h2 mx-rv">Made For The Moments Between Moments</h2><p class="mx-sub mx-rv">Real Tickerwise screens, scrolling on their own. Hover a phone to pause it. The ones marked “Only on Tickerwise” you won’t find on the big finance sites.</p>
    ${FEAT.map((f, i) => `<div class="mx-f${i % 2 ? ' r' : ''} mx-rv" style="--ac:${f[7]}"><div class="mx-ft"><span class="n">${String(i + 1).padStart(2, '0')} / ${String(FEAT.length).padStart(2, '0')}</span><h3>${esc(f[1])}</h3><p>${esc(f[2])}</p><div class="mx-tags">${f[3].map(t => `<span class="${/Only on/.test(t) ? 'u' : ''}">${/Only on/.test(t) ? '★ ' : ''}${esc(t)}</span>`).join('')}</div><a class="go" href="${f[4]}">See it live →</a></div><div class="mx-fs"><div class="ring"></div>${phone(f[0], '', `--t:${f[5]}deg;--ry:${f[6]}deg;animation-delay:-${i * 0.8}s`)}</div></div>`).join('')}
    <h2 class="mx-h2 mx-rv">Swipe Through Tickerwise</h2></div>
  <div class="mx-strip"><div class="mx-row">${[...FEAT, ...FEAT].map(f => `<figure>${phone(f[0])}<figcaption>${esc(f[1].split(/[,.]/)[0])}</figcaption></figure>`).join('')}</div></div>
  <div class="mx-in"><div id="mx-how" style="scroll-margin-top:90px"><h2 class="mx-h2 mx-rv">On Your Home Screen In 10 Seconds</h2><p class="mx-sub mx-rv">It sits on your home screen with its own icon, one tap away. No store, no download.</p>
      <div class="mx-how mx-rv"><div class="mx-glass"><b>📱 On iPhone (Safari)</b><ol><li>Open Tickerwise in Safari.</li><li>Tap the Share button.</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol></div><div class="mx-glass"><b>🤖 On Android (Chrome)</b><ol><li>Open Tickerwise in Chrome.</li><li>Tap the ⋮ menu.</li><li>Choose <b>Add to Home screen</b>.</li></ol></div></div></div>
    <div class="mx-end mx-rv"><h2>Your Next Good Decision<br><span class="mx-grad">Can Start Anywhere.</span></h2><p>Free to start. No download. Just open Tickerwise on your phone.</p><div class="mx-cta" style="justify-content:center"><a class="p" href="#/screener">Find A Stock →</a><a class="s" href="#" data-login="up">Create A Free Account</a></div></div></div></div>`;
  motion();
}
let RAF = 0, ROT = 0;
function motion() {
  cancelAnimationFrame(RAF); clearInterval(ROT);
  const root = $('#mx'); if (!root) return; const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* reveal on scroll */
  if ('IntersectionObserver' in window && !still) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 }); $$('.mx-rv', root).forEach(el => io.observe(el)); } else $$('.mx-rv', root).forEach(el => el.classList.add('in'));
  /* counters */
  const count = el => { const to = +el.dataset.n, t0 = performance.now(), d = 1600, f = to === 1950 ? v => String(Math.round(v)) : v => Math.round(v).toLocaleString('en-US'); const step = t => { const p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 3); el.textContent = f(to === 1950 ? 1900 + 50 * e : to * e); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  if ('IntersectionObserver' in window && !still) { const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { count(e.target); io2.unobserve(e.target); } }), { threshold: .6 }); $$('[data-n]', root).forEach(el => io2.observe(el)); } else $$('[data-n]', root).forEach(el => { const v = +el.dataset.n; el.textContent = v === 1950 ? '1950' : v.toLocaleString('en-US'); });
  /* rotating word */
  let wi = 0; if (!still) ROT = setInterval(() => { const r = $('#mx-rot'); if (!r) { clearInterval(ROT); return; } wi = (wi + 1) % WORDS.length; r.innerHTML = `<span>${WORDS[wi]}</span>`; }, 2200);
  /* hero phones lean toward the pointer */
  const st = $('#mx-stage'); if (st && !still && matchMedia('(pointer:fine)').matches) { const h = $('.mx-hero', root); h.addEventListener('pointermove', e => { const r = h.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; $$('.mx-ph', st).forEach((p, i) => { p.style.setProperty('--mx', (x * (14 + i * 4)).toFixed(1) + 'deg'); p.style.setProperty('--my', (-y * 10).toFixed(1) + 'deg'); }); }); h.addEventListener('pointerleave', () => $$('.mx-ph', st).forEach(p => { p.style.setProperty('--mx', '0deg'); p.style.setProperty('--my', '0deg'); })); }
  /* particle network */
  const cv = $('#mx-net'); if (!cv || still) return; const cx = cv.getContext('2d'); let W = 0, H = 0, P = [];
  const size = () => { const dpr = Math.min(2, devicePixelRatio || 1); W = root.clientWidth; H = Math.min(root.clientHeight, 6000); cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; cx.setTransform(dpr, 0, 0, dpr, 0, 0); const n = Math.min(140, Math.round(W * H / 26000)); P = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .6 })); };
  size(); let rs = 0; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(size, 200); });
  const tick = () => { if (!cv.isConnected) return; cx.clearRect(0, 0, W, H); const vt = -root.getBoundingClientRect().top, vb = vt + innerHeight;
    for (const p of P) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
    for (let i = 0; i < P.length; i++) { const a = P[i]; if (a.y < vt - 140 || a.y > vb + 140) continue; cx.fillStyle = 'rgba(150,190,255,.7)'; cx.beginPath(); cx.arc(a.x, a.y, a.r, 0, 6.283); cx.fill();
      for (let j = i + 1; j < P.length; j++) { const b = P[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy; if (d < 16000) { cx.strokeStyle = `rgba(124,196,255,${(.22 * (1 - d / 16000)).toFixed(3)})`; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); } } }
    RAF = requestAnimationFrame(tick); };
  RAF = requestAnimationFrame(tick);
}
function foot() { const f = $('footer.foot'); if (!f || $('a[href="#/mobile-app"]', f)) return; const cols = $$('.foot-in > div', f), co = cols.find(c => /Company/i.test((c.querySelector('h4') || {}).textContent || '')) || cols[cols.length - 1]; if (!co) return; const a = document.createElement('a'); a.href = '#/mobile-app'; a.textContent = 'Mobile App'; const ca = $('a[href="#/careers"]', co); if (ca) ca.after(a); else co.appendChild(a); }
foot(); new MutationObserver(foot).observe(document.body, { childList: true });
const on = () => ROUTES.includes(location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0]);
window.addEventListener('hashchange', () => { if (on()) { render(); window.scrollTo(0, 0); } else { cancelAnimationFrame(RAF); clearInterval(ROT); } });
if (on()) render();
})();
