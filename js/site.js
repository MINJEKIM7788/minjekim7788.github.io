{
const L = 'https://minjekim7788.github.io/engineering-portfolio/', $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
const kinds = {all: 'Everything', m: 'Machines and CAD', p: 'Power and electrical', s: 'Apps and tools'};
const pic = (m, x = '') => `<img src="img/${m}.webp" alt="" ${x}>`;

// ---- filters ----
let kind = 'all', tool = '', list = work;
function show() {
  list = work.filter(w => (kind === 'all' || w.t === kind) && (!tool || w.tools.includes(tool)));
  $('chips').innerHTML = Object.entries(kinds).map(([k, v]) => `<button data-k="${k}" aria-pressed="${!tool && k === kind}">${v}</button>`).join('') + (tool ? `<button data-k="all" aria-pressed="true" aria-label="Remove the ${esc(tool)} filter">${esc(tool)} ×</button>` : '');
  $('count').textContent = `${list.length} ${list.length === 1 ? 'project' : 'projects'}`;
  const all = kind === 'all' && !tool;
  $('grid').innerHTML = list.map((w, i) => `<a class="${(all ? w.big : i < 2) ? 'big' : ''} ${w.img[1] ? 'duo' : ''}" href="#project/${w.id}"><figure>${w.img.slice(0, 2).map((m, n) => pic(m, `${i > 1 ? 'loading="lazy"' : ''} class="${w.fit && !n || m === 'plotter-cad' ? 'fit' : ''}"`)).join('')}</figure><div><h3>${w.h}</h3><p>${w.p}</p><span>${[w.live && 'Try it live', w.film && 'Film', w.img[1] && 'Pictures'].filter(Boolean).join(', ') || w.tools[0]}</span></div></a>`).join('');
}
$('chips').onclick = e => { const k = e.target.dataset.k; if (!k) return; kind = k; tool = ''; show(); $('chips').querySelector(`[data-k=${k}]`).focus(); };
show();
for (const b of document.querySelectorAll('[data-tool]')) {
  const n = work.filter(w => w.tools.includes(b.dataset.tool)).length; b.querySelector('b').textContent = n + (n === 1 ? ' project' : ' projects');
  b.onclick = () => { kind = 'all'; tool = b.dataset.tool; show(); $('work').scrollIntoView(); $('chips').lastElementChild.focus({preventScroll: true}); };
}

// ---- project viewer. The address is #project/<id>, so every project has its own link ----
const box = $('viewer'), small = matchMedia('(max-width: 760px)'); let now = null, own = false;
function media(mode, n = 0) {
  const w = now, m = $('media'); m.className = 'media ' + mode;
  if (mode === 'film') m.innerHTML = `<video controls autoplay playsinline crossorigin="anonymous" src="${L + w.u}film.mp4"><track kind="captions" srclang="en" label="English" src="${L + w.u}film.vtt" default></video>`;
  else if (mode === 'live') m.innerHTML = `<iframe src="${L + w.u}" title="${esc(w.h)}, live page" allow="fullscreen"></iframe>`;
  else m.innerHTML = pic(w.img[n]).replace('alt=""', `alt="${esc(w.h)}"`) + (w.img[1] ? `<div class="thumbs">${w.img.map((x, i) => `<button data-n="${i}" aria-pressed="${i === n}" aria-label="Picture ${i + 1}">${pic(x)}</button>`).join('')}</div>` : '');
  for (const b of $('modes').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.m === mode);
}
function route() {
  const id = (location.hash.match(/^#project\/([\w-]+)$/) || [])[1], w = work.find(x => x.id === id);
  if (!w) { now = null; $('media').innerHTML = ''; if (box.open) box.close(); return; }
  now = w; if (!list.includes(w)) { kind = 'all'; tool = ''; show(); }
  $('vh').textContent = w.h; $('vp').textContent = w.p; $('vd').innerHTML = w.did.map(x => `<li>${x}</li>`).join(''); $('vr').textContent = w.r;
  $('vt').textContent = w.tools.join(', '); $('full').href = L + w.u; $('ai').hidden = !(w.live || w.film);
  $('modes').innerHTML = `<button data-m="pics">${w.img[1] ? 'Pictures' : 'Picture'}</button>` + (w.film ? '<button data-m="film">One-minute film</button>' : '') + (w.live ? '<button data-m="live">Try it live</button>' : '');
  $('modes').hidden = !(w.film || w.live); $('copied').textContent = ''; media('pics');
  if (!box.open) { box.showModal(); $('vh').focus(); }
  box.querySelector('.info').scrollTop = 0; box.scrollTop = 0;
}
addEventListener('hashchange', route);
addEventListener('click', e => { if (e.target.closest?.('a[href^="#project/"]')) own = true; });
const shut = () => { if (!now) return; if (own) { own = false; history.back(); } else { history.replaceState(null, '', location.pathname); route(); } };
box.addEventListener('cancel', e => { e.preventDefault(); shut(); }); box.addEventListener('click', e => { if (e.target === box) shut(); }); $('shut').onclick = shut;
const step = d => { const i = list.indexOf(now); location.replace('#project/' + list[(i + d + list.length) % list.length].id); };
$('prev').onclick = () => step(-1); $('next').onclick = () => step(1);
box.addEventListener('keydown', e => { if (/VIDEO|IFRAME/.test(e.target.tagName)) return; if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
$('modes').onclick = e => { const m = e.target.dataset.m; if (!m) return; if (m === 'live' && small.matches) open(L + now.u, '_blank', 'noopener'); else media(m); };
$('media').onclick = e => { const b = e.target.closest('[data-n]'); if (b) media('pics', +b.dataset.n); };
const copy = async (text, out, done) => { try { await navigator.clipboard.writeText(text); out.textContent = done; } catch { out.textContent = text; } };
$('link').onclick = () => copy(location.href, $('copied'), 'Link copied');

// ---- search: my projects here, plus every page and key word on the engineering site ----
const find = $('find'), q = $('q'); let far = null, hits = [], at = 0;
const base = work.map(w => ({t: w.h, s: w.p, x: w.tools.join(' ') + ' ' + w.did.join(' '), u: '#project/' + w.id, g: 'Project', i: `img/${w.img[0]}.webp`, up: 2}));
async function more() {
  if (far) return;
  try {
    const d = await (await fetch(L + 'assets/search.json')).json();
    far = [...d.pages.map(p => ({t: p.t, s: p.s, x: p.k + ' ' + p.g, u: L + p.u, g: p.g, i: L + p.i, up: 1})), ...d.words.map(w => ({t: w.w, s: w.m, x: '', u: L + w.u, g: 'Key word', up: 0}))]; look();
  } catch { $('state').textContent = 'Showing projects on this page only. The full list did not load.'; }
}
function look() {
  const words = q.value.toLowerCase().split(/\s+/).filter(Boolean), all = [...base, ...(far || [])];
  hits = !words.length ? base.slice(0, 6) : all.map(o => {
    let n = 0; const t = o.t.toLowerCase(), s = o.s.toLowerCase(), x = o.x.toLowerCase();
    for (const w of words) { const k = t.startsWith(w) ? 12 : t.includes(' ' + w) ? 9 : t.includes(w) ? 6 : s.includes(w) ? 3 : x.includes(w) ? 2 : 0; if (!k) return null; n += k; }
    return {o, n: n + o.up};
  }).filter(Boolean).sort((a, b) => b.n - a.n).slice(0, 12).map(h => h.o);
  at = 0;
  $('hits').innerHTML = hits.map((o, i) => `<a id="hit${i}" role="option" aria-selected="${!i}" href="${esc(o.u)}">${o.i ? `<img src="${esc(o.i)}" alt="" loading="lazy">` : '<i></i>'}<div><strong>${esc(o.t)}</strong><p>${esc(o.s)}</p></div><span>${esc(o.g)}</span></a>`).join('');
  $('state').textContent = words.length ? hits.length ? `${hits.length}${hits.length === 12 ? ' best' : ''} ${hits.length === 1 ? 'result' : 'results'}` : 'Nothing found. Try a shorter word, such as motor, solar or CAD.' : far ? `Search ${work.length} projects, ${far.filter(o => o.up).length} pages and ${far.filter(o => !o.up).length} key words` : 'Loading the full list';
  q.setAttribute('aria-activedescendant', hits.length ? 'hit0' : '');
}
const ask = () => { if (box.open || find.open) return; q.value = ''; find.showModal(); look(); more(); q.focus(); };
for (const b of document.querySelectorAll('[data-find]')) b.onclick = ask;
q.oninput = look;
q.onkeydown = e => {
  if (e.key === 'Enter') { e.preventDefault(); $('hit' + at)?.click(); }
  if (/^Arrow(Up|Down)$/.test(e.key) && hits.length) {
    e.preventDefault(); $('hit' + at).setAttribute('aria-selected', false); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length;
    const h = $('hit' + at); h.setAttribute('aria-selected', true); h.scrollIntoView({block: 'nearest'}); q.setAttribute('aria-activedescendant', h.id);
  }
};
$('hits').addEventListener('click', e => { if (e.target.closest('a')) find.close(); });
find.addEventListener('click', e => { if (e.target === find) find.close(); }); $('unfind').onclick = () => find.close();
addEventListener('keydown', e => { if ((e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) || (e.key === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); ask(); } });

// ---- play the grid game on this page ----
$('play').onclick = () => {
  if (small.matches) return open(L + 'labs/control-room/', '_blank', 'noopener');
  $('game').innerHTML = `<iframe src="${L}labs/control-room/" title="Grid control room game" allow="fullscreen"></iframe>`; $('game').classList.add('on'); $('game').firstChild.focus();
};

// ---- newest pages, straight from the engineering site ----
fetch(L + 'projects.json').then(r => r.json()).then(d => {
  const n = d.filter(p => p.date && p.id).map((p, i) => ({...p, i})).sort((a, b) => b.date.localeCompare(a.date) || a.i - b.i).slice(0, 3); if (n.length < 3) return;
  $('newest').innerHTML = n.map(p => [p, `${L}${encodeURIComponent(p.base || 'projects')}/${encodeURIComponent(p.id)}/`]).map(([p, u]) => `<a href="${u}"><img src="${u}preview.png" alt="" loading="lazy"><h3>${esc(p.title)}</h3><p>${new Date(p.date + 'T12:00').toLocaleDateString('en-CA', {month: 'long', day: 'numeric', year: 'numeric'})}</p></a>`).join(''); $('new').hidden = false;
}).catch(() => {});

// ---- experience ----
const d = new Date(), today = d.getFullYear() + d.getMonth() / 12 + .04, A = 2019, B = Math.max(2027.5, today), pc = y => (y - A) / (B - A) * 100;
$('time').innerHTML = jobs.map(([h, p, a, b, t, on]) => `<div><h3>${h}</h3><p>${p}</p><div class="t"><i class="${on ? 'now' : ''}" style="left:${pc(a)}%;width:${pc(b || today) - pc(a)}%"></i><em style="${pc(a) > 55 ? `right:${100 - pc(b || today)}%` : `left:${pc(a)}%`}">${t}</em></div></div>`).join('');
route();
}
