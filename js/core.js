/* Invite Studio — shared core (same file in every design folder).
   Guest name, dates, music, falling petals, countdown, RSVP, smooth scroll, try-with-photos. */
window.CORE = (() => {
  const C = window.INVITE;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TZ = C.timeZone || 'Asia/Kolkata';
  const fmt = (iso, o) => new Date(iso).toLocaleString('en-IN', { timeZone: TZ, ...o });
  const longDate = iso => fmt(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const shortDate = iso => fmt(iso, { day: 'numeric', month: 'long', year: 'numeric' });
  const clock = iso => fmt(iso, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s?(am|pm)/i, (m, x) => ' ' + x.toLowerCase());
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasLib = !!(window.gsap && window.ScrollTrigger);
  if (!hasLib || reduce) document.documentElement.classList.add('nolib');

  /* guest name: link ending #sharma-family or ?to=Sharma Family */
  function guestName() {
    const q = new URLSearchParams(location.search).get('to');
    const h = decodeURIComponent(location.hash.slice(1));
    const raw = q || (/^[A-Za-z0-9-]+$/.test(h) ? h.replace(/-/g, ' ') : '');
    return raw ? raw.replace(/\b\w/g, c => c.toUpperCase()) : C.guestDefault;
  }

  function links(e) {
    const s = new Date(e.start), end = new Date(s.getTime() + (e.hours || 3) * 3600e3);
    const z = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
    return {
      cal: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${e.name} · ${C.groom.first} & ${C.bride.first}`)}&dates=${z(s)}/${z(end)}&location=${encodeURIComponent([e.venue, e.address].filter(Boolean).join(', '))}&details=${encodeURIComponent(C.hashtag)}`,
      map: e.map || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.venue + ', ' + e.address)}`
    };
  }

  /* falling petals on a canvas */
  function petals(cv, cols) {
    const cx = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
    let W, H, list = [], run = false;
    const size = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const pick = () => cols[(Math.random() * cols.length) | 0];
    const mk = burst => {
      const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 7;
      return burst
        ? { x: W / 2, y: H / 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, r: 6 + Math.random() * 8, rot: Math.random() * 6, vr: (Math.random() - .5) * .3, c: pick(), life: 1, burst: 1 }
        : { x: Math.random() * W, y: -20 - Math.random() * H, vx: 0, vy: .4 + Math.random() * .8, r: 5 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - .5) * .05, c: pick(), ph: Math.random() * 6, life: 1 };
    };
    const tick = t => {
      if (!run) return;
      cx.clearRect(0, 0, W, H);
      for (const p of list) {
        if (p.burst) { p.vx *= .985; p.vy = p.vy * .985 + .12; p.life -= .006; }
        else { p.x += Math.sin(t / 900 + p.ph) * .6; if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; } }
        p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.globalAlpha = .85 * p.life; cx.fillStyle = p.c;
        cx.beginPath(); cx.moveTo(0, -p.r); cx.bezierCurveTo(p.r * .9, -p.r * .4, p.r * .6, p.r * .8, 0, p.r); cx.bezierCurveTo(-p.r * .6, p.r * .8, -p.r * .9, -p.r * .4, 0, -p.r); cx.fill(); cx.restore();
      }
      list = list.filter(p => p.life > 0);
      requestAnimationFrame(tick);
    };
    const go = () => { if (!run) { run = true; requestAnimationFrame(tick); } };
    addEventListener('resize', size); size();
    return {
      start(n = 18) { if (reduce) return; for (let i = 0; i < n; i++) list.push(mk()); go(); },
      burst(n = 90) { if (reduce) return; for (let i = 0; i < n; i++) list.push(mk(true)); go(); }
    };
  }

  /* music: the config's song file, or a generated, royalty-free one.
     voice "palace" = tanpura drone + temple bells; "lotus" = soft santoor plucks + pad */
  function music(btn, song, voice) {
    let ac, master, on = false, timer, mel = 0, userOff = false, failed = false;
    song.addEventListener('error', () => { if (!failed) { failed = true; if (on) play(); } });
    const SA = voice === 'lotus' ? 196 : 138.6, scale = voice === 'lotus' ? [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2] : [1, 9 / 8, 5 / 4, 45 / 32, 3 / 2, 5 / 3, 15 / 8, 2];
    function tone(f, t, g, d, type = 'sawtooth', cut = 2400) {
      const o = ac.createOscillator(), o2 = ac.createOscillator(), lp = ac.createBiquadFilter(), v = ac.createGain();
      o.type = o2.type = type; o.frequency.value = f; o2.frequency.value = f * 1.003;
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(cut, t); lp.frequency.exponentialRampToValueAtTime(400, t + d);
      v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .02); v.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(lp); o2.connect(lp); lp.connect(v); v.connect(master); o.start(t); o2.start(t); o.stop(t + d); o2.stop(t + d);
    }
    function bell(f, t, g = .12) {
      [1, 2.76, 5.4].forEach((h, i) => {
        const o = ac.createOscillator(), v = ac.createGain();
        o.frequency.value = f * h; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g / (i + 1), t + .01); v.gain.exponentialRampToValueAtTime(.0001, t + 3.2 / (i + 1));
        o.connect(v); v.connect(master); o.start(t); o.stop(t + 3.5);
      });
    }
    const step = () => { mel = Math.max(0, Math.min(7, mel + [-2, -1, 1, 2][(Math.random() * 4) | 0])); return scale[mel]; };
    function cycle() {
      const t = ac.currentTime + .05;
      if (voice === 'lotus') {
        [SA / 2, SA * .75].forEach((f, i) => tone(f, t + i * 2.2, .07, 5, 'triangle', 900));
        for (let k = 0; k < 6; k++) if (Math.random() < .7) tone(SA * 2 * step(), t + k * .72 + Math.random() * .08, .09, 2.2, 'triangle', 3200);
      } else {
        [SA * .75, SA, SA, SA / 2].forEach((f, i) => tone(f, t + i * 1.1, .16, 4.5));
        for (let k = 0; k < 2; k++) if (Math.random() < .75) bell(SA * 4 * step(), t + k * 2.2 + Math.random() * .3);
      }
    }
    function synth() {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (!master) {
        master = ac.createGain(); master.gain.value = .5;
        const rev = ac.createConvolver(), len = ac.sampleRate * 3, buf = ac.createBuffer(2, len, ac.sampleRate);
        for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
        rev.buffer = buf; const wet = ac.createGain(); wet.gain.value = .45;
        master.connect(ac.destination); master.connect(rev); rev.connect(wet); wet.connect(ac.destination);
      }
      ac.resume(); cycle(); timer = setInterval(cycle, 4400);
    }
    function fade(to) { let v = song.volume; const s = setInterval(() => { v += (to - v) * .12; song.volume = Math.max(0, Math.min(1, v)); if (Math.abs(to - v) < .01) clearInterval(s); }, 60); }
    function play() {
      on = true; btn.classList.remove('off'); btn.setAttribute('aria-label', 'Pause music');
      if (C.music && !failed) { song.src || (song.src = C.music); song.volume = 0; song.play().then(() => fade(.85)).catch(() => { failed = true; play(); }); }
      else { try { synth(); } catch (e) {} }
    }
    function stop() {
      on = false; btn.classList.add('off'); btn.setAttribute('aria-label', 'Play music');
      if (C.music && !failed) song.pause(); else { clearInterval(timer); ac && ac.suspend(); }
    }
    btn.addEventListener('click', () => { userOff = on; on ? stop() : play(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (on) { stop(); userOff = false; } } else if (!userOff && !btn.hidden && !on) play(); });
    return { play() { btn.hidden = false; play(); } };
  }

  /* smooth scroll (Lenis) wired to GSAP */
  function smooth() {
    if (!hasLib || reduce) return null;
    gsap.registerPlugin(ScrollTrigger);
    if (!window.Lenis) return null;
    const l = new Lenis({ lerp: .09, smoothWheel: true });
    l.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => l.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    l.stop();
    return l;
  }

  /* countdown: fills [data-u] cells inside root */
  function countdown(root) {
    const target = new Date(C.date).getTime();
    root.innerHTML = ['Days', 'Hours', 'Minutes', 'Seconds'].map(u => `<div class="unit"><div class="cell" data-u="${u}"><span>00</span></div><p>${u}</p></div>`).join('');
    const tick = () => {
      const d = Math.max(0, target - Date.now()) / 1000;
      const v = { Days: Math.floor(d / 86400), Hours: Math.floor(d % 86400 / 3600), Minutes: Math.floor(d % 3600 / 60), Seconds: Math.floor(d % 60) };
      root.querySelectorAll('.cell').forEach(c => {
        const n = String(v[c.dataset.u]).padStart(2, '0'), s = c.firstElementChild;
        if (s.textContent !== n) { s.textContent = n; c.classList.remove('tick'); void c.offsetWidth; c.classList.add('tick'); }
      });
    };
    tick(); setInterval(tick, 1000);
  }

  /* RSVP: builds a WhatsApp reply; optional Google Sheet log */
  function rsvp(onDone) {
    $('#rdead').textContent = `Kindly reply by ${longDate(C.rsvp.deadline + 'T12:00:00+05:30')}`;
    $('#r-events').innerHTML = C.events.map((e, i) => `<label><input type="checkbox" id="r-ev${i}" value="${esc(e.name)}" checked>${esc(e.name)}</label>`).join('');
    $('#rform').addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#r-name').value.trim(), count = $('#r-count').value, note = $('#r-note').value.trim();
      const evs = $$('#r-events input:checked').map(i => i.value);
      const txt = `RSVP for ${C.groom.first} & ${C.bride.first}\nName: ${name}\nGuests: ${count}\nAttending: ${evs.join(', ') || 'Sending blessings, cannot attend'}${note ? `\nNote: ${note}` : ''}`;
      $('#rwa').href = `https://wa.me/${encodeURIComponent(C.rsvp.whatsapp || '')}?text=${encodeURIComponent(txt)}`;
      $('#rdone').hidden = false;
      if (C.rsvp.sheet) fetch(C.rsvp.sheet, { method: 'POST', mode: 'no-cors', body: JSON.stringify({ name, count, events: evs, note }) }).catch(() => {});
      onDone && onDone();
    });
  }

  /* "Try with your photos": sample only, files stay on the device */
  function tryPhotos(rerender) {
    const sheet = $('#try'), url = f => URL.createObjectURL(f);
    $('#trybtn').hidden = !C.sample;
    $('#trybtn').addEventListener('click', () => sheet.hidden = false);
    $('#tryclose').addEventListener('click', () => sheet.hidden = true);
    $('#f-groom').addEventListener('change', e => { if (e.target.files[0]) { C.groom.photo = url(e.target.files[0]); rerender(); } });
    $('#f-bride').addEventListener('change', e => { if (e.target.files[0]) { C.bride.photo = url(e.target.files[0]); rerender(); } });
    $('#f-gal').addEventListener('change', e => { C.gallery = [...e.target.files].map(url); rerender(); });
    $('#tryreset').addEventListener('click', () => { C.groom.photo = C.bride.photo = ''; C.gallery = []; ['#f-groom', '#f-bride', '#f-gal'].forEach(s => $(s).value = ''); rerender(); });
  }

  function share() {
    return 'https://wa.me/?text=' + encodeURIComponent(`${C.groom.first} & ${C.bride.first} are getting married. Open the invitation: ${location.href.split('#')[0]}`);
  }

  /* reveal words one by one while scrolling */
  function splitWords(el) {
    el.innerHTML = el.textContent.split(/(\s+)/).map(w => /\s+/.test(w) ? w : `<span class="w">${esc(w)}</span>`).join('');
    return el.querySelectorAll('.w');
  }

  return { C, $, $$, esc, fmt, longDate, shortDate, clock, reduce, hasLib, guestName, links, petals, music, smooth, countdown, rsvp, tryPhotos, share, splitWords };
})();
