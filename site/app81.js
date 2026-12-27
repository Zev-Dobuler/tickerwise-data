/* Tickerwise app81: number boxes are centered on every page (Zev, December 27th, 2026: header and number centered "throughout the entire site in all the boxes").
   The small line under the number is centered too: with short captions a left caption under a centered number looked crooked (he said he doesn't mind either way).
   A box = a short title, a number and maybe a small line. Not included on purpose: stock cards, heat map tiles, lists, tables and boxes that hold a chart or several rows.
   A NEW kind of number box: add its row class to SEL. ON = false brings the left aligned boxes back. */
(function () {
const ON = true; if (!ON || document.getElementById('tw-ctr')) return;
const SEL = '.mp-k,.dl-k,.stat-grid,.fs-chips,.th-k,.kpis,.tw-tiles,.wh-top,.t36-lv,.r2-k,.r3-k,.r4-k,.r5-k,.r6-k,.fi-k,.fi-kp,.p3-k,.p5-k,.mw-k,.ir-k,.ir-out,.mz-k,.rc-k,.rc-g,.tt-k,.ta-k,.tz-k,.th-stats,.db-k,.aff-t,.pp-k,.ch-kp,.so-kp,.dk-k,.ph-k,.cm-st,.fgh,.fg-cs'.split(',');
const st = document.createElement('style'); st.id = 'tw-ctr';
st.textContent = `#app :is(${SEL.join(',')})>*{text-align:center!important}#app :is(${SEL.join(',')})>*>:is(span,b,small,i,em,strong){justify-content:center}
#app .fv-top>.fv-big,#app .grid.g4>.card.tw-nb{text-align:center!important}#app .grid.g4>.card.tw-nb>*{justify-content:center}`;
document.head.appendChild(st);
/* the home page and Markets number cards share their class with other cards, so they are marked when they are only a title, a number and a line */
const app = document.getElementById('app'); let w = 0;
const mark = () => { w = 0; app.querySelectorAll('.grid.g4>.card:not(.scard):not(.tw-nb)').forEach(c => { const f = c.firstElementChild; if (f && f.matches('span.muted') && c.children.length <= 4 && c.textContent.trim().length < 140) c.classList.add('tw-nb'); }); };
if (app) { new MutationObserver(() => { if (!w) w = setTimeout(mark, 60); }).observe(app, { childList: true, subtree: true }); mark(); }
})();
