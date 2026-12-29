/* Noor Mahal: renders window.INVITE, drives the WebGL film from the scroll, and choreographs the text */
{
const K = window.CORE, C = K.C;
const { $, $$, esc, reduce, hasLib } = K;
const anim = hasLib && !reduce;
const small = innerWidth < 760;
const img = name => /[./]/.test(name) ? name : `media/${name}-${small ? 'm' : 'l'}.webp`;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- text helpers ---------- */
const chars = (el, text) => { el.innerHTML = [...text].map(c => c === ' ' ? ' ' : `<span class="ch">${esc(c)}</span>`).join(''); return el.querySelectorAll('.ch'); };
const lines = el => { el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="line"><span>${esc(w)}</span></span>`).join(' '); return el.querySelectorAll('.line > span'); };

/* ---------- render ---------- */
document.title = `${C.groom.first} and ${C.bride.first}`;
$('#guest').textContent = K.guestName();
chars($('#n1'), C.groom.first);
chars($('#n2'), C.bride.first);
$('#hdate').innerHTML = `<span>${esc(K.longDate(C.date))}</span><span>${esc(C.place)}</span>`;
$('#invoc').textContent = C.invocation;
$('#bless').textContent = C.blessings;
$('#hosts').textContent = C.hosts;
$('#itext').textContent = C.inviteText;
$('#gname').textContent = C.groom.full;
$('#gpar').textContent = C.groom.parents;
$('#bname').textContent = C.bride.full;
$('#bpar').textContent = C.bride.parents;
$('#promise').textContent = C.promise;
const dd = K.fmt(C.date, { day: '2-digit' }), mm = K.fmt(C.date, { month: '2-digit' }), yy = K.fmt(C.date, { year: 'numeric' });
chars($('#bigdate'), `${dd} · ${mm} · ${yy}`);
$('#cdate').textContent = `${K.longDate(C.date)}, ${K.clock(C.date)}`;
K.countdown($('#cd'));

if (!C.story || !C.story.length) $('#story').remove();
else $('#track').innerHTML = C.story.map(s => `<article class="card"><div class="ph"><img src="${esc(img(s.photo))}" alt="${esc(s.title)}" loading="lazy" decoding="async"></div><span class="yr">${esc(s.year)}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></article>`).join('');

$('#place').textContent = C.place;
const day = iso => K.fmt(iso, { year: 'numeric', month: '2-digit', day: '2-digit' });
// Ornate palace-arch frame with hanging lanterns, laid over an event photo (event.frame: true)
const ARCH = (() => {
  const L = 'M90 600V250C90 214 104 196 124 188C118 166 132 146 156 140C156 118 176 102 200 100C204 80 226 68 250 70C262 56 282 44 300 22';
  const win = L + 'C318 44 338 56 350 70C374 68 396 80 400 100C424 102 444 118 444 140C468 146 482 166 476 188C496 196 510 214 510 250V600Z';
  const lan = (x, len, d) => `<g class="lan" style="animation-delay:${d}s"><line x1="${x}" y1="0" x2="${x}" y2="${len}" stroke="#c9a25a" stroke-width="1.2"/><circle class="gl" cx="${x}" cy="${len + 28}" r="58" fill="url(#lg)"/><path d="M${x - 8} ${len}h16l-3 6h-10z" fill="#e8c47c"/><path d="M${x - 11} ${len + 6}h22c6 10 6 34 0 44h-22c-6-10-6-34 0-44z" fill="url(#lb)" stroke="#e8c47c" stroke-width="1.4"/><path d="M${x} ${len + 6}v44M${x - 7} ${len + 6}c-3 12-3 32 0 44M${x + 7} ${len + 6}c3 12 3 32 0 44" stroke="#b07a2a" stroke-width=".9" fill="none" opacity=".8"/><path d="M${x - 8} ${len + 50}h16l-3 6h-10z" fill="#e8c47c"/><path d="M${x} ${len + 56}v10" stroke="#c9a25a" stroke-width="1.2"/><circle cx="${x}" cy="${len + 68}" r="2.6" fill="#e8c47c"/></g>`;
  return `<svg class="arch" viewBox="0 0 600 600" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
<defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a0f18"/><stop offset="1" stop-color="#2a0609"/></linearGradient>
<radialGradient id="lg"><stop offset="0" stop-color="#ffcf73" stop-opacity=".9"/><stop offset=".35" stop-color="#ffa43c" stop-opacity=".35"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient><radialGradient id="lb" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#fff2c4"/><stop offset=".45" stop-color="#ffb347"/><stop offset="1" stop-color="#c2561c"/></radialGradient>
<pattern id="fl" width="46" height="46" patternUnits="userSpaceOnUse"><g fill="none" stroke="#c9a25a" stroke-opacity=".35" stroke-width="1"><path d="M23 9c5 6 5 10 0 14c-5-4-5-8 0-14zM9 23c6-5 10-5 14 0c-4 5-8 5-14 0zM37 23c-6-5-10-5-14 0c4 5 8 5 14 0zM23 37c5-6 5-10 0-14c-5 4-5 8 0 14z"/><circle cx="23" cy="23" r="2" fill="#c9a25a" fill-opacity=".45"/></g></pattern></defs>
<path d="M0 0H600V600H0Z${win}" fill="url(#mg)" fill-rule="evenodd" opacity=".94"/>
<path d="M0 0H600V600H0Z${win}" fill="url(#fl)" fill-rule="evenodd"/>
<path d="${win}" fill="none" stroke="#e8c47c" stroke-width="3"/>
<path d="${win}" fill="none" stroke="#c9a25a" stroke-width="1.2" transform="translate(300 600) scale(1.06) translate(-300 -600)"/>
<g fill="#e8c47c"><circle cx="300" cy="14" r="5"/><path d="M300 0c6 8 6 12 0 16c-6-4-6-8 0-16z"/></g>
${lan(170, 120, 0)}${lan(430, 150, 1.3)}${lan(300, 60, .6)}
</svg>`;
})();
// Card effects (event.fx: true): gold light sweep, twinkling sparkles, gold inner frame
const FX = '<i class="sweep"></i><i class="gframe"></i>' + Array.from({ length: 14 }, (_, i) => `<b class="spk" style="left:${(7 + (i * 37) % 86)}%;top:${(9 + (i * 53) % 80)}%;animation-delay:${(i * .43) % 3.2}s;--s:${(.6 + (i % 4) * .25).toFixed(2)}"></b>`).join('');
const days = [...new Set(C.events.map(e => day(e.start)))];
$('#evlist').innerHTML = C.events.map((e, i) => {
  const l = K.links(e);
  return `<article class="ev${e.fx ? ' tall' : ''}" style="--i:${i}">
    <div class="ph${e.frame ? ' framed' : ''}${e.fx ? ' fx' : ''}"><img src="${esc(img(e.photo))}" alt="" loading="lazy" decoding="async"${e.pos ? ` style="--pos:${esc(e.pos)};--posm:${esc(e.posPhone || e.pos)}"` : ''}>${e.frame ? ARCH : ''}${e.fx ? FX : ''}</div>
    <div class="tx">
      <p class="no">Day ${days.indexOf(day(e.start)) + 1} · ${esc(K.fmt(e.start, { weekday: 'long' }))}</p>
      <h3>${esc(e.name)}</h3>
      <p class="tm">${esc(K.longDate(e.start))}, ${esc(K.clock(e.start))}</p>
      ${e.venue ? `<p class="vn">${esc(e.venue)}</p>` : ''}
      ${e.address ? `<p class="dc">${esc(e.address)}</p>` : ''}
      ${e.note ? `<p class="dc">${esc(e.note)}</p>` : ''}
      <p class="dc">Dress code: ${esc(e.dress)}</p>
      <div class="acts">${e.venue || e.address ? `<a class="btn" href="${l.map}" target="_blank" rel="noopener">See the route</a>` : ''}<a class="btn" href="${l.cal}" target="_blank" rel="noopener">Add to calendar</a></div>
    </div></article>`;
}).join('');

$('#ffam').textContent = `With love, ${C.families}`;
$('#tag').textContent = C.hashtag;
$('#share').href = K.share();
$('#sample').hidden = !C.sample;

/* ---------- the film ---------- */
const stops = $$('[data-tex]').map(el => {
  const key = el.dataset.tex, f = C.film[key];
  return { el, tex: f ? f.photo : key === 'story' ? 'corridor' : key, focus: f ? f.focus : [.5, .5], zoom: +el.dataset.zoom || 1.1, dim: +el.dataset.dim || 0, blur: +el.dataset.blur || 0 };
});
stops.forEach(s => {
  if (s.el.id === 'rsvp') s.tex = C.countdownPhoto || s.tex;
  if (s.el.id === 'finale') s.tex = C.finalePhoto || s.tex;
});
const film = window.THREE && window.FILM ? window.FILM.create($('#gl'), { reduce, autoDrift: matchMedia('(hover: none)').matches, onFrame: () => frame() }) : null;
if (!film) {
  document.documentElement.classList.add('nogl');
  stops.forEach(s => s.el.style.setProperty('--bgimg', `url(${img(s.tex)})`));
}

function frame() {
  if (!film) return;
  const vh = innerHeight, r = stops.map(s => s.el.getBoundingClientRect());
  let i = 0;
  for (let k = 0; k < stops.length; k++) if (r[k].top <= 1) i = k;
  const A = stops[i], B = stops[i + 1], rb = r[i + 1];
  const mix = B ? clamp(1 - rb.top / vh) : 0;
  const pA = clamp(-r[i].top / r[i].height);
  const ease = x => x * x * (3 - 2 * x);
  film.set({
    a: A.tex, b: (B || A).tex, mixv: ease(mix),
    zA: 1 + (A.zoom - 1) * ease(pA), zB: 1 + ((B || A).zoom - 1) * .02,
    fA: A.focus, fB: (B || A).focus,
    dim: A.dim + ((B || A).dim - A.dim) * mix, blur: A.blur + ((B || A).blur - A.blur) * mix,
    petals: i < 5 || i === stops.length - 1 ? 1 : .45, dust: i === stops.length - 1 ? 1.6 : 1
  });
  $('#rail span').style.transform = `scaleY(${clamp(scrollY / (document.documentElement.scrollHeight - vh))})`;
}

/* ---------- loading: wait for the first two scenes and the fonts ---------- */
const music = K.music($('#music'), $('#song'), 'palace');
const lenis = K.smooth();
let ready = 0;
const need = film ? 3 : 1;
const tick = () => {
  ready++; $('#lbar').style.transform = `scaleX(${ready / need})`;
  if (ready >= need) { $('#gate').classList.add('ready'); $('#open').disabled = false; $('#otext').textContent = 'Open the invitation'; }
};
if (film) {
  film.set({ a: 'arch', b: 'arch', reveal: 0, mixv: 0, dim: 0 });
  film.load('arch', tick); film.load('palace', tick);
  (document.fonts ? Promise.all([document.fonts.load('italic 300 100px "Cormorant Garamond"'), document.fonts.load('italic 400 100px "Cormorant Garamond"')]) : Promise.resolve()).then(() => {
    film.monogram(C.monogram === 'initials' ? `${C.groom.first[0]}&${C.bride.first[0]}` : innerWidth < 700 ? `${C.groom.first}\n& ${C.bride.first}` : `${C.groom.first} & ${C.bride.first}`, '"Cormorant Garamond", Georgia, serif');
    if (anim) gsap.to(film.mono.form, { value: 1, duration: 3.2, ease: 'power2.out' }); else film.mono.form.value = 1;
    tick();
  });
} else (document.fonts ? document.fonts.ready : Promise.resolve()).then(tick);

/* ---------- open ---------- */
function open() {
  const g = $('#gate');
  if (g.classList.contains('open') || $('#open').disabled) return;
  g.classList.add('open');
  music.play();
  if (film) {
    stops.forEach(s => film.load(s.tex, () => {}));
    film.burst();
    if (anim) {
      gsap.to(film.mono.boom, { value: 1, duration: 2.2, ease: 'power2.in' });
      gsap.to({ v: 0 }, { v: 1, duration: 2.6, delay: .5, ease: 'power1.inOut', onUpdate() { film.set({ reveal: this.targets()[0].v }); } });
    } else { film.mono.boom.value = 1; film.set({ reveal: 1 }); }
  }
  setTimeout(() => {
    g.classList.add('gone');
    document.body.classList.remove('locked');
    document.body.classList.add('in');
    lenis && lenis.start();
    intro();
    anim && ScrollTrigger.refresh();
  }, reduce ? 50 : 1900);
}
$('#open').addEventListener('click', open);

function intro() {
  if (!anim) return;
  gsap.timeline()
    .from('#b1 .pre', { opacity: 0, y: 20, duration: 1.2, ease: 'power3.out' })
    .from('#b1 .nm .ch', { yPercent: 110, rotateX: -80, opacity: 0, filter: 'blur(12px)', duration: 1.6, stagger: .06, ease: 'expo.out' }, '-=.8')
    .from('#b1 .amp', { scale: 0, rotate: -40, opacity: 0, duration: 1.4, ease: 'expo.out' }, '-=1.4')
    .from('#hdate span', { opacity: 0, y: 16, stagger: .15, duration: 1.2, ease: 'power3.out' }, '-=1')
    .from('.cue', { opacity: 0, duration: 1 }, '-=.4');
}

/* ---------- text choreography ---------- */
function choreograph() {
  if (!anim) return;

  // Scene 1: names drift back and blur as the camera passes through the arch
  gsap.timeline({ scrollTrigger: { trigger: '#b1', start: 'top top', end: 'bottom bottom', scrub: 1 } })
    .to('#b1 .cue', { opacity: 0, duration: .1 }, 0)
    .to('#b1 .stick > *', { scale: .82, opacity: 0, filter: 'blur(14px)', y: -40, stagger: .04, ease: 'power1.in', duration: .6 }, .3);

  // Scenes 2 to 5: in, hold, out
  const beat = (id, build) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: id, start: 'top 75%', end: 'bottom bottom', scrub: 1 } });
    build(tl);
    tl.to(`${id} .stick > *`, { opacity: 0, y: -50, filter: 'blur(10px)', stagger: .03, duration: .25 }, .78);
  };
  beat('#b2', tl => tl
    .from('#invoc', { opacity: 0, y: 30, filter: 'blur(8px)', duration: .2 }, 0)
    .from(lines($('#bless')), { yPercent: 110, opacity: 0, stagger: .015, duration: .25, ease: 'power3.out' }, .08)
    .from(['#hosts', '#itext'], { opacity: 0, y: 20, stagger: .05, duration: .2 }, .3));
  beat('#b3', tl => tl
    .from('#gname', { opacity: 0, letterSpacing: '.12em', filter: 'blur(12px)', duration: .3 }, 0)
    .from(['#gpar', '.with'], { opacity: 0, y: 20, stagger: .05, duration: .15 }, .18)
    .from('#bname', { opacity: 0, letterSpacing: '.12em', filter: 'blur(12px)', duration: .3 }, .25)
    .from('#bpar', { opacity: 0, y: 20, duration: .15 }, .45));
  beat('#b4', tl => tl.fromTo(K.splitWords($('#promise')), { opacity: .08, filter: 'blur(6px)' }, { opacity: 1, filter: 'blur(0px)', stagger: .03, duration: .1, ease: 'none' }, 0));
  beat('#b5', tl => tl
    .from('#b5 .pre', { opacity: 0, y: 20, duration: .15 }, 0)
    .from('#bigdate .ch', { yPercent: 80, opacity: 0, filter: 'blur(10px)', stagger: .015, duration: .25, ease: 'power3.out' }, .05)
    .from('.unit', { opacity: 0, y: 30, stagger: .04, duration: .2 }, .25)
    .from('#cdate', { opacity: 0, duration: .15 }, .4));

  // Story: pinned and sideways; arches turn towards you as they pass the centre
  if ($('#story')) {
  const track = $('#track'), dist = () => Math.max(1, track.scrollWidth - innerWidth);
  const cards = $$('.card');
  gsap.timeline({ scrollTrigger: { trigger: '.spin', start: 'top top', end: () => '+=' + dist() * 1.2, pin: true, scrub: 1, invalidateOnRefresh: true,
    onUpdate() { const cx = innerWidth / 2; cards.forEach(c => { const b = c.getBoundingClientRect(), d = (b.left + b.width / 2 - cx) / innerWidth; c.style.transform = `rotateY(${(-d * 28).toFixed(2)}deg) translateZ(${(-Math.abs(d) * 120).toFixed(1)}px)`; c.querySelector('img').style.transform = `translateX(${(d * -8).toFixed(2)}%)`; }); } } })
    .to(track, { x: () => -dist(), ease: 'none' });
  gsap.from('.shead > *', { opacity: 0, y: 30, stagger: .12, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '#story', start: 'top 70%' } });
  gsap.from('.card', { opacity: 0, y: 80, stagger: .12, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '#story', start: 'top 55%' } });
  }

  // Events: photo cards stack; the one below sinks back and dims
  gsap.from(['#events .pre', '#place'], { opacity: 0, y: 30, stagger: .1, duration: 1.2, scrollTrigger: { trigger: '#events', start: 'top 70%' } });
  const evs = $$('.ev');
  evs.forEach((c, i) => {
    gsap.from(c, { y: 120, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 95%' } });
    gsap.fromTo(c.querySelector('img'), { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
    if (evs[i + 1]) gsap.to(c, { scale: .92, filter: 'brightness(.55)', ease: 'none', scrollTrigger: { trigger: evs[i + 1], start: 'top bottom', end: 'top 20%', scrub: true } });
  });

  gsap.from(lines($('#fbig')), { yPercent: 110, opacity: 0, stagger: .06, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '#finale', start: 'top 40%' } });
  gsap.from(['.ffam', '.tag', '#share', '.note'], { opacity: 0, y: 24, stagger: .12, duration: 1.2, delay: .4, scrollTrigger: { trigger: '#finale', start: 'top 40%' } });

  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
}
choreograph();
}
