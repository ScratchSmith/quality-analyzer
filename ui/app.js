// Copyright (C) 2026 ScratchSmith - SPDX-License-Identifier: GPL-3.0-or-later
'use strict';
// Textos. El motor solo devuelve códigos: todo lo que se lee está aquí.
const TEXT = {
es: { analyze:'Analizar', compare:'Comparar', drop:'Suelta aquí tu música  ฅ^•ﻌ•^ฅ', dropSub:'Mira si tus temas suenan como dicen. Tus archivos no se tocan.', add:'Añadir temas', folder:'Carpeta', save:'Guardar informe', clear:'Vaciar', stop:'Parar',
 all:'Todos', ok:'Bien', warn:'Dudosos', bad:'Malos', error:'Fallidos', failed:'Sin analizar', waiting:'En cola', stopped:'Parado', stoppedD:'Paraste el análisis antes de llegar a este tema.', working:(a,b)=>`${a} de ${b}`, pick:'Elige un tema de la lista', analyzing:'Analizando…', drawing:'Preparando el audio y el espectro…', noAudio:'No se pudo preparar el audio.',
 says:'El archivo dice', sounds:'Suena como', highs:'Agudos hasta', full:'Completo', unclear:'No está claro', more:'Ver datos técnicos', reveal:'Mostrar en la carpeta', play:'Reproducir', pause:'Pausa', vol:'Volumen', pos:'Posición en el tema', mQuiet:'Silencio en este punto', mZero:'Volumen a cero', lufs:'Volumen percibido de los últimos 3 segundos',
 original:'Original', converted:'Convertido', choose:'Elige o suelta un archivo', cmpHint:'Pon el original y su versión convertida para ver cuánto se pierde.', comparing:'Comparando…', keeps:'Cuánto se conserva de cada zona', exactNum:'Idéntico',
 saved:'Informe guardado', notSaved:'No se pudo guardar el informe', nothing:'No hay música compatible ahí', report:'informe-calidad.csv',
 F:{ open:'¿No te cuadra?', title:'¿No te cuadra? Cuéntamelo', sub:'Añade lo que quieras. Al elegir dónde, el texto se copia y solo tienes que pegarlo.', note:'No incluye el nombre del archivo ni sus carpetas. Se envía cuando tú lo pegues y lo publiques.', cancel:'Cancelar', copied:p=>`Copiado. Pégalo en ${p}`, failed:'No se pudo copiar. Vuelve a intentarlo.', box:'Resumen', verdict:'Veredicto', end:'Lo que no me cuadra: ' },
 V:{ ok:['Todo en orden','Suena como debe','Puedes usarlo con tranquilidad.'], no_highs:['Dudoso','No está claro','Le faltan agudos, pero puede ser cosa de la mezcla. Escúchalo antes de decidir.'], fake_hires:['Hi-Res dudoso','No es alta resolución de verdad','Ocupa más, pero suena como un archivo normal. Puedes usarlo sin problema.'], maybe_320:['Quizá un MP3 320','Puede venir de un MP3 320','Se corta donde lo hace un MP3 320. Sonará bien, pero quizá no sea el original.'], fake:['Parece un MP3','Parece un MP3 disfrazado','Los agudos se cortan de golpe, como en un MP3. Si puedes, busca otra copia.'], inflated:['Inflado','Suena a menos de lo que dice','Alguien subió el bitrate, pero la calidad no vuelve. Si puedes, busca otra copia.'], below:['Algo justo','Un poco por debajo de lo que dice','La diferencia es pequeña. Escúchalo antes de decidir.'], stream:['De streaming','Viene de un servicio de streaming','Ese corte lo pone el servicio en todos sus temas. No significa que el archivo esté mal.'] },
 N:{ fake_hires:(sr,hz)=>`Dice ${khz(sr)}, pero no hay nada por encima de ${khz(hz)}.`, fake_bits:(a,b)=>`Dice ${a} bits, pero solo usa ${b}.`, stream_as_lossless:()=>'Está guardado sin pérdida, pero sale de un streaming: ocupa más y suena igual.', maybe_stream:()=>'Si viene de un servicio de streaming, este corte es normal y suena mejor de lo que indica el número.', stereo:k=>`El estéreo pierde más que el centro (≈ ${k} kbps). Es típico del AAC.`, volume:d=>`El volumen cambia ${db(d)}.` },
 C:{ exact:['No pierdes nada','Es una copia exacta del original.'], same:['Igual que un MP3 320','No se puede pedir más a ese formato.'], almost:['Casi no pierdes nada','Suena muy cerca de un MP3 320 hecho del mismo original.'], slight:['Pierdes un poco','Suena bien, aunque por debajo de un MP3 320.'], some:['Se nota la pérdida','Si puedes, vuelve a convertirlo desde el original con más calidad.'], much:['Pierdes bastante','Vuelve a convertirlo desde el original con más calidad.'] },
 B:{ lows:'Graves', mids:'Medios', highs:'Agudos', upper:'Muy agudos', air:'Brillo' }, L:{ great:'Muy bien', less:'Algo menos', much_less:'Bastante menos', cut_:'Cortado', cutAir:'Cortado, casi no se oye', empty:'El original no tiene' },
 E:{ unreadable:'No se puede leer este archivo.', too_short:'Es demasiado corto para analizarlo.', silent:'No tiene sonido que analizar.', too_long:'Para comparar, cada tema puede durar 20 minutos como mucho.', different:'No parecen el mismo tema. Comprueba los dos archivos.', no_ffmpeg:'Falta una pieza del programa (ffmpeg). Vuelve a instalarlo.', no_engine:'Falta una pieza del programa (el motor). Vuelve a instalarlo.', failed:'Algo ha fallado con este archivo.' }, eTitle:'No se pudo analizar',
 tech:{ file:'Archivo', format:'Formato', bits:'bits', mono:'', cutS:'Corte brusco a', cutN:'Sin corte brusco; hay sonido hasta', drop:'caída', noise:'Ruido añadido', ref:'un MP3 320 del mismo original', stereo:'Estéreo', volume:'Volumen', offset:'Desfase', length:'Duración comparada' },
 csv:['Archivo','Veredicto','Formato','El archivo dice','Suena como (kbps)','Agudos hasta (Hz)','Avisos'] },
en: { analyze:'Analyze', compare:'Compare', drop:'Drop your music here  ฅ^•ﻌ•^ฅ', dropSub:'See if your tracks sound like they say they do. Your files stay untouched.', add:'Add tracks', folder:'Folder', save:'Save report', clear:'Clear', stop:'Stop',
 all:'All', ok:'Good', warn:'Unsure', bad:'Bad', error:'Failed', failed:'Not analyzed', waiting:'Queued', stopped:'Stopped', stoppedD:'You stopped the analysis before it got to this track.', working:(a,b)=>`${a} of ${b}`, pick:'Pick a track from the list', analyzing:'Analyzing…', drawing:'Getting the audio and spectrum ready…', noAudio:'The audio could not be prepared.',
 says:'File says', sounds:'Sounds like', highs:'Highs up to', full:'Full', unclear:'Hard to say', more:'Show technical details', reveal:'Show in folder', play:'Play', pause:'Pause', vol:'Volume', pos:'Position in track', mQuiet:'Silent at this point', mZero:'Volume at zero', lufs:'Perceived loudness over the last 3 seconds',
 original:'Original', converted:'Converted', choose:'Choose or drop a file', cmpHint:'Add the original and its converted version to see how much gets lost.', comparing:'Comparing…', keeps:'How much of each range survives', exactNum:'Identical',
 saved:'Report saved', notSaved:'The report could not be saved', nothing:'No supported music in there', report:'quality-report.csv',
 F:{ open:"Doesn't add up?", title:"Doesn't add up? Tell me", sub:'Add anything you like. Pick a place and the text gets copied, ready to paste.', note:"It doesn't include the file name or its folders. Nothing is sent until you paste it and post it.", cancel:'Cancel', copied:p=>`Copied. Paste it on ${p}`, failed:'It could not be copied. Try again.', box:'Summary', verdict:'Verdict', end:"What doesn't add up: " },
 V:{ ok:['All good','Sounds as it should','You can play this one with confidence.'], no_highs:['Unsure','Hard to say','It is missing some highs, but that could be the mix. Give it a listen before you decide.'], fake_hires:['Unsure Hi-Res','Not really high resolution','It takes up more space but sounds like a regular file. You can still play it.'], maybe_320:['Maybe a 320 MP3','Could come from a 320 MP3','It stops where a 320 MP3 does. It will sound fine, but it may not be the original.'], fake:['Looks like an MP3','Looks like an MP3 in disguise','The highs stop dead, like in an MP3. Find another copy if you can.'], inflated:['Inflated','Sounds like less than it says','Someone raised the bitrate, but the quality does not come back. Find another copy if you can.'], below:['A bit short','Slightly below what it says','The difference is small. Give it a listen before you decide.'], stream:['From streaming','Comes from a streaming service','The service cuts every track at that point. It does not mean the file is bad.'] },
 N:{ fake_hires:(sr,hz)=>`It says ${khz(sr)}, but there is nothing above ${khz(hz)}.`, fake_bits:(a,b)=>`It says ${a}-bit, but only uses ${b}.`, stream_as_lossless:()=>'It is saved as lossless, but it comes from a stream: bigger file, same sound.', maybe_stream:()=>'If it comes from a streaming service, this cutoff is normal and it sounds better than the number suggests.', stereo:k=>`Stereo loses more than the center (≈ ${k} kbps). Typical of AAC.`, volume:d=>`Volume changes by ${db(d)}.` },
 C:{ exact:['You lose nothing','It is an exact copy of the original.'], same:['As good as a 320 MP3','That is the best this format can do.'], almost:['You lose almost nothing','It sounds very close to a 320 MP3 made from the same original.'], slight:['You lose a little','It sounds good, though below a 320 MP3.'], some:['The loss is noticeable','If you can, convert it again from the original at a higher quality.'], much:['You lose quite a lot','Convert it again from the original at a higher quality.'] },
 B:{ lows:'Lows', mids:'Mids', highs:'Highs', upper:'Upper highs', air:'Air' }, L:{ great:'Very good', less:'Slightly less', much_less:'Much less', cut_:'Cut off', cutAir:'Cut off, barely audible', empty:'Not in the original' },
 E:{ unreadable:'This file cannot be read.', too_short:'It is too short to analyze.', silent:'There is no sound to analyze.', too_long:'To compare, each track can be 20 minutes at most.', different:'These do not look like the same track. Check both files.', no_ffmpeg:'A piece of the program is missing (ffmpeg). Please reinstall it.', no_engine:'A piece of the program is missing (the engine). Please reinstall it.', failed:'Something went wrong with this file.' }, eTitle:'Could not analyze it',
 tech:{ file:'File', format:'Format', bits:'bit', cutS:'Sharp cutoff at', cutN:'No sharp cutoff; sound up to', drop:'drop', noise:'Added noise', ref:'a 320 MP3 from the same original', stereo:'Stereo', volume:'Volume', offset:'Offset', length:'Length compared' },
 csv:['File','Verdict','Format','File says','Sounds like (kbps)','Highs up to (Hz)','Notes'] } };

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const host = window.chrome.webview, send = (cmd, o) => host.postMessage({ cmd, ...o });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const add = (p, ...c) => { p.append(...c); return p; };
let L = 'en', T = TEXT.en, tab = 'analyze', filter = 'all', sel = null, media = null, volume = 0.8;
const items = new Map(), byPath = new Map(), slots = { a: '', b: '' }; let cmp = null, cmpWait = false;
const audio = $('audio');

const num = (x, d = 1) => x.toLocaleString(L, { maximumFractionDigits: d });
const khz = hz => num(hz / 1000) + ' kHz', db = d => (d > 0 ? '+' : d < 0 ? '−' : '') + num(Math.abs(d)) + ' dB';
const mmss = x => Math.floor(x / 60) + ':' + String(Math.floor(x % 60)).padStart(2, '0');
const base = p => p.split('\\').pop(), stem = p => base(p).replace(/\.[^.]+$/, '');
const ICON = { ok: '●', warn: '◐', bad: '✕', error: '!', wait: '·' };
const levelOf = i => !i.data ? 'wait' : i.data.type === 'error' ? 'error' : i.data.level;
const css = l => l === 'error' ? 'mut' : l;
function format(i) {
  const d = i.data; if (!d || d.type === 'error') return i.path.split('.').pop().toUpperCase();
  const c = d.codec.startsWith('pcm_') ? (/\.aiff?$/i.test(i.path) ? 'AIFF' : 'WAV') : ({ wavpack: 'WavPack', vorbis: 'OGG', opus: 'Opus' })[d.codec] || d.codec.toUpperCase();
  return d.lossless || !d.kbps ? c : c + ' ' + d.kbps;
}
const verdict = i => !i.data ? (i.stopped ? T.stopped : T.waiting) : i.data.type === 'error' ? T.failed : T.V[i.data.code][0];
const notes = d => d.notes.map(n => T.N[n[0]](...n.slice(1)));

// ---------- Lista ----------
function drawRow(i) {
  const l = levelOf(i), r = i.row;
  r.className = 'row' + (i === sel ? ' on' : ''); r.hidden = filter !== 'all' && l !== filter; r.title = i.path;
  r.replaceChildren(el('span', css(l), ICON[l]), add(el('span'), el('span', '', stem(i.path)), el('small', '', format(i))), el('em', css(l), verdict(i)));
}
function counts() {
  const n = { all: items.size, ok: 0, warn: 0, bad: 0, error: 0 }; let done = 0, dead = 0;
  for (const i of items.values()) { if (i.data) { done++; n[levelOf(i)]++; } else if (i.stopped) dead++; }
  const keys = ['all', 'ok', 'warn', 'bad']; if (n.error) keys.push('error');
  $('.filters').replaceChildren(...keys.map(k => { const b = el('button', k === filter ? 'on' : ''); b.dataset.f = k; b.setAttribute('aria-pressed', k === filter); if (k !== 'all') b.append(el('span', css(k), ICON[k]), ' '); b.append(T[k] + ' ' + n[k]); return b; }));
  const total = items.size - dead, busy = done < total;
  $('.prog').hidden = !busy; $('.prog u').style.width = total ? done / total * 100 + '%' : 0; $('.prog span').textContent = T.working(done, total);
  $('[data-do=save]').disabled = !done;
}
let countTimer = 0;
const countSoon = () => { if (!countTimer) countTimer = setTimeout(() => { countTimer = 0; counts(); }, 100); };
function addFiles(files) {
  const fresh = [], again = [], box = document.createDocumentFragment();
  for (const f of files) {
    const k = f.path.toLowerCase(), old = byPath.get(k);
    if (old) { if (old.stopped) { old.stopped = false; again.push({ id: old.id, path: old.path }); drawRow(old); } continue; }
    const i = { id: f.id, path: f.path, data: null, stopped: false, row: el('button') };
    i.row.dataset.id = f.id; items.set(f.id, i); byPath.set(k, i); drawRow(i); box.append(i.row); fresh.push(f);
  }
  $('.rows').append(box);
  if (!files.length) toast(T.nothing);
  if (fresh.length + again.length) send('analyze', { files: [...fresh, ...again] });
  if (fresh.length) { setTab('analyze'); if (!sel) select(items.get(fresh[0].id)); }
  counts();
}
function select(i) {
  if (i === sel) return;
  const old = sel; sel = i; if (old) drawRow(old); if (i) { drawRow(i); i.row.scrollIntoView({ block: 'nearest' }); }
  resetMedia(); drawDetail(); askMedia();
}
function step(n) {
  const v = [...items.values()].filter(i => !i.row.hidden); if (!v.length) return;
  const k = v.indexOf(sel); select(v[Math.max(0, Math.min(v.length - 1, k < 0 ? 0 : k + n))]); sel.row.focus({ preventScroll: true });
}

// ---------- Detalle y reproductor ----------
let mediaTimer = 0;
function resetMedia() { clearTimeout(mediaTimer); audio.pause(); audio.removeAttribute('src'); audio.load(); media = null; }
function askMedia() { if (sel) { const i = sel; mediaTimer = setTimeout(() => { if (sel === i) send('media', { id: i.id, path: i.path }); }, 200); } }
function drawDetail() {
  const box = $('.detail'), i = sel, open = !!box.querySelector('details[open]'); box.replaceChildren();
  if (!i) return box.append(el('p', 'mut', T.pick));
  const d = i.data, bad = d && d.type === 'error', name = el('p', 'mut name', stem(i.path)); name.title = i.path;
  const v = !d ? [0, i.stopped ? T.stopped : T.analyzing, i.stopped ? T.stoppedD : ''] : bad ? [0, T.eTitle, T.E[d.code] || T.E.failed] : T.V[d.code], l = levelOf(i);
  add(box, add(el('div'), name, el('h1', l === 'wait' ? 'mut' : css(l), v[1])), el('p', '', v[2]));
  if (bad) return add(box, revealButton(i));
  const spec = el('div', 'spec'); spec.tabIndex = 0; spec.setAttribute('role', 'slider'); spec.setAttribute('aria-label', T.pos); spec.setAttribute('aria-valuemin', 0);
  const p = el('div', 'player'), play = el('button', 'play'), vol = el('label', 'vol', T.vol), range = el('input');
  play.dataset.do = 'play'; range.type = 'range'; range.value = volume * 100; range.oninput = () => { volume = range.value / 100; setVolume(); }; range.onchange = () => send('settings', { volume });
  add(box, spec, add(p, play, el('span', 'time'), add(vol, range)));
  if (d) {
    const fact = (a, b) => add(el('div'), el('span', '', a), el('b', '', b));
    add(box, add(el('div', 'facts'), fact(T.says, format(i)), fact(T.sounds, d.code === 'no_highs' ? T.unclear : d.eq_kbps ? '≈ MP3 ' + d.eq_kbps : T.full), fact(T.highs, khz(d.highs)), feedbackButton(() => summaryOf(i))));
    const x = T.tech, t = el('details'), body = el('div'); t.open = open;
    const lines = [...techLines(i), `${x.file}: ${i.path}`];
    add(box, add(t, el('summary', '', T.more), add(body, ...lines.map(s => el('p', '', s)), revealButton(i))));
  }
  drawSpec();
}
function techLines(i) { // datos técnicos sin nombre ni carpeta: también van en el resumen para comentarios
  const d = i.data, x = T.tech;
  return [...notes(d), `${x.format}: ${format(i)} · ${khz(d.sr)}${d.bits ? ` · ${d.bits} ${x.bits}` : ''} · ${mmss(d.duration)}`, d.sharp ? `${x.cutS} ${khz(d.cutoff)} (${x.drop}: ${num(d.drop_db)} dB)` : `${x.cutN} ${khz(d.highs)}`];
}
function revealButton(i) { const b = el('button', 'sec', T.reveal); b.style.alignSelf = 'start'; b.onclick = () => send('reveal', { path: i.path }); return b; }
function drawSpec() {
  const s = $('.spec'); if (!s) return; s.replaceChildren();
  if (!media || media.error) { s.append(el('p', '', media ? T.noAudio : T.drawing)); return drawHead(); }
  const img = el('img'); img.src = media.base + 'spectrum.png'; img.alt = ''; img.draggable = false; s.append(img);
  const d = sel.data;
  if (d && d.sharp && d.eq_kbps && d.cutoff < media.fmax * .985) { const c = el('div', 'cut'); c.style.top = (1 - d.cutoff / media.fmax) * 100 + '%'; c.style.setProperty('--c', `var(--${d.level === 'ok' ? 'mut' : d.level})`); if (d.cutoff > media.fmax * .9) { const t = el('span', '', khz(d.cutoff)); t.style.bottom = 'auto'; t.style.top = '3px'; c.append(t); } else c.append(el('span', '', khz(d.cutoff))); s.append(c); }
  s.append(el('div', 'head')); s.setAttribute('aria-valuemax', Math.round(media.duration)); drawHead();
}
const PLAY = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 1.5v15l12-7.5z"/></svg>', PAUSE = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 2h4v14H3zM11 2h4v14h-4z"/></svg>';
function drawHead() {
  const b = $('.play'); if (!b) return; const ready = media && !media.error, t = ready ? audio.currentTime : 0, k = audio.paused ? 'play' : 'pause';
  b.disabled = !ready; if (b.title !== T[k]) { b.title = T[k]; b.setAttribute('aria-label', T[k]); b.innerHTML = k === 'play' ? PLAY : PAUSE; }
  const total = ready ? media.duration : sel && sel.data ? sel.data.duration : 0;
  $('.time').replaceChildren(mmss(t), ' ', el('span', 'mut', '/ ' + mmss(total)));
  const h = $('.head'); if (h) { h.style.left = t / media.duration * 100 + '%'; const s = $('.spec'); s.setAttribute('aria-valuenow', Math.round(t)); s.setAttribute('aria-valuetext', mmss(t)); }
}
// ---------- Medidores (arriba a la derecha): onda, espectro en vivo y niveles L/R ----------
// Leen el audio que está sonando ANTES del volumen: si se mueven y no se oye nada, el problema está fuera del programa.
let ctx = null, chan = [], gain = null, quietSince = 0, idleTimer = 0, last = 0;
const mv = $('.meter canvas'), mc = mv.getContext('2d'), MH = 104, OSC = [0, 300], SPEC = [320, 460], LR = [800, 52];
const curve = new Float32Array(SPEC[1] / 2), level = [0, 0]; 
const fill = mc.createLinearGradient(0, 0, 0, MH); fill.addColorStop(0, '#FFB627'); fill.addColorStop(.45, '#3FD0F0'); fill.addColorStop(1, '#3FD0F022');
function setVolume() { if (gain) gain.gain.value = volume; else audio.volume = volume; }
function wire() {
  clearTimeout(idleTimer); if (ctx) { ctx.resume(); return; }
  ctx = new AudioContext(); gain = ctx.createGain(); const src = ctx.createMediaElementSource(audio), split = ctx.createChannelSplitter(2);
  // Cada canal por separado: sumados, un tema con los canales invertidos parecería silencio
  chan = [0, 1].map(n => { const a = ctx.createAnalyser(); a.fftSize = 4096; a.smoothingTimeConstant = .6; split.connect(a, n); return { a, f: new Float32Array(a.frequencyBinCount), w: new Float32Array(a.fftSize) }; });
  scope = [0, 1].map(n => { const a = ctx.createAnalyser(); a.fftSize = 8192; split.connect(a, n); return { a, w: new Float32Array(8192) }; });
  src.connect(split); wireLufs(src); src.connect(gain); gain.connect(ctx.destination); audio.volume = 1; setVolume();
}
// Onda estable: busca el periodo del grave, enseña tres ciclos y arranca en el cruce por cero que más se parece a lo que ya se veía.
// El filtro es solo para el dibujo: no toca lo que se oye.
let scope = [], period = 0, shown = null; const half = new Float32Array(4096);
function smooth(x, fc, fs) { // paso bajo de ida y vuelta, sin desfase
  const a = 1 - Math.exp(-2 * Math.PI * fc / fs), y = Float32Array.from(x);
  for (let p = 0; p < 2; p++) { let s = y[0]; for (let i = 0; i < y.length; i++) y[i] = s += a * (y[i] - s); s = y[y.length - 1]; for (let i = y.length - 1; i >= 0; i--) y[i] = s += a * (y[i] - s); }
  return y;
}
function alike(a, b) { let c = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { c += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; } return c / Math.sqrt(x * y + 1e-12); }
function findPeriod(g, fs) { // autocorrelación normalizada, de 35 a 220 Hz
  const lo = Math.floor(fs / 220), hi = Math.ceil(fs / 35), M = g.length - hi, r = []; let best = 0;
  for (let l = lo; l <= hi; l += 2) { let c = 0, a = 0, b = 0; for (let i = 0; i < M; i += 4) { c += g[i] * g[i + l]; a += g[i] * g[i]; b += g[i + l] * g[i + l]; } const v = c / Math.sqrt(a * b + 1e-12); r.push([l, v]); if (v > best) best = v; }
  for (let k = 1; k < r.length - 1; k++) if (r[k][1] > best * .88 && r[k][1] >= r[k - 1][1] && r[k][1] >= r[k + 1][1]) return r[k][0];
  return 0;
}
function follow(w, fs) {
  const g = smooth(w, 150, fs), d = smooth(w, 1800, fs), p = findPeriod(g, fs), from = w.length >> 5;
  if (p) period = period && Math.abs(p - period) < period * .2 ? period + .25 * (p - period) : p;
  const len = Math.min(w.length * .6, Math.max(fs * .02, (period || fs / 60) * 3));
  const take = z => { const o = new Float32Array(151); for (let k = 0; k <= 150; k++) { const x = z + k / 150 * len, i = Math.floor(x); o[k] = d[i] + (d[i + 1] - d[i]) * (x - i); } return o; };
  let pick = null, score = -9;
  for (let i = from; i < w.length - len - 2; i++) if (g[i - 1] < 0 && g[i] >= 0) { const o = take(i - g[i] / (g[i] - g[i - 1])), v = shown ? alike(o, shown) : 0; if (v > score) { score = v; pick = o; } if (!shown) break; }
  return shown = pick || take(from);
}
// LUFS de los últimos 3 s (short-term), según ITU-R BS.1770: filtro K y energía de los dos canales
let loud = [], loudAt = 0, loudHist = [], loudShown = 0;
function wireLufs(src) {
  const fs = ctx.sampleRate, k1 = Math.tan(Math.PI * 1681.974450955533 / fs), q1 = 0.7071752369554196, vh = 10 ** (3.999843853973347 / 20), vb = vh ** 0.4996667741545416, a1 = 1 + k1 / q1 + k1 * k1;
  const k2 = Math.tan(Math.PI * 38.13547087602444 / fs), q2 = 0.5003270373238773, a2 = 1 + k2 / q2 + k2 * k2;
  const shelf = ctx.createIIRFilter([(vh + vb * k1 / q1 + k1 * k1) / a1, 2 * (k1 * k1 - vh) / a1, (vh - vb * k1 / q1 + k1 * k1) / a1], [1, 2 * (k1 * k1 - 1) / a1, (1 - k1 / q1 + k1 * k1) / a1]);
  const high = ctx.createIIRFilter([1, -2, 1], [1, 2 * (k2 * k2 - 1) / a2, (1 - k2 / q2 + k2 * k2) / a2]), split = ctx.createChannelSplitter(2);
  src.connect(shelf); shelf.connect(high); high.connect(split);
  loud = [0, 1].map(n => { const a = ctx.createAnalyser(); a.fftSize = 32768; split.connect(a, n); return { a, w: new Float32Array(32768) }; });
}
function resetLufs() { loudHist = []; loudAt = ctx ? ctx.currentTime : 0; loudShown = 0; }
function drawLufs(on) {
  const e = $('.lufs b'); let s = '—';
  if (on) {
    const t = ctx.currentTime, n = Math.round((t - loudAt) * ctx.sampleRate);
    if (n > 32768) { resetLufs(); return; } // la ventana estuvo oculta: se empieza de nuevo
    if (n >= ctx.sampleRate * .1) {
      let sum = 0; for (const { a, w } of loud) { a.getFloatTimeDomainData(w); for (let i = 32768 - n; i < 32768; i++) sum += w[i] * w[i]; }
      loudAt = t; loudHist.push([t, n, sum]); while (loudHist[0][0] <= t - 3) loudHist.shift();
    }
    const now = performance.now(); if (now - loudShown < 200) return; loudShown = now;
    const total = loudHist.reduce((a, h) => a + h[1], 0), l = -.691 + 10 * Math.log10(loudHist.reduce((a, h) => a + h[2], 0) / total + 1e-12);
    if (total > ctx.sampleRate * .4 && l > -60) s = l.toLocaleString(L, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).replace('-', '−');
  }
  if (e.textContent !== s) e.textContent = s;
}
function meterText(s) { const e = $('.meter span'); if (e.textContent !== s) e.textContent = s; $('.meter').classList.toggle('say', !!s); }
function drawMeter() {
  const on = ctx && !audio.paused, now = performance.now(), fall = Math.min(.2, (now - last) / 1000 * 2.4); last = now; let peak = 0, moving = false;
  mc.clearRect(0, 0, mv.width, MH); mc.fillStyle = '#0d0d13'; for (const [x, w] of [OSC, SPEC, LR]) { mc.beginPath(); mc.roundRect(x, 0, w, MH, 8); mc.fill(); }
  const peaks = [0, 0];
  if (on) chan.forEach((c, n) => { c.a.getFloatTimeDomainData(c.w); c.a.getFloatFrequencyData(c.f); for (let i = 0; i < c.f.length; i++) if (!(c.f[i] > -200)) c.f[i] = -200; /* el silencio digital llega como -Infinity */ for (const v of c.w) peaks[n] = Math.max(peaks[n], Math.abs(v)); });
  peak = Math.max(...peaks);
  if (!on || peak > .001) quietSince = 0; else if (!quietSince) quietSince = now; // silencio = por debajo de -60 dB
  meterText(!on ? '' : quietSince && now - quietSince > 250 ? T.mQuiet : volume === 0 ? T.mZero : '');
  // Onda: sigue el grave para quedarse quieta (ver follow)
  mc.save(); mc.beginPath(); mc.rect(OSC[0], 0, OSC[1], MH); mc.clip(); mc.beginPath(); const mid = MH / 2;
  if (peak > .001) {
    const { a, w } = scope[peaks[1] > peaks[0] ? 1 : 0]; a.getFloatTimeDomainData(w); for (let k = 0; k < half.length; k++) half[k] = (w[2 * k] + w[2 * k + 1]) / 2;
    const y = follow(half, ctx.sampleRate / 2); let m = .02; for (const v of y) m = Math.max(m, Math.abs(v)); y.forEach((v, k) => mc.lineTo(OSC[0] + k / (y.length - 1) * OSC[1], mid - v / m * MH * .43));
  }
  else { mc.moveTo(OSC[0] + 12, mid); mc.lineTo(OSC[0] + OSC[1] - 12, mid); }
  mc.strokeStyle = peak > .001 ? '#ECEAF3' : '#3b3948'; mc.lineWidth = 2.5; mc.lineJoin = 'round'; mc.stroke(); mc.restore();
  // Espectro: de 30 Hz a 20 kHz, con +3 dB por octava para que los agudos se vean como se oyen
  const N = curve.length, hz = ctx ? ctx.sampleRate / 4096 : 1, bin = k => 30 * (20000 / 30) ** (k / N) / hz;
  for (let k = 0; k < N; k++) {
    let v = 0;
    if (peak > .001) { const a = bin(k), b = bin(k + 1); let m = -200; for (const { f } of chan) { if (b - a < 1) { const n = Math.floor(a); m = Math.max(m, f[n] + (f[n + 1] - f[n]) * (a - n)); } else for (let n = Math.floor(a); n < b && n < f.length; n++) m = Math.max(m, f[n]); } v = Math.max(0, Math.min(1, (m + 3 * Math.log2(a * hz / 1000) + 92) / 74)); }
    curve[k] = Math.max(v, curve[k] - fall); if (curve[k] > .01) moving = true;
  }
  mc.save(); mc.beginPath(); mc.roundRect(SPEC[0], 0, SPEC[1], MH, 8); mc.clip();
  mc.fillStyle = '#2E2E3A'; for (const f of [100, 1000, 10000]) mc.fillRect(SPEC[0] + Math.log(f / 30) / Math.log(20000 / 30) * SPEC[1], 0, 1.5, MH);
  if (moving) { mc.beginPath(); mc.moveTo(SPEC[0], MH); curve.forEach((v, k) => mc.lineTo(SPEC[0] + k * 2, MH - v * (MH - 6))); mc.lineTo(SPEC[0] + SPEC[1], MH); mc.fillStyle = fill; mc.fill(); }
  mc.restore();
  // Niveles: de -48 a 0 dB
  for (const n of [0, 1]) { const v = peaks[n] > 0 ? Math.max(0, Math.min(1, 1 + 20 * Math.log10(peaks[n]) / 48)) : 0; level[n] = Math.max(v, level[n] - fall); if (level[n] > .01) moving = true; const x = LR[0] + 9 + n * 19; mc.fillStyle = '#282833'; mc.fillRect(x, 8, 15, MH - 16); const h = level[n] * (MH - 16); mc.fillStyle = level[n] > .97 ? '#FFB627' : '#3FD0F0'; mc.fillRect(x, MH - 8 - h, 15, h); }
  return moving;
}
const tick = () => { drawHead(); const moving = drawMeter(); drawLufs(!audio.paused); if (!audio.paused || moving) requestAnimationFrame(tick); else ticking = false; };
let ticking = false;
audio.onplay = () => { resetLufs(); if (!ticking) { ticking = true; requestAnimationFrame(tick); } };
audio.onpause = () => { drawHead(); clearTimeout(idleTimer); idleTimer = setTimeout(() => { if (ctx && audio.paused) ctx.suspend(); }, 1000); };
audio.onseeked = drawHead; audio.onseeking = () => { resetLufs(); drawHead(); };
audio.onended = () => { audio.currentTime = 0; };
audio.onerror = () => { if (audio.getAttribute('src') && media) { media.error = true; drawSpec(); } };
function toggle() { if (!media || media.error) return; if (audio.paused) { wire(); audio.play().catch(() => {}); } else audio.pause(); }
function seek(t) { if (media && !media.error) { audio.currentTime = Math.max(0, Math.min(media.duration - .05, t)); drawHead(); } }
let dragging = false; const mouse = e => { const q = $('.spec').getBoundingClientRect(); seek((e.clientX - q.left) / q.width * media.duration); };
document.addEventListener('pointerdown', e => { if (e.button === 0 && e.target.closest('.spec') && media && !media.error) { dragging = true; mouse(e); } });
document.addEventListener('pointermove', e => { if (dragging && media) mouse(e); }); for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { dragging = false; });

// ---------- Comparar ----------
function setSlot(s, path) { slots[s] = path; cmp = null; cmpWait = !!(slots.a && slots.b); drawCompare(); if (cmpWait) send('compare', slots); }
function drawCompare() {
  for (const s of ['a', 'b']) { const b = $(`[data-slot=${s}]`), p = slots[s]; b.className = 'file' + (p ? '' : ' none'); b.title = p; b.replaceChildren(el('span', '', s === 'a' ? T.original : T.converted), el('b', p ? '' : 'mut', p ? base(p) : T.choose)); }
  const o = $('.out'), d = cmp; o.replaceChildren();
  if (!d) return o.append(el('p', 'mut mid', cmpWait ? T.comparing : T.cmpHint));
  if (d.type === 'error') return o.append(el('p', 'mid', T.E[d.code] || T.E.failed));
  const n = d.eq_kbps ? add(el('div', 'num', '≈ ' + d.eq_kbps), el('small', '', ' / 320')) : el('div', 'num txt', T.exactNum), c = T.C[d.code];
  const bands = d.bands.map(b => {
    const lv = b.empty ? 'empty' : b.level === 'cut' ? 'cut_' : b.level, r = el('div', 'band'), bar = el('i', lv), u = el('u');
    u.style.width = (b.empty ? 0 : lv === 'cut_' ? 2 : d.code === 'exact' ? 100 : Math.max(4, Math.min(100, b.snr_db / (b.band === 'lows' || b.band === 'mids' ? 40 : 20) * 100))) + '%';
    return add(r, T.B[b.band], add(bar, u), el('span', '', lv === 'cut_' && b.band === 'air' ? T.L.cutAir : T.L[lv]));
  });
  const t = el('details'), lines = cmpLines(d);
  add(o, add(el('div', 'res'), add(el('div'), n, el('h1', d.level, c[0]), el('p', 'mut', c[1])), add(el('div'), el('h2', '', T.keeps), ...bands)), add(el('div', 'foot'), add(t, el('summary', '', T.more), add(el('div'), ...lines.map(s => el('p', '', s)))), feedbackButton(() => summaryOfCompare(d))));
}
function cmpLines(d) {
  const x = T.tech;
  return [...notes(d), d.eq_kbps ? `${x.noise}: ${num(d.noise_db)} dB${d.ref_noise_db == null ? '' : ` (${x.ref}: ${num(d.ref_noise_db)} dB)`}` : '', d.stereo_kbps ? `${x.stereo}: ≈ ${d.stereo_kbps} kbps` : '', `${x.volume}: ${db(d.volume_db)} · ${x.offset}: ${num(d.offset_ms)} ms · ${x.length}: ${mmss(d.seconds)}`].filter(Boolean);
}

// ---------- Comentarios: se copia un resumen y se abre la página elegida. El programa no envía nada ----------
let version = '';
const PLACES = { github: 'GitHub', instagram: 'Instagram', x: 'X' }, dlg = $('dialog');
const letter = lines => ['Quality Analyzer ' + version, ...lines, '', T.F.end].join('\n');
const summaryOf = i => letter([`${T.F.verdict}: ${T.V[i.data.code][1]}`, `${T.sounds}: ${i.data.code === 'no_highs' ? T.unclear : i.data.eq_kbps ? '≈ MP3 ' + i.data.eq_kbps : T.full}`, ...techLines(i)]);
const ext = p => p.split('.').pop().toUpperCase();
const summaryOfCompare = d => letter([`${T.compare}: ${ext(slots.a)} → ${ext(slots.b)}`, `${T.F.verdict}: ${T.C[d.code][0]}${d.eq_kbps ? ` (≈ ${d.eq_kbps} / 320)` : ''}`, ...cmpLines(d)]);
function feedbackButton(text) { const b = el('button', 'fb', T.F.open); b.onclick = () => { const t = dlg.querySelector('textarea'); t.value = text(); dlg.querySelector('.err').textContent = ''; dlg.showModal(); t.focus(); t.setSelectionRange(t.value.length, t.value.length); t.scrollTop = t.scrollHeight; }; return b; }
dlg.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) send('feedback', { place: g.dataset.go, lang: L, text: dlg.querySelector('textarea').value }); else if (e.target.closest('[data-close]')) dlg.close(); });

// ---------- General ----------
function setTab(t) { tab = t; if (t !== 'analyze') audio.pause(); const v = t === 'compare' ? 'compare' : items.size ? 'list' : 'empty'; $$('main').forEach(m => m.classList.toggle('on', m.id === v)); $$('[data-tab]').forEach(b => { b.className = b.dataset.tab === t ? 'on' : ''; b.setAttribute('aria-pressed', b.dataset.tab === t); }); }
function setLang(l) { L = TEXT[l] ? l : 'en'; T = TEXT[L]; document.documentElement.lang = L; $$('[data-t]').forEach(e => { e.textContent = T[e.dataset.t]; }); $$('[data-ft]').forEach(e => { e.textContent = T.F[e.dataset.ft]; }); dlg.querySelector('textarea').setAttribute('aria-label', T.F.box); $$('[data-tip]').forEach(e => { e.title = T[e.dataset.tip]; }); $$('[data-l]').forEach(b => { b.className = b.dataset.l === L ? 'on' : ''; b.setAttribute('aria-pressed', b.dataset.l === L); }); for (const i of items.values()) drawRow(i); counts(); drawDetail(); drawCompare(); }
let toastTimer; function toast(s) { const t = $('.toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2600); }
function report() {
  // Una celda que empieza por = + - @ sería una fórmula para Excel
  const sep = L === 'es' ? ';' : ',', q = s => { s = String(s ?? ''); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const rows = [...items.values()].filter(i => i.data).map(i => { const d = i.data; return d.type === 'error' ? [i.path, T.E[d.code] || T.E.failed] : [i.path, T.V[d.code][1], d.codec, format(i), d.eq_kbps || (d.code === 'no_highs' ? T.unclear : T.full), d.highs, notes(d).join(' | ')]; });
  send('save', { name: T.report, text: [T.csv, ...rows].map(r => r.map(q).join(sep)).join('\r\n') + '\r\n' });
}
const DO = {
  add: () => send('add', { title: T.add }), folder: () => send('folder', { title: T.folder }), save: report, play: toggle,
  stop: () => { send('stop'); for (const i of items.values()) if (!i.data) { i.stopped = true; drawRow(i); } counts(); if (sel && !sel.data) drawDetail(), drawSpec(); },
  clear: () => { send('clear'); items.clear(); byPath.clear(); sel = null; filter = 'all'; resetMedia(); $('.rows').replaceChildren(); counts(); drawDetail(); setTab('analyze'); } };
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
  if (s.do) DO[s.do](); else if (s.tab) setTab(s.tab); else if (s.l) { setLang(s.l); send('settings', { lang: L }); } else if (s.id) select(items.get(s.id));
  else if (s.slot) send('pick', { slot: s.slot, title: s.slot === 'a' ? T.original : T.converted });
  else if (s.f) { filter = s.f; for (const i of items.values()) drawRow(i); counts(); if (sel && sel.row.hidden) select([...items.values()].find(i => !i.row.hidden) || sel); }
});
document.addEventListener('dblclick', e => { const r = e.target.closest('.row'); if (r) toggle(); });
document.addEventListener('keydown', e => {
  if (tab !== 'analyze' || e.ctrlKey || e.altKey) return; const a = document.activeElement, row = a.closest('.row'), spec = a.closest('.spec');
  if (e.code === 'Space' && (a === document.body || row || spec)) { e.preventDefault(); if (!e.repeat) toggle(); }
  else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && (a === document.body || row)) { e.preventDefault(); step(e.key === 'ArrowDown' ? 1 : -1); }
  else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && (spec || row || a === document.body)) { e.preventDefault(); seek(audio.currentTime + (e.key === 'ArrowLeft' ? -5 : 5)); }
});
let over = 0; const files = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
document.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = files(e) ? 'copy' : 'none'; });
document.addEventListener('dragenter', e => { if (files(e)) { over++; document.body.classList.add('over'); } });
document.addEventListener('dragleave', () => { if (over && !--over) document.body.classList.remove('over'); });
document.addEventListener('drop', e => { e.preventDefault(); over = 0; document.body.classList.remove('over'); if (!files(e)) return; const f = e.dataTransfer.files, s = e.target.closest('[data-slot]'); host.postMessageWithAdditionalObjects({ cmd: 'drop', slot: tab === 'compare' ? s ? s.dataset.slot : slots.a && !slots.b ? 'b' : 'a' : '' }, f); });
host.addEventListener('message', e => {
  const m = e.data;
  if (m.type === 'init') { version = m.version; volume = typeof m.settings.volume === 'number' ? m.settings.volume : .8; setVolume(); setLang(m.settings.lang || (m.system === 'es' ? 'es' : 'en')); }
  else if (m.type === 'files') addFiles(m.files);
  else if (m.type === 'result') { const i = items.get(m.id); if (i) { i.data = m.data; i.stopped = false; drawRow(i); countSoon(); if (i === sel) drawDetail(); } }
  else if (m.type === 'media') { if (sel && sel.id === m.id) { media = m.data.type === 'media' ? { ...m.data, base: m.base } : { error: true }; if (!media.error) audio.src = m.base + 'audio.wav'; drawSpec(); } }
  else if (m.type === 'compare') { cmp = m.data; cmpWait = false; drawCompare(); }
  else if (m.type === 'slot') setSlot(m.slot, m.path);
  else if (m.type === 'slots') { if (m.paths.length > 1) { slots.a = m.paths[0]; setSlot('b', m.paths[1]); } else setSlot(m.slot, m.paths[0]); }
  else if (m.type === 'feedback') { if (m.ok) dlg.close(); dlg.querySelector('.err').textContent = m.ok ? '' : T.F.failed; if (m.ok) toast(T.F.copied(PLACES[m.place])); }
  else if (m.type === 'saved') toast(m.ok ? T.saved : T.notSaved);
});
setLang('en'); setTab('analyze'); drawMeter(); send('init');
