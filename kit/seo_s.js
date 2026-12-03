/* /stocks/s.js on Wix: fills a shell stock page from last night's seo/<ticker>.json in the public repo (kit/seo.py). */
(function () {
  var t = document.documentElement.getAttribute('data-t') || 'index', el = document.getElementById('tw');
  var u = 'https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/main/seo/' + t + '.json?h=' + Math.floor(Date.now() / 36e5);
  fetch(u).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j || !el) return;
    el.innerHTML = j.body; if (j.title) document.title = j.title;
    var set = function (sel, attr, v) { var m = document.querySelector(sel); if (m && v) m.setAttribute(attr, v); };
    set('meta[name="description"]', 'content', j.desc); set('meta[property="og:title"]', 'content', j.title); set('meta[property="og:description"]', 'content', j.desc);
    if (j.ld) { var s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = j.ld; document.head.appendChild(s); }
    var f = document.querySelector('footer [data-asof]'); if (f && j.asof) f.textContent = j.asof;
  }).catch(function () {});
})();
