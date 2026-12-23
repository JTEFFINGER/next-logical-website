/* The hands-on pieces. Each one is a function that fills `el` and returns an optional clean-up function.
   Everything runs in this page. Nothing is sent anywhere. */
window.PLAY = (() => {
const h = (s) => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content; };
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches || document.body.classList.contains('still');
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Chimefall ---------- */
const LEVELS = [
  { pads: [[0,2],[1,3],[2,4],[3,1]], start: [-1,-1,-1,-1], drops: 1, bells: [4], tip: 'Tap a paddle to tip it the other way. Then drop the marble so it lands on the bell.' },
  { pads: [[0,2],[2,4],[3,1],[3,3],[4,0],[4,4]], start: [-1,-1,1,-1,1,-1], drops: 2, bells: [0,4], tip: 'Two marbles, two bells. A paddle tips over after a marble rolls off it.' },
  { pads: [[0,2],[1,1],[1,3],[2,2],[2,4],[3,1],[4,0],[4,4]], start: [-1,-1,-1,1,-1,-1,1,-1], drops: 3, bells: [0,2,4], tip: 'Three marbles, one after another. Ring all three bells.' }];
function chimefall(el) {
  const X = c => 50 + c * 75, Y = r => 62 + r * 62, wood = ['#E4572E','#F3A712','#2A9D8F','#C44569'], notes = [523.25, 587.33, 659.25, 783.99, 880];
  let lv = 0, st, busy = false, dead = false, ctx = null, sound = false;
  el.append(h(`<h3>A small Chimefall</h3><p class="tip"></p><div class="board"></div><p class="status" role="status"></p>
   <div class="row"><button class="btn solid go" type="button">Drop</button><button class="btn re" type="button">Reset</button><button class="chip snd" type="button" aria-pressed="false">Sound off</button></div>
   <p class="note">A three-level demonstration made for this website. The full game is its own thing.</p>`));
  const $ = q => el.querySelector(q);
  const ring = c => { if (!sound || !ctx) return; const t = ctx.currentTime;
    [[1,.22],[2.76,.09],[5.4,.04]].forEach(([m,g]) => { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = notes[c]*m; a.gain.setValueAtTime(g,t); a.gain.exponentialRampToValueAtTime(.0001,t+1.8/m**.5); o.connect(a).connect(ctx.destination); o.start(t); o.stop(t+2); }); };
  function draw() {
    const L = LEVELS[lv];
    $('.tip').textContent = `Level ${lv+1} of 3. ${L.tip}`; $('.go').textContent = L.drops > 1 ? `Drop ${L.drops} marbles` : 'Drop the marble';
    $('.board').innerHTML = `<svg viewBox="0 0 400 455" role="group" aria-label="Puzzle board"><defs><linearGradient id="br" x1="0" x2="1"><stop stop-color="#B87518"/><stop offset=".45" stop-color="#FFD873"/><stop offset="1" stop-color="#A5640F"/></linearGradient><radialGradient id="mb" cx=".35" cy=".3"><stop stop-color="#fff"/><stop offset=".35" stop-color="#FF5A6E"/><stop offset="1" stop-color="#A30F2D"/></radialGradient></defs>
     ${[0,1,2,3,4].map(c => `<path d="M${X(c)} 18V385" stroke="#7b90a4" stroke-width="2" stroke-dasharray="1 9" stroke-linecap="round"/>`).join('')}
     <path d="M${X(2)-20} 0h40l-9 22h-22z" fill="#3c5268"/>
     ${L.bells.map(c => `<g class="bell" data-c="${c}"><path d="M${X(c)-23} 432q8-7 9-26q1-20 14-20t14 20q1 19 9 26z" fill="url(#br)"/><circle cx="${X(c)}" cy="437" r="6" fill="#7a4a10"/></g>`).join('')}
     ${L.pads.map(([r,c],i) => `<g class="pad" data-i="${i}" tabindex="0" role="button"><rect class="hit" x="${X(c)-36}" y="${Y(r)-29}" width="72" height="58" rx="10" fill="#0000"/><g class="w" style="transform-origin:${X(c)}px ${Y(r)}px"><rect x="${X(c)-31}" y="${Y(r)-7}" width="62" height="14" rx="6" fill="${wood[i%4]}"/><rect x="${X(c)-27}" y="${Y(r)-5}" width="54" height="3" rx="1.5" fill="#fff" opacity=".3"/></g><circle cx="${X(c)}" cy="${Y(r)}" r="4.5" fill="#FBE7BE"/></g>`).join('')}
     <circle class="m" r="13" cx="${X(2)}" cy="20" fill="url(#mb)"/></svg>`;
    el.querySelectorAll('.pad').forEach(p => { const f = () => { if (busy) return; const i = +p.dataset.i; st[i] *= -1; tilt(); };
      p.onclick = f; p.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; });
    tilt();
  }
  function tilt() { const L = LEVELS[lv]; el.querySelectorAll('.pad').forEach((p,i) => { p.querySelector('.w').style.transform = `rotate(${st[i]*20}deg)`; const [r,c] = L.pads[i]; p.setAttribute('aria-label', `Paddle in row ${r+1}, column ${c+1}, sends marbles ${st[i] > 0 ? 'right' : 'left'}`); }); }
  const reset = msg => { st = [...LEVELS[lv].start]; draw(); $('.status').textContent = msg || ''; };
  async function roll(pts) { const m = $('.m'); if (calm()) { [m.cx.baseVal.value, m.cy.baseVal.value] = pts.at(-1); return wait(180); }
    for (let i = 1; i < pts.length; i++) { const [a,b] = [pts[i-1], pts[i]], T = 95 + Math.hypot(b[0]-a[0], b[1]-a[1])*1.5, t0 = performance.now();
      await new Promise(done => { const f = n => { if (dead) return done(); const k = Math.min(1,(n-t0)/T), e = i === pts.length-1 ? k*k : k; m.setAttribute('cx', a[0]+(b[0]-a[0])*k); m.setAttribute('cy', a[1]+(b[1]-a[1])*e); k < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); }); if (dead) return; } }
  async function drop() {
    if (busy) return; busy = true; const L = LEVELS[lv], keep = [...st], hit = new Set(); $('.go').disabled = $('.re').disabled = true; $('.status').textContent = '';
    for (let n = 0; n < L.drops && !dead; n++) { let c = 2, pts = [[X(2),20]];
      for (let r = 0; r < 5; r++) { const i = L.pads.findIndex(p => p[0] === r && p[1] === c); if (i < 0) continue;
        pts.push([X(c), Y(r)-20]); await roll(pts); if (dead) return; const d = st[i], nx = c+d; pts = [[X(c),Y(r)-20]];
        if (nx >= 0 && nx < 5) { pts.push([X(c)+d*34, Y(r)-4]); pts.push([X(nx), Y(r)+16]); c = nx; } else pts.push([X(c)+d*30, Y(r)-6],[X(c), Y(r)+18]);
        await roll(pts); if (dead) return; st[i] *= -1; tilt(); pts = [pts.at(-1)]; }
      pts.push([X(c), 392]); await roll(pts); if (dead) return;
      const b = $(`.bell[data-c="${c}"]`); if (b) { hit.add(c); ring(c); if (!calm()) b.animate([{transform:'rotate(0)'},{transform:'rotate(9deg)'},{transform:'rotate(-7deg)'},{transform:'rotate(0)'}],{duration:480}); b.style.transformOrigin = `${X(c)}px 386px`; b.querySelector('path').style.stroke = '#fff'; b.querySelector('path').style.strokeWidth = 3; }
      await wait(260); }
    if (dead) return; busy = false; $('.go').disabled = $('.re').disabled = false;
    if (hit.size === L.bells.length) { if (lv < 2) { lv++; reset(`Level ${lv} rung. Here’s the next one.`); } else { $('.status').textContent = 'Every bell rung. That’s the whole demonstration.'; $('.go').disabled = true; } $('.re').focus({preventScroll:true}); if (lv<2||!$('.go').disabled) $('.go').focus({preventScroll:true}); }
    else { st = keep; draw(); $('.status').textContent = hit.size ? `${hit.size} of ${L.bells.length} bells. Change a paddle and try again.` : 'No bell that time. Change a paddle and try again.'; $('.go').focus({preventScroll:true}); }
  }
  $('.go').onclick = drop; $('.re').onclick = () => { if ($('.go').disabled) lv = 0; $('.go').disabled = false; reset('Back to the start.'); };
  $('.snd').onclick = e => { sound = !sound; try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch { sound = false; } e.target.setAttribute('aria-pressed', sound); e.target.textContent = sound ? 'Sound on' : 'Sound off'; ring(2); };
  reset(); return () => { dead = true; ctx && ctx.close(); };
}

/* ---------- Truth Within ---------- */
function breathe(el) {
  el.append(h(`<h3>Take one minute</h3><p>Follow the light. If the pace doesn’t suit you, change it, or simply breathe the way you like.</p>
   <div class="breath"><div class="orb"></div><b role="status">Ready when you are</b></div>
   <div class="row" role="group" aria-label="Pace"><button class="chip" type="button" data-p="3,3" aria-pressed="false">3 in, 3 out</button><button class="chip" type="button" data-p="4,6" aria-pressed="true">4 in, 6 out</button></div>
   <div class="row"><button class="btn solid go" type="button">Begin</button></div><p class="note">A quiet moment on a website, and nothing medical. Stop whenever you want.</p>`));
  const orb = el.querySelector('.orb'), b = el.querySelector('b'), go = el.querySelector('.go'); let p = [4,6], run = 0, timers = [], an;
  const stop = m => { run = 0; timers.forEach(clearTimeout); timers = []; an && an.cancel(); an = null; go.textContent = 'Begin'; b.textContent = m; };
  const step = (inn, left) => { if (!run) return; if (left <= 0) return stop('That was a minute. Welcome back.'); const s = inn ? p[0] : p[1]; b.textContent = inn ? 'Breathe in' : 'Breathe out';
    if (!calm()) { an = orb.animate([{transform:`scale(${inn ? .42 : 1})`},{transform:`scale(${inn ? 1 : .42})`}],{duration:s*1000,easing:'cubic-bezier(.45,.05,.55,.95)',fill:'forwards'}); }
    timers.push(setTimeout(() => step(!inn, left - s), s*1000)); };
  go.onclick = () => { if (run) return stop('Stopped. That still counts.'); run = 1; go.textContent = 'Stop'; step(true, 60); };
  el.querySelectorAll('[data-p]').forEach(c => c.onclick = () => { p = c.dataset.p.split(',').map(Number); el.querySelectorAll('[data-p]').forEach(q => q.setAttribute('aria-pressed', q === c)); if (run) { stop(''); go.click(); } });
  return () => stop('');
}

/* ---------- DropArt ---------- */
function sleeve(el) {
  const M = { Loud:[['#FF2E4C','#FFC400','#14101A','#FFFFFF'],['#FF5A00','#1B1BFF','#FFF200','#14101A']], Tender:[['#FFC9D8','#FF7F9E','#FFF3E6','#7B2D4E'],['#CFE8FF','#F6A6B2','#FFF7D6','#35507A']], Restless:[['#00C2A8','#FF4F79','#FFE14D','#10243B'],['#F0F0F0','#FF3D00','#00A3FF','#14101A']], 'Late night':[['#0B1D51','#F9C74F','#3A6EA5','#E8F1FF'],['#1A1423','#EF476F','#5B7DB1','#FFD9A0']] };
  let mood = 'Loud', seed = 7, title = 'Hello Hill';
  el.append(h(`<h3>Make a sleeve</h3><div class="art"></div><label>Name your record<input type="text" id="sleeve-title" maxlength="24" value="Hello Hill" autocomplete="off"></label>
   <div class="row" role="group" aria-label="Mood">${Object.keys(M).map(k => `<button class="chip" type="button" data-m="${k}" aria-pressed="${k===mood}">${k}</button>`).join('')}</div>
   <div class="row"><button class="btn solid" type="button">Draw another</button></div><p class="note">Concept art, drawn by a few simple rules inside this page. It isn’t the DropArt service.</p>`));
  const draw = () => { let s = seed*9301+mood.length*77; const R = (a=1,b=0) => (s = (s*16807+11)%2147483647, b+(s/2147483647)*(a-b)); for (let i=0;i<5;i++) R();
    const pal = M[mood][seed%2], [bg,a,c,d] = pal, kind = seed%5; let g = '';
    if (kind===0) for (let i=9;i>0;i--) g += `<circle cx="${200+R(18,-18)}" cy="${175+R(14,-14)}" r="${i*19}" fill="${[a,c,bg,d][i%4]}"/>`;
    if (kind===1) for (let i=0;i<15;i++) { const H = 40+Math.abs(Math.sin(i*.7+seed))*230; g += `<rect x="${i*26.7}" y="${330-H}" width="20" height="${H}" fill="${[a,c,d][i%3]}"/>`; }
    if (kind===2) { for (let y=0;y<4;y++) for (let x=0;x<4;x++) { const X=x*100,Y=y*82,q=Math.floor(R(4)),f=[a,c,d][Math.floor(R(3))]; g += q===0?`<path d="M${X} ${Y}h100a100 82 0 0 1-100 82z" fill="${f}"/>`:q===1?`<path d="M${X+100} ${Y+82}h-100a100 82 0 0 1 100-82z" fill="${f}"/>`:q===2?`<ellipse cx="${X+50}" cy="${Y+41}" rx="40" ry="34" fill="${f}"/>`:`<path d="M${X} ${Y+82}l50-82 50 82z" fill="${f}"/>`; } }
    if (kind===3) { g += `<circle cx="${R(300,110)}" cy="130" r="82" fill="${a}"/>`; for (let i=0;i<6;i++) { let p=`M0 ${170+i*28}`; const f=R(.03,.012),o=R(6),m=R(30,12); for (let x=0;x<=400;x+=10) p+=`L${x} ${(170+i*28+Math.sin(x*f+o)*m).toFixed(1)}`; g += `<path d="${p}V400H0z" fill="${[c,d,a][i%3]}" opacity="${.65+i*.07}"/>`; } }
    if (kind===4) for (let i=0;i<34;i++) { const A=i*137.5*Math.PI/180,r=15*Math.sqrt(i)*1.75; g += `<ellipse cx="${200+Math.cos(A)*r}" cy="${168+Math.sin(A)*r}" rx="${9+i*.55}" ry="${5+i*.32}" transform="rotate(${i*137.5} ${200+Math.cos(A)*r} ${168+Math.sin(A)*r})" fill="${[a,c,d][i%3]}"/>`; }
    const box = el.querySelector('.art'); box.innerHTML = `<svg viewBox="0 0 400 400" role="img"><rect width="400" height="400" fill="${bg}"/>${g}<rect y="330" width="400" height="70" fill="${d===bg?a:d}"/><text x="22" y="377" font-family="Barlow Condensed,sans-serif" font-weight="700" fill="${bg}"></text></svg>`;
    const t = box.querySelector('text'); t.textContent = title || 'Untitled'; t.setAttribute('font-size', Math.min(46, 780/Math.max(8,(title||'Untitled').length))); box.firstChild.setAttribute('aria-label', `Abstract ${mood.toLowerCase()} record sleeve titled ${title || 'Untitled'}`); };
  el.querySelector('input').oninput = e => { title = e.target.value; draw(); };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mood = b.dataset.m; el.querySelectorAll('[data-m]').forEach(q => q.setAttribute('aria-pressed', q===b)); draw(); });
  el.querySelector('.btn').onclick = () => { seed++; draw(); }; draw();
}

/* ---------- MyLegacyLoom ---------- */
function thread(el) {
  const Q = { Childhood:['What did your street sound like in the evening?','Who was allowed to tell you off, besides your parents?','What did you get away with that nobody has found out about?','What was the first thing you saved up for?'],
    Work:['What was your first day of paid work like?','Who taught you something you still do the same way?','What did you nearly do for a living instead?','When did you know you were good at it?'],
    Love:['Where were you standing when you met?','What did you argue about when you were first together?','What did your parents think, and were they right?','What small thing do you miss?'],
    Food:['What did the kitchen smell like on a Sunday?','Whose recipe did nobody ever write down?','What did you eat when money was short?','What would you ask someone to cook for you tomorrow?'],
    Trouble:['When were you more frightened than you let on?','Who turned up when it mattered?','What did you lose that you still think about?','What got easier, and when?'] };
  const col = ['#E8455F','#1B998B','#5B8DEF','#FFC247','#F28C28']; let rows = [], used = {}, cur = '';
  el.append(h(`<h3>Pull a thread</h3><p>Pick a color and take the question to someone you love. Each one adds a row to the cloth.</p><svg class="cloth" viewBox="0 0 400 110" aria-hidden="true"></svg>
   <p class="q" aria-live="polite">Which thread first?</p><div class="row">${Object.keys(Q).map((k,i) => `<button class="chip" type="button" data-k="${k}" style="border-bottom:7px solid ${col[i]}">${k}</button>`).join('')}</div>
   <div class="row"><button class="btn cp" type="button" disabled>Copy the question</button></div><p class="note">Tip: ask, then stay quiet a little longer than feels natural.</p>`));
  const draw = () => { let s = ''; for (let i=0;i<34;i++) s += `<path d="M${8+i*11.6} 0V110" stroke="#FFF3DF" stroke-width="2" opacity=".55"/>`; rows.slice(-8).forEach((c,j) => { const y = 100-j*13; let p = `M0 ${y}`; for (let i=0;i<34;i++) p += `Q${8+i*11.6} ${y+((i+j)%2?-4:4)} ${13.8+i*11.6} ${y}`; s += `<path d="${p}" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/><path d="${p}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2" stroke-dasharray="7 16.2"/>`; }); el.querySelector('.cloth').innerHTML = s; };
  el.querySelectorAll('[data-k]').forEach((b,i) => b.onclick = () => { const k = b.dataset.k; used[k] = ((used[k] ?? -1)+1)%4; cur = Q[k][used[k]]; el.querySelector('.q').textContent = cur; rows.push(col[i]); draw(); const c = el.querySelector('.cp'); c.disabled = false; c.textContent = 'Copy the question'; });
  el.querySelector('.cp').onclick = async e => { try { await navigator.clipboard.writeText(cur); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'Select the question to copy it'; } }; draw();
}

/* ---------- Staqq ---------- */
function sort(el) {
  const S = [['Problem','Nobody can fix a bike on a Tuesday night'],['Customer','People who ride to work'],['Offer','A van that comes to you'],['Money','Flat fee, tires extra'],['First step','Fix ten bikes for free, ask questions'],['Customer','My cousin’s whole office'],['Problem','Shops shut at six'],['First step','Borrow a van for one weekend']], G = ['Problem','Customer','Offer','Money','First step'];
  let done;
  const draw = () => { el.innerHTML = ''; el.append(h(`<h3>Sort a messy idea</h3><p class="say" role="status">Somebody has a bike repair idea and eight scraps of paper. Tap each scrap to file it.</p><div class="scraps">${S.map((s,i) => `<button type="button" data-i="${i}" style="--r:${[-2,1.5,-1,2.2,-1.6,1,2,-2.4][i]}deg">${s[1]}</button>`).join('')}</div>
    <dl class="plan">${G.map(g => `<div data-g="${g}"><dt>${g}</dt><dd class="empty">Still blank</dd></div>`).join('')}</dl><div class="row"><button class="btn re" type="button">Start over</button></div><p class="note">A made-up business, sorted by a fixed script. Staqq itself does a good deal more.</p>`)); done = 0;
    el.querySelectorAll('.scraps button').forEach(b => b.onclick = () => { const [g,t] = S[b.dataset.i], d = el.querySelector(`[data-g="${g}"] dd`), a = b.getBoundingClientRect(); const line = document.createElement('div'); line.textContent = t; line.style.cssText = 'padding:0;background:none'; if (d.classList.contains('empty')) { d.textContent = ''; d.classList.remove('empty'); } d.append(line);
      const nxt = b.nextElementSibling || b.previousElementSibling; b.remove(); const z = line.getBoundingClientRect(); if (!calm()) line.animate([{transform:`translate(${a.left-z.left}px,${a.top-z.top}px)`},{transform:'none'}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'});
      done++; el.querySelector('.say').textContent = done < 8 ? `Filed under ${g}. ${8-done} to go.` : 'That’s a one-page plan. It was in the scraps the whole time.'; (nxt || el.querySelector('.re')).focus({preventScroll:true}); });
    el.querySelector('.re').onclick = draw; }; draw();
}

/* ---------- RepoPlayer ---------- */
function shelf(el) {
  const P = [['Excalidraw','A whiteboard that makes everything look hand-drawn.','https://excalidraw.com','https://github.com/excalidraw/excalidraw'],['Sandspiel','A box of falling sand, water, seeds and fire to play with.','https://sandspiel.club','https://github.com/MaxBittker/sandspiel'],['Webamp','The Winamp music player, rebuilt to run in a browser.','https://webamp.org','https://github.com/captbaritone/webamp'],['three.js','The library behind a great many 3D things on the web. The examples page is a rabbit hole.','https://threejs.org','https://github.com/mrdoob/three.js'],['draw.io','Diagrams and flowcharts, free, with no account.','https://www.drawio.com','https://github.com/jgraph/drawio'],['Nuclear','A free desktop music player.','https://nuclearplayer.com','https://github.com/nukeop/nuclear']];
  const C = ['#D9502B','#F28C28','#12A89D','#2F5D9B','#6B2F1A','#F9C74F']; let i = -1, ang = 0;
  el.append(h(`<h3>Spin the shelf</h3><p>Six open-source projects from RepoPlayer’s collection. Give the record a spin.</p><svg viewBox="0 0 400 230" aria-hidden="true"><g class="disc" style="transform-origin:200px 115px;transition:transform .9s cubic-bezier(.15,.7,.2,1)"><circle cx="200" cy="115" r="110" fill="#1d1414"/>${[96,84,72,60].map(r => `<circle cx="200" cy="115" r="${r}" fill="none" stroke="#4a3a36" stroke-width="1.5"/>`).join('')}<circle class="lab" cx="200" cy="115" r="44" fill="#F28C28"/><path d="M200 77v16M200 137v16" stroke="#FFF1DC" stroke-width="5" stroke-linecap="round"/><circle cx="200" cy="115" r="6" fill="#F2C185"/></g><path d="M352 20v52l-66 48" fill="none" stroke="#8b7a70" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><circle cx="352" cy="20" r="13" fill="#5a2c17"/></svg>
   <div class="row"><button class="btn solid go" type="button">Spin</button></div><div class="find" role="status" hidden></div><p class="note">These links leave the hill. The projects belong to their makers.</p>`));
  el.querySelector('.go').onclick = e => { i = (i+1)%6; ang += 760; el.querySelector('.disc').style.transform = `rotate(${ang}deg)`; el.querySelector('.lab').setAttribute('fill', C[i]); const [n,d,a,b] = P[i], f = el.querySelector('.find'); f.hidden = false; f.innerHTML = `<b>${n}</b><p>${d}</p><div class="row"><a class="txt" href="${a}" target="_blank" rel="noopener">Visit ${n}</a>&ensp;<a class="txt" href="${b}" target="_blank" rel="noopener">See its code</a></div>`; e.target.textContent = 'Spin again'; };
}
// room → [function, where to look inside the room: x, height, width in hill units]
return { chimefall:[chimefall,-.1,1.65], 'truth-within':[breathe,0,1.5], dropart:[sleeve,.55,1.05], mylegacyloom:[thread,-.35,1.55], staqq:[sort,.7,1.15], repoplayer:[shelf,.45,.95] };
})();
