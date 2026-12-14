/* Tickerwise app62 (Dec 14, 2026, Zev: "make sure everything on the site works in mobile"): phone-width fixes found by a 390px audit of 144 pages.
   Nothing here changes desktop. Each rule fixes content that ran past the right edge of the screen and was cut off (the page itself never scrolled sideways). */
(function () {
  if (document.getElementById('tw-mobile62')) return;
  const s = document.createElement('style'); s.id = 'tw-mobile62';
  s.textContent = `@media(max-width:760px){
/* button rows (period pickers 1D…30Y, view toggles): one row that swipes sideways inside the screen */
#app .seg,#app #thper,#app .iv-seg,#app .th-sort{max-width:100%;min-width:0;overflow-x:auto;flex-wrap:nowrap;-webkit-overflow-scrolling:touch;scrollbar-width:none}
#app .seg::-webkit-scrollbar,#app #thper::-webkit-scrollbar,#app .iv-seg::-webkit-scrollbar,#app .th-sort::-webkit-scrollbar{display:none}
#app .seg button,#app #thper button,#app .iv-seg button{flex:none}
#app .iv-grp{max-width:100%;min-width:0}
#app .card-h{flex-wrap:wrap;gap:8px}
#app .sec-h{flex-wrap:wrap;gap:8px}
/* stock pages: Returns vs the S&P 500 boxes, earnings stat boxes, Zacks style tiles */
#app .vs-grid,#app .stat-grid,#app .formula{grid-template-columns:repeat(2,minmax(0,1fr))!important}
#app .vs-box,#app .stat,#app .formula>.card,#app .zs-t{min-width:0;overflow-wrap:break-word}
#app .vs-r{flex-wrap:wrap;gap:2px 6px}
#app .zs-g{grid-template-columns:repeat(2,minmax(0,1fr))!important}
/* Themes period row, Plans cards */
#app .th-row{grid-template-columns:minmax(0,1fr)!important}
#app .pl-g{grid-template-columns:minmax(0,1fr)!important}#app .pl{min-width:0;max-width:100%;box-sizing:border-box}
/* stock header number boxes, Best Days grid, long buttons, Compare table */
#app .kpis{grid-template-columns:repeat(2,minmax(0,1fr))!important}#app .kpi{min-width:0;overflow-wrap:break-word}
#app .t37-fr{grid-template-columns:repeat(2,minmax(0,1fr))!important}#app .t37-fr>*{min-width:0}
#app .btn{max-width:100%;white-space:normal;text-align:center;box-sizing:border-box}
#app .tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}#app .fchip{white-space:normal}
#app td .mini{max-width:100%;box-sizing:border-box}#app .sec .tbl-wrap{overflow-x:auto!important}
#app #tz-poll>b{flex:1 1 100%!important;min-width:0}
/* wide tables keep their columns and swipe inside their card */
#app .sg-b{overflow-x:auto;-webkit-overflow-scrolling:touch}
}`;
  document.head.appendChild(s);
})();
