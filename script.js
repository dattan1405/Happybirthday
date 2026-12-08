/* ================== CẤU HÌNH NỘI DUNG (sửa ở đây) ================== */
const PHOTOS = [
  { src: "images/anh1.png", cap: "Người chụp giỏi", back: "Ảnh này đẹp.\nDo người chụp giỏi." },
  { src: "images/anh2.webp", cap: "Nghĩ về đồ ăn", back: "Quả này hết cú." },
  { src: "images/anh3.jpg", cap: "Lưu làm bằng", back: "Lưu lại.\nSau này tống tiền." },
  { src: "images/anh4.jpg", cap: "Ra dáng người lớn", back: "Nhìn cũng ra dáng người lớn.\nChỉ nhìn thôi." },
  { src: "images/anh5.jpg", cap: "Hết rồi", back: "Thôi nhiêu đây đủ rồi.\nQua lấy quà." },
];
const CANDLE_COUNT = 5;
const TAUNTS = [
  "Trượt rồi.",
  "Chậm quá.",
  "Gần được rồi đó.",
  "Cố lên bạn ơi.",
  "Không bấm được đâu, bấm Chê đi.",
  "Vẫn cố hả?",
  "Thôi bỏ cuộc đi.",
];
const SCAN_STEPS = [
  [0, "Đang quét khuôn mặt..."],
  [15, "Đang xóa nếp nhăn & vết chân chim..."],
  [35, "Đang xóa quầng thâm do thức khuya..."],
  [55, "Đang bơm thêm 100% dễ thương..."],
  [75, "Đang buff hào quang thiên thần..."],
  [92, "Sắp xong, đừng tắt máy..."],
  [100, "Hoàn tất."],
];
const SCAN_DURATION = 6500; // ms

/* ================== TIỆN ÍCH ================== */
const $ = (id) => document.getElementById(id);
function show(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  const el = $(id);
  el.classList.add("active");
  el.scrollTop = 0;
}
function vibrate(p) { if (navigator.vibrate) try { navigator.vibrate(p); } catch (e) { } }

// Preload ảnh
[...PHOTOS.map((p) => p.src), "images/anh6.png", "images/anh7.png"].forEach((src) => { const i = new Image(); i.src = src; });

/* ================== ÂM THANH (Web Audio, không cần file nhạc) ================== */
let ctx;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, start, dur, type = "triangle", vol = 0.15) {
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(vol, start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(c.destination);
  o.start(start);
  o.stop(start + dur + 0.05);
}
function playBirthday() {
  const N = { G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
  const song = [
    ["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2],
    ["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
    ["G4", .75], ["G4", .25], ["G5", 1], ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 2],
    ["F5", .75], ["F5", .25], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 3],
  ];
  const beat = 0.38;
  let t = ac().currentTime + 0.1;
  song.forEach(([n, b]) => {
    tone(N[n], t, b * beat * 0.95, "triangle", 0.18);
    tone(N[n] / 2, t, b * beat * 0.95, "sine", 0.06);
    t += b * beat;
  });
}
function sfxPuff() {
  const c = ac(), t = c.currentTime;
  const buf = c.createBuffer(1, c.sampleRate * 0.3, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = c.createBufferSource(); s.buffer = buf;
  const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900;
  const g = c.createGain(); g.gain.value = 0.25;
  s.connect(f).connect(g).connect(c.destination); s.start(t);
}
function sfxBoop() { const t = ac().currentTime; tone(600, t, .08, "square", .06); tone(900, t + .06, .08, "square", .06); }
function sfxSiren(times = 3) {
  const c = ac();
  for (let k = 0; k < times; k++) {
    const t = c.currentTime + k * 0.8;
    const o = c.createOscillator(), g = c.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(500, t);
    o.frequency.linearRampToValueAtTime(1000, t + 0.4);
    o.frequency.linearRampToValueAtTime(500, t + 0.8);
    g.gain.setValueAtTime(0.07, t); g.gain.linearRampToValueAtTime(0.0001, t + 0.8);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.85);
  }
}
function sfxTick() { tone(1200 + Math.random() * 400, ac().currentTime, .04, "square", .03); }
function sfxMagic() {
  const t = ac().currentTime;
  [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, t + i * 0.07, 0.6, "sine", 0.12));
}

/* ================== CONFETTI ================== */
const cv = $("confetti"), cx = cv.getContext("2d");
let parts = [], running = false;
function resize() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; }
addEventListener("resize", resize); resize();
const COLORS = ["#c8102e", "#12100e", "#d4b26a", "#f2ece1", "#c8102e"];
function confetti(n = 150, fromY = 0.3) {
  const W = cv.width, H = cv.height;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = (4 + Math.random() * 10) * devicePixelRatio;
    parts.push({
      x: W / 2, y: H * fromY,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 6 * devicePixelRatio,
      w: (6 + Math.random() * 6) * devicePixelRatio, h: (8 + Math.random() * 8) * devicePixelRatio,
      r: Math.random() * 6, vr: (Math.random() - .5) * .4,
      c: COLORS[(Math.random() * COLORS.length) | 0], life: 0,
    });
  }
  if (!running) { running = true; requestAnimationFrame(tick); }
}
function tick() {
  cx.clearRect(0, 0, cv.width, cv.height);
  parts.forEach((p) => {
    p.vy += 0.25 * devicePixelRatio; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life++;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c;
    cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.life * 0.1))); cx.restore();
  });
  parts = parts.filter((p) => p.y < cv.height + 50);
  if (parts.length) requestAnimationFrame(tick);
  else { running = false; cx.clearRect(0, 0, cv.width, cv.height); }
}

/* ================== MÀN 0 ================== */
function openGift() { ac(); sfxBoop(); show("s1"); }
$("btnOpen").onclick = openGift;

/* ================== MÀN 1: THỔI NẾN ================== */
let lit = CANDLE_COUNT;
const candlesEl = $("candles");
for (let i = 0; i < CANDLE_COUNT; i++) {
  const w = document.createElement("div");
  w.className = "candle-wrap";
  w.innerHTML = '<div class="candle"><div class="flame"></div></div>';
  w.addEventListener("pointerdown", () => blowOut(w.firstElementChild));
  candlesEl.appendChild(w);
}
function blowOut(c) {
  if (!c || c.classList.contains("out")) return;
  c.classList.add("out");
  sfxPuff(); vibrate(30);
  lit--;
  if (lit === 0) finishCandles();
}
function blowRandom() {
  const on = [...document.querySelectorAll(".candle:not(.out)")];
  if (on.length) blowOut(on[(Math.random() * on.length) | 0]);
}

let micStream = null, micRaf = null;
if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) $("btnMic").classList.add("hidden");
$("btnMic").onclick = async () => {
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  } catch (e) {
    $("cakeHint").textContent = "Không mở được mic. Chạm vào nến cũng được.";
    $("btnMic").classList.add("hidden");
    return;
  }
  $("btnMic").textContent = "Đang nghe — thổi mạnh vào";
  $("btnMic").disabled = true;
  const c = ac();
  const src = c.createMediaStreamSource(micStream);
  const an = c.createAnalyser(); an.fftSize = 1024;
  src.connect(an);
  const data = new Uint8Array(an.frequencyBinCount);
  let strong = 0;
  const loop = () => {
    an.getByteFrequencyData(data);
    // Tiếng thổi = nhiễu mạnh ở dải tần thấp
    let sum = 0; const bins = 24;
    for (let i = 1; i <= bins; i++) sum += data[i];
    const lvl = sum / bins; // 0..255
    const wind = Math.max(0, Math.min(30, (lvl - 60) / 3));
    document.querySelectorAll(".flame").forEach((f) => f.style.setProperty("--wind", wind.toFixed(1)));
    if (lvl > 140) { strong++; if (strong > 10) { blowRandom(); strong = 0; } }
    else strong = Math.max(0, strong - 1);
    if (lit > 0) micRaf = requestAnimationFrame(loop);
  };
  loop();
};
function stopMic() {
  if (micRaf) cancelAnimationFrame(micRaf);
  if (micStream) micStream.getTracks().forEach((t) => t.stop());
  micStream = null;
}

function finishCandles() {
  stopMic();
  const s1 = $("s1");
  s1.classList.add("out");
  $("cakeHint").textContent = "...";
  $("cakeActions").classList.add("hidden");
  setTimeout(() => {
    s1.classList.add("lit");
    $("cakeHead").classList.add("hidden");
    document.querySelector(".cake").style.transform = "scale(.82)";
    $("celebrate").classList.remove("hidden");
    confetti(200, 0.35);
    setTimeout(() => confetti(120, 0.2), 700);
    playBirthday();
  }, 900);
}
$("btnToPhotos").onclick = () => { sfxBoop(); show("s2"); };

/* ================== MÀN 2: POLAROID ================== */
const gal = $("gallery");
PHOTOS.forEach((p, i) => {
  const card = document.createElement("div");
  card.className = "card " + (i % 2 === 0 ? "left" : "right");
  card.innerHTML = `
    <div class="card-inner">
      <div class="face front">
        <img src="${p.src}" alt="Ảnh ${i + 1}" loading="lazy" />
        <div class="cap"><span class="no">Hiện vật Nº 0${i + 1}</span><span class="t">${p.cap}</span></div>
        <span class="flip">Lật</span>
      </div>
      <div class="face back">
        <div class="stamp">Lưu hồ sơ</div>
        <span class="no">Nº 0${i + 1} — mặt sau</span>
        <p>${p.back.replace(/\n/g, "<br>")}</p>
      </div>
    </div>`;
  card.onclick = () => { card.classList.toggle("flipped"); sfxTick(); };
  gal.appendChild(card);
  if (i === 1) {
    const pull = document.createElement("blockquote");
    pull.className = "pull";
    pull.innerHTML = `<q>Hai mươi tuổi là độ tuổi đẹp nhất để bắt đầu bớt lầy. Nhưng chắc chưa bớt đâu.</q><span>— Trích dẫn ban biên tập</span>`;
    gal.appendChild(pull);
  }
});
$("btnToTrap").onclick = () => { sfxBoop(); show("s3"); };

/* ================== MÀN 3: BẪY 500K ================== */
let dodges = 0, lastDodge = 0;
const take = $("btnTake");
function dodge() {
  const now = performance.now();
  if (now - lastDodge < 120) return;
  lastDodge = now;

  const page = take.closest(".page");
  if (take.parentElement !== page) page.appendChild(take);
  take.classList.add("loose");

  const box = page.getBoundingClientRect();
  const r = take.getBoundingClientRect();
  const pad = 16;
  const topPad = 58;
  const visW = Math.min(box.width, innerWidth);
  const visH = Math.min(box.height, innerHeight);
  const minX = pad;
  const maxX = Math.max(minX, visW - r.width - pad);
  const minY = topPad;
  const maxY = Math.max(minY, visH - r.height - pad);
  const curX = r.left - box.left;
  const curY = r.top - box.top;

  let x, y, tries = 0;
  do {
    x = minX + Math.random() * (maxX - minX);
    y = minY + Math.random() * (maxY - minY);
    tries++;
  } while (tries < 12 && Math.hypot(x - curX, y - curY) < 80);

  take.style.left = Math.round(x) + "px";
  take.style.top = Math.round(y) + "px";
  $("taunt").textContent = TAUNTS[dodges % TAUNTS.length];
  dodges++;
  sfxBoop(); vibrate(20);
}
take.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") dodge(); });
take.addEventListener("pointerdown", (e) => { e.preventDefault(); dodge(); });
take.addEventListener("click", (e) => { e.preventDefault(); dodge(); });
$("btnTrollNext").onclick = goAlarm;
$("btnRefuse").onclick = () => {
  $("taunt").textContent = "Chê tiền luôn? Giàu ghê. Qua cửa tiếp.";
  $("btnRefuse").disabled = true;
  take.classList.add("hidden");
  sfxBoop();
  setTimeout(goAlarm, 1600);
};

/* ================== MÀN 4: BÁO ĐỘNG & BIẾN HÌNH ================== */
function goAlarm() {
  $("trollModal").classList.add("hidden");
  show("s4a");
  sfxSiren(3);
  vibrate([300, 150, 300, 150, 300]);
}
$("btnRenew").onclick = () => { sfxMagic(); show("s4b"); startScan(); };

function startScan() {
  const bar = $("progressBar"), st = $("scanStatus"), before = $("imgBefore");
  const t0 = performance.now();
  let lastStep = -1, lastTick = 0;
  const frame = (now) => {
    const k = Math.min(1, (now - t0) / SCAN_DURATION);
    // chậm dần về cuối cho hồi hộp
    const pct = Math.floor((1 - Math.pow(1 - k, 1.6)) * 100);
    bar.style.width = pct + "%";
    let idx = 0;
    SCAN_STEPS.forEach(([p], i) => { if (pct >= p) idx = i; });
    if (idx !== lastStep || pct < 100) { lastStep = idx; st.innerHTML = `<span>${SCAN_STEPS[idx][1]}</span><span>${pct}%</span>`; }
    before.style.filter = `blur(${(pct / 100) * 2}px) brightness(${1 + pct / 250})`;
    if (now - lastTick > 120 && pct < 100) { sfxTick(); lastTick = now; }
    if (k < 1) requestAnimationFrame(frame);
    else reveal();
  };
  requestAnimationFrame(frame);
}

function reveal() {
  const fl = $("flash");
  fl.classList.remove("go"); void fl.offsetWidth; fl.classList.add("go");
  sfxMagic(); vibrate([80, 40, 80]);
  setTimeout(() => {
    $("scanFrame").classList.add("done");
    $("scanLabel").textContent = "Hoàn tất";
    $("scanTag").textContent = "Sau";
    $("scanTitle").innerHTML = "Gia hạn <em>thành công.</em>";
    $("progressWrap").classList.add("hidden");
    const sp = $("sparkles");
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("span");
      s.className = "sparkle";
      s.textContent = "✦";
      s.style.fontSize = 8 + Math.random() * 12 + "px";
      s.style.left = Math.random() * 90 + "%";
      s.style.top = Math.random() * 90 + "%";
      s.style.animationDelay = Math.random() * 1.6 + "s";
      sp.appendChild(s);
    }
    confetti(220, 0.3);
  }, 150);
  setTimeout(() => {
    $("final").classList.remove("hidden");
    playBirthday();
    setTimeout(() => $("final").scrollIntoView({ behavior: "smooth", block: "center" }), 200);
  }, 1600);
}
$("btnReplay").onclick = () => location.reload();
