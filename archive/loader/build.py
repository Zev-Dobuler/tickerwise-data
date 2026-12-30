R='/home/claude/tickerwise-data/archive/';O='/mnt/user-data/outputs/'
n=open('/tmp/ld/base-load.js').read()
def r(a,b,c=1):
    global n; assert n.count(a)==c,(n.count(a),a[:90]); n=n.replace(a,b)
r("var REF = window.TW_BASE != null ?","var F = window.TW_BASE == null && window.TWF, dec = function (b) { return new TextDecoder().decode(b); };\n  var REF = window.TW_BASE != null || F ?")
r("  var APPV = '?v=' + Math.floor(Date.now() / 6e5); ['app.js'","  var APPV = '?v=' + Math.floor(Date.now() / 6e5); if (!F) ['app.js'")
r("  function bytes(u) { return REF","  function bytes(u) { if (F) return F.get(u); return REF")
r("  var BUNDLE = REF.then","  var BUNDLE = F ? F.get('site/bundle.js').then(dec).catch(function () { return null; }) : REF.then")
r("  function load(src) {","  function run(x) { var s = document.createElement('script'); s.textContent = x; document.body.appendChild(s); }\n  function base(f) { return F ? F.get(f).then(function (b) { run(dec(b)); }).catch(function () { return load(f); }) : load(f + APPV); }\n  function load(src) {")
r("return load(f + APPV); }); }, Promise.resolve())","return base(f); }); }, Promise.resolve())")
i=n.index("  if (app) app.innerHTML = '<section class=\"sec\"><div class=\"wrap\"><p class=\"muted\""); j=n.index("\n",i)
n=n[:i]+"""  /* While loading: grey blocks in the shape of a page, no footer. A slow connection gets a line of text after 6 seconds. */
  (function () { var st = document.createElement('style'); st.textContent = '.tw-boot footer.foot{display:none!important}.bt i{display:block;border-radius:14px;background:linear-gradient(90deg,#E9EEF7 25%,#F5F8FD 50%,#E9EEF7 75%) 0 0/300% 100%;animation:btm 1.3s linear infinite}@keyframes btm{from{background-position:100% 0}to{background-position:0 0}}.bt{padding:26px 0 60vh}.bt .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin:18px 0}@media(prefers-reduced-motion:reduce){.bt i{animation:none}}'; document.head.appendChild(st); document.documentElement.classList.add('tw-boot'); })();
  if (app) app.innerHTML = '<section class="sec"><div class="wrap bt" role="status" aria-label="Loading"><i style="height:34px;width:62%"></i><i style="height:16px;width:88%;margin-top:14px"></i><div class="g"><i style="height:96px"></i><i style="height:96px"></i><i style="height:96px"></i><i style="height:96px"></i></div><i style="height:260px"></i><p id="tw-slow" class="muted" style="text-align:center;margin:20px 0 0"></p></div></section>';
  setTimeout(function () { var e = document.getElementById('tw-slow'); if (e) e.textContent = 'Your connection is slow. Still loading…'; }, 6000);"""+n[j:]
r("var shown = 0, show = function () { if (shown) return; shown = 1; if (app) app.style.visibility = ''; };","var shown = 0, show = function () { if (shown) return; shown = 1; document.documentElement.classList.remove('tw-boot'); if (app) app.style.visibility = ''; if (F) F.up(); };")
r("  }).catch(function (e) {\n    if (app) app.style.visibility = '';","  }).catch(function (e) {\n    document.documentElement.classList.remove('tw-boot');\n    /* a damaged kept copy: throw it away and load everything again, once */\n    try { if (F && F.from() !== 'network' && !sessionStorage.getItem('tw_fix')) { sessionStorage.setItem('tw_fix', '1'); localStorage.removeItem('tw_files'); caches.delete('tw-files-1').then(function () { location.reload(); }); return; } } catch (x) {}\n    if (app) app.style.visibility = '';")
r("Could not load the data: ' + String(e.message || e) + '</p>","Could not load the data: ' + String(e.message || e) + '</p><p style=\"text-align:center\"><button type=\"button\" class=\"btn primary\" onclick=\"location.reload()\">Try Again</button></p>")
open(O+'tw-load.js','w').write(n)
n=open(R+'index-html/index-live-before-2026-12-29.html').read()
early=open('/tmp/ld/early.min.js').read(); assert '</script' not in early
r('<link rel="preconnect" href="https://fonts.googleapis.com">','<script>/* files kept by the browser: readable copy in the repo, archive/loader/early.js */'+early+'</script>\n<link rel="preconnect" href="https://raw.githubusercontent.com" crossorigin>\n<link rel="preconnect" href="https://fonts.googleapis.com">')
f='<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">'
r(f,f.replace(' rel="stylesheet">',' rel="stylesheet" media="print" onload="this.media=\'all\'">')+'\n<noscript>'+f+'</noscript>')
r('Tickerwise scores 140+ stocks','Tickerwise scores 800 companies and 26 funds',2)
r('twSpEnd .3s 14s forwards','twSpEnd .3s 45s forwards')
r('if((ok&&el>=1000)||el>10000)','if((ok&&el>=350)||el>40000)')
r('if(ok&&el<4000)','if(ok&&el<1200)')
r('At least 1 s, at most 10 s; the CSS removes it by itself after 14 s','At least 0.35 s, at most 40 s; the CSS removes it by itself after 45 s')
r('var t0=Date.now(),last=-1','setTimeout(function(){if(s.isConnected&&!s.classList.contains("out")){var p=d.createElement("p");p.textContent="Your connection is slow. Still loading\\u2026";p.style.cssText="font:500 15px Inter,sans-serif;color:#64748B;margin:0";s.appendChild(p)}},6000);var t0=Date.now(),last=-1')
r('src="tw-load.js?v=20261122g"','src="tw-load.js?v=20261229a"')
open(O+'index.html','w').write(n)
