/* A Journey to Noura — the experience. */
import { openingLine, photos, stars, finalLetter } from './data/messages.js';

const openingVideo = 'assets/video/opening.mp4';
const fieldsVideo = 'assets/video/fields.mp4';
const fatherVideo = 'assets/video/father.mp4';
const musicUrl = 'assets/audio/music.mp3';

const VOICE = {
  'line-01': 'assets/voice/line-01.mp3',
  'caption-1': 'assets/voice/caption-1.mp3',
  'caption-2': 'assets/voice/caption-2.mp3',
  'caption-3': 'assets/voice/caption-3.mp3',
  'caption-4': 'assets/voice/caption-4.mp3',
  'caption-5': 'assets/voice/caption-5.mp3',
  'caption-6': 'assets/voice/caption-6.mp3',
  'caption-7': 'assets/voice/caption-7.mp3',
  'caption-8': 'assets/voice/caption-8.mp3',
  father: 'assets/voice/father.mp3',
  letter: 'assets/voice/letter.mp3',
};

const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function h(tag, cls, html) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
}
function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

function mountExperience(root) {
  const state = {
    scene: 'lock',
    photoIndex: 0,
    seen: new Set(),
    selected: -1,
    musicOn: true,
    disposed: false,
    timers: [],
  };
  const later = (fn, ms) => { const t = setTimeout(fn, ms); state.timers.push(t); return t; };
  const clearTimers = () => { state.timers.forEach(clearTimeout); state.timers = []; };

  // ---------- audio ----------
  const music = new Audio(musicUrl);
  music.loop = true;
  music.preload = 'none';
  music.volume = 0;
  let voice = null;
  let fadeTimer = null;

  function fadeMusic(to, ms) {
    if (fadeTimer) clearInterval(fadeTimer);
    const from = music.volume;
    const steps = Math.max(1, Math.round(ms / 60));
    let i = 0;
    fadeTimer = setInterval(() => {
      i += 1;
      music.volume = Math.max(0, Math.min(1, from + (to - from) * (i / steps)));
      if (i >= steps) { clearInterval(fadeTimer); fadeTimer = null; }
    }, 60);
  }
  function startMusic() {
    if (!state.musicOn) return;
    const p = music.play();
    if (p && p.catch) p.catch(() => {});
    fadeMusic(0.5, 2400);
  }
  function stopVoice() {
    if (voice) { try { voice.pause(); } catch (e) {} voice = null; }
    if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  }
  // plays a voice file; resolves when it ends, or after a fallback delay if it can't play
  function playVoice(name, fallbackMs) {
    stopVoice();
    const src = VOICE[name];
    if (!src) return wait(fallbackMs || 2500);
    return new Promise((resolve) => {
      const a = new Audio(src);
      voice = a;
      a.volume = 1;
      let done = false;
      if (state.musicOn) fadeMusic(0.14, 420);
      const finish = () => {
        if (done) return;
        done = true;
        if (state.musicOn) fadeMusic(0.5, 900);
        resolve();
      };
      a.addEventListener('ended', finish);
      a.addEventListener('error', () => { later(finish, 1200); });
      const p = a.play();
      if (p && p.catch) p.catch(() => { later(finish, fallbackMs || 2500); });
      if (fallbackMs) later(finish, fallbackMs);
      a.__finish = finish;
    });
  }

  // ---------- markup ----------
  const app = h('div', 'nx');
  app.innerHTML = `
    <div class="nx-aurora" aria-hidden="true"><span></span><span></span><span></span></div>
    <div class="nx-shell">
      <div class="nx-stage" id="nx-stage">
        <canvas class="nx-canvas" aria-hidden="true"></canvas>

        <section class="nx-scene nx-lock is-active" data-scene="lock">
          <div class="nx-lock-inner" id="nx-lockinner">
            <p class="nx-kicker">A JOURNEY TO NOURA</p>
            <h1 class="nx-lock-title">قبل ما تبدأي</h1>
            <p class="nx-lock-sub">اكتبي تاريخ ميلادك… والباب هيفتح لوحده</p>
            <form class="nx-lock-form" id="nx-lockform" novalidate>
              <input class="nx-lock-input" id="nx-lockinput" type="text" inputmode="numeric" autocomplete="off"
                     autocapitalize="off" spellcheck="false" maxlength="14" placeholder="يوم / شهر / سنة"
                     aria-label="تاريخ الميلاد" />
              <button class="nx-lock-go" type="submit">افتحي</button>
            </form>
            <p class="nx-lock-hint" id="nx-lockhint">التاريخ بس، زي ما تحبي تكتبيه</p>
          </div>
        </section>

        <section class="nx-scene nx-gate" data-scene="gate">
          <div class="nx-gate-inner">
            <p class="nx-kicker">A JOURNEY TO NOURA</p>
            <h1 class="nx-title">رحلة لنورا</h1>
            <p class="nx-sub">هدية صغيرة… معمولة مخصوص عشانك</p>
            <button type="button" class="nx-heart" aria-label="ابدأي الرحلة">
              <svg viewBox="0 0 32 29" aria-hidden="true"><path d="M16 28.5S1.5 19.6 1.5 10.6C1.5 5.2 5.6 1.5 10.3 1.5c2.6 0 4.7 1.2 5.7 2.9 1-1.7 3.1-2.9 5.7-2.9 4.7 0 8.8 3.7 8.8 9.1 0 9-14.5 17.9-14.5 17.9z"/></svg>
            </button>
            <p class="nx-hint">دوسي على القلب</p>
          </div>
        </section>

        <section class="nx-scene nx-open" data-scene="opening">
          <video class="nx-fillvid" id="nx-openvid" playsinline preload="auto" muted></video>
          <div class="nx-open-shade"></div>
          <div class="nx-open-line" id="nx-openline"><span></span></div>
          <button type="button" class="nx-next nx-jump" id="nx-open-next" hidden><span class="nx-jump-word">بحبك</span><span class="nx-jump-sub">كمّلي معايا</span></button>
          <button type="button" class="nx-skip" id="nx-open-skip">تخطي</button>
        </section>

        <section class="nx-scene nx-father" data-scene="father">
          <video class="nx-fillvid" id="nx-fathervid" playsinline preload="auto" muted></video>
          <div class="nx-field-shade nx-father-shade"></div>
          <p class="nx-father-word" id="nx-fatherword"></p>
          <button type="button" class="nx-jump nx-jump-abs" id="nx-father-next" hidden><span class="nx-jump-word">بحبك</span><span class="nx-jump-sub">كمّلي معايا</span></button>
        </section>

        <section class="nx-scene nx-fields" data-scene="fields">
          <video class="nx-fillvid nx-bgvid" id="nx-fieldvid" playsinline preload="auto" muted loop></video>
          <div class="nx-field-shade"></div>
          <div class="nx-photo-stage">
            <figure class="nx-photo" id="nx-photo">
              <img alt="" id="nx-photoimg" />
              <div class="nx-photo-empty" id="nx-photoempty" hidden>
                <svg viewBox="0 0 32 29" aria-hidden="true"><path d="M16 28.5S1.5 19.6 1.5 10.6C1.5 5.2 5.6 1.5 10.3 1.5c2.6 0 4.7 1.2 5.7 2.9 1-1.7 3.1-2.9 5.7-2.9 4.7 0 8.8 3.7 8.8 9.1 0 9-14.5 17.9-14.5 17.9z"/></svg>
              </div>
            </figure>
            <div class="nx-cap" id="nx-cap"></div>
          </div>
          <button type="button" class="nx-love" id="nx-love" hidden>بحبك</button>
          <div class="nx-dots" id="nx-dots" aria-hidden="true"></div>
        </section>

        <section class="nx-scene nx-love-scene" data-scene="love">
          <div class="nx-bigword"><span class="nx-jump-word">بحبك</span></div>
          <button type="button" class="nx-jump nx-jump-center" id="nx-start-stars"><span class="nx-jump-word">بحبك</span><span class="nx-jump-sub">كمّلي يا نور عيني يا اللي بحبك</span></button>
        </section>

        <section class="nx-scene nx-stars" data-scene="stars">
          <div class="nx-stars-hud"><span id="nx-count">٠ / ١١</span><span class="nx-stars-hint">دوسي على أي نجمة</span></div>
          <div class="nx-msg" id="nx-msg" hidden>
            <div class="nx-msg-card">
              <p class="nx-msg-kind" id="nx-msgkind"></p>
              <p class="nx-msg-text" id="nx-msgtext"></p>
              <button type="button" class="nx-msg-close" id="nx-msgclose">أقفل الرسالة</button>
            </div>
          </div>
        </section>

        <section class="nx-scene nx-final-scene" data-scene="final">
          <button type="button" class="nx-bigword nx-final-btn" id="nx-final-btn"><span class="nx-jump-word">بحبك</span></button>
          <div class="nx-letter" id="nx-letter" hidden>
            <div class="nx-letter-card">
              <div class="nx-letter-body" id="nx-letterbody"></div>
              <div class="nx-letter-actions">
                <button type="button" class="nx-msg-close" id="nx-letter-close">أقفل الرسالة</button>
              </div>
            </div>
          </div>
        </section>

        <div class="nx-controls">
          <button type="button" class="nx-ctrl" id="nx-music" aria-label="الموسيقى">♪</button>
          <button type="button" class="nx-ctrl" id="nx-restart" aria-label="من الأول">↻</button>
        </div>
      </div>
      <p class="nx-foot">مصنوعة بحب… لنورا ❤️</p>
    </div>`;
  root.appendChild(app);
  const $ = (sel) => app.querySelector(sel);
  const stage = $('#nx-stage');

  // ---------- scenes ----------
  function setScene(name) {
    state.scene = name;
    app.querySelectorAll('.nx-scene').forEach((s) => {
      s.classList.toggle('is-active', s.dataset.scene === name);
    });
    app.classList.toggle('nx-night', name === 'stars' || name === 'final');
    app.classList.toggle('nx-started', name !== 'gate' && name !== 'lock');
    if (name === 'opening') runOpening();
    if (name === 'father') runFather();
    if (name === 'fields') runFields();
    if (name === 'love') runLove();
    if (name === 'stars') runStars();
    if (name === 'final') runFinal();
  }

  // ---------- lock ----------
  const lockInner = $('#nx-lockinner');
  const lockForm = $('#nx-lockform');
  const lockInput = $('#nx-lockinput');
  const lockHint = $('#nx-lockhint');
  const LOCK_CODES = new Set([
    '01122010', '1122010',      // 01 12 2010
    '12012010', '1212010',      // 12 01 2010
    '20101201', '2010121',      // 2010 12 01
  ]);
  const LOCK_HINT = 'التاريخ بس، زي ما تحبي تكتبيه';
  const LOCK_WRONG = 'دي تاريخ… جربي تاريخ ميلادك تاني';
  function lockDigits(v) {
    return String(v || '')
      .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
      .replace(/[^0-9]/g, '');
  }
  let lockWrongTimer = null;
  lockForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const digits = lockDigits(lockInput.value);
    if (LOCK_CODES.has(digits)) {
      try { sessionStorage.setItem('nx-unlocked', '1'); } catch (err) {}
      lockInner.classList.remove('is-wrong');
      lockHint.textContent = LOCK_HINT;
      lockHint.classList.remove('is-wrong');
      lockInput.blur();
      setScene('gate');
      return;
    }
    lockInner.classList.remove('is-wrong');
    void lockInner.offsetWidth;
    lockInner.classList.add('is-wrong');
    lockHint.textContent = LOCK_WRONG;
    lockHint.classList.add('is-wrong');
    lockInput.setAttribute('aria-invalid', 'true');
    if (lockWrongTimer) clearTimeout(lockWrongTimer);
    lockWrongTimer = later(() => {
      lockInner.classList.remove('is-wrong');
      lockInput.removeAttribute('aria-invalid');
    }, 900);
    lockInput.focus();
    lockInput.select();
  });
  lockInput.addEventListener('input', () => {
    if (!lockHint.classList.contains('is-wrong')) return;
    lockHint.classList.remove('is-wrong');
    lockHint.textContent = LOCK_HINT;
    lockInner.classList.remove('is-wrong');
    lockInput.removeAttribute('aria-invalid');
  });

  // ---------- gate ----------
  const gateBtn = app.querySelector('.nx-heart');
  gateBtn.addEventListener('click', () => {
    startMusic();
    setScene('opening');
  });

  // ---------- opening ----------
  const openVid = $('#nx-openvid');
  const openLine = $('#nx-openline');
  const openNext = $('#nx-open-next');
  const openSkip = $('#nx-open-skip');
  openVid.src = openingVideo;
  let openingStarted = false;

  function runOpening() {
    if (openingStarted) return;
    openingStarted = true;
    openLine.classList.remove('is-on');
    openNext.hidden = true;
    const p = openVid.play();
    if (p && p.catch) p.catch(() => { showOpenLine(); });
    openVid.addEventListener('ended', showOpenLine, { once: true });
    openVid.addEventListener('error', showOpenLine, { once: true });
  }

  function showOpenLine() {
    if (openLine.classList.contains('is-on')) return;
    openLine.classList.add('is-on');
    const span = openLine.querySelector('span');
    span.textContent = '';
    playVoice('line-01', 4000);
    let i = 0;
    const step = () => {
      if (state.disposed) return;
      i += 1;
      span.textContent = openingLine.slice(0, i);
      if (i < openingLine.length) later(step, 70);
      else later(() => { openNext.hidden = false; openNext.classList.add('is-on'); }, 450);
    };
    later(step, 400);
  }
  openNext.addEventListener('click', () => setScene('father'));
  openSkip.addEventListener('click', () => setScene('father'));

  // ---------- father ----------
  const fatherVid = $('#nx-fathervid');
  const fatherWord = $('#nx-fatherword');
  const fatherNext = $('#nx-father-next');
  fatherVid.src = fatherVideo;
  let fatherRun = 0;

  function runFather() {
    const run = ++fatherRun;
    fatherWord.classList.remove('is-on');
    fatherWord.textContent = '';
    fatherNext.classList.remove('is-on');
    fatherNext.hidden = true;
    try { fatherVid.currentTime = 0; } catch (e) {}
    const p = fatherVid.play();
    if (p && p.catch) p.catch(() => {});
    later(async () => {
      if (run !== fatherRun) return;
      fatherWord.textContent = 'موافق';
      fatherWord.classList.add('is-on');
      await playVoice('father', 4200);
      if (run !== fatherRun) return;
      later(() => { fatherNext.hidden = false; fatherNext.classList.add('is-on'); }, 260);
    }, 1200);
  }
  fatherNext.addEventListener('click', () => setScene('fields'));

  // ---------- fields / photos ----------
  const fieldVid = $('#nx-fieldvid');
  const photoImg = $('#nx-photoimg');
  const photoEmpty = $('#nx-photoempty');
  const photoFig = $('#nx-photo');
  const capEl = $('#nx-cap');
  const loveBtn = $('#nx-love');
  const dots = $('#nx-dots');
  fieldVid.src = fieldsVideo;

  photos.forEach(() => dots.appendChild(h('i')));

  let fieldRun = 0;

  function runFields() {
    const run = ++fieldRun;
    state.photoIndex = 0;
    const p = fieldVid.play();
    if (p && p.catch) p.catch(() => {});
    showPhoto(run);
  }

  async function showPhoto(run) {
    const item = photos[state.photoIndex];
    if (!item || run !== fieldRun) return;
    loveBtn.hidden = true;
    loveBtn.classList.remove('is-on');
    photoFig.classList.remove('is-in');
    capEl.classList.remove('is-in');
    await wait(220);
    if (run !== fieldRun) return;

    if (item.src) {
      photoImg.src = item.src;
      photoImg.alt = 'صورة ' + item.n;
      photoImg.hidden = false;
      photoEmpty.hidden = true;
    } else {
      photoImg.hidden = true;
      photoImg.removeAttribute('src');
      photoEmpty.hidden = false;
    }
    capEl.textContent = '';
    photoFig.classList.add('is-in');
    capEl.classList.add('is-in');
    dots.querySelectorAll('i').forEach((d, i) => d.classList.toggle('is-on', i === state.photoIndex));

    // type the caption in, line by line
    const lines = item.caption.split('\n');
    let li = 0;
    const typing = setInterval(() => {
      if (run !== fieldRun) { clearInterval(typing); return; }
      capEl.textContent = lines.slice(0, li + 1).join('\n');
      li += 1;
      if (li >= lines.length) clearInterval(typing);
    }, 260);
    state.timers.push(typing);

    const started = Date.now();
    await playVoice(item.voice, 26000);
    if (run !== fieldRun) return;
    const minWait = Math.max(0, 1600 - (Date.now() - started));
    await wait(minWait);
    if (run !== fieldRun) return;
    loveBtn.hidden = false;
    loveBtn.classList.add('is-on');
  }

  loveBtn.addEventListener('click', () => {
    loveBtn.hidden = true;
    if (state.photoIndex >= photos.length - 1) {
      later(() => setScene('love'), 260);
      return;
    }
    state.photoIndex += 1;
    showPhoto(fieldRun);
  });

  // ---------- love ----------
  function runLove() {
    stopVoice();
    const cta = $('#nx-start-stars');
    cta.classList.remove('is-on');
    later(() => cta.classList.add('is-on'), 1500);
  }
  $('#nx-start-stars').addEventListener('click', () => setScene('stars'));

  // ---------- stars canvas ----------
  const canvas = app.querySelector('.nx-canvas');
  const ctx = canvas.getContext('2d');
  let W = 360, H = 640, DPR = 1;
  let bgStars = [], dust = [], starNodes = [];
  const heart = [];
  const cam = { x: 0, y: 0, zoom: 1, tx: 0, ty: 0, tzoom: 1 };
  let t0 = performance.now();
  let mode = 'idle'; // idle | stars | final | settle

  function heartPoint(t) {
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    return { x: x / 17, y: -y / 17 };
  }

  function layout() {
    const r = stage.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    DPR = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    const n = reduced() ? 90 : 190;
    bgStars = Array.from({ length: n }, () => ({
      x: (Math.random() - 0.5) * 1.6,
      y: (Math.random() - 0.5) * 1.6,
      r: Math.random() * 1.5 + 0.35,
      p: Math.random() * Math.PI * 2,
      s: 0.4 + Math.random() * 1.4,
      gold: Math.random() > 0.45,
    }));
    const dn = reduced() ? 18 : 46;
    dust = Array.from({ length: dn }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.6 + 0.5,
      vx: (Math.random() - 0.5) * 0.00006,
      vy: -0.00004 - Math.random() * 0.00008,
      a: 0.12 + Math.random() * 0.3,
    }));

    heart.length = 0;
    const R = Math.min(W, H) * 0.31;
    for (let i = 0; i < 11; i += 1) {
      const t = (i / 11) * Math.PI * 2;
      const p = heartPoint(t);
      heart.push({ x: p.x * R, y: p.y * R });
    }
    if (!starNodes.length) {
      heart.forEach((p, i) => {
        const jitter = 0.86 + Math.random() * 0.28;
        starNodes.push({
          x: p.x * jitter, y: p.y * jitter, r: 3.2 + Math.random() * 2.2,
          p: Math.random() * Math.PI * 2, s: 0.8 + Math.random() * 0.8, i,
        });
      });
    }
  }

  function ease(a, b, k) { return a + (b - a) * k; }

  function draw(now) {
    if (state.disposed) return;
    const time = (now - t0) / 1000;
    cam.x = ease(cam.x, cam.tx, 0.07);
    cam.y = ease(cam.y, cam.ty, 0.07);
    cam.zoom = ease(cam.zoom, cam.tzoom, 0.07);

    ctx.clearRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, H * 0.46, 10, W / 2, H * 0.46, Math.max(W, H) * 0.78);
    g.addColorStop(0, '#170d13');
    g.addColorStop(0.55, '#0b0709');
    g.addColorStop(1, '#050304');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2 + cam.x, H / 2 + cam.y);
    ctx.scale(cam.zoom, cam.zoom);

    // galaxy core
    const core = ctx.createRadialGradient(0, 0, 2, 0, 0, Math.min(W, H) * 0.42);
    core.addColorStop(0, 'rgba(255, 226, 178, 0.5)');
    core.addColorStop(0.28, 'rgba(240, 176, 106, 0.22)');
    core.addColorStop(0.62, 'rgba(255, 120, 160, 0.09)');
    core.addColorStop(1, 'rgba(255, 120, 160, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(W, H) * 0.42, 0, Math.PI * 2);
    ctx.fill();

    // background stars
    bgStars.forEach((st) => {
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * st.s + st.p));
      ctx.globalAlpha = tw * 0.9;
      ctx.fillStyle = st.gold ? 'rgba(255, 228, 186, 1)' : 'rgba(255, 255, 255, 0.95)';
      ctx.beginPath();
      ctx.arc(st.x * W * 0.9, st.y * H * 0.9, st.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // constellation lines along the heart
    const drawn = starNodes.filter((s) => state.seen.has(s.i));
    if (drawn.length > 1 || (mode === 'final' && state.seen.size === 11)) {
      ctx.lineWidth = 1.1;
      for (let i = 0; i < 11; i += 1) {
        const a = starNodes[i];
        const b = starNodes[(i + 1) % 11];
        const bothSeen = state.seen.has(i) && state.seen.has((i + 1) % 11);
        const full = mode === 'final' && state.seen.size === 11;
        if (!bothSeen && !full) continue;
        const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        grad.addColorStop(0, 'rgba(255, 214, 150, 0.75)');
        grad.addColorStop(1, 'rgba(255, 160, 190, 0.55)');
        ctx.strokeStyle = grad;
        ctx.shadowColor = 'rgba(255, 200, 140, 0.8)';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }

    // the eleven stars
    starNodes.forEach((s) => {
      const seen = state.seen.has(s.i);
      const pulse = 0.75 + 0.25 * Math.sin(time * s.s * 1.6 + s.p);
      const rad = (seen ? s.r * 1.5 : s.r) * pulse;
      const glowR = seen ? 26 : 16;
      const gg = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, glowR);
      gg.addColorStop(0, seen ? 'rgba(255, 236, 200, 0.95)' : 'rgba(255, 226, 190, 0.7)');
      gg.addColorStop(0.4, 'rgba(255, 190, 150, 0.25)');
      gg.addColorStop(1, 'rgba(255, 160, 190, 0)');
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.arc(s.x, s.y, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff8ec';
      ctx.beginPath();
      ctx.arc(s.x, s.y, Math.max(1.6, rad), 0, Math.PI * 2);
      ctx.fill();

      // sparkle cross
      const arm = (seen ? 15 : 9) * pulse;
      ctx.strokeStyle = 'rgba(255, 232, 200, ' + (seen ? 0.75 : 0.4) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(s.x - arm, s.y); ctx.lineTo(s.x + arm, s.y);
      ctx.moveTo(s.x, s.y - arm); ctx.lineTo(s.x, s.y + arm);
      ctx.stroke();
    });

    // drifting dust
    dust.forEach((d) => {
      d.x += d.vx; d.y += d.vy;
      if (d.y < -0.05) { d.y = 1.05; d.x = Math.random(); }
      if (d.x < -0.05) d.x = 1.05;
      if (d.x > 1.05) d.x = -0.05;
      ctx.globalAlpha = d.a * (0.6 + 0.4 * Math.sin(time + d.x * 9));
      ctx.fillStyle = '#ffe9c8';
      ctx.beginPath();
      ctx.arc((d.x - 0.5) * W, (d.y - 0.5) * H, d.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.restore();
    requestAnimationFrame(draw);
  }

  // ---------- star interaction ----------
  const msg = $('#nx-msg');
  const msgKind = $('#nx-msgkind');
  const msgText = $('#nx-msgtext');
  const countEl = $('#nx-count');
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);

  function updateCount() {
    countEl.textContent = ar(state.seen.size) + ' / ' + ar(11);
  }

  function starAt(px, py) {
    const wx = (px - W / 2 - cam.x) / cam.zoom;
    const wy = (py - H / 2 - cam.y) / cam.zoom;
    let best = -1;
    let bestD = Infinity;
    starNodes.forEach((s, i) => {
      const d = Math.hypot(s.x - wx, s.y - wy);
      const hit = 34 / cam.zoom;
      if (d < hit && d < bestD) { bestD = d; best = i; }
    });
    return best;
  }

  canvas.addEventListener('pointerdown', (ev) => {
    if (state.scene !== 'stars') return;
    if (!msg.hidden) return;
    const r = canvas.getBoundingClientRect();
    const i = starAt(ev.clientX - r.left, ev.clientY - r.top);
    if (i < 0) return;
    openStar(i);
  });

  function openStar(i) {
    const s = starNodes[i];
    state.selected = i;
    state.seen.add(i);
    updateCount();
    cam.tzoom = 2.3;
    cam.tx = -s.x * 2.3;
    cam.ty = -s.y * 2.3;
    later(() => {
      msgKind.textContent = stars[i].kind ? stars[i].kind + ' — ' + 'نجمة ' + ar(i + 1) : 'نجمة ' + ar(i + 1);
      msgText.textContent = '';
      msg.hidden = false;
      requestAnimationFrame(() => msg.classList.add('is-on'));
      typeInto(msgText, stars[i].text, 26);
    }, 620);
  }

  function typeInto(node, text, speed) {
    node.textContent = '';
    let i = 0;
    const step = () => {
      if (state.disposed || node !== msgText) return;
      i += 1;
      node.textContent = text.slice(0, i);
      if (i < text.length) later(step, speed);
    };
    step();
  }

  $('#nx-msgclose').addEventListener('click', () => {
    msg.classList.remove('is-on');
    later(() => { msg.hidden = true; }, 420);
    cam.tzoom = 1; cam.tx = 0; cam.ty = 0;
    if (state.seen.size >= 11) later(() => setScene('final'), 1100);
  });

  // ---------- stars / final ----------
  function runStars() {
    mode = 'stars';
    cam.tzoom = 1; cam.tx = 0; cam.ty = 0;
    updateCount();
    if (!msg.hidden) { msg.classList.remove('is-on'); msg.hidden = true; }
  }

  function runFinal() {
    mode = 'final';
    cam.tzoom = 1; cam.tx = 0; cam.ty = 0;
    starNodes.forEach((s, i) => {
      const t = heart[i];
      s.fx = t.x; s.fy = t.y;
    });
    const btn = $('#nx-final-btn');
    btn.classList.remove('is-on');
    later(() => btn.classList.add('is-on'), 1400);
  }

  const finalBtn = $('#nx-final-btn');
  const letter = $('#nx-letter');
  const letterBody = $('#nx-letterbody');
  finalLetter.forEach((p) => {
    const el = h('p');
    el.textContent = p;
    letterBody.appendChild(el);
  });

  finalBtn.addEventListener('click', () => {
    mode = 'settle';
    finalBtn.classList.add('is-glow');
    fadeMusic(0.14, 1500);
    burst();
    letter.hidden = false;
    requestAnimationFrame(() => letter.classList.add('is-on'));
    playVoice('letter', 140000);
  });

  $('#nx-letter-close').addEventListener('click', () => {
    letter.classList.remove('is-on');
    stopVoice();
    fadeMusic(0.5, 1200);
    later(() => { letter.hidden = true; }, 420);
  });

  function burst() {
    const holder = app.querySelector('.nx-final-scene');
    const n = reduced() ? 18 : 46;
    for (let i = 0; i < n; i += 1) {
      const p = h('span', 'nx-spark');
      const a = Math.random() * Math.PI * 2;
      const d = 60 + Math.random() * 190;
      p.style.setProperty('--dx', Math.cos(a) * d + 'px');
      p.style.setProperty('--dy', Math.sin(a) * d + 'px');
      p.style.left = 50 + (Math.random() * 10 - 5) + '%';
      p.style.top = 50 + (Math.random() * 10 - 5) + '%';
      p.style.animationDelay = (Math.random() * 0.5).toFixed(2) + 's';
      holder.appendChild(p);
      later(() => p.remove(), 4200);
    }
  }

  // ---------- controls ----------
  const musicBtn = $('#nx-music');
  musicBtn.addEventListener('click', () => {
    state.musicOn = !state.musicOn;
    musicBtn.classList.toggle('is-off', !state.musicOn);
    if (state.musicOn) { music.play().catch(() => {}); fadeMusic(0.5, 600); }
    else {
      fadeMusic(0, 500);
      later(() => { if (!state.musicOn) music.pause(); }, 540);
    }
  });

  $('#nx-restart').addEventListener('click', () => {
    clearTimers();
    stopVoice();
    music.pause();
    state.seen = new Set();
    state.selected = -1;
    state.photoIndex = 0;
    state.musicOn = true;
    musicBtn.classList.remove('is-off');
    openingStarted = false;
    fieldRun += 1;
    fatherRun += 1;
    msg.hidden = true;
    letter.hidden = true;
    letter.classList.remove('is-on');
    finalBtn.classList.remove('is-glow', 'is-on');
    openLine.classList.remove('is-on');
    openNext.hidden = true;
    openVid.currentTime = 0;
    cam.x = 0; cam.y = 0; cam.zoom = 1; cam.tzoom = 1; cam.tx = 0; cam.ty = 0;
    setScene('gate');
  });

  // ---------- boot ----------
  let unlocked = false;
  try { unlocked = sessionStorage.getItem('nx-unlocked') === '1'; } catch (err) {}
  setScene(unlocked ? 'gate' : 'lock');
  layout();
  requestAnimationFrame(draw);
  updateCount();
  let rt = null;
  const onResize = () => { if (rt) clearTimeout(rt); rt = setTimeout(layout, 180); };
  window.addEventListener('resize', onResize);
  if (window.ResizeObserver) { const ro = new ResizeObserver(onResize); ro.observe(stage); state.ro = ro; }

  window.__nx = {
    go: setScene,
    get music() { return music; },
    seenAll() { for (let i = 0; i < 11; i += 1) state.seen.add(i); updateCount(); },
    openLetter() { finalBtn.click(); },
    state,
  };

  return function cleanup() {
    state.disposed = true;
    clearTimers();
    stopVoice();
    music.pause();
    window.removeEventListener('resize', onResize);
    if (state.ro) state.ro.disconnect();
    if (root.contains(app)) root.removeChild(app);
  };
}


// boot
const host = document.getElementById('root');
mountExperience(host);

// jump straight to a scene: ?scene=opening|fields|love|stars|final|letter
try {
  const q = new URLSearchParams(location.search).get('scene');
  if (q && window.__nx) {
    if (q === 'letter') {
      window.__nx.seenAll();
      window.__nx.go('final');
      setTimeout(() => window.__nx.openLetter(), 1600);
    } else {
      if (q === 'final' || q === 'stars') window.__nx.seenAll();
      window.__nx.go(q);
    }
  }
} catch (e) {}
