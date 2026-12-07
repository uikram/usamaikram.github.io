/* Shared helpers: element builder, animated bar charts, figure lightbox, copy email. */
(function(){
  const S = window.SITE;
  const h = (tag, attrs={}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k,v] of Object.entries(attrs||{})) {
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (v !== null && v !== undefined) e.setAttribute(k, v);
    }
    for (const k of kids.flat()) if (k !== null && k !== undefined) e.append(k.nodeType ? k : document.createTextNode(k));
    return e;
  };
  /* Bar chart. chart = {title, unit, max, bars:[[label,val,highlight]], bound?, log?} */
  function chart(c){
    const scale = v => c.log ? Math.log10(1+v)/Math.log10(1+c.max) : v/c.max;
    const wrap = h('figure', {class:'ch'}, h('figcaption', {class:'ch-t'}, c.title));
    const rows = h('div', {class:'ch-rows'});
    c.bars.forEach(([lab,val,hi]) => {
      const fill = h('div', {class:'ch-fill'+(hi?' hi':''), 'data-w': (scale(val)*100).toFixed(1)});
      rows.append(h('div', {class:'ch-row'},
        h('span', {class:'ch-l'}, lab),
        h('div', {class:'ch-track'}, fill),
        h('span', {class:'ch-v'}, (c.dec!=null? val.toFixed(c.dec): val) + c.unit)));
    });
    if (c.bound) {
      const b = h('div', {class:'ch-bound', style:`left:calc(var(--lab) + (100% - var(--lab) - var(--val)) * ${scale(c.bound)})`}, h('span', {}, 'bound ' + c.bound + c.unit));
      rows.append(b);
    }
    wrap.append(rows);
    if (c.log) wrap.append(h('div', {class:'ch-note'}, 'Log scale.'));
    return wrap;
  }
  function animateCharts(root=document){
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.querySelectorAll('.ch-fill').forEach(f => f.style.width = f.dataset.w + '%'); io.unobserve(en.target); }
    }), {threshold: 0.3});
    root.querySelectorAll('.ch').forEach(c => io.observe(c));
  }
  /* Lightbox over all figures with [data-fig] */
  let figs = [], idx = 0, box;
  function openFig(i){ idx = (i+figs.length)%figs.length; const f = figs[idx];
    box.querySelector('img').src = f.src; box.querySelector('.lb-cap').textContent = f.cap; box.classList.add('open'); }
  function initLightbox(){
    figs = [...document.querySelectorAll('[data-fig]')].map(el => ({src: el.dataset.fig, cap: el.dataset.cap||''}));
    box = h('div', {class:'lb', role:'dialog', 'aria-label':'Figure viewer'},
      h('button', {class:'lb-x', 'aria-label':'Close', onclick:()=>box.classList.remove('open')}, '×'),
      h('button', {class:'lb-p', 'aria-label':'Previous', onclick:()=>openFig(idx-1)}, '‹'),
      h('img', {alt:''}),
      h('button', {class:'lb-n', 'aria-label':'Next', onclick:()=>openFig(idx+1)}, '›'),
      h('div', {class:'lb-cap'}));
    box.addEventListener('click', e => { if (e.target === box) box.classList.remove('open'); });
    document.body.append(box);
    document.querySelectorAll('[data-fig]').forEach((el,i) => el.addEventListener('click', () => openFig(i)));
    document.addEventListener('keydown', e => { if (!box.classList.contains('open')) return;
      if (e.key==='Escape') box.classList.remove('open'); if (e.key==='ArrowRight') openFig(idx+1); if (e.key==='ArrowLeft') openFig(idx-1); });
  }
  function copyEmail(btn){ navigator.clipboard && navigator.clipboard.writeText(S.links.email).then(()=>{ const t=btn.textContent; btn.textContent='Copied'; setTimeout(()=>btn.textContent=t,1400); }); }
  const authors = a => a.map(x => x.startsWith('Usama Ikram') ? '<b>'+x+'</b>' : x).join(', ');
  /* scroll reveal: fade + rise as elements enter the viewport */
  function reveal(sel){
    const els=[...document.querySelectorAll(sel)];
    els.forEach((e,i)=>{e.classList.add('rv');e.style.transitionDelay=((i%4)*70)+'ms'});
    const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}}),{threshold:.08});
    els.forEach(e=>io.observe(e));
  }
  window.UI = { h, chart, animateCharts, initLightbox, copyEmail, authors, reveal };
})();
/* research map nodes shared by designs */
window.researchMap = (c) => ({
  nodes: [
    {t:'M1 · holograms → dry mass', c:c[0], r:10, b:1}, {t:'M2 · cIPP segmentation', c:c[0], r:10, b:1},
    {t:'M3 · VLMs in a control loop', c:c[1], r:10, b:1}, {t:'M4 · T1D evidence map', c:c[2], r:10, b:1},
    {t:'Quantitative phase imaging', c:c[3], r:7}, {t:'Trustworthy evaluation', c:c[3], r:7},
    {t:'Vision-language models', c:c[3], r:7}, {t:'Healthcare AI', c:c[3], r:7}, {t:'Real-time deployment', c:c[3], r:7},
    {t:'Industry: sensor AI', c:c[4], r:7}, {t:'T1D prioritisation (ongoing)', c:c[2], r:7}],
  links: [[0,4],[1,4],[0,5],[1,5],[2,5],[2,6],[2,8],[3,7],[3,5],[10,7],[10,3],[9,8],[9,5],[1,7],[0,1]]
});
