/* Next Logical: the night ride. No libraries.
   One idea runs the page: every scene is drawn twice, dark and lit, and a soft-edged window of light travels with the train. */
{
const H = window.HILL, $ = (q, r=document) => r.querySelector(q), $$ = (q, r=document) => [...r.querySelectorAll(q)];
const body = document.body, ride = $('.ride'), pin = $('.pin'), city = $('.sky'), darkS = $('.dark .strip'), dayS = $('.day:not(.palms) .strip'), palmN = $('.palms.pn .strip'), palmD = $('.palms.day .strip'), skies = $$('.sky'), lit = $('.lit'), litS = $('.lit .strip'), topS = $('.top-layer .strip'), train = $('.train'), hot = $('.hot'), panel = $('#panel'), scrollBox = $('.scroll', panel), peek = $('.peek'), peekImg = $('.peek img'), dir = $('.dir'), top = $('.top');
const rm = matchMedia('(prefers-reduced-motion:reduce)'), small = matchMedia('(max-width:899px)');
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k,v) => { try { localStorage.setItem(k,v); } catch {} } };
let still = rm.matches || store.get('nl-still') === '1'; const calm = () => still || rm.matches;
const Z0 = -8.8, HT = 15, FL = -4.65, TZ = -6.275, P = 6.6, N = H.order.length, LAST = N+1;      // the hill, in its own units
const roomX = i => 3.3+P*i, W = { x: 3.2, lo: -.95, w: 6.4, h: 4.9 };                         // window each close-up covers
const LOOP = 171.6, SPEED = 1.15, HOME = -8.3, DIG = 126.4;      // units; units per second. About one room every six seconds.
const stops = [HOME, ...H.order.map((_,i) => roomX(i)), DIG], lerp = (a,b,t) => a+(b-a)*t;
const wrap = x => ((x+26)%LOOP+LOOP)%LOOP-26, nearTo = (x, ref) => x+Math.round((ref-x)/LOOP)*LOOP;   // the hill repeats, so pick the copy closest to the train

let dayUsed = false;   // daylight pictures are only fetched once someone asks for them
/* ---- tiles: only the few near the train are ever loaded ---- */
let U = 1, VW = 1, VH = 1; const tiles = H.tiles.map(([n,a,b]) => ({ n, a, b, els: null, at: null }));
const measure = () => { VW = innerWidth; VH = pin.clientHeight || innerHeight; U = VH/HT; };
/* palms: a trunk and three loose bunches of fronds, each swaying to its own slow beat (style.css does the moving) */
const palm = ([x,z,s,v,m], t, top) => { const d = document.createElement('div'); d.className = 'palm'; d._x = x; d.style.cssText = `left:calc(${x}*var(--u));top:calc(${top-z}*var(--u));--m:${m};animation-delay:${-(Math.abs(x)*1.7%13).toFixed(2)}s`;
  d.innerHTML = [1,0,3].map(g => { const [a,b,w,h,ox,oy] = H.part[v][g]; return `<img alt="" class="f${g}" src="img/palm${v}-${g}${t}.webp" style="left:calc(${a*s}*var(--u));top:calc(${-b*s}*var(--u));width:calc(${w*s}*var(--u));height:calc(${h*s}*var(--u));transform-origin:${ox}% ${oy}%;animation-delay:${-((Math.abs(x)*2.3+g*1.9)%11).toFixed(2)}s">`; }).join(''); return d; };
const plant = (n, sh) => (H.palms[n]||[]).flatMap(p => (dayUsed ? ['n','d'] : ['n']).map(t => { const e = palm(p, t, Z0+HT); (t === 'n' ? palmN : palmD).append(e); return e; }));
const grove = d => { if (small.matches && H.palms.tall) { const g = $$('.grove')[d]; if (!g.firstChild) g.append(...H.palms.tall.map(p => palm(p, 'nd'[d], 6.6))); } };
const kind = n => n === 'home' ? [0,''] : n === 'end' ? [1,' tail'] : [2+n%2, n % 2 ? ' mid' : n === '0' ? ' first' : n === '17' ? ' final' : ''];
function mount(x) { const half = VW/2/U; for (const t of tiles) { const mid = (t.a+t.b)/2, sh = nearTo(mid,x)-mid, A = t.a+sh, B = t.b+sh, near = B > x-half-4 && A < x+half+14;
  if (near && !t.els) { const [z,c] = kind(t.n); t.at = null; t.els = (dayUsed ? ['dark','day','lit'] : ['dark','lit']).map(k => { const im = new Image(); im.alt = ''; im.className = 'tile'+c; im.decoding = 'async'; im.src = `img/${t.n}-${k}.webp`; im.style.width = `calc(${t.b-t.a}*var(--u))`; im.style.zIndex = z; (k === 'dark' ? darkS : k === 'day' ? dayS : litS).append(im); return im; }); t.trees = plant(t.n, sh); }
  else if (t.els && !(B > x-half-20 && A < x+half+30)) { t.els.forEach(e => e.remove()); t.trees.forEach(e => e.remove()); t.els = null; }
  if (t.els && t.at !== A) { t.at = A; t.els.forEach(e => e.style.left = `calc(${A}*var(--u))`); t.trees.forEach(e => e.style.left = `calc(${e._x+sh}*var(--u))`); }
  if (t.els) for (const e of t.trees) { const on = Math.abs(e._x+sh-x) < half+2.6; if (on !== e._on) { e._on = on; e.style.display = on ? '' : 'none'; } } } }   // a palm nobody can see costs nothing

/* ---- drawing one frame. C is the camera: centre x and height, pixels per unit, train position ---- */
let C = null, lastMask = '', lastBox = ''; const midZ = Z0+HT/2;
const roomCam = () => { const pw = panel.offsetWidth || Math.min(500, Math.max(400, VW*.33)), hd = top.offsetHeight, w = VW-pw, h = VH-hd; return { w, h, ax: w/2, ay: hd+h/2 }; };
function draw(c) { C = c; const k = c.s/U, tx = c.ax-c.x*c.s, ty = c.ay-(Z0+HT-c.z)*c.s, m = `translate3d(${tx}px,${ty}px,0) scale(${k})`;
  palmN.style.transform = palmD.style.transform = darkS.style.transform = dayS.style.transform = topS.style.transform = m;
  const X = Math.round(c.ax+(c.t-c.x)*c.s), zy = z => Math.round(c.ay+(c.z-z)*c.s), open = c.o || 0, a = Math.round(c.s*(5.3+open*14)), b = Math.round(c.s*(5.6+open*14));
  // while riding, the lit layer is only as big as the light itself, which keeps the page quick
  const L = open || k !== 1 ? 0 : Math.max(0,X-a), T_ = open || k !== 1 ? 0 : Math.max(0,zy(-4.3)-b), box = open || k !== 1 ? 'inset:0' : `inset:auto;left:${L}px;top:${T_}px;width:${Math.ceil(Math.min(VW,X+12*c.s)-L)}px;height:${Math.ceil(Math.min(VH,zy(-4.3)+b)-T_)}px`;
  if (box !== lastBox) { lastBox = box; lastMask = ''; lit.style.cssText = box; } litS.style.transform = `translate3d(${tx-L}px,${ty-T_}px,0) scale(${k})`;
  const mask = `radial-gradient(ellipse ${a}px ${b}px at ${X-L}px ${zy(-4.3)-T_}px,#000 ${Math.round(40+open*40)}%,transparent 100%),radial-gradient(ellipse ${Math.round(7.5*c.s)}px ${Math.round(.95*c.s)}px at ${Math.round(X+4.4*c.s)-L}px ${zy(TZ)-T_}px,#000 20%,transparent 100%)`;
  if (mask !== lastMask) { lastMask = mask; lit.style.webkitMaskImage = lit.style.maskImage = mask; }
  train.style.transform = `translateX(${(c.t-4.2)*U}px)`; moveTrain(c.t);
  const w = city.firstElementChild.offsetWidth*2-4 || 1, f = ((c.x*U*.3)%w+w)%w; const cityT = `translate3d(${-f}px,${(c.ay-VH/2)*.2+(k > 1.02 ? (c.z-midZ)*c.s*.35 : 0)}px,0)`; skies.forEach(q => q.style.transform = cityT); }
const rideCam = x => ({ x, z: midZ, s: U, t: x, ax: VW/2, ay: VH/2, o: 0 });

/* ---- the train: one picture plus the parts that move ---- */
const TRAIN = { nose: 3.7, eye: .775, tail: [-3.66,.6], wheels: [[1.732,.17],[2.138,.17],[2.544,.17],[2.95,.12]] };
let wheels = [], rod = null; const pct = (x,z) => `left:${(x+4.2)/8.4*100}%;top:${(1.42-z)/1.5*100}%`, glint = $('.glint', train), body_ = $('.hull', train), parts = $('.parts', train), beam = $('.beam', train);
{ const t = TRAIN; body_.src = 'img/train-hull.webp'; glint.style.webkitMaskImage = glint.style.maskImage = `url(img/train-hull.webp)`; beam.style.cssText = pct(t.nose-.02, t.eye);
  parts.innerHTML = t.wheels.map(([x,r]) => `<img class="wheel" alt="" src="img/train-wheel.webp" style="${pct(x,r === .17 ? .2545 : .2045)};width:${r/.17*.3667/8.4*100}%">`).join('')+`<i class="rod"></i><i class="rear" style="${pct(...t.tail)}"></i>`; wheels = $$('.wheel', parts).map((w,i) => [w, t.wheels[i][1]]); rod = $('.rod', parts); }
/* the people on board. Seated ones are part of the picture; these four get up, walk the aisle, stop and look out.
   Each is a strip of eight rendered steps. The hull has real openings, so they pass behind the window frames and the seats. */
const inside = $('.inside', train);
const CAST = [   // pace, and the walk: [where, how long to stay]
  [.30, [[-3.05,3],[-1.62,3],[.8,5],[-.55,2]]],
  [.24, [[-.5,5],[-2.32,5],[-3.15,6]]],
  [.27, [[.82,3],[-.52,4],[.3,1],[-1.6,5]]],
  [.26, [[-2.34,3],[-3.12,4],[-1.62,3],[.78,2]]]];
inside.innerHTML = '<img class="cabin" alt="" src="img/train-inside.webp">'+CAST.map((c,i) => `<i class="who" style="--r:${i}"></i>`).join('');
const folk = $$('.who', inside).map((el,i) => ({ el, pace: CAST[i][0], way: CAST[i][1], n: 0, x: CAST[i][1][0][0], wait: 1+i, dir: 1, go: 0 }));
function walk(dt) { for (const p of folk) { if (p.wait > 0) { p.wait -= dt; p.go = 0; } else { const to = p.way[(p.n+1)%p.way.length], d = to[0]-p.x, s = p.pace*dt; p.go = 1; if (Math.abs(d) <= s) { p.x = to[0]; p.n = (p.n+1)%p.way.length; p.wait = to[1]; } else { p.dir = Math.sign(d); p.x += p.dir*s; } }
  const f = p.go ? Math.floor(((p.x*3.8*p.dir)%1+1)%1*8) : 0, w = p.go ? Math.abs(Math.sin(f*Math.PI/4)) : 0; p.el.style.transform = `translate3d(${(p.x+4.2)*U}px,${-w*.009*U}px,0) scaleX(${p.dir})`; if (f !== p.q) { p.q = f; p.el.style.backgroundPositionX = `${f/7*100}%`; } } }
let lastT = null; function moveTrain(t) { if (t === lastT) return; lastT = t; glint.style.backgroundPosition = `${(-(t%3.3))*U}px 0`; const bob = Math.sin(t*5.1)*.006+Math.sin(t*2.3+1)*.005; body_.style.transform = glint.style.transform = `translateY(${bob*U}px)`;
  for (const [w,r] of wheels) w.style.transform = `translate(-50%,-50%) rotate(${(t/r)%(Math.PI/6)}rad)`; if (rod) { const a = t/.17; rod.style.transform = `translate(${Math.cos(a)*.065*U}px,${Math.sin(a)*.065*U}px)`; } }

/* ---- the ride: a steady pace, round and round ---- */
let pos = -11.5, v = 0, near = -1, here = null, deep = false, tween = 0, flying = false, glide = null, hold = 0, over = false, keys = false, dragging = false;
const home = $('.say.home'), say = $('.say.room'), nm = $('.nm', say), one = $('p', say), enterA = $('.say.room .go'), dots = [], marker = $('.track i');
say.hidden = false;
const stopAt = x => { const w = wrap(x); return w > DIG+8 || w < 0 ? 0 : w > 118.8 ? LAST : Math.min(N, Math.floor(w/P)+1); };
const keyAt = i => i === LAST ? 'next' : H.order[i-1];
let swap = 0; function caption(i) { if (i === near) return; near = i; dots.forEach((d,j) => d.toggleAttribute('aria-current', j === i)); home.classList.toggle('on', i === 0); say.classList.remove('on'); clearTimeout(swap); if (i === 0) return;
  swap = setTimeout(() => { const k = keyAt(i), d = H.v[k]; nm.textContent = d.name; nm.classList.toggle('long', d.name.length > 18); one.textContent = d.short; enterA.href = hot.href = '#'+(k === 'next' ? 'next-room' : k); enterA.textContent = k === 'next' ? 'Say hello' : 'Go in'; enterA.setAttribute('aria-label', k === 'next' ? 'Say hello' : 'Go in: '+d.name); say.classList.add('on'); }, calm() ? 0 : 200); }
function place(x) { const i = stopAt(x); caption(i); const e = i === LAST;
  if (i) { hot.style.display = 'block'; hot.style.width = (e ? 7.8 : 4.6)*U+'px'; hot.style.height = 3.4*U+'px'; hot.style.transform = `translate(${VW/2+(nearTo(stops[i],x)-x-(e ? 3.8 : 2.3))*U}px,${(Z0+HT+1.5)*U}px)`; } else hot.style.display = 'none';
  const w = wrap(x), p = w > DIG ? (w > DIG+8 ? 0 : LAST) : w < HOME ? 0 : w < stops[1] ? (w-HOME)/(stops[1]-HOME) : w > stops[N] ? N+(w-stops[N])/(DIG-stops[N]) : (w-stops[1])/P+1; marker.style.transform = `translateX(${p/LAST*(marker.parentNode.clientWidth-16)}px)`; }
let last = 0, running = false; const shown = () => !small.matches && !document.hidden && !dir.classList.contains('open') && scrollY < ride.offsetHeight-60;
function frame(n) { const dt = Math.min(160, n-last || 16)/1000; last = n; if (!shown() || here) { running = false; pin.classList.add('rest'); return; }
  if (!flying) { if (glide) { const q = Math.min(1,(n-glide.t0)/glide.T), e = q<.5 ? 4*q**3 : 1-(-2*q+2)**3/2; pos = lerp(glide.a, glide.b, e); if (q === 1) { glide = null; v = 0; hold = n+4500; } }
    else { const want = calm() || over || keys || dragging || n < hold ? 0 : SPEED; v += (want-v)*(1-Math.exp(-dt*(want ? 1.6 : 4.5))); if (v < .002 && !want) v = 0; pos += v*dt; }
    if (!calm()) walk(dt); mount(pos); draw(rideCam(pos)); place(pos); if (calm() && !glide && !dragging) { running = false; return; } } requestAnimationFrame(frame); }
const wake = () => { if (!running && shown() && !here) { running = true; pin.classList.remove('rest'); last = performance.now(); requestAnimationFrame(frame); } };
const goTo = i => { const b = nearTo(stops[i], pos); if (calm()) { pos = b; wake(); return; } glide = { a: pos, b, t0: performance.now(), T: Math.min(2600, 700+Math.abs(b-pos)*45) }; wake(); };
{ const box = $('.track'); ['The house', ...H.order.map(k => H.v[k].name), 'The next room'].forEach((t,i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.n = t; b.setAttribute('aria-label', t); b.onclick = () => goTo(i); box.append(b); dots.push(b); }); }
const step = d => goTo((near+d+LAST+1)%(LAST+1)); $('.prev').onclick = () => step(-1); $('.next').onclick = () => step(1);
addEventListener('keydown', e => { if (here || !shown() || e.altKey || e.metaKey || e.ctrlKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });
/* the train waits while someone reaches for a button, or is moving through the controls by keyboard */
$$('.say,.stops .step,.track').forEach(el => { el.addEventListener('pointerenter', () => { over = true; }); el.addEventListener('pointerleave', () => { over = false; }); });
pin.addEventListener('focusin', e => { keys = e.target.matches(':focus-visible'); }); pin.addEventListener('focusout', () => { keys = false; });
/* drag the hill sideways with a mouse */
{ let x0 = null, p0 = 0, moved = 0; pin.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button || here || e.target.closest('button,.go')) return; x0 = e.clientX; p0 = pos; moved = 0; });
  addEventListener('pointermove', e => { if (x0 === null) return; moved = Math.max(moved, Math.abs(e.clientX-x0)); if (moved > 5) { dragging = true; glide = null; v = 0; pos = p0-(e.clientX-x0)/U; wake(); } }); addEventListener('pointerup', () => { x0 = null; dragging = false; });
  pin.addEventListener('dragstart', e => e.preventDefault()); pin.addEventListener('click', e => { if (moved > 5) { e.preventDefault(); e.stopPropagation(); } moved = 0; }, true); }

/* ---- going into a room ---- */
function target(k, inside) { const a = roomCam(k), i = H.order.indexOf(k); if (k === 'next') { const x = nearTo(DIG,pos); return { x, z: -3.45, s: Math.min(a.w/8.2, a.h/5), t: x, ax: a.ax, ay: a.ay, o: .12 }; }
  const rx = nearTo(roomX(i),pos);
  if (inside) { const [,dx,dz] = PLAY[k]; return { x: rx+dx, z: FL+dz, s: Math.min(a.w/3.1, a.h/2.9), t: rx, ax: a.ax, ay: a.ay, o: .3 }; }
  return { x: rx, z: FL+1.35, s: Math.min(a.w/5.5, a.h/4.7), t: rx, ax: a.ax, ay: a.ay, o: .06 }; }
function fly(to, done) { cancelAnimationFrame(tween); flying = true; const from = { ...C }, far = Math.abs(to.x-from.x) > 5 && from.s > U*1.3, T = calm() ? 0 : far ? 1350 : 950, t0 = performance.now(), dip = far ? Math.log(Math.min(from.s,to.s)/U*.75) : 0;
  const f = n => { const q = T ? Math.min(1,(n-t0)/T) : 1, e = q<.5 ? 4*q**3 : 1-(-2*q+2)**3/2, c = {}; for (const k of ['x','z','t','ax','ay','o']) c[k] = lerp(from[k]||0, to[k]||0, e); c.s = Math.exp(lerp(Math.log(from.s), Math.log(to.s), e)-Math.max(0,dip)*Math.sin(Math.PI*e));
    if (!far && Math.abs(to.s-from.s) > 1) { const r = (c.s-from.s)/(to.s-from.s), w = c.s ? lerp(from.x,to.x, r*to.s/c.s) : to.x; c.x = w; c.z = lerp(from.z,to.z, r*to.s/c.s); }  // hold the room still on screen while it grows
    mount(c.x); draw(c); if (q < 1) tween = requestAnimationFrame(f); else { flying = false; done && done(); } }; T ? tween = requestAnimationFrame(f) : f(t0); }
function crop(k) { const x = nearTo(roomX(H.order.indexOf(k)), pos); let im = $(`[data-id="${k}"]`, litS); if (im) { im.style.left = `calc(${x-W.x}*var(--u))`; return; } im = new Image(); im.dataset.id = k; im.alt = ''; im.className = 'crop'; im.style.cssText = `z-index:4;left:calc(${x-W.x}*var(--u));top:calc(${Z0+HT-(FL+W.lo+W.h)}*var(--u));width:calc(${W.w}*var(--u));height:calc(${W.h}*var(--u))`; im.onload = () => im.classList.add('on'); im.src = `img/${k}.webp`; litS.append(im); const all = $$('.crop', litS); if (all.length > 5) all[0].remove(); }

const arrow = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16 10H4M9 4.5 3.5 10 9 15.5"/></svg>', outWord = () => small.matches ? 'Back to the elevator' : 'Back to the train'; let cleanup = null, lastFocus = null, pageY = 0;
const setVars = o => Object.entries(o).forEach(([p,v]) => panel.style.setProperty(p,v));
function fill(k, inside) { cleanup && cleanup(); cleanup = null; const v = H.v[k]; panel.classList.toggle('deeper', !!inside); scrollBox.innerHTML = `<a class="back" href="#${inside ? k : 'ride'}">${arrow}<span>${inside ? 'Back to '+v.name : outWord()}</span></a>`;
  if (k === 'next') { setVars({ '--bg':'#EDB92E','--ink2':'#1d0f00','--ac':'#8a1238' }); scrollBox.insertAdjacentHTML('beforeend', `<h2 id="panel-h" style="font-weight:700">The next room is still being dug.</h2><p class="line">If you have an idea that needs digging out, or want a hand in one of these, this is the place to say so.</p><div class="acts"><a class="btn deep" href="${$('.addr').href}">Email Johnathan</a></div><p class="note">${$('.addr').textContent}</p>`); return; }
  const card = $(`#card-${k}`); setVars({ '--bg':v.bg,'--ink2':v.ink,'--ac':v.ac }); const h2 = document.createElement('h2'); h2.id = 'panel-h'; h2.textContent = v.name; if (v.name.length > 18) h2.className = 'long';
  if (inside) { h2.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0'; const d = document.createElement('div'); d.className = 'play'; scrollBox.append(h2, d); cleanup = PLAY[k][0](d) || null; }
  else { const i = H.order.indexOf(k), p = H.order[(i+N-1)%N], q = H.order[(i+1)%N]; scrollBox.append(h2, ...[...$('.body', card).cloneNode(true).children]); scrollBox.insertAdjacentHTML('beforeend', `<nav class="doors" aria-label="Rooms next door"><a href="#${p}"><small>Previous room</small><b>${H.v[p].name}</b></a><a href="#${q}"><small>Next room</small><b>${H.v[q].name}</b></a></nav>`); }
  panel.scrollTop = scrollBox.scrollTop = 0; }
const others = $$('main,footer');
function enter(k, inside) { const first = !here, mob = small.matches; closeDir(true); if (first) { const f = document.activeElement; lastFocus = f && f.hash === location.hash && f !== hot ? f : null; pageY = scrollY; }
  here = k; deep = !!inside; fill(k, inside); panel.hidden = false; body.classList.add('in'); top.classList.add('solid'); document.title = H.v[k].name+' | Next Logical'; const i = k === 'next' ? LAST : H.order.indexOf(k)+1;
  if (mob) { const btn = $(`.door[data-k="${k}"]`), from = first && btn ? btn.getBoundingClientRect() : null; peekImg.src = `img/${k === 'next' ? 'tbm' : k}.webp`; peekImg.alt = H.v[k].alt; peekImg.style.transform = inside ? `translate(-50%,-50%) scale(1.8) translate(${-PLAY[k][1]/W.w*100}%,${(PLAY[k][2]-1.5)/W.h*100}%)` : '';
    void panel.offsetWidth; panel.classList.add('open');
    if (from && !calm() && from.bottom > 0 && from.top < innerHeight && k !== 'next') { const r = peekImg.getBoundingClientRect(), p = r.width/W.w || 60, s = from.width/4.1/p; peek.style.overflow = 'visible'; peek.style.zIndex = 2;
      peekImg.animate([{ transform:`translate(${from.left+from.width/2-r.left-r.width/2}px,${from.top+from.height/2-r.top-(W.h+W.lo-1.55)*p}px) translate(-50%,-50%) scale(${s})`, clipPath:'inset(16% 15% 17% 15% round 8%)' },{ transform:'translate(-50%,-50%)', clipPath:'inset(0 0 0 0 round 0)' }],{ duration:540, easing:'cubic-bezier(.25,.8,.25,1)' }).onfinish = () => { peek.style.overflow = peek.style.zIndex = ''; }; }
  } else { glide = null; v = 0; if (first) { scrollTo({ top: 0, behavior: 'instant' }); const b = nearTo(stops[i], pos); if (Math.abs(b-pos) > 14) pos = b; draw(rideCam(pos)); } pos = nearTo(stops[i], pos); mount(C.x); mount(pos); if (k !== 'next') crop(k); void panel.offsetWidth; panel.classList.add('open'); fly(target(k, inside), () => { if (here === k && k !== 'next') { const j = H.order.indexOf(k); [j+1,j-1].forEach(n => { if (H.order[n]) crop(H.order[n]); }); } }); }
  others.forEach(o => o.inert = true); panel.focus({ preventScroll: true }); }
function leave(after) { if (!here) { after && after(); return; } const k = here; here = null; deep = false; cleanup && cleanup(); cleanup = null; panel.classList.remove('open'); others.forEach(o => o.inert = false); body.classList.remove('in'); solid(); document.title = 'Next Logical';
  const end = () => { if (here) return; panel.hidden = true; scrollBox.innerHTML = ''; wake(); if (after) return; (lastFocus && lastFocus.offsetParent ? lastFocus : small.matches ? $(`.door[data-k="${k}"]`) : enterA).focus({ preventScroll: true }); };
  if (small.matches) { scrollTo({ top: pageY, behavior: 'instant' }); setTimeout(end, calm() ? 0 : 280); } else if (after) { flying = false; cancelAnimationFrame(tween); draw(rideCam(pos)); end(); after(); return; } else { hold = performance.now()+2600; fly(rideCam(pos), end); }; if (after) after(); }

/* ---- the full list ---- */
let dirFocus = null; function openDir() { over = false; if (!dir.classList.contains('open')) { dirFocus = document.activeElement; dir.classList.add('open'); body.classList.add('in'); dir.scrollTop = 0; dir.setAttribute('role','dialog'); dir.setAttribute('aria-modal','true'); } dir.focus({ preventScroll: true }); }
function closeDir(quiet) { if (!dir.classList.contains('open')) return; dir.classList.remove('open'); if (!here) body.classList.remove('in'); wake(); if (!quiet && dirFocus && dirFocus.offsetParent) dirFocus.focus({ preventScroll: true }); }
$('.shut').onclick = () => { location.hash = 'ride'; }; dir.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const f = $$('a,button', dir).filter(x => x.offsetParent), a = f[0], z = f.at(-1); if (e.shiftKey && (document.activeElement === a || document.activeElement === dir)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });

/* ---- addresses: #staqq, #staqq-inside, #next-room, #ventures, #about, #together, #contact ---- */
function route(ev) { const raw = decodeURIComponent(location.hash.slice(1)), inside = raw.endsWith('-inside'), k = raw === 'next-room' ? 'next' : inside ? raw.slice(0,-7) : raw;
  if (H.v[k] && (!inside || PLAY[k])) return enter(k, inside);
  if (raw === 'ventures') return leave(openDir);
  closeDir();
  if (['about','together','contact'].includes(raw)) return leave(() => { const el = $('#'+raw); el.scrollIntoView({ behavior: 'instant' }); el.focus({ preventScroll: true }); wake(); });
  if (here) return leave(); if (ev && raw === 'top') scrollTo({ top: 0, behavior: 'instant' }); }
addEventListener('hashchange', route);
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) { e.preventDefault(); route(e); } });
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (here) { e.preventDefault(); location.hash = deep ? here : 'ride'; } else if (dir.classList.contains('open')) { e.preventDefault(); location.hash = 'ride'; } });

/* ---- the elevator, for phones ---- */
const tall = $('.tall'), win = $('.win'), winImg = $('.win img'), car = $('.car'), doors = $$('.door');
function lift() { if (!tall.offsetParent) return; const r = tall.getBoundingClientRect(), u = r.width/12, up = r.top+9*u > 0 && r.top < innerHeight; if (up !== lift.up) { lift.up = up; $$('.grove').forEach(g => g.classList.toggle('away', !up)); } y = Math.max(7.6*u, Math.min(48.6*u, innerHeight*.54-r.top)), t = y-4.5*u; win.style.transform = `translate3d(0,${t}px,0)`; winImg.style.transform = `translate3d(0,${-t}px,0)`; car.style.transform = `translate3d(0,${Math.min(y,46.2*u)}px,0)`; doors.forEach(d => { const c = d.offsetTop+d.offsetHeight/2; d.classList.toggle('on', Math.abs(c-y) < 2.5*u); }); }

/* ---- housekeeping ---- */
const solid = () => top.classList.toggle('solid', !!here || (small.matches ? scrollY > 30 : scrollY > 40));
let sf = 0; addEventListener('scroll', () => { wake(); if (!sf) sf = requestAnimationFrame(() => { sf = 0; if (!here) { lift(); solid(); } }); }, { passive: true });
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { measure(); walk(0); grove(0); if (dayUsed) grove(1); lift(); lastMask = ''; if (small.matches) { if (here) { const k = here, d = deep; here = null; enter(k,d); } return; } if (here) { cancelAnimationFrame(tween); flying = false; if (here !== 'next') crop(here); const c = target(here, deep); mount(c.x); draw(c); } else { mount(pos); draw(rideCam(pos)); place(pos); wake(); } }, 140); });
document.addEventListener('visibilitychange', wake);
const db = $('#daynight'); let day = store.get('nl-day') === '1';
function sky(first) { if (day && !dayUsed) { dayUsed = true; tiles.forEach(t => { if (t.els) { t.els.forEach(e => e.remove()); t.trees.forEach(e => e.remove()); t.els = null; } }); grove(1); $$('img[data-src]').forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); }); if (C) mount(C.x); }
  const go = () => { document.documentElement.classList.toggle('sun', day); $('meta[name=theme-color]').content = day ? '#fbe3bd' : '#050a1f'; }; clearTimeout(sky.t); const nights = $$('.pn'), days = $$('.palms.day,.grove.sunny'); [...nights,...days].forEach(e => e.classList.remove('away')); sky.t = setTimeout(() => (day ? nights : days).forEach(e => e.classList.add('away')), first ? 0 : 4200); lift.up = null; db.setAttribute('aria-pressed', day); $('span', db).textContent = day ? 'Switch to night' : 'Switch to day'; db.title = $('span', db).textContent;
  if (first || !day) return go(); const need = [...$$('.day .tile'), ...$$('.day-img')].filter(i => i.offsetParent && !i.complete); Promise.race([Promise.all(need.map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 2500))]).then(() => { if (day) go(); }); }
db.onclick = () => { day = !day; store.set('nl-day', day ? '1' : '0'); sky(); wake(); };
const mb = $('#motion'), paint = () => { body.classList.toggle('still', still); mb.setAttribute('aria-pressed', still); $('span', mb).textContent = still ? 'Play motion' : 'Pause motion'; };
mb.onclick = () => { still = !still; store.set('nl-still', still ? '1' : '0'); hold = 0; paint(); wake(); }; rm.addEventListener('change', () => { still = rm.matches; paint(); });
$$('[data-copy]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; } catch { b.textContent = 'Select the address to copy it'; } });

measure(); paint(); grove(0); walk(0); sky(true); if (!small.matches) { mount(pos); draw(rideCam(pos)); place(pos); } lift(); solid(); route(); wake();
if (document.fonts) document.fonts.ready.then(wake);
}
