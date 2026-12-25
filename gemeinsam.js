// Kleine Helfer, die Schleimis und Frostnacht beide benutzen
const $ = id => document.getElementById(id);
const TAU = Math.PI * 2;
const klemme = (w, a, b) => Math.max(a, Math.min(b, w));
const zufall = (a, b) => a + Math.random() * (b - a);
const eins = liste => liste[Math.floor(Math.random() * liste.length)];
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Speichern ----------
function standLaden(name, standard) {
  try { return Object.assign(standard, JSON.parse(localStorage.getItem(name) || '{}')); } catch (e) { return standard; }
}
function standSichern(name, stand) { try { localStorage.setItem(name, JSON.stringify(stand)); } catch (e) {} }

// ---------- Ton ----------
let ac, laut, tonAn = true;
function tonStart() {
  if (!tonAn) return;
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); laut = ac.createGain(); laut.gain.value = .5; laut.connect(ac.destination); }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch (e) {}
}
const hoerbar = () => ac && tonAn && ac.state === 'running';
function ton(f, dauer, art = 'sine', v = .15, bis = f, spaeter = 0) {
  if (!hoerbar()) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + spaeter;
  o.type = art; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(bis, t + dauer);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dauer);
  o.connect(g); g.connect(laut); o.start(t); o.stop(t + dauer);
}
function krach(dauer, v, tief) {
  if (!hoerbar()) return;
  const b = ac.createBuffer(1, ac.sampleRate * dauer, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = b; f.type = 'lowpass'; f.frequency.value = tief; g.gain.value = v;
  s.connect(f); f.connect(g); g.connect(laut); s.start();
}
addEventListener('pointerup', tonStart); // iPhones erlauben Ton erst beim Loslassen

// ---------- Fenster ----------
function zeige(id) { for (const t of document.querySelectorAll('.tafel')) t.hidden = t.id !== id; }
let meldeUhr;
function melde(text) {
  $('meldung').firstElementChild.textContent = text; $('meldung').classList.add('an');
  clearTimeout(meldeUhr); meldeUhr = setTimeout(() => $('meldung').classList.remove('an'), 2400);
}

// ---------- Malen ----------
const kreis = (k, x, y, r, f) => { k.fillStyle = f; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill(); };
const oval = (k, x, y, a, b, f, w = 0) => { k.fillStyle = f; k.beginPath(); k.ellipse(x, y, a, b, w, 0, TAU); k.fill(); };
const vieleck = (k, f, ...p) => { k.fillStyle = f; k.beginPath(); for (let i = 0; i < p.length; i += 2) k.lineTo(p[i], p[i + 1]); k.closePath(); k.fill(); };
function kasten(k, x, y, b, h, r, f) {
  k.fillStyle = f; k.beginPath(); k.moveTo(x + r, y); k.arcTo(x + b, y, x + b, y + h, r); k.arcTo(x + b, y + h, x, y + h, r); k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + b, y, r); k.closePath(); k.fill();
}
function sternform(k, x, y, r, f, w = 0) {
  k.fillStyle = f; k.beginPath();
  for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .48 : r, a = w + i * Math.PI / 5 - Math.PI / 2; k.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  k.closePath(); k.fill();
}
