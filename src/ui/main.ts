import './style.css';
import { GAMES, gameById, generate, validate, toText, MAX_TICKETS, MAX_REPETITIONS, type Game, type Ticket } from '../lotto/lotto';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const STORE = 'lotto:v2'; // v2: new defaults (1 ticket, 13 repetitions)

let game: Game = GAMES[0];
let last: { game: Game; tickets: Ticket[]; reps: number } | null = null;

const rangeText = (g: Game) =>
  `${g.count} szám 1–${g.max} között` + (g.bonusCount ? ` · ${g.bonusName}: ${g.bonusCount} szám 1–${g.bonusMax} között, külön húzásból` : '');

// ---- game chips ----
const gamesEl = $('games');
for (const g of GAMES) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = g.name;
  b.dataset.id = g.id;
  b.addEventListener('click', () => { selectGame(g.id); save(); });
  gamesEl.append(b);
}
function selectGame(id: string) {
  game = gameById(id) ?? GAMES[0];
  gamesEl.querySelectorAll<HTMLButtonElement>('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === game.id)));
  $('rule').textContent = rangeText(game);
}

// ---- rules table ----
$('rules').querySelector('tbody')!.innerHTML = GAMES.map(g =>
  `<tr><td>${g.name}</td><td>${g.count} / ${g.min}–${g.max}</td><td>${g.bonusCount ? `${g.bonusCount} / ${g.bonusMin}–${g.bonusMax} (${g.bonusName})` : '–'}</td></tr>`).join('');

// ---- generate ----
function showErr(msg: string) { const e = $('err'); e.textContent = msg; e.style.display = msg ? 'block' : 'none'; }

function draw() {
  showErr('');
  const tickets = Number($<HTMLInputElement>('tickets').value);
  const reps = Number($<HTMLInputElement>('reps').value);
  const err = validate(tickets, reps);
  if (err) {
    // drop the old tickets, so they can't be mistaken for a new draw, and bring the message into view
    last = null;
    $('results').hidden = true;
    showErr(err);
    $('err').scrollIntoView({ block: 'center' });
    return;
  }
  save();
  const t = generate(game, tickets, reps);
  last = { game, tickets: t, reps };
  render();
}

function ball(n: number, extra = false) {
  const s = document.createElement('span');
  s.className = extra ? 'ball x' : 'ball';
  s.textContent = String(n);
  return s;
}

function render() {
  if (!last) return;
  const { game: g, tickets, reps } = last;
  $('res-title').textContent = `${g.name} · ${tickets.length} szelvény · ${reps.toLocaleString('hu-HU')} ismétlés`;
  const list = $('list');
  list.innerHTML = '';
  tickets.forEach((t, i) => {
    const li = document.createElement('li');
    const no = document.createElement('span'); no.className = 'no'; no.textContent = `${i + 1}.`;
    const main = document.createElement('span'); main.className = 'balls'; main.setAttribute('aria-label', 'Fő számok');
    t.numbers.forEach(n => main.append(ball(n)));
    li.append(no, main);
    if (t.bonus.length) {
      const sep = document.createElement('span'); sep.className = 'sep';
      const bonus = document.createElement('span'); bonus.className = 'balls'; bonus.setAttribute('aria-label', g.bonusName);
      t.bonus.forEach(n => bonus.append(ball(n, true)));
      li.append(sep, bonus);
    }
    list.append(li);
  });
  $('copied').hidden = true;
  $('results').hidden = false;
  $('results').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

$('form').addEventListener('submit', e => { e.preventDefault(); draw(); });
$('again').addEventListener('click', draw);
$('copy').addEventListener('click', async () => {
  if (!last) return;
  const text = toText(last.game, last.tickets, last.reps);
  let ok = true;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.append(ta); ta.select();
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
  }
  $('copied').textContent = ok ? 'A számok a vágólapra kerültek.' : 'A másolás nem sikerült. Jelöld ki és másold ki a számokat kézzel.';
  $('copied').hidden = false;
});

// ---- remember settings ----
let saved = { tickets: $<HTMLInputElement>('tickets').value, reps: $<HTMLInputElement>('reps').value }; // last valid values
function save() {
  const tickets = $<HTMLInputElement>('tickets').value, reps = $<HTMLInputElement>('reps').value;
  if (!validate(Number(tickets), Number(reps))) saved = { tickets, reps };
  try {
    localStorage.setItem(STORE, JSON.stringify({ game: game.id, ...saved }));
  } catch { /* storage is optional */ }
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE) ?? 'null');
    if (!s) return;
    if (typeof s.game === 'string') selectGame(s.game);
    if (typeof s.tickets !== 'string' || typeof s.reps !== 'string' || validate(Number(s.tickets), Number(s.reps))) return;
    saved = { tickets: s.tickets, reps: s.reps };
    $<HTMLInputElement>('tickets').value = s.tickets;
    $<HTMLInputElement>('reps').value = s.reps;
  } catch { /* ignore */ }
}
$<HTMLInputElement>('tickets').max = String(MAX_TICKETS);
$<HTMLInputElement>('reps').max = String(MAX_REPETITIONS);

// ---- PWA ----
const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
if (isIos && !standalone) $('install').classList.add('show');
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => { /* offline support is optional */ });
}

selectGame(GAMES[0].id);
load();
