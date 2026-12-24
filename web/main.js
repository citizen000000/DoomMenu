'use strict';
const $ = id => document.getElementById(id);
let statT;
const stat = t => { const s = $('stat'); s.textContent = t; s.classList.remove('fade'); clearTimeout(statT); statT = setTimeout(() => s.classList.add('fade'), 3000); };
const msg = t => { $('msg').textContent = t; };

let drew = false, frames = 0, lastF = performance.now();
const origGetContext = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function (type, opts) {
  const ctx = origGetContext.call(this, type, opts);
  if (ctx && this.id === 'canvas' && !ctx.nhWrapped) {
    ctx.nhWrapped = true;
    for (const fn of ['drawArrays', 'drawElements', 'putImageData', 'drawImage']) {
      if (typeof ctx[fn] !== 'function') continue;
      const orig = ctx[fn];
      ctx[fn] = function () { drew = true; return orig.apply(this, arguments); };
    }
  }
  return ctx;
};
(function fpsLoop(now) {
  if (drew) { frames++; drew = false; }
  if (now - lastF >= 500) { if (window.Module) $('fps').textContent = Math.round(frames * 1000 / (now - lastF)); frames = 0; lastF = now; }
  requestAnimationFrame(fpsLoop);
})(performance.now());

const CFG = `use_libsamplerate 0
aspect_ratio_correct 0
force_software_renderer 0
startup_delay 0
show_diskicon 1
grabmouse 1
fullscreen 0
sfx_volume 8
music_volume 8
show_messages 1
key_right 25
key_left 24
key_up 17
key_down 31
key_strafeleft 30
key_straferight 32
key_fire 57
key_use 18
key_strafe 46
key_speed 42
use_mouse 1
use_joystick 0
screenblocks 10
detaillevel 0
snd_channels 8
snd_musicdevice 3
snd_sfxdevice 3
usegamma 1
`;
const CFG_KEY = 'nh_doom_cfg_v1';
const EXTRA_CFG = 'show_endoom 0\nmouseb_use 2\nnovert 1\n';

const EDGE_ZONE = 0.25, EDGE_MAX = 3000, EDGE_CURVE = 1.5;
let fakeLock = false, lockSeen = false, lastX = null, lastY = null;
const lockChange = () => document.dispatchEvent(new Event('pointerlockchange'));
const setLock = on => { if (fakeLock === on) return; fakeLock = on; if (on) lockSeen = true; document.documentElement.classList.toggle('locked', on); lockChange(); };
Object.defineProperty(document, 'pointerLockElement', { configurable: true, get: () => fakeLock ? $('canvas') : null });
Element.prototype.requestPointerLock = function () { setLock(true); };
document.exitPointerLock = () => setLock(false);
const feed = (type, src, dx, dy) => {
  const ev = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: src.clientX, clientY: src.clientY, screenX: src.screenX, screenY: src.screenY,
    button: src.button || 0, buttons: src.buttons || 0, movementX: dx, movementY: dy });
  ev.nhSynth = true; $('canvas').dispatchEvent(ev);
};
addEventListener('mousemove', e => {
  if (e.nhSynth) return;
  const dx = lastX === null ? 0 : e.clientX - lastX, dy = lastY === null ? 0 : e.clientY - lastY;
  lastX = e.clientX; lastY = e.clientY;
  if (!fakeLock) return;
  e.stopImmediatePropagation();
  feed('mousemove', e, dx, dy);
}, true);
addEventListener('mousedown', e => { if (!e.nhSynth && !fakeLock) dispatchEvent(new FocusEvent('focus')); }, true);
for (const t of ['mousedown', 'mouseup']) addEventListener(t, e => {
  if (e.nhSynth || !fakeLock || e.target === $('canvas')) return;
  e.stopImmediatePropagation(); e.preventDefault(); feed(t, e, 0, 0);
}, true);
const edgeAt = x => {
  const w = innerWidth, z = w * EDGE_ZONE;
  if (x < z) return [-1, (z - x) / z];
  if (x > w - z) return [1, (x - (w - z)) / z];
  return [0, 0];
};
const ARROWS = { '-1': ['ArrowLeft', 37], '1': ['ArrowRight', 39] };
let heldArrow = null, edgeAcc = 0, edgeT = performance.now();
const arrowKey = (type, side) => {
  const [code, keyCode] = ARROWS[side];
  const ev = new Event(type, { bubbles: true, cancelable: true });
  Object.assign(ev, { key: code, code, keyCode, which: keyCode, charCode: 0, location: 0, nhSynth: true });
  document.dispatchEvent(ev);
};
const holdArrow = side => {
  if (heldArrow === side) return;
  if (heldArrow) arrowKey('keyup', heldArrow);
  heldArrow = side; if (side) arrowKey('keydown', side);
};
(function edgeLoop(now) {
  const dt = Math.min(0.1, (now - edgeT) / 1000); edgeT = now;
  const [side, depth] = lastX === null ? [0, 0] : edgeAt(lastX);
  if (fakeLock && side) {
    holdArrow(null);
    edgeAcc += side * EDGE_MAX * Math.pow(depth, EDGE_CURVE) * dt;
    const px = Math.trunc(edgeAcc); edgeAcc -= px;
    if (px) feed('mousemove', { clientX: lastX, clientY: lastY }, px, 0);
  } else {
    edgeAcc = 0;
    holdArrow(!lockSeen && window.Module && $('start').classList.contains('gone') && side && depth > 0.2 ? String(side) : null);
  }
  requestAnimationFrame(edgeLoop);
})(performance.now());

const loadScript = src => new Promise((ok, bad) => {
  const s = document.createElement('script'); s.src = src; s.onload = ok;
  s.onerror = () => bad(new Error('failed to load ' + src)); document.body.appendChild(s);
});
const unpack = async b64 => {
  const bin = atob(b64), u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const ds = new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(ds).arrayBuffer());
};

const SAVEDIR = '/libsdl/doom-ws-wasm';
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const mkdirs = (FS, path) => { let p = ''; for (const part of path.split('/').slice(1, -1)) { p += '/' + part; try { FS.mkdir(p); } catch (e) {} } };
function restoreSaves(FS) {
  const saves = JSON.parse(localStorage.getItem('nh_doom_saves') || '{}');
  for (const [path, data] of Object.entries(saves)) { mkdirs(FS, path); FS.writeFile(path, Uint8Array.from(atob(data), c => c.charCodeAt(0))); }
  return Object.keys(saves).length;
}
function listSaves(FS, dir, out = []) {
  for (const n of FS.readdir(dir)) {
    if (n === '.' || n === '..') continue;
    const f = dir + '/' + n, st = FS.stat(f);
    if (FS.isDir(st.mode)) listSaves(FS, f, out); else if (/\.dsg$/i.test(n)) out.push([f, st]);
  }
  return out;
}
function watchSaves(FS) {
  const seen = {};
  setInterval(() => {
    let changed = false; const saves = JSON.parse(localStorage.getItem('nh_doom_saves') || '{}');
    try {
      for (const [f, st] of listSaves(FS, SAVEDIR)) {
        const sig = st.size + ':' + (+st.mtime);
        if (seen[f] === sig) continue;
        if (seen[f] !== undefined || !saves[f]) { saves[f] = b64(FS.readFile(f)); changed = true; }
        seen[f] = sig;
      }
    } catch (e) { return; }
    if (changed) { try { localStorage.setItem('nh_doom_saves', JSON.stringify(saves)); stat('save stored (' + Object.keys(saves).length + ' slots)'); } catch (e) { stat('save store failed: ' + e.message); } }
  }, 3000);
}

let started = false;
async function start() {
  if (started) return; started = true;
  const st = $('start'); st.classList.add('busy');
  try {
    const t0 = performance.now();
    $('start').querySelector('.big').textContent = 'LOADING';
    msg('engine...'); await loadScript('wasm.js');
    const wasm = await unpack(window.NH_WASM); window.NH_WASM = null;
    msg('game data (freedoom1.wad)...'); await loadScript('wad.js');
    const wad = await unpack(window.NH_WAD); window.NH_WAD = null;
    msg('starting...');
    window.Module = {
      canvas: $('canvas'),
      wasmBinary: wasm,
      noInitialRun: true,
      print: t => console.log(t),
      printErr: t => console.error(t),
      setStatus: t => t && stat(t),
      quit: (status, toThrow) => { onDoomQuit(); throw toThrow; },
      onRuntimeInitialized: () => {
        Module.FS.writeFile('/freedoom1.wad', wad);
        Module.FS.writeFile('/default.cfg', localStorage.getItem(CFG_KEY) || CFG);
        Module.FS.writeFile('/extra.cfg', EXTRA_CFG);
        let n = 0; try { n = restoreSaves(Module.FS); } catch (e) { console.error(e); }
        watchSaves(Module.FS);
        st.classList.add('gone');
        stat('running · loaded in ' + ((performance.now() - t0) / 1000).toFixed(1) + ' s · ' + n + ' saves restored');
        $('canvas').focus();
        (Module.callMain || window.callMain)(['-iwad', 'freedoom1.wad', '-window', '-nogui', '-nomusic', '-config', 'default.cfg', '-extraconfig', 'extra.cfg']);
      },
    };
    window.onerror = (m) => { stat('error: ' + m); };
    await loadScript('engine.js');
  } catch (e) {
    st.classList.remove('busy'); $('start').querySelector('.big').textContent = 'FAILED'; msg(e.message); stat('error');
  }
}
function onDoomQuit() {
  stat('DOOM quit');
  try { localStorage.setItem(CFG_KEY, Module.FS.readFile('/default.cfg', { encoding: 'utf8' })); } catch (e) {}
  $('quit').classList.add('on');
  document.addEventListener('visibilitychange', () => { if (!document.hidden) location.reload(); });
}
$('quit').onclick = () => location.reload();

document.addEventListener('visibilitychange', () => {
  const a = window.Module && Module.SDL2 && Module.SDL2.audioContext;
  if (a) document.hidden ? a.suspend() : a.resume();
});

$('start').onclick = start;
$('canvas').addEventListener('mousedown', () => $('canvas').focus());
