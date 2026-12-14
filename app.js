const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const card = o => `<a class="work" href="#/opera/${o.c}"><img loading="lazy" src="img/${o.c}-s.jpg" alt="${esc(o.t)}"><span>${esc(o.t)}</span></a>`;

const views = {
  '': () => `<div class="home"><h1>DEORUM</h1><p>La collezione privata di Bruno Seppi</p>
    <img src="img/DO01041161.jpg" alt="Ritratto di ecclesiastico con libro">
    <a class="btn" href="#/storia">La storia di Bruno</a><a class="btn" href="#/collezione">I quadri</a><a class="btn" href="#/pittori">I pittori</a><a class="btn" href="#/interviste">Le interviste</a>
    <a class="btn ghost" href="#/progetto">Il progetto</a></div>`,
  pittori: () => `<h1>I pittori</h1><p class="muted">I nomi presenti nei materiali del progetto. Non indicano che un quadro in galleria sia loro.</p>` +
    PITTORI.map((p, n) => `<a class="btn ghost" href="#/pittore/${n}">${esc(p.n)}</a>`).join(''),
  pittore: n => {
    const p = PITTORI[n];
    if (!p) return views.pittori();
    const text = p.x.map(t => t.length < 70 && !/[.:!?]$/.test(t) ? `<h2>${esc(t)}</h2>` : `<p>${esc(t)}</p>`).join('');
    return `<h1>${esc(p.n)}</h1>` + (text ? `<p class="muted">${p.f}: notizie da verificare.</p><div class="card">${text}</div>` : '<div class="card">Scheda in preparazione.</div>') + '<a class="btn" href="#/pittori">Tutti i pittori</a>';
  },
  collezione: () => `<h1>I quadri</h1><p class="muted">${OPERE.length} fotografie. I titoli descrivono ciò che si vede.</p>
    <input id="q" type="search" placeholder="Cerca: ritratto, bambino, libro…" aria-label="Cerca tra i quadri"><div class="grid" id="grid">${OPERE.map(card).join('')}</div>`,
  opera: c => {
    const i = OPERE.findIndex(o => o.c === c), o = OPERE[i];
    if (!o) return views.collezione();
    const n = OPERE.length;
    return `<img class="full" src="img/${o.c}.jpg" width="${o.w}" height="${o.h}" alt="${esc(o.t)}">
      <h1>${esc(o.t)}</h1><p>${esc(o.d)}</p>
      ${o.p ? `<div class="card muted">Nel vecchio sito compariva nella pagina «${esc(o.p)}». Non è un'attribuzione.</div>` : ''}
      ${o.s ? `<div class="card">${esc(o.s)}</div>` : ''}
      <div class="card muted">Autore, datazione e tecnica: in fase di verifica.<br>Riferimento ${o.c}</div>
      <a class="btn" href="#/opera/${OPERE[(i+1)%n].c}">Quadro successivo</a><a class="btn ghost" href="#/opera/${OPERE[(i-1+n)%n].c}">Quadro precedente</a>`;
  },
  interviste: () => `<h1>Le interviste</h1><p class="muted">Bruno Seppi si racconta in due video.</p><img class="full" src="img/bruno.jpg" alt="Bruno Seppi tra i quadri della sua collezione">` + VIDEO.map((v, n) => {
    const url = 'https://youtu.be/' + v.id;
    // il lettore incorporato funziona solo sul sito vero; nell'anteprima si apre YouTube
    const player = /(^|\.)brunoseppi\.it$|^localhost$/.test(location.hostname)
      ? `<iframe class="video" src="https://www.youtube-nocookie.com/embed/${v.id}" title="${esc(v.titolo)}" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
      : `<a class="video play" target="_blank" rel="noopener" href="${url}">▶ Guarda il video</a>`;
    return `<div class="card"><h2>${n+1}. ${esc(v.titolo)}</h2>${player}<a class="btn ghost" target="_blank" rel="noopener" href="${url}">Apri su YouTube</a></div>`;
  }).join('') + `<a class="btn" target="_blank" rel="noopener" href="${CANALE}">Il canale di Bruno Seppi</a>`,
  storia: () => `<h1>La storia di Bruno</h1>
    <img class="full" src="img/bruno.jpg" alt="Bruno Seppi tra i quadri della sua collezione">
    <div class="card"><p>Tutto nasce da uno scrittoio antico, che in Trentino si chiama «pult», e da un quadro della Madonna del Buon Consiglio. Da lì nasce la passione.</p>
    <p>All'inizio Bruno non pensava a una collezione: non aveva tempo, c'era l'albergo da ristrutturare. Poi ha iniziato a guardare i quadri di Brunetto Pugliese, e da lì è partito tutto.</p>
    <p>La storia completa la racconta lui.</p></div>` +
    VIDEO.map((v, n) => `<a class="btn gold" target="_blank" rel="noopener" href="https://youtu.be/${v.id}">▶ Ascolta Bruno: video ${n+1}</a>`).join('') +
    `<a class="btn ghost" href="#/collezione">I quadri</a>`,
  progetto: () => `<h1>Il progetto</h1>
    <img class="full" src="img/bruno-studio.jpg" alt="Bruno Seppi seduto tra le cornici">
    <div class="card"><h2>Deorum</h2><p>Una galleria digitale che presenta la collezione privata di Bruno Seppi: fotografie delle opere, schede sui pittori e videointerviste.</p></div>
    <div class="card"><h2>Contatti</h2><p><a href="mailto:info@brunoseppi.it">info@brunoseppi.it</a></p></div>
    <div class="card"><h2>Perché i titoli sono descrittivi?</h2><p>Autore, datazione, tecnica e provenienza di ogni quadro non sono ancora verificati.</p></div>`,
};

function route() {
  const [name = '', arg] = location.hash.replace(/^#\//, '').split('/');
  app.innerHTML = (views[name] || views[''])(arg);
  const tab = name === 'opera' ? 'collezione' : name === 'pittore' ? 'pittori' : name;
  document.body.classList.toggle('start', !name);
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#/' + tab));
  const q = document.getElementById('q');
  if (q) q.oninput = () => {
    const s = q.value.trim().toLowerCase();
    const found = OPERE.filter(o => (o.t + ' ' + o.d + ' ' + o.c).toLowerCase().includes(s));
    document.getElementById('grid').innerHTML = found.map(card).join('') || '<p class="muted">Nessun quadro trovato.</p>';
  };
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();
