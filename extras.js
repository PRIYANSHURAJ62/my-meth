const stage = document.createElement('div');
stage.id = 'stage';
document.body.append(stage);
const wait = ms => new Promise(r => setTimeout(r, ms));

function el(tag, cls, text, parent = stage) {
  const e = document.createElement(tag);
  e.className = cls || '';
  if (text) e.textContent = text;
  parent.append(e);
  return e;
}
function reportError(message) {
  const error = el('p', 'error', message);
  error.setAttribute('role', 'alert');
}
function screen() { stage.innerHTML = ''; stage.style.display = 'flex'; }
const next = label => new Promise(r => el('button', 'btn', label).onclick = r);

// 1. Nicknames popup, phir rose
async function nicknames() {
  screen();
  el('h2', '', 'Tumhe pata hai tum mere liye kya kya ho?');
  const box = el('div', 'names');
  for (const n of CONFIG.nicknames) { await wait(900); el('span', 'pop', n, box); }
  await wait(1500);
  screen();
  el('p', '', 'Lekin ...');
  await wait(1200);
  el('h1', 'pop', CONFIG.favourite);
  await next('ROSE🌹');
  screen();
  const rose = el('div', 'rose');
  for (let i = 0; i < 18; i++) {
    const p = el('i', '', '', rose);
    p.style.setProperty('--a', i * 137 + 'deg');
    p.style.setProperty('--s', 1 - i * 0.045);
    p.style.animationDelay = i * 0.1 + 's';
  }
  await wait(3300);
  rose.classList.add('zoom');
  await wait(900);
}

// 3. Greeting card
async function card() {
  screen();
  const c = el('div', 'card');
  el('h2', '', CONFIG.cardTitle, c);
  const msg = el('p', 'hidden', CONFIG.cardMessage, c);
  await next('Open the card 💌');
  stage.lastChild.remove();
  msg.classList.remove('hidden');
  c.classList.add('open');
  await next('Next ➜');
}

// 4. Hanging photos, ek ek karke
async function hanging() {
  screen();
  el('h2', '', 'YOU ARE MY MOON ');
  const line = el('div', 'line');
  for (const p of CONFIG.photos) {
    const f = el('figure', '', '', line);
    const img = el('img', '', '', f);
    img.alt = p.caption || p.file;
    const caption = el('figcaption', '', p.caption || '', f);
    img.onerror = () => {
      caption.textContent = `Photo could not load: ${p.file}`;
      caption.classList.add('error');
    };
    img.loading = 'lazy';
    img.src = p.file;
  }
  await next('Next ➜');
}

// 5. Reasons + din ka counter
async function reasons() {
  screen();
  if (CONFIG.startDate) {
    const start = new Date(`${CONFIG.startDate}T00:00:00`);
    const days = Math.floor((Date.now() - start.getTime()) / 864e5);
    if (!Number.isNaN(start.getTime()) && days >= 0) {
      el('h2', '', `${days} din se tum meri life me ho`);
    }
  }
  el('p', '', 'Reasons to be with you:');
  const box = el('div', 'names');
  CONFIG.reasons.forEach(r => {
    const b = el('button', 'heart', '❤️', box);
    b.onclick = () => { b.textContent = r; b.classList.add('pop'); };
  });
  await next('Ek surprise baaki hai 🎁');
}

// 6. Gift box, fireworks, voice note
async function finale() {
  screen();
  const gift = el('button', 'gift', '🎁');
  await new Promise(r => gift.onclick = r);
  screen();
  setInterval(() => {
    const x = Math.random() * innerWidth, y = Math.random() * innerHeight * .7;
    const hue = Math.random() * 360;
    for (let i = 0; i < 24; i++) {
      const s = el('b', 'spark', '', document.body);
      s.style.cssText = `left:${x}px;top:${y}px;background:hsl(${hue},100%,70%);--x:${Math.cos(i/3.82)*110}px;--y:${Math.sin(i/3.82)*110}px`;
      setTimeout(() => s.remove(), 1200);
    }
  }, 700);
  el('h1', 'pop', `My universe feels complete with you, ${CONFIG.Meth || 'ROSE'} ❤️`);
  await wait(2500);
  el('p', 'pop', CONFIG.finalMessage);
  const voice = new Audio(CONFIG.voiceNote);
  voice.onplay = () => music.pause();
  voice.onended = () => {
    music.play().catch(() => reportError('Background music could not resume. Check my.mp3 and use Live Server.'));
  };
  el('button', 'btn', '🎧 Shikayat').onclick = () => {
    if (voice.paused) {
      voice.play().catch(() => reportError('Voice note could not play. Check you.mp3 and use Live Server.'));
    } else {
      voice.pause();
    }
  };
  voice.onerror = () => reportError('Voice note could not load. Check you.mp3 and use Live Server.');
  el('button', 'btn', 'Play Again').onclick = () => location.reload();
}

$('open').onclick = async () => {
  $('open').style.display = 'none';
  music.play().catch(() => reportError('Music could not play. Check my.mp3 and use Live Server.'));
  await nicknames();
  stage.style.display = 'none';
  await new Promise(play);   // 2. flower portrait
  await wait(1500);
  await card();
  await hanging();
  await reasons();
  await finale();
};
