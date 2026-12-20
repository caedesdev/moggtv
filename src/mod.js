/*!
 * MoggTV · Mod für ome.tv
 * Mod-Menü (F1) · Dark Mode · Streamer-Modus · Widgets · Kamera-/Mikrofon-/Lautsprecher-Auswahl
 * Wird von MoggTV.exe in jede ome.tv-Seite geladen, bevor die Seite selbst startet.
 */
(() => {
  'use strict';
  if (window.top !== window || window.__moggMod) return;
  if (!/(^|\.)ome\.tv$/i.test(location.hostname)) return;
  window.__moggMod = true;

  const BOOT = window.__MOGG__ || {};
  const VERSION = BOOT.version || 'dev';
  const bridge = window.chrome && window.chrome.webview;
  const send = (msg) => { try { if (bridge) bridge.postMessage(JSON.stringify(msg)); } catch (_) { /* egal */ } };

  // ── Einstellungen ───────────────────────────────────────────────────────
  const PRESETS = { pink: '#ff4fa3', purple: '#a855f7', blue: '#3b82f6', cyan: '#22d3ee', mint: '#34d399', red: '#ef4444', orange: '#fb923c' };
  const D = {
    // Menü & Theme
    themePreset: 'pink', accent: PRESETS.pink, menuOpacity: 86, menuBlur: 16, menuScale: 1, themeSaved: '',
    fab: true, anim: true, clickOutside: false, menuX: -1, menuY: -1, menuCat: 'visuals', winW: 700, winH: 470,
    // Seite
    dark: true, tint: true, compact: true, hideLikes: true, hideBadges: true, hideOnline: false, hideSiteLogo: false,
    chatScale: 100, timestamps: false, histOn: true, histFilter: 'all',
    // Video
    fit: 'auto', mirrorPartner: false, mirrorSelf: true, bright: 100, contrast: 100, sat: 100,
    // Streamer
    streamer: false, autoVeil: true, veilBlur: 42, autoReveal: 0, veilMute: true, clickReveal: true,
    hideLocation: true, blurChat: false, hideSelf: false,
    // Widgets
    widgetsOn: true, wSel: 'watermark', wBg: 72, wLine: true, wShadow: true, wFont: 'segoe',
    w_watermark: true, watermarkAnchor: 'tc', watermarkScale: 1, watermarkX: -1, watermarkY: -1, watermarkTheme: true,
    wmLogo: true, wmText: 'moggtv', wmName: true, wmNick: '', wmFps: true, wmTime: true, wmPartners: false, wmSession: false,
    w_stats: false, statsAnchor: 'bl', statsScale: 1, statsX: -1, statsY: -1, statsTheme: true,
    stSession: true, stPartners: true, stCurrent: true,
    w_clock: false, clockAnchor: 'tl', clockScale: 1, clockX: -1, clockY: -1, clockTheme: true, clSeconds: true, clDate: false,
    w_binds: false, bindsAnchor: 'br', bindsScale: 1, bindsX: -1, bindsY: -1, bindsTheme: true, kbActive: false,
    cardX: -1, cardY: -1, mapX: -1, mapY: -1, panelX: -1, panelY: -1, toastX: -1, toastY: -1,
    mapStyle: 'hybrid', ipStyle: 'panel', ipDockV1: false, ipProvider: 'auto', ipMode: 'best',
    // Geräte
    camId: '', camLabel: '', micId: '', micLabel: '', spkId: '', spkLabel: '',
    camQual: '1080p', camFps: '60', camBitrate: 'high',
    camOff: false, micMute: false, ptt: false, ns: true, ec: true, agc: true, partnerVol: 100, partnerMute: false,
    // Bildsteuerung (was dein Partner sieht)
    fx: true, fxMirror: false, fxRotate: '0', fxZoom: 1, fxPanX: 0, fxPanY: 0, fxAuto: false,
    fxBright: 100, fxContrast: 100, fxSat: 100, fxWarm: 0, fxSharp: 0, fxDenoise: 0, fxBoost: 0, fxBg: 'off', fxBgBlur: 60, fxBgColor: '#14141a',
    // Hinweise
    alertPartner: true, alertMessage: true, alertSound: false, soundVol: 60,
    // App (liest MoggTV.exe) – mediaAccess verwaltet die App selbst: ask | allow | deny
    topmost: false, blockTrackers: false, stayLoggedIn: true, mediaAccess: 'ask',
    fpSpoof: true, fpSeed: '',
    updCheck: true, updAuto: true, updRepo: 'caedesdev/moggtv-releases', updToken: '',
    // Tasten (KeyboardEvent.code)
    key_menu: 'F1', key_veil: 'F2', key_next: 'F3', key_streamer: 'F4', key_mic: 'F6', key_cam: 'F7',
    key_partner: 'F8', key_widgets: 'F9', key_rec: 'F10', key_full: 'F11', key_ptt: 'KeyV',
  };

  const saved = BOOT.settings || {};
  const S = {};
  for (const k of Object.keys(D)) S[k] = typeof saved[k] === typeof D[k] ? saved[k] : D[k];
  if (saved.themePreset === undefined) { S.themePreset = D.themePreset; S.accent = D.accent; }   // v1.0 → v1.1: pinkes Theme
  if (!/^#[0-9a-f]{6}$/i.test(S.accent)) S.accent = D.accent;
  if (!/^(ask|allow|deny)$/.test(S.mediaAccess)) S.mediaAccess = 'ask';
  if (!/^(0|90|180|270)$/.test(S.fxRotate)) S.fxRotate = D.fxRotate;
  if (!/^(off|blur|color)$/.test(S.fxBg)) S.fxBg = D.fxBg;
  if (!/^#[0-9a-f]{6}$/i.test(S.fxBgColor)) S.fxBgColor = D.fxBgColor;
  if (!/^(all|chat|star)$/.test(S.histFilter)) S.histFilter = D.histFilter;
  if (!/^(topo|osm|opentopo|street|hybrid|dark|voyager)$/.test(S.mapStyle)) S.mapStyle = D.mapStyle;
  if (!/^(cards|panel|bar|toast)$/.test(S.ipStyle)) S.ipStyle = D.ipStyle;
  if (!/^(auto|ipapi|ipwho|ipinfo)$/.test(S.ipProvider)) S.ipProvider = D.ipProvider;
  if (!/^(best|ipv4|ipv6|direct)$/.test(S.ipMode)) S.ipMode = D.ipMode;
  if (!S.ipDockV1) { S.ipStyle = 'panel'; S.ipDockV1 = true; setTimeout(saveSoon, 200); }
  if (S.camQual === '1080p60') { S.camQual = '1080p'; if (saved.camFps === undefined) S.camFps = '60'; }
  if (S.camQual === '720p60') { S.camQual = '720p'; if (saved.camFps === undefined) S.camFps = '60'; }
  if (!/^(auto|480p|720p|1080p|max)$/.test(S.camQual)) S.camQual = D.camQual;
  if (!/^(auto|30|60|120|max)$/.test(S.camFps)) S.camFps = D.camFps;
  if (!/^(auto|high|max)$/.test(S.camBitrate)) S.camBitrate = D.camBitrate;

  const ACTIVE_PROFILE = typeof saved.profileId === 'string' && saved.profileId ? saved.profileId : 'default';
  if (!S.fpSeed) S.fpSeed = (Math.random() * 0xffffffff >>> 0).toString(16).padStart(8, '0');

  const PRIV = (() => {
    const fnv = (str) => {
      let h = 2166136261 >>> 0;
      for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
      }
      return h >>> 0;
    };
    const h = fnv(S.fpSeed || 'mogg');
    const majors = ['124', '125', '126', '127', '128', '129', '130', '131', '132', '133', '134'];
    const maj = majors[h % majors.length];
    const patch = 1000 + ((h >>> 8) % 6000);
    const build = 40 + ((h >>> 20) % 180);
    const gpus = [
      ['Google Inc. (NVIDIA)', 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)'],
      ['Google Inc. (NVIDIA)', 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3070 Direct3D11 vs_5_0 ps_5_0, D3D11)'],
      ['Google Inc. (NVIDIA)', 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 Direct3D11 vs_5_0 ps_5_0, D3D11)'],
      ['Google Inc. (NVIDIA)', 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Direct3D11 vs_5_0 ps_5_0, D3D11)'],
      ['Google Inc. (NVIDIA)', 'ANGLE (NVIDIA, NVIDIA GeForce GTX 1660 SUPER Direct3D11 vs_5_0 ps_5_0, D3D11)'],
      ['Google Inc. (AMD)', 'ANGLE (AMD, AMD Radeon RX 6600 XT Direct3D11 vs_5_0 ps_5_0, D3D11)'],
      ['Google Inc. (AMD)', 'ANGLE (AMD, AMD Radeon RX 6700 XT Direct3D11 vs_5_0 ps_5_0, D3D11)'],
      ['Google Inc. (AMD)', 'ANGLE (AMD, AMD Radeon RX 7800 XT Direct3D11 vs_5_0 ps_5_0, D3D11)'],
      ['Google Inc. (Intel)', 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)'],
      ['Google Inc. (Intel)', 'ANGLE (Intel, Intel(R) UHD Graphics 770 Direct3D11 vs_5_0 ps_5_0, D3D11)'],
    ];
    const screens = [[1920, 1080], [2560, 1440], [1680, 1050], [1600, 900], [1440, 900], [1366, 768]];
    const cores = [4, 6, 8, 12, 16];
    const mems = [4, 8, 16, 32];
    const gpu = gpus[(h >>> 3) % gpus.length];
    const scr = screens[(h >>> 7) % screens.length];
    return {
      h, maj,
      ua: `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${maj}.0.${patch}.${build} Safari/537.36`,
      vendor: gpu[0],
      renderer: gpu[1],
      sw: scr[0],
      sh: scr[1],
      cores: cores[(h >>> 11) % cores.length],
      mem: mems[(h >>> 15) % mems.length],
      active: !!S.fpSpoof,
    };
  })();

  if (PRIV.active) {
    try {
      const defProp = (obj, prop, val) => {
        try { Object.defineProperty(obj, prop, { get: () => val, configurable: true }); } catch (_) { /* egal */ }
      };
      defProp(Navigator.prototype, 'hardwareConcurrency', PRIV.cores);
      defProp(Navigator.prototype, 'deviceMemory', PRIV.mem);
      if ('userAgentData' in navigator && navigator.userAgentData) {
        const uad = {
          brands: [
            { brand: 'Not_A Brand', version: '8' },
            { brand: 'Chromium', version: PRIV.maj },
            { brand: 'Google Chrome', version: PRIV.maj },
          ],
          mobile: false,
          platform: 'Windows',
          getHighEntropyValues: async (hints) => {
            const out = { brands: uad.brands, mobile: false, platform: 'Windows' };
            if (Array.isArray(hints)) {
              if (hints.includes('platformVersion')) out.platformVersion = '15.0.0';
              if (hints.includes('architecture')) out.architecture = 'x86';
              if (hints.includes('bitness')) out.bitness = '64';
              if (hints.includes('uaFullVersion')) out.uaFullVersion = PRIV.maj + '.0.0.0';
              if (hints.includes('fullVersionList')) out.fullVersionList = uad.brands.map((b) => ({ brand: b.brand, version: b.version + '.0.0.0' }));
            }
            return out;
          },
          toJSON() { return { brands: uad.brands, mobile: false, platform: 'Windows' }; },
        };
        defProp(Navigator.prototype, 'userAgentData', uad);
      }
      if (window.Screen && Screen.prototype) {
        defProp(Screen.prototype, 'width', PRIV.sw);
        defProp(Screen.prototype, 'height', PRIV.sh);
        defProp(Screen.prototype, 'availWidth', PRIV.sw);
        defProp(Screen.prototype, 'availHeight', Math.max(400, PRIV.sh - 40));
        defProp(Screen.prototype, 'colorDepth', 24);
        defProp(Screen.prototype, 'pixelDepth', 24);
      }
      for (const GL of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
        if (!GL || !GL.prototype || !GL.prototype.getParameter) continue;
        const origGetParam = GL.prototype.getParameter;
        GL.prototype.getParameter = function (p) {
          if (!this.__moggInternal) {
            if (p === 37445) return PRIV.vendor;
            if (p === 37446) return PRIV.renderer;
          }
          return origGetParam.apply(this, arguments);
        };
      }
      const tweakImageData = (img) => {
        const d = img && img.data;
        if (!d || d.length < 16) return;
        let x = PRIV.h || 1337;
        const step = Math.max(16, (d.length / 24) | 0);
        for (let i = 0; i < d.length - 3; i += step) {
          x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
          const delta = (x & 1) ? 1 : -1;
          const idx = (i & ~3);
          const v = d[idx];
          if (v > 1 && v < 254) d[idx] = v + delta;
        }
      };
      if (window.HTMLCanvasElement && HTMLCanvasElement.prototype) {
        const origToData = HTMLCanvasElement.prototype.toDataURL;
        const origToBlob = HTMLCanvasElement.prototype.toBlob;
        const makePerturbed = (src) => {
          if (!src || src.__moggInternal || (src.hasAttribute && (src.hasAttribute('data-mpc-cv') || src.hasAttribute('data-hmap-cv'))) || src.width <= 0 || src.height <= 0 || src.width > 1024 || src.height > 1024) return null;
          try {
            const tmp = document.createElement('canvas');
            tmp.width = src.width; tmp.height = src.height;
            const tc = tmp.getContext('2d');
            if (!tc) return null;
            tc.drawImage(src, 0, 0);
            const img = CanvasRenderingContext2D.prototype.getImageData.call(tc, 0, 0, src.width, src.height);
            tweakImageData(img);
            tc.putImageData(img, 0, 0);
            return tmp;
          } catch (_) { return null; }
        };
        HTMLCanvasElement.prototype.toDataURL = function () {
          const p = makePerturbed(this);
          return origToData.apply(p || this, arguments);
        };
        HTMLCanvasElement.prototype.toBlob = function () {
          const p = makePerturbed(this);
          return origToBlob.apply(p || this, arguments);
        };
      }
      if (window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype && CanvasRenderingContext2D.prototype.getImageData) {
        const origGid = CanvasRenderingContext2D.prototype.getImageData;
        CanvasRenderingContext2D.prototype.getImageData = function () {
          const img = origGid.apply(this, arguments);
          if (!this.canvas || !this.canvas.__moggInternal) tweakImageData(img);
          return img;
        };
      }
      if (window.AudioBuffer && AudioBuffer.prototype && AudioBuffer.prototype.getChannelData) {
        const origCh = AudioBuffer.prototype.getChannelData;
        const tweaked = new WeakSet();
        AudioBuffer.prototype.getChannelData = function () {
          const arr = origCh.apply(this, arguments);
          if (arr && arr.length > 0 && !tweaked.has(arr)) {
            tweaked.add(arr);
            const eps = (((PRIV.h & 255) - 128) || 1) * 1e-7;
            const step = Math.max(1, (arr.length / 16) | 0);
            for (let i = 0; i < arr.length; i += step) arr[i] += eps;
          }
          return arr;
        };
      }
    } catch (_) { /* egal */ }
  }

  const ui = {
    open: false, cat: S.menuCat, tab: {}, veiled: false, autoVeiled: false, revealTimer: 0,
    fullscreen: false, zoom: Number(saved.zoom) || 1, rec: false, pttHeld: false, binding: null, sitePick: { t: 0, kind: '' },
  };
  const stats = { start: Date.now(), partners: 0, chatStart: 0, msgs: 0 };

  // ── Hilfsfunktionen ─────────────────────────────────────────────────────
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; };
  const pad = (n) => String(n).padStart(2, '0');
  const clock = (d = new Date(), sec = false) => pad(d.getHours()) + ':' + pad(d.getMinutes()) + (sec ? ':' + pad(d.getSeconds()) : '');
  const dur = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600); return (h ? h + ':' : '') + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60); };
  const KEYNAMES = {
    Insert: 'INS', Delete: 'DEL', PageUp: 'PGUP', PageDown: 'PGDN', Home: 'HOME', End: 'END', Backquote: '`', Space: 'SPACE',
    CapsLock: 'CAPS', Tab: 'TAB', Pause: 'PAUSE', ScrollLock: 'SCRLK', ContextMenu: 'MENU', Enter: 'ENTER',
    ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']',
    Semicolon: ';', Quote: "'", Backslash: '\\', Comma: ',', Period: '.', Slash: '/', IntlBackslash: '<',
    ShiftLeft: 'LSHIFT', ShiftRight: 'RSHIFT', ControlLeft: 'LCTRL', ControlRight: 'RCTRL', AltLeft: 'LALT', AltRight: 'ALTGR',
  };
  const PRINTABLE = /^(Key|Digit|Numpad|Space|Minus|Equal|Bracket|Semicolon|Quote|Backslash|Comma|Period|Slash|Backquote|IntlBackslash|Enter|Tab)/;
  const CHAR_KEY = /^(Key|Digit|Minus|Equal|Bracket|Semicolon|Quote|Backslash|Comma|Period|Slash|Backquote|IntlBackslash)/;
  let layout = null;   // echtes Tastaturlayout (z. B. QWERTZ: KeyZ → "Y")
  const keyName = (c) => {
    if (!c) return '—';
    const l = layout && CHAR_KEY.test(c) ? layout.get(c) : '';
    if (l && l.trim()) return l.toUpperCase();
    return /^Key[A-Z]$/.test(c) ? c.slice(3) : /^Digit\d$/.test(c) ? c.slice(5)
      : /^Numpad/.test(c) ? 'NUM ' + c.slice(6) : KEYNAMES[c] || c.toUpperCase();
  };
  const printable = (c) => PRINTABLE.test(c);
  const editable = (el) => !!el && (el.isContentEditable || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT'
    || (el.tagName === 'INPUT' && !/^(checkbox|radio|range|button|submit|color|reset|file)$/i.test(el.type)));

  let saveTimer = 0;
  function saveSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => send({ cmd: 'settings', settings: Object.assign({}, S) }), 300);
  }

  // v1.3.1: Overlay ist jetzt eine Leiste oben in der Mitte. Einmalig beim Update: nur das Overlay an, mittig.
  if (Object.keys(saved).length && saved.wmLogo === undefined) {
    Object.assign(S, { widgetsOn: true, w_watermark: true, w_stats: false, w_clock: false, w_binds: false, wSel: 'watermark',
      watermarkAnchor: 'tc', watermarkX: -1, watermarkY: -1, wmPartners: false });
    saveSoon();
  }

  // ── Kamera, Mikrofon & Lautsprecher ─────────────────────────────────────
  // ome.tv holt Kamera und Mikro über getUserMedia. Wir hängen uns davor: so nimmt die Seite die im Menü
  // gewählten Geräte, und wir können Geräte mitten im Chat tauschen, ohne die Verbindung zu trennen.
  const mdProto = window.MediaDevices && MediaDevices.prototype;
  const nativeGUM = mdProto && mdProto.getUserMedia;
  const streams = new Set();
  const pcs = new Set();
  const lastC = { video: true, audio: true };
  const offByUs = new WeakSet();
  const devs = { videoinput: [], audioinput: [], audiooutput: [] };
  // Zugriff: ask = offene Abfrage, session = Antwort dieser Sitzung, scan = welche Geräte da sind, state = letzter Start
  const access = { ask: null, help: null, helpSeen: {}, session: '', scan: null, state: '' };
  const DEVKEY = { videoinput: ['camId', 'camLabel', 'video'], audioinput: ['micId', 'micLabel', 'audio'], audiooutput: ['spkId', 'spkLabel', ''] };

  // Bildsteuerung (Details im Abschnitt „Bildsteuerung" weiter unten). Der Zustand steht hier oben, weil die Haken
  // in getUserMedia/WebRTC/srcObject ihn brauchen, sobald die Seite startet.
  const FX_OK = typeof MediaStreamTrackProcessor === 'function' && typeof MediaStreamTrackGenerator === 'function'
    && typeof VideoFrame === 'function' && typeof OffscreenCanvas === 'function';
  const FX_KEYS = ['fxMirror', 'fxRotate', 'fxZoom', 'fxPanX', 'fxPanY', 'fxAuto', 'fxBright', 'fxContrast', 'fxSat', 'fxWarm', 'fxSharp', 'fxDenoise', 'fxBoost', 'fxBg'];
  const FX_ALL = FX_KEYS.concat(['fxBgBlur', 'fxBgColor']);
  const fx = {
    src: null, out: null, writer: null, reader: null, view: null, gen: 0, gl: null, fails: 0, err: '', syncT: 0,
    fps: 0, fpsN: 0, fpsT: 0, n: 0, raw: null, rawTrack: null,
    crop: { x: 0, y: 0, w: 1, h: 1 }, cropT: 0, target: null, faceT: -1e9,
    luma: 0.5, lumaN: 0, small: null, sctx: null, segT: 0, detT: 0,
    maskF: null, maskU8: null, maskW: 0, maskH: 0, maskNew: false,
  };
  const mp = { p: null, state: '', seg: null, det: null, ts: 0, err: '' };   // MediaPipe: Person & Gesicht finden
  const fxLive = () => !!(fx.out && fx.out.readyState === 'live');
  const fxWanted = () => FX_OK && fx.fails < 3 && S.fx && FX_KEYS.some((k) => S[k] !== D[k]);

  // Deine Vorschau (#local-video) setzt ome.tv selbst. Läuft die Bildsteuerung, zeigt sie das bearbeitete Bild – ome.tv
  // liest aber weiter seinen eigenen Stream zurück, damit dessen Logik nichts merkt.
  const soDesc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'srcObject');
  const pageSrc = new WeakMap();
  const nativeSrc = (el) => (soDesc ? soDesc.get.call(el) : el.srcObject);
  const setNativeSrc = (el, s) => { if (soDesc) soDesc.set.call(el, s); else el.srcObject = s; };
  const hasVideo = (s) => s instanceof MediaStream && s.getVideoTracks().length > 0;
  if (soDesc && soDesc.get && soDesc.set) {
    Object.defineProperty(HTMLMediaElement.prototype, 'srcObject', {
      configurable: true,
      enumerable: soDesc.enumerable,
      get() { return pageSrc.has(this) ? pageSrc.get(this) : soDesc.get.call(this); },
      set(v) {
        if (this.id !== 'local-video') { soDesc.set.call(this, v); return; }
        if (v) pageSrc.set(this, v); else pageSrc.delete(this);
        soDesc.set.call(this, fxLive() && hasVideo(v) ? fx.view : v);
        setTimeout(fxSync, 0);
      },
    });
  }

  // Dieselben Geräteregeln wie ome.tv selbst: Geräte, die die Seite ablehnt (virtuelle Kameras usw.),
  // bietet auch MoggTV nicht an. Liste aus ome.tvs eigenem Code übernommen.
  const SITE_BLOCKED = new RegExp([
    '^(?=.*Intel)(?=.*Depth).*$', 'AlterCam', 'AtrCamera', 'Animaze Virtual Camera', 'ArcSoft', 'Avkys', 'Avkeys', 'AvStream Media Device',
    'Camera \\(NVIDIA Broadcast\\)', 'CamMask', 'CamSuite', 'CamTwist', 'Camdirector2', 'Camoid', 'Cameroid', 'ChromaCam', 'CyberLink',
    'DroidCam', 'Dummy Video Device', 'Dxtory Video', 'EpocCam', 'EXAmcb', 'FaceRig', 'Fake', 'KVYcam', 'Kinoni Video Source', 'MJPEG Camera',
    'Magic-i', 'MagicCamera', 'ManyCam', 'MayhemGameCapture1', 'OBS FIX', 'OBS-camera', 'OBS Virtual Camera', 'PRISM Live Studio',
    'RZ Screen', 'screen-capture-recorder', 'ScreenCamera', 'Snap Camera', 'SparkoCam', 'SplitCam', 'Splitter', 'SuperWebcam Capture',
    'ThinkVantage', 'TrackerCam Capture', 'TriDef', 'USB2.0 Grabber', 'UScreenCapture', 'VHMultiCam', 'VerySoft WebCamSplitter',
    'VidBlaster VVD', 'Video2Webcam', 'Virtual Webcam', 'WebCamEffects Video Capture', 'Webcam Simulator Source', 'WebcamMax',
    'WebcamStudio Video Device', 'Wirecast', 'XSplitBroadcaster', 'ZD Soft', 'e2eSoft', 'iGlasses', 'vMix', 'vcam', 'vircam',
    'VTubeStudioCam', 'demoid', 'ZX4Webcam', 'Twitch Virtual Cam', 'NDI Webcam Video [0-9]+', 'Camo Camera', 'XSplit Broadcaster',
    'FilterOnMe Cam', 'ByteCast VirtualCamera[0-9]*', '3uAirPlayer[0-9]*', 'Streamfog VirtualCam',
  ].join('|'), 'i');
  const SITE_ALLOWED = /FaceTime HD Camera|Intel\(R\) RealSense\(TM\) 3D Camera Virtual Driver/i;
  const hasVendorId = (l) => l.replace(/\s?\([a-z0-9]{4}:[a-z0-9]{4}\)/g, '') !== l || /front|back|rear/i.test(l) || SITE_ALLOWED.test(l);
  function siteDevices(kind, list) {
    if (kind === 'audiooutput') return list;   // Wiedergabe betrifft nur dich selbst
    let out = list.filter((d) => !d.label || !SITE_BLOCKED.test(d.label));
    if (kind === 'videoinput') {
      const usb = out.filter((d) => d.label && hasVendorId(d.label));   // wie ome.tv: echte USB-Kameras bevorzugen
      if (usb.length) out = usb;
    }
    return out;
  }

  async function resolveDevice(kind) {
    const [ki, kl] = DEVKEY[kind];
    if (!S[ki]) return '';
    try {
      const list = siteDevices(kind, (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === kind));
      const hit = list.find((d) => d.deviceId === S[ki]) || (S[kl] && list.find((d) => d.label === S[kl]));   // IDs können sich ändern
      return hit ? hit.deviceId : '';
    } catch (_) { return ''; }
  }

  const CAM_QUALS = {
    max: { w: 3840, h: 2160 },
    '1080p': { w: 1920, h: 1080 },
    '720p': { w: 1280, h: 720 },
    '480p': { w: 854, h: 480 },
  };
  const CAM_FPS = { '30': 30, '60': 60, '120': 120, max: 120 };
  const CAM_BITRATES = { auto: 0, high: 2500000, max: 4500000 };

  async function boostTrackFps(t) {
    if (!t || t.kind !== 'video' || typeof t.applyConstraints !== 'function') return;
    const wanted = CAM_FPS[S.camFps] || 0;
    if (!wanted) return;
    try {
      const caps = typeof t.getCapabilities === 'function' ? t.getCapabilities() : {};
      const maxFps = caps && caps.frameRate && caps.frameRate.max ? caps.frameRate.max : wanted;
      const target = Math.min(wanted, Math.max(30, maxFps));
      const cur = t.getSettings ? t.getSettings() : {};
      if (!cur.frameRate || cur.frameRate < target - 1) {
        const q = CAM_QUALS[S.camQual];
        const con = { frameRate: { ideal: target } };
        if (q) { con.width = { ideal: q.w }; con.height = { ideal: q.h }; }
        await t.applyConstraints(con).catch(() => {});
      }
    } catch (_) { /* egal */ }
  }

  async function applyVideoBitrate(pc) {
    const targetBr = CAM_BITRATES[S.camBitrate] || 0;
    const targetFps = CAM_FPS[S.camFps] || 0;
    const list = pc ? [pc] : [...pcs];
    for (const p of list) {
      if (!p || p.signalingState === 'closed') continue;
      try {
        for (const snd of p.getSenders()) {
          if (!snd.track || snd.track.kind !== 'video') continue;
          const params = snd.getParameters();
          if (!params || !params.encodings || !params.encodings.length) continue;
          let dirty = false;
          for (const enc of params.encodings) {
            if (targetBr > 0) {
              if (enc.maxBitrate !== targetBr) { enc.maxBitrate = targetBr; dirty = true; }
            } else if (enc.maxBitrate !== undefined) {
              delete enc.maxBitrate; dirty = true;
            }
            if (targetFps >= 60) {
              if (enc.maxFramerate !== targetFps) { enc.maxFramerate = targetFps; dirty = true; }
            } else if (enc.maxFramerate !== undefined) {
              delete enc.maxFramerate; dirty = true;
            }
            if (enc.scaleResolutionDownBy && enc.scaleResolutionDownBy !== 1) {
              enc.scaleResolutionDownBy = 1; dirty = true;
            }
          }
          if (targetBr > 0 || targetFps >= 60) {
            const pref = targetFps >= 60 && S.camQual !== 'max' ? 'maintain-framerate' : 'maintain-resolution';
            if (params.degradationPreference !== pref) { params.degradationPreference = pref; dirty = true; }
          }
          if (dirty) await snd.setParameters(params).catch(() => {});
        }
      } catch (_) { /* egal */ }
    }
  }

  // site: was der Nutzer gerade in ome.tvs eigener Liste gewählt hat ('video', 'audio' oder 'both') – dafür gilt die Seite.
  async function withPrefs(c, site) {
    if (!c || typeof c !== 'object') return c;
    const out = Object.assign({}, c);
    if (c.video) {
      const v = Object.assign({}, typeof c.video === 'object' ? c.video : null);
      const id = site === 'video' || site === 'both' ? '' : await resolveDevice('videoinput');
      if (id) v.deviceId = { exact: id };
      const q = CAM_QUALS[S.camQual];
      if (q) {
        v.width = { ideal: q.w };
        v.height = { ideal: q.h };
      }
      const fps = CAM_FPS[S.camFps] || 0;
      if (fps) v.frameRate = { ideal: fps };
      out.video = v;
    }
    if (c.audio) {
      const a = Object.assign({}, typeof c.audio === 'object' ? c.audio : null);
      const id = site === 'audio' || site === 'both' ? '' : await resolveDevice('audioinput');
      if (id) a.deviceId = { exact: id };
      a.noiseSuppression = S.ns;
      a.echoCancellation = S.ec;
      a.autoGainControl = S.agc;
      out.audio = a;
    }
    return out;
  }

  if (nativeGUM) {
    mdProto.getUserMedia = function getUserMedia(constraints) {
      const md = this;
      return (async () => {
        // Hat der Nutzer gerade in ome.tvs eigener Geräteliste geklickt? Dann gilt dessen Wahl – aber nur für diese
        // Geräteart. Wer dort das Mikro wechselt, behält die in MoggTV gewählte Kamera.
        const sp = ui.sitePick;
        const sitePick = Date.now() - sp.t < 5000 ? sp.kind || 'both' : '';
        if (sitePick) sp.t = 0;
        let c = constraints;
        try { c = await withPrefs(constraints, sitePick); } catch (_) { c = constraints; }
        let s;
        try {
          try {
            s = await nativeGUM.call(md, c);
          } catch (err) {
            if (c === constraints || !err || !/Overconstrained|NotFound|NotReadable|Abort/.test(err.name)) throw err;
            s = await nativeGUM.call(md, constraints);   // gewähltes Gerät weg/belegt → wie die Seite es wollte
          }
        } catch (err) {
          mediaFailed(constraints, err);   // Grund in einer Karte erklären (keine Kamera, belegt, gesperrt …)
          throw err;
        }
        adopt(constraints, s, sitePick);
        mediaOk(constraints);
        return s;
      })();
    };
  }

  // WebRTC-Verbindungen merken, um beim Gerätewechsel die gesendete Spur zu tauschen.
  // Läuft die Bildsteuerung, geht statt der echten Kameraspur die bearbeitete an den Partner.
  const pcProto = window.RTCPeerConnection && RTCPeerConnection.prototype;
  if (pcProto) {
    for (const m of ['addTrack', 'addTransceiver', 'createOffer', 'createAnswer', 'setRemoteDescription']) {
      const f = pcProto[m];
      if (typeof f !== 'function') continue;
      const sub = m === 'addTrack' || m === 'addTransceiver';
      pcProto[m] = function () {
        pcs.add(this);
        if ((S.camBitrate !== 'auto' || (CAM_FPS[S.camFps] || 0) >= 60) && (m === 'createOffer' || m === 'createAnswer' || m === 'setRemoteDescription')) {
          setTimeout(() => applyVideoBitrate(this), 250);
        }
        if (sub && fxSubst(arguments[0])) {
          const args = Array.prototype.slice.call(arguments);
          args[0] = fx.out;
          return f.apply(this, args);
        }
        return f.apply(this, arguments);
      };
    }
  }
  const sndProto = window.RTCRtpSender && RTCRtpSender.prototype;
  const nativeReplace = sndProto && sndProto.replaceTrack;
  if (nativeReplace) {
    // ome.tv tauscht beim Kamerawechsel die Spur selbst aus → neue Kamera wird zur Quelle, gesendet wird weiter unsere.
    sndProto.replaceTrack = function replaceTrack(t) {
      if (fxSubst(t)) {
        if (t !== fx.src) fxSetSource(t);
        return nativeReplace.call(this, fx.out);
      }
      return nativeReplace.apply(this, arguments);
    };
  }

  function adopt(c, s, sitePick) {
    if (!s) return;
    if (c && c.video) lastC.video = c.video;
    if (c && c.audio) lastC.audio = c.audio;
    streams.add(s);
    if (sitePick) {
      for (const t of s.getTracks()) {
        const id = (t.getSettings && t.getSettings().deviceId) || '';
        if (!id) continue;
        if (t.kind === 'video' && sitePick !== 'audio') { S.camId = id; S.camLabel = t.label; }
        if (t.kind === 'audio' && sitePick !== 'video') { S.micId = id; S.micLabel = t.label; }
      }
      saveSoon();
    }
    applyTracks();
    for (const t of s.getVideoTracks()) boostTrackFps(t);
    // Jetzt gibt es Gerätenamen → Listen auffrischen (Menü und Geräteleiste)
    setTimeout(() => { syncMenu(); refreshDevices(); fxSync(); }, 0);
  }

  function liveTracks(kind) {
    const out = new Set();
    for (const s of streams) {
      const all = s.getTracks();
      if (!all.length || all.every((t) => t.readyState === 'ended')) { streams.delete(s); continue; }
      for (const t of all) if (t.kind === kind && t.readyState === 'live') out.add(t);
    }
    return [...out];
  }

  // Nur Spuren wieder einschalten, die wir selbst ausgeschaltet haben – die Seite behält ihre eigene Logik.
  function setTrack(t, on) {
    if (!on) { if (t.enabled) { t.enabled = false; offByUs.add(t); } }
    else if (offByUs.has(t)) { t.enabled = true; offByUs.delete(t); }
  }
  const micOpen = () => !S.micMute && (!S.ptt || ui.pttHeld);
  function applyTracks() {
    const mic = micOpen();
    for (const t of liveTracks('audio')) setTrack(t, mic);
    for (const t of liveTracks('video')) setTrack(t, !S.camOff);
    if (fx.out) fx.out.enabled = !!fx.src && fx.src.enabled;   // Kamera pausiert → Partner sieht schwarz
  }

  // Gerät mitten im Chat wechseln: neue Spur holen und überall einsetzen, wo die alte steckte.
  async function reacquire(kind) {
    const olds = liveTracks(kind);
    if (!olds.length || !nativeGUM) return false;
    const c = await withPrefs({ [kind]: lastC[kind] === undefined ? true : lastC[kind] }, '');
    if (!S[kind === 'video' ? 'camId' : 'micId'] && c[kind] && typeof c[kind] === 'object') delete c[kind].deviceId;
    let ns;
    try {
      ns = await nativeGUM.call(navigator.mediaDevices, c);
    } catch (err) {
      toast(`${kind === 'video' ? 'camera' : 'microphone'} <b>failed</b> · ${esc((err && err.name) || 'error')}`);
      return false;
    }
    const nt = ns.getTracks().find((t) => t.kind === kind);
    ns.getTracks().forEach((t) => { if (t !== nt) t.stop(); });
    if (!nt) return false;
    const oldSet = new Set(olds);
    nt.enabled = !olds.some((t) => !t.enabled && !offByUs.has(t));
    const touched = new Set();
    const swap = (s) => {
      if (!(s instanceof MediaStream) || touched.has(s)) return;
      let had = false;
      for (const t of s.getTracks()) if (oldSet.has(t)) { s.removeTrack(t); had = true; }
      if (had) { s.addTrack(nt); touched.add(s); streams.add(s); }
    };
    [...streams].forEach(swap);
    document.querySelectorAll('video,audio').forEach((el) => swap(el.srcObject));
    for (const pc of pcs) {
      if (pc.signalingState === 'closed') { pcs.delete(pc); continue; }
      for (const snd of pc.getSenders()) if (snd.track && oldSet.has(snd.track)) snd.replaceTrack(nt).catch(() => {});
    }
    document.querySelectorAll('video,audio').forEach((el) => {
      if (!touched.has(el.srcObject)) return;
      const s = el.srcObject;
      el.srcObject = null;
      el.srcObject = s;
      el.play().catch(() => {});
    });
    olds.forEach((t) => t.stop());
    applyTracks();
    if (kind === 'video') { await boostTrackFps(nt); fxSync(); applyVideoBitrate(); }   // Bildsteuerung liest ab jetzt die neue Kamera
    if (kind === 'audio') { stopMeter(); updateMeter(); }
    syncMenu();
    syncBar();
    return true;
  }
  let reTimer = 0;
  const reacquireSoon = (kind) => { clearTimeout(reTimer); reTimer = setTimeout(() => reacquire(kind), 400); };

  // ── Bildsteuerung: was dein Partner sieht ───────────────────────────────
  // ome.tv bekommt weiter die echte Kamera (gleicher Name, gleiche Prüfung). MoggTV liest deren Bilder, bearbeitet sie
  // auf der Grafikkarte (WebGL) und schickt das Ergebnis über eine eigene Spur an den Partner. Deine Vorschau zeigt
  // dasselbe – auch ome.tvs eigene Prüfungen sehen also genau das, was dein Partner sieht. Jedes Bild kommt live aus
  // deiner Kamera; es wird nichts Fremdes eingefügt. Stehen alle Regler auf Standard, läuft nichts davon.
  function mainCamTrack() {
    const lv = document.getElementById('local-video');
    const s = lv && pageSrc.get(lv);
    const t = s instanceof MediaStream ? s.getVideoTracks().find((x) => x.readyState === 'live') : null;
    if (t) return t;
    const all = liveTracks('video');
    return all.length ? all[all.length - 1] : null;
  }

  // Soll statt dieser Spur die bearbeitete gesendet werden? Nur echte Kameraspuren, solange die Bildsteuerung läuft.
  function fxSubst(t) {
    return !!(t && fxLive() && t !== fx.out && t.kind === 'video' && (t === fx.src || liveTracks('video').includes(t)));
  }

  function fxSync() {
    clearTimeout(fx.syncT);
    const want = fxWanted();
    const src = want ? mainCamTrack() : null;
    if (!src) {
      // Kamera gerade weg (z. B. beim Gerätewechsel)? Kurz warten, bevor die eigene Spur endet.
      if (want && fxLive()) fx.syncT = setTimeout(() => { if (mainCamTrack()) fxSync(); else fxStop(); }, 2000);
      else fxStop();
      syncPreview();
      return;
    }
    if (!fxLive() && !fxStart()) return;
    if (fx.src !== src) fxSetSource(src);
    fxRoute();
    if ((S.fxBg !== 'off' || S.fxAuto) && !mp.p) mpLoad();
  }
  const fxSyncSoon = () => { clearTimeout(fx.syncT); fx.syncT = setTimeout(fxSync, 150); };

  function fxStart() {
    try {
      if (!fx.gl) fx.gl = glSetup();
      const out = new MediaStreamTrackGenerator({ kind: 'video' });
      fx.writer = out.writable.getWriter();
      fx.out = out;
      fx.view = new MediaStream([out]);
      fx.crop = { x: 0, y: 0, w: 1, h: 1 };
      fx.target = null;
      fx.faceT = -1e9;
      fx.lumaN = 0;
      fx.n = 0;
      fx.fpsN = 0;
      fx.fpsT = performance.now();
      return true;
    } catch (e) {
      fxFail(e);
      return false;
    }
  }

  function fxStop() {
    clearTimeout(fx.syncT);
    const out = fx.out;
    if (!out) return;
    fx.gen++;
    if (fx.reader) { fx.reader.cancel().catch(() => {}); fx.reader = null; }
    const raw = mainCamTrack();
    for (const pc of pcs) {
      if (pc.signalingState === 'closed') { pcs.delete(pc); continue; }
      for (const snd of pc.getSenders()) if (snd.track === out) nativeReplace.call(snd, raw).catch(() => {});
    }
    const lv = document.getElementById('local-video');
    if (lv && nativeSrc(lv) === fx.view) { setNativeSrc(lv, pageSrc.get(lv) || null); lv.play().catch(() => {}); }
    const w = fx.writer;
    fx.out = fx.view = fx.src = fx.writer = null;
    fx.fps = 0;
    if (w) w.close().catch(() => {});
    out.stop();
    syncPreview();
  }

  // Gesendete Spuren und Vorschau auf das bearbeitete Bild umstellen.
  function fxRoute() {
    if (!fxLive()) return;
    for (const pc of pcs) {
      if (pc.signalingState === 'closed') { pcs.delete(pc); continue; }
      for (const snd of pc.getSenders()) if (fxSubst(snd.track)) nativeReplace.call(snd, fx.out).catch(() => {});
    }
    const lv = document.getElementById('local-video');
    if (lv && hasVideo(pageSrc.get(lv)) && nativeSrc(lv) !== fx.view) { setNativeSrc(lv, fx.view); lv.play().catch(() => {}); }
    syncPreview();
  }

  function fxSetSource(t) {
    if (fx.reader) { fx.reader.cancel().catch(() => {}); fx.reader = null; }
    fx.src = t;
    const gen = ++fx.gen;
    try {
      fx.reader = new MediaStreamTrackProcessor({ track: t, maxBufferSize: 2 }).readable.getReader();
    } catch (e) {
      fxFail(e);
      return;
    }
    if (fx.out) fx.out.enabled = t.enabled;
    fxLoop(gen, fx.reader);
    syncPreview();
  }

  async function fxLoop(gen, reader) {
    for (;;) {
      let r;
      try { r = await reader.read(); } catch (_) { break; }
      if (r.done || gen !== fx.gen) { if (r.value) r.value.close(); break; }
      try {
        await fxFrame(r.value, gen);
      } catch (e) {
        if (gen === fx.gen) fxFail(e);
        return;
      }
    }
    if (gen === fx.gen) { fx.src = null; fx.reader = null; fxSyncSoon(); }   // Kamera beendet → neue suchen
  }

  async function fxFrame(frame, gen) {
    let vf = null;
    try {
      const W = frame.displayWidth;
      const H = frame.displayHeight;
      if (!W || !H || !fx.gl) return;
      const now = performance.now();
      fxAi(frame, W, H, now);
      fxCrop(now);
      glDraw(frame, W, H);
      vf = new VideoFrame(fx.gl.c, { timestamp: frame.timestamp });
    } finally {
      frame.close();
    }
    if (!vf) return;
    if (gen !== fx.gen || !fx.writer) { vf.close(); return; }
    const en = !!fx.src && fx.src.enabled;   // Kamera pausiert (MoggTV oder ome.tv) → Partner sieht schwarz
    if (fx.out.enabled !== en) fx.out.enabled = en;
    const w = fx.writer;
    await w.ready;
    if (gen !== fx.gen || fx.writer !== w) { vf.close(); return; }
    w.write(vf).catch(() => {});
    fx.n++;
    fx.fpsN++;
    const t = performance.now();
    if (t - fx.fpsT >= 1000) { fx.fps = Math.round((fx.fpsN * 1000) / (t - fx.fpsT)); fx.fpsN = 0; fx.fpsT = t; }
  }

  function fxFail(e) {
    fx.fails++;
    fx.err = String((e && e.message) || e || 'error');
    console.warn('[moggtv] image controls', e);
    fxStop();
    toast(fx.fails >= 3 ? 'image controls <b>turned off</b> · ' + esc(fx.err.slice(0, 50)) : 'image controls <b>restarting</b>');
    if (fx.fails < 3) setTimeout(fxSync, 1000);
  }

  // Vorschau im Menü: bearbeitetes Bild, sonst die echte Kamera.
  function fxPreview() {
    if (fxLive()) return fx.view;
    const t = mainCamTrack();
    if (!t) return null;
    if (fx.rawTrack !== t) { fx.raw = new MediaStream([t]); fx.rawTrack = t; }
    return fx.raw;
  }
  function syncPreview() {
    if (!R) return;
    const s = fxPreview();
    R.root.querySelectorAll('video[data-pv]').forEach((v) => {
      if (nativeSrc(v) !== s) { setNativeSrc(v, s); if (s) v.play().catch(() => {}); }
      v.parentElement.classList.toggle('none', !s);
    });
  }

  // Bildausschnitt: von Hand (Zoom & Verschieben) oder automatisch um dein Gesicht.
  const FULL = { x: 0, y: 0, w: 1, h: 1 };
  function fxCrop(now) {
    const dt = Math.min(200, Math.max(0, now - (fx.cropT || now)));
    fx.cropT = now;
    if (!S.fxAuto) {
      const w = 1 / clamp(Number(S.fxZoom) || 1, 1, 4);
      fx.crop = { x: ((1 - w) * (clamp(S.fxPanX, -100, 100) + 100)) / 200, y: ((1 - w) * (clamp(S.fxPanY, -100, 100) + 100)) / 200, w, h: w };
      return;
    }
    const tg = fx.target && now - fx.faceT < 2000 ? fx.target : FULL;   // 2 s kein Gesicht → ganzes Bild
    const k = 1 - Math.exp(-dt / 450);
    const c = fx.crop;
    fx.crop = { x: c.x + (tg.x - c.x) * k, y: c.y + (tg.y - c.y) * k, w: c.w + (tg.w - c.w) * k, h: c.h + (tg.h - c.h) * k };
  }

  // Kamerabild → aufrechtes Bild (erst drehen, dann spiegeln), Koordinaten 0..1
  function toUpright(x, y) {
    const r = Number(S.fxRotate) || 0;
    const u = r === 90 ? [1 - y, x] : r === 180 ? [1 - x, 1 - y] : r === 270 ? [y, 1 - x] : [x, y];
    if (S.fxMirror) u[0] = 1 - u[0];
    return u;
  }
  function fxFace(b, now) {
    const a = toUpright(b.x, b.y);
    const z = toUpright(b.x + b.w, b.y + b.h);
    const fx0 = Math.min(a[0], z[0]), fy0 = Math.min(a[1], z[1]);
    const fw = Math.abs(z[0] - a[0]), fh = Math.abs(z[1] - a[1]);
    const ch = clamp(fh / 0.32, 1 / 2.5, 1);   // Gesicht ≈ ein Drittel der Bildhöhe, höchstens 2,5× Zoom
    const t = { x: clamp(fx0 + fw / 2 - ch / 2, 0, 1 - ch), y: clamp(fy0 + fh * 0.42 - ch / 3, 0, 1 - ch), w: ch, h: ch };   // Augen im oberen Drittel
    const o = fx.target;
    // Totzone: kleine Bewegungen ignorieren, sonst wackelt das Bild
    if (!o || now - fx.faceT > 2000 || Math.abs(o.x - t.x) > 0.04 || Math.abs(o.y - t.y) > 0.04 || Math.abs(o.w - t.w) > 0.06) fx.target = t;
    fx.faceT = now;
  }

  // ── MediaPipe: findet dich im Bild (Hintergrund) und dein Gesicht (Auto-Rahmen) ──
  // Dieselbe Bibliothek in derselben Version lädt ome.tv selbst; die Modelle (je ~250 KB) kommen von Google.
  // Alles läuft lokal; es geht kein Bild irgendwohin.
  const MP_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0';
  const MP_MODELS = 'https://storage.googleapis.com/mediapipe-models/';
  function mpLoad() {
    if (mp.p) return mp.p;
    mp.state = 'loading';
    mp.p = (async () => {
      const lib = await import(MP_URL);
      const files = await lib.FilesetResolver.forVisionTasks(MP_URL + '/wasm');
      const make = async (Task, path, opts) => {
        let err = null;
        for (const delegate of ['GPU', 'CPU']) {
          try {
            return await Task.createFromOptions(files, Object.assign({ baseOptions: { modelAssetPath: MP_MODELS + path, delegate }, runningMode: 'VIDEO' }, opts));
          } catch (e) { err = e; }
        }
        throw err;
      };
      mp.seg = await make(lib.ImageSegmenter, 'image_segmenter/selfie_segmenter_landscape/float16/1/selfie_segmenter_landscape.tflite',
        { outputCategoryMask: false, outputConfidenceMasks: true });
      mp.det = await make(lib.FaceDetector, 'face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite', { minDetectionConfidence: 0.5 });
      mp.state = 'ready';
      syncMenu();
    })().catch((e) => {
      mp.state = 'failed';
      mp.err = String((e && e.message) || e || 'error');
      console.warn('[moggtv] mediapipe', e);
      toast('background & auto framing <b>unavailable</b> · download failed');
      syncMenu();
    });
    syncMenu();
    return mp.p;
  }
  function mpRetry() { if (mp.state === 'failed') { mp.p = null; mp.state = ''; } }
  const mpTs = () => (mp.ts = Math.max(mp.ts + 1, Math.floor(performance.now())));
  function mpBroken(e) {
    if (mp.state !== 'ready') return;
    mp.state = 'failed';
    mp.err = String((e && e.message) || e || 'error');
    console.warn('[moggtv] mediapipe', e);
    toast('background & auto framing <b>stopped</b>');
  }

  // Auf einem kleinen Bild (256 px breit): Person ~20×/s, Gesicht ~5×/s.
  function fxAi(frame, W, H, now) {
    const seg = S.fxBg !== 'off';
    const det = S.fxAuto;
    if (!seg && !det) return;
    if (mp.state !== 'ready') { if (!mp.p) mpLoad(); return; }
    const dueSeg = seg && now - fx.segT >= 45;
    const dueDet = det && now - fx.detT >= 200;
    if (!dueSeg && !dueDet) return;
    const sw = 256;
    const sh = Math.max(64, Math.round((256 * H) / W / 2) * 2);
    if (!fx.small || fx.small.width !== sw || fx.small.height !== sh) {
      fx.small = new OffscreenCanvas(sw, sh);
      fx.small.__moggInternal = true;
      fx.sctx = fx.small.getContext('2d');
    }
    fx.sctx.drawImage(frame, 0, 0, sw, sh);
    try {
      if (dueSeg) { fx.segT = now; mp.seg.segmentForVideo(fx.small, mpTs(), onMask); }
      if (dueDet) { fx.detT = now; onFaces(mp.det.detectForVideo(fx.small, mpTs()), sw, sh, now); }
    } catch (e) {
      mpBroken(e);
    }
  }
  function onMask(res) {
    const m = res && res.confidenceMasks && res.confidenceMasks[0];
    if (!m) return;
    const a = m.getAsFloat32Array();
    const n = m.width * m.height;
    if (!fx.maskF || fx.maskW !== m.width || fx.maskH !== m.height) {
      fx.maskF = new Float32Array(a);
      fx.maskU8 = new Uint8ClampedArray(n);
      fx.maskW = m.width;
      fx.maskH = m.height;
    } else {
      for (let i = 0; i < n; i++) fx.maskF[i] = fx.maskF[i] * 0.35 + a[i] * 0.65;   // ruhigere Kanten
    }
    for (let i = 0; i < n; i++) fx.maskU8[i] = fx.maskF[i] * 255;
    fx.maskNew = true;
  }
  function onFaces(r, sw, sh, now) {
    let best = null;
    for (const d of (r && r.detections) || []) {
      const b = d.boundingBox;
      const score = d.categories && d.categories[0] ? d.categories[0].score : 0;
      if (!b || score < 0.5) continue;
      if (!best || b.width * b.height > best.width * best.height) best = b;
    }
    if (best) fxFace({ x: best.originX / sw, y: best.originY / sh, w: best.width / sw, h: best.height / sh }, now);
  }

  // ── WebGL: ein Durchgang fürs Bild, zwei kleine für den unscharfen Hintergrund ──
  const VS = `#version 300 es
in vec2 p;
uniform float uFlip;
out vec2 v;
void main(){v=vec2(p.x*.5+.5,uFlip>.5?.5-p.y*.5:p.y*.5+.5);gl_Position=vec4(p,0.,1.);}`;
  // Verkleinern; die Person wird dabei ausgeblendet, damit sie nicht in den Hintergrund verschmiert.
  const FS_DOWN = `#version 300 es
precision mediump float;
in vec2 v;
out vec4 o;
uniform sampler2D uSrc,uMask;
uniform float uUseMask,uLod;
void main(){vec3 c=textureLod(uSrc,v,uLod).rgb;float k=uUseMask>.5?1.-smoothstep(.3,.7,texture(uMask,v).r):1.;o=vec4(c*k,k);}`;
  const FS_BLUR = `#version 300 es
precision mediump float;
in vec2 v;
out vec4 o;
uniform sampler2D uTex;
uniform vec2 uDir;
void main(){o=texture(uTex,v)*.2270270270+(texture(uTex,v+uDir*1.3846153846)+texture(uTex,v-uDir*1.3846153846))*.3162162162+(texture(uTex,v+uDir*3.2307692308)+texture(uTex,v-uDir*3.2307692308))*.0702702703;}`;
  const FS_MAIN = `#version 300 es
precision highp float;
in vec2 v;
out vec4 o;
uniform sampler2D uSrc,uMask,uBlur;
uniform mat3 uT;
uniform vec2 uTexel,uMaskTexel;
uniform int uBg;
uniform vec3 uBgColor,uWarm;
uniform float uGain,uContrast,uSat,uSharp,uBoost,uDenoise,uBgLod;
vec3 grade(vec3 c){
  if(uBoost>.001)c=(1.-exp(-uBoost*c))/(1.-exp(-uBoost));
  c=(c*uGain-.5)*uContrast+.5;
  c=clamp(c*uWarm,0.,1.);
  if(abs(uSat-1.)>.001){float l=dot(c,vec3(.2126,.7152,.0722));c=clamp(mix(vec3(l),c,uSat),0.,1.);}
  return c;
}
vec3 cam(vec2 s){
  vec3 c0=texture(uSrc,s).rgb;
  vec3 base=c0;
  if(uDenoise>0.){
    vec3 sum=c0;float ws=1.;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      if(x==0&&y==0)continue;
      vec3 c=texture(uSrc,s+vec2(float(x),float(y))*uTexel).rgb;vec3 d=c-c0;
      float w=exp(-dot(d,d)*uDenoise);sum+=c*w;ws+=w;
    }
    base=sum/ws;
  }
  if(uSharp>.001){
    vec3 n=(texture(uSrc,s+vec2(uTexel.x,0.)).rgb+texture(uSrc,s-vec2(uTexel.x,0.)).rgb+texture(uSrc,s+vec2(0.,uTexel.y)).rgb+texture(uSrc,s-vec2(0.,uTexel.y)).rgb)*.25;
    vec3 hi=clamp(c0-n,-.22,.22);
    base=clamp(base+hi*uSharp,0.,1.);
  }
  return base;
}
void main(){
  vec2 s=(uT*vec3(v,1.)).xy;
  vec3 c=grade(cam(s));
  if(uBg>0){
    float m=texture(uMask,s).r*.4+(texture(uMask,s+vec2(uMaskTexel.x,0.)).r+texture(uMask,s-vec2(uMaskTexel.x,0.)).r+texture(uMask,s+vec2(0.,uMaskTexel.y)).r+texture(uMask,s-vec2(0.,uMaskTexel.y)).r)*.15;
    m=smoothstep(.3,.7,m);
    vec3 b=uBgColor;
    if(uBg==1){vec4 q=texture(uBlur,s);b=grade(mix(textureLod(uSrc,s,uBgLod).rgb,q.rgb/max(q.a,.001),smoothstep(.02,.15,q.a)));}
    c=mix(b,c,m);
  }
  o=vec4(c,1.);
}`;

  function glSetup() {
    const c = new OffscreenCanvas(16, 16);
    const gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true, premultipliedAlpha: false });
    if (!gl) throw new Error('webgl2 unavailable');
    gl.__moggInternal = true;
    c.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      if (fx.gl && fx.gl.gl === gl) { fx.gl = null; fxFail(new Error('graphics reset')); }
    });
    const shader = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(s));
      return s;
    };
    const vs = shader(gl.VERTEX_SHADER, VS);
    const program = (fs) => {
      const p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs));
      gl.bindAttribLocation(p, 0, 'p');
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('program: ' + gl.getProgramInfoLog(p));
      const u = {};
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
        const name = gl.getActiveUniform(p, i).name;
        u[name] = gl.getUniformLocation(p, name);
      }
      return { p, u };
    };
    const texture = () => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    const target = (byte) => ({ t: texture(), f: gl.createFramebuffer(), w: 0, h: 0, byte });
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const g = {
      gl, c, half: !!gl.getExtension('EXT_color_buffer_float'),   // feinere Zwischenbilder → saubere Kanten
      pDown: program(FS_DOWN), pBlur: program(FS_BLUR), pMain: program(FS_MAIN),
      tSrc: texture(), tMask: texture(), fA: target(false), fB: target(false), fL: target(true), px: new Uint8Array(32 * 18 * 4),
    };
    gl.bindTexture(gl.TEXTURE_2D, g.tMask);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(1));
    gl.bindVertexArray(gl.createVertexArray());
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    return g;
  }
  function glSize(g, o, w, h) {
    if (o.w === w && o.h === h) return;
    const gl = g.gl;
    o.w = w;
    o.h = h;
    gl.activeTexture(gl.TEXTURE3);   // Hilfseinheit: lässt die Bindungen 0–2 in Ruhe
    gl.bindTexture(gl.TEXTURE_2D, o.t);
    if (g.half && !o.byte) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, o.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0);
  }
  function glPass(g, pr, o, w, h, flip) {
    const gl = g.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, o ? o.f : null);
    gl.viewport(0, 0, w, h);
    gl.uniform1f(pr.u.uFlip, flip ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // Ausgabe-Pixel (0..1, oben links) → Kamera-Pixel: Ausschnitt, dann Spiegeln rückgängig, dann Drehen rückgängig.
  function fxMatrix(rot) {
    const mul = (A, B) => [
      A[0] * B[0] + A[1] * B[3], A[0] * B[1] + A[1] * B[4], A[0] * B[2] + A[1] * B[5] + A[2],
      A[3] * B[0] + A[4] * B[3], A[3] * B[1] + A[4] * B[4], A[3] * B[2] + A[4] * B[5] + A[5],
    ];
    const c = fx.crop;
    let T = [c.w, 0, c.x, 0, c.h, c.y];
    if (S.fxMirror) T = mul([-1, 0, 1, 0, 1, 0], T);
    const R = rot === 90 ? [0, 1, 0, -1, 0, 1] : rot === 180 ? [-1, 0, 1, 0, -1, 1] : rot === 270 ? [0, -1, 1, 1, 0, 0] : null;
    return R ? mul(R, T) : T;
  }
  const hex3 = (h) => { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

  function glDraw(frame, W, H) {
    const g = fx.gl;
    const gl = g.gl;
    const rot = Number(S.fxRotate) || 0;
    const side = rot === 90 || rot === 270;
    const oW = side ? H : W;
    const oH = side ? W : H;
    if (g.c.width !== oW) g.c.width = oW;
    if (g.c.height !== oH) g.c.height = oH;
    const bg = mp.state === 'ready' && fx.maskW ? (S.fxBg === 'blur' ? 1 : S.fxBg === 'color' ? 2 : 0) : 0;
    const boost = clamp(Number(S.fxBoost) || 0, 0, 100) / 100;
    const lumaNow = boost > 0 && (fx.n % 15 === 0 || !fx.lumaN);
    // Unschärfe auf einem verkleinerten Bild (1/4 bzw. 1/8 – sauber verkleinert über Mipmaps), Stärke relativ zur Bildgröße
    const bt = (clamp(Number(S.fxBgBlur) || 60, 10, 100) - 10) / 90;
    const dv = bt < 0.25 ? 4 : 8;
    const sw = Math.max(16, Math.ceil(W / dv));
    const sh = Math.max(16, Math.ceil(H / dv));
    if (bg === 1) { glSize(g, g.fA, sw, sh); glSize(g, g.fB, sw, sh); }
    if (lumaNow) glSize(g, g.fL, 32, 18);

    const mip = bg === 1 || lumaNow;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, g.tSrc);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, frame);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, g.tMask);
    if (fx.maskNew && fx.maskU8) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, fx.maskW, fx.maskH, 0, gl.RED, gl.UNSIGNED_BYTE, fx.maskU8);
      fx.maskNew = false;
    }

    gl.useProgram(g.pDown.p);
    gl.uniform1i(g.pDown.u.uSrc, 0);
    gl.uniform1i(g.pDown.u.uMask, 1);
    // Wie dunkel ist der Raum? (ab und zu, für den Boost)
    if (lumaNow) {
      gl.uniform1f(g.pDown.u.uUseMask, 0);
      gl.uniform1f(g.pDown.u.uLod, Math.max(0, Math.log2(W / 32)));
      glPass(g, g.pDown, g.fL, 32, 18, false);
      gl.readPixels(0, 0, 32, 18, gl.RGBA, gl.UNSIGNED_BYTE, g.px);
      let sum = 0;
      for (let i = 0; i < g.px.length; i += 4) sum += 0.299 * g.px[i] + 0.587 * g.px[i + 1] + 0.114 * g.px[i + 2];
      const l = sum / (32 * 18 * 255);
      fx.luma = fx.lumaN ? fx.luma * 0.6 + l * 0.4 : l;
      fx.lumaN++;
    }
    gl.activeTexture(gl.TEXTURE2);
    if (bg === 1) {
      gl.uniform1f(g.pDown.u.uUseMask, 1);
      gl.uniform1f(g.pDown.u.uLod, Math.log2(dv));
      glPass(g, g.pDown, g.fA, sw, sh, false);
      // Ziel: Unschärfe von 0,8 % bis 5 % der Bildbreite (Gauß-Sigma); n Durchgänge à ~1,41 × spread Texel
      const n = bt < 0.25 ? 2 : bt < 0.75 ? 3 : 4;
      const sigma = Math.max(W, H) * (0.008 + 0.042 * bt);
      const spread = clamp(sigma / (1.41 * dv * Math.sqrt(n)), 0.6, 3.2);
      gl.useProgram(g.pBlur.p);
      gl.uniform1i(g.pBlur.u.uTex, 2);
      for (let i = 0; i < n; i++) {
        gl.bindTexture(gl.TEXTURE_2D, g.fA.t);
        gl.uniform2f(g.pBlur.u.uDir, spread / sw, 0);
        glPass(g, g.pBlur, g.fB, sw, sh, false);
        gl.bindTexture(gl.TEXTURE_2D, g.fB.t);
        gl.uniform2f(g.pBlur.u.uDir, 0, spread / sh);
        glPass(g, g.pBlur, g.fA, sw, sh, false);
      }
      gl.bindTexture(gl.TEXTURE_2D, g.fA.t);
    } else {
      gl.bindTexture(gl.TEXTURE_2D, g.tMask);
    }

    const pr = g.pMain;
    const u = pr.u;
    const T = fxMatrix(rot);
    gl.useProgram(pr.p);
    gl.uniform1i(u.uSrc, 0);
    gl.uniform1i(u.uMask, 1);
    gl.uniform1i(u.uBlur, 2);
    gl.uniformMatrix3fv(u.uT, false, [T[0], T[3], 0, T[1], T[4], 0, T[2], T[5], 1]);
    gl.uniform2f(u.uTexel, 1.25 / W, 1.25 / H);
    gl.uniform2f(u.uMaskTexel, 1 / Math.max(1, fx.maskW), 1 / Math.max(1, fx.maskH));
    gl.uniform1i(u.uBg, bg);
    gl.uniform1f(u.uBgLod, Math.log2(dv) + 2);   // Notlösung, wo kaum Hintergrund in der Nähe ist: sehr grobe Mipmap
    const bc = hex3(S.fxBgColor);
    gl.uniform3f(u.uBgColor, bc[0], bc[1], bc[2]);
    const warm = clamp(Number(S.fxWarm) || 0, -100, 100) / 100;
    gl.uniform3f(u.uWarm, 1 + 0.12 * warm, 1 + 0.02 * warm, 1 - 0.12 * warm);
    gl.uniform1f(u.uGain, clamp(Number(S.fxBright) || 100, 50, 150) / 100);
    gl.uniform1f(u.uContrast, clamp(Number(S.fxContrast) || 100, 50, 150) / 100);
    gl.uniform1f(u.uSat, clamp(Number(S.fxSat) || 100, 50, 180) / 100);
    gl.uniform1f(u.uSharp, (clamp(Number(S.fxSharp) || 0, 0, 100) / 100) * 1.6);
    // Boost für dunkle Räume + manuelle Rauschunterdrückung/Glättung kombinieren.
    const dark = clamp((0.5 - fx.luma) / 0.4, 0, 1);
    const boostSigma = boost ? 0.025 + 0.055 * boost * (0.4 + 0.6 * dark) : 0;
    const manDenoise = clamp(Number(S.fxDenoise) || 0, 0, 100) / 100;
    const manSigma = manDenoise ? 0.018 + 0.075 * manDenoise : 0;
    const sigma = Math.max(boostSigma, manSigma);
    gl.uniform1f(u.uBoost, boost ? boost * (1.2 + 4.8 * dark) : 0);
    gl.uniform1f(u.uDenoise, sigma > 0 ? 1 / (2 * sigma * sigma) : 0);
    glPass(g, pr, null, oW, oH, true);
  }

  async function refreshDevices(ask) {
    const md = navigator.mediaDevices;
    if (!md || !md.enumerateDevices) return;
    try {
      let list = await md.enumerateDevices();
      if (ask && nativeGUM && !list.some((d) => d.label)) {
        // Ohne Freigabe gibt es keine Gerätenamen → kurz anfragen (MoggTV fragt dabei wie sonst auch nach).
        for (const c of [{ video: true }, { audio: true }]) {
          try { (await nativeGUM.call(md, c)).getTracks().forEach((t) => t.stop()); } catch (_) { /* kein Gerät */ }
        }
        list = await md.enumerateDevices();
      }
      const names = { videoinput: 'camera', audioinput: 'microphone', audiooutput: 'speaker' };
      for (const k of Object.keys(devs)) {
        devs[k] = siteDevices(k, list.filter((d) => d.kind === k && d.deviceId && d.deviceId !== 'default' && d.deviceId !== 'communications'))
          .map((d, i) => ({ id: d.deviceId, label: d.label || names[k] + ' ' + (i + 1), named: !!d.label }));
      }
    } catch (_) { /* egal */ }
    syncMenu();
    syncBar();
  }
  if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
    navigator.mediaDevices.addEventListener('devicechange', () => { refreshDevices(); applySink(true); scanDevices().then(refreshDialogs); });
  }

  function currentDevice(kind) {
    const [ki, kl, mk] = DEVKEY[kind];
    if (mk) {
      const t = liveTracks(mk)[0];
      const id = t && t.getSettings && t.getSettings().deviceId;
      if (id) return { id, label: t.label };
    }
    return { id: S[ki], label: S[kl] };
  }

  async function pickDevice(kind, id, label) {
    const [ki, kl, mk] = DEVKEY[kind];
    S[ki] = id;
    S[kl] = id ? label : '';
    saveSoon();
    syncMenu();
    const name = id ? label : 'system default';
    if (!mk) {
      await applySink(true);
      toast('speaker · <b>' + esc(name) + '</b>');
      return;
    }
    const live = await reacquire(mk);
    toast(`${mk === 'video' ? 'camera' : 'microphone'} · <b>${esc(name)}</b>${live ? '' : ' · used once your camera starts'}`);
  }

  // Lautsprecher: Partner-Ton auf das gewählte Ausgabegerät legen.
  let sinkWanted = null;
  async function applySink(resolve) {
    if (resolve || sinkWanted === null) sinkWanted = await resolveDevice('audiooutput');
    document.querySelectorAll('video:not(#local-video),audio').forEach((el) => {
      if (typeof el.setSinkId === 'function' && el.sinkId !== sinkWanted) el.setSinkId(sinkWanted).catch(() => {});
    });
    if (actx && actx.setSinkId) actx.setSinkId(sinkWanted).catch(() => {});
  }

  // Klick in ome.tvs eigene Geräteliste merken (siehe getUserMedia oben). Unsere eigene Auswahl in der Leiste zählt nicht.
  document.addEventListener('click', (e) => {
    const t = e.target;
    const item = t && t.closest && t.closest('.media-select__list-item');
    if (!item || item.closest('[data-mogg-sel]')) return;
    const box = item.closest('.media-select');
    const id = (box && box.id) || '';
    ui.sitePick = { t: Date.now(), kind: /^video/.test(id) ? 'video' : /^audio/.test(id) ? 'audio' : '' };
  }, true);

  // ── Geräteleiste unter deiner Vorschau ──────────────────────────────────
  // ome.tv zeigt dort eine Auswahl nur, wenn es von einer Geräteart mindestens 2 gibt. Mit nur einer Webcam fehlt
  // die Kamera also. Dann setzt MoggTV eine eigene Auswahl daneben: gleiche Klassen wie ome.tv, also gleicher Look.
  const BAR = [['video', 'videoinput', 'icon_camera'], ['audio', 'audioinput', 'icon_microphone']];
  const cleanLabel = (l) => String(l || '').replace(/\s?\([a-z0-9]{4}:[a-z0-9]{4}\)/g, '');   // wie ome.tv: ohne USB-ID
  const bar = { wrap: null, obs: null, sig: '', timer: 0, frames: new WeakSet() };

  function closeBar() {
    document.querySelectorAll('[data-mogg-sel].opened').forEach((el) => el.classList.remove('opened'));
  }

  function makeBarSelect(kind, icon) {
    const dk = kind === 'video' ? 'videoinput' : 'audioinput';
    const el = document.createElement('div');
    el.className = 'media-select';
    el.dataset.moggSel = kind;
    el.innerHTML = '<div class="media-select__select"><div class="media-select__label"><span class="media-select__label-text"></span></div>'
      + '<div class="media-select__list"><div class="media-select__list-scroll"></div></div></div>'
      + `<div class="media-devices__icon icon ${icon}"></div>`;
    el.querySelector('.media-select__select').addEventListener('mousedown', (e) => {
      if (e.button !== 0 || e.target.closest('.media-select__list')) return;
      e.stopPropagation();   // wie ome.tv: Klick nicht an die Vorschau weitergeben
      const open = !el.classList.contains('opened');
      closeBar();
      if (!open) return;
      // ome.tvs eigene offene Liste schließen (ihr Umschalter hört auf mousedown)
      document.querySelectorAll('#media-devices .media-select.opened:not([data-mogg-sel]) > .media-select__select')
        .forEach((s) => s.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 })));
      const frame = el.closest('.media-devices__frame');
      if (frame) el.querySelector('.media-select__list').style.maxWidth = Math.round(frame.getBoundingClientRect().width) + 'px';
      el.classList.add('opened');
    });
    el.addEventListener('click', (e) => {
      const item = e.target.closest('.media-select__list-item');
      if (!item) return;
      closeBar();
      const d = devs[dk].find((x) => x.id === item.dataset.id);
      if (!d) return;
      if (currentDevice(dk).id === d.id) {   // läuft schon → nur merken
        const [ki, kl] = DEVKEY[dk];
        if (S[ki] !== d.id) { S[ki] = d.id; S[kl] = d.label; saveSoon(); syncMenu(); }
        return;
      }
      pickDevice(dk, d.id, d.label).then(syncBar);
    });
    return el;
  }

  function syncBar() {
    const wrap = document.querySelector('#media-devices .media-devices__wrapper');
    document.querySelectorAll('[data-mogg-sel]').forEach((el) => { if (el.parentNode !== wrap) el.remove(); });
    if (!wrap) return;
    if (wrap !== bar.wrap) {
      bar.wrap = wrap;
      bar.sig = '';
      if (!bar.obs) bar.obs = new MutationObserver(syncBarSoon);
      bar.obs.disconnect();
      bar.obs.observe(wrap, { childList: true, subtree: true, characterData: true });
    }
    // Nur solange Kamera oder Mikro laufen – vorher zeigt auch ome.tv keine Auswahl.
    const live = liveTracks('video').length + liveTracks('audio').length > 0;
    for (const [kind, dk, icon] of BAR) {
      let mine = wrap.querySelector(`[data-mogg-sel="${kind}"]`);
      const list = devs[dk].filter((d) => d.named);
      if (!live || !list.length || wrap.querySelector(`#${kind}-devices`)) {   // ome.tv hat selbst eine Auswahl → deren
        if (mine) mine.remove();
        continue;
      }
      if (!mine) mine = makeBarSelect(kind, icon);
      if (kind === 'video' ? wrap.firstElementChild !== mine : wrap.lastElementChild !== mine) {
        if (kind === 'video') wrap.insertBefore(mine, wrap.firstChild);
        else wrap.appendChild(mine);
      }
      const cur = currentDevice(dk);
      const sel = list.find((d) => d.id === cur.id) || (cur.label && list.find((d) => d.label === cur.label)) || list[0];
      const text = cleanLabel(sel.label);
      const lt = mine.querySelector('.media-select__label-text');
      if (lt.textContent !== text) { lt.textContent = text; lt.parentNode.title = text; }
      const key = JSON.stringify([list.map((d) => [d.id, d.label]), sel.id]);
      if (mine.moggKey !== key) {
        mine.moggKey = key;
        mine.querySelector('.media-select__list-scroll').innerHTML = list.map((d) =>
          `<div class="media-select__list-item${d === sel ? ' selected' : ''}" data-id="${esc(d.id)}"><div>${esc(cleanLabel(d.label))}</div></div>`).join('');
      }
    }
    const frame = wrap.closest('.media-devices__frame');
    if (frame && !bar.frames.has(frame)) {
      bar.frames.add(frame);
      frame.addEventListener('mouseleave', (e) => { if (!e.buttons) closeBar(); });   // wie ome.tv
    }
    const rl = document.getElementById('roulette');
    const sig = [...wrap.children].map((el) => (el.dataset.moggSel || el.id) + ':'
      + ((el.querySelector('.media-select__label-text') || {}).textContent || '')).join('|')
      + '|' + wrap.clientWidth + '|' + !!(rl && rl.classList.contains('vertical'));
    if (sig !== bar.sig) { bar.sig = sig; fitBar(wrap); }
  }
  function syncBarSoon() { clearTimeout(bar.timer); bar.timer = setTimeout(syncBar, 50); }
  window.addEventListener('resize', syncBarSoon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { bar.sig = ''; syncBarSoon(); });
  window.addEventListener('mousedown', (e) => {
    if (!e.isTrusted) return;
    document.querySelectorAll('[data-mogg-sel].opened').forEach((el) => { if (!el.contains(e.target)) el.classList.remove('opened'); });
  }, true);

  // Breiten wie bei ome.tv: Passt ein Name in die halbe Leiste, bekommt er genau seinen Platz, der andere den Rest.
  function fitBar(wrap) {
    const mine = [...wrap.querySelectorAll('[data-mogg-sel]')];
    if (!mine.length) return;
    mine.forEach((el) => { el.classList.remove('fit'); el.style.flex = ''; });
    const rl = document.getElementById('roulette');
    if (!rl || !rl.classList.contains('vertical')) return;   // nur das neue Layout kennt "fit"
    const sels = [...wrap.children].filter((el) => el.classList.contains('media-select'));
    if (sels.length !== 2) return;
    const total = wrap.getBoundingClientRect().width - 4;
    if (total <= 0) return;
    const need = (el) => {
      const t = el.querySelector('.media-select__label-text');
      if (!t) return Infinity;
      const r = document.createRange();
      r.selectNodeContents(t);
      return el.getBoundingClientRect().width - t.getBoundingClientRect().width + r.getBoundingClientRect().width;
    };
    const [a, b] = sels.map((el) => ({ el, n: need(el) })).sort((x, y) => x.n - y.n);
    if (a.n > total / 2 || b.n <= total / 2) return;   // beide zu lang oder beide passen → halbe/halbe
    const fit = a.n + b.n <= total ? b : a;
    const rest = fit === a ? b : a;
    if (fit.el.dataset.moggSel) fit.el.classList.add('fit');
    else if (rest.el.dataset.moggSel) rest.el.style.flex = `0 0 ${Math.floor(total - fit.n)}px`;
  }

  // Mikrofon-Pegel im Menü
  const meter = { ctx: null, track: null, raf: 0 };
  function stopMeter() {
    if (meter.raf) cancelAnimationFrame(meter.raf);
    if (meter.track) meter.track.stop();
    if (meter.ctx) meter.ctx.close().catch(() => {});
    meter.raf = 0;
    meter.ctx = meter.track = null;
  }
  function updateMeter() {
    const want = !!R && ui.open && ui.cat === 'media' && ui.tab.media === 'microphone';
    if (!want) { stopMeter(); return; }
    if (meter.ctx) return;
    const bar = R.root.querySelector('[data-meter]');
    const txt = R.root.querySelector('[data-meter-txt]');
    if (!bar) return;
    const t = liveTracks('audio')[0];
    if (!t) { txt.textContent = 'not started'; bar.style.width = '0'; return; }
    try {
      const c = t.clone();
      c.enabled = true;
      const ctx = new AudioContext();
      const an = ctx.createAnalyser();
      an.fftSize = 1024;
      ctx.createMediaStreamSource(new MediaStream([c])).connect(an);
      const buf = new Uint8Array(an.fftSize);
      meter.ctx = ctx;
      meter.track = c;
      const loop = () => {
        if (meter.ctx !== ctx) return;
        an.getByteTimeDomainData(buf);
        let peak = 0;
        for (let i = 0; i < buf.length; i++) { const v = Math.abs(buf[i] - 128); if (v > peak) peak = v; }
        const b = R.root.querySelector('[data-meter]');
        const x = R.root.querySelector('[data-meter-txt]');
        if (b) b.style.width = Math.min(100, (peak / 128) * 160) + '%';
        if (x) x.textContent = S.micMute ? 'muted' : S.ptt && !ui.pttHeld ? 'push to talk' : 'live';
        meter.raf = requestAnimationFrame(loop);
      };
      loop();
    } catch (_) { txt.textContent = 'unavailable'; }
  }

  // ── Partner-Ton ─────────────────────────────────────────────────────────
  let forcedMute = false;
  function applyPartnerAudio() {
    const v = document.getElementById('remote-video');
    if (!v) return;
    const want = S.partnerMute || (ui.veiled && S.streamer && S.veilMute);
    if (want) { if (!v.muted) { v.muted = true; forcedMute = true; } }
    else if (forcedMute) { v.muted = false; forcedMute = false; }
  }
  document.addEventListener('volumechange', (e) => { if (e.target && e.target.id === 'remote-video') applyPartnerAudio(); }, true);

  // Kurzer Hinweiston (auch als Test im Menü)
  let actx = null;
  function beep() {
    try {
      if (!actx) { actx = new AudioContext(); if (sinkWanted && actx.setSinkId) actx.setSinkId(sinkWanted).catch(() => {}); }
      if (actx.state === 'suspended') actx.resume();
      const t = actx.currentTime;
      const g = actx.createGain();
      const o = actx.createOscillator();
      const vol = Math.max(0.0002, (clamp(S.soundVol, 0, 100) / 100) * 0.25);
      o.type = 'sine';
      o.frequency.setValueAtTime(880, t);
      o.frequency.setValueAtTime(1320, t + 0.09);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g).connect(actx.destination);
      o.start(t);
      o.stop(t + 0.24);
    } catch (_) { /* kein Ton */ }
  }
  function alertUser(kind) {
    if (kind === 'partner' ? !S.alertPartner : !S.alertMessage) return;
    send({ cmd: 'flash' });
    if (S.alertSound) beep();
  }

  // ── CSS für ome.tv ──────────────────────────────────────────────────────
  // Eigene Overlays (immer geladen, standardmäßig versteckt)
  const BASE = `
#mogg-veil{position:absolute;inset:0;z-index:40;display:none;align-items:center;justify-content:center;cursor:pointer;background:rgba(8,8,11,.28);animation:moggFadeIn .2s ease-out}
#mogg-veil .mv{display:flex;flex-direction:column;align-items:center;gap:4px;max-width:80%;padding:14px 22px;border-radius:12px;background:rgba(11,11,15,.84);border:1px solid rgba(var(--mg-acc-rgb),.38);box-shadow:0 16px 40px rgba(0,0,0,.55),0 0 28px rgba(var(--mg-acc-rgb),.18),inset 0 1px 0 rgba(255,255,255,.07);color:#eef0f5;font:600 14px/1.3 "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;text-align:center;backdrop-filter:blur(8px);animation:moggPopIn .24s cubic-bezier(.16,1,.3,1)}
#mogg-veil .mv svg{width:26px;height:26px;margin-bottom:2px;color:var(--mg-acc)}
#mogg-veil .mv small{font-weight:500;font-size:12px;color:#a9adba}
#mogg-selfnote{position:absolute;inset:0;z-index:4;display:none;align-items:center;justify-content:center;pointer-events:none;color:#8f93a1;font:500 13px "Segoe UI",system-ui,sans-serif}
#mogg-partner-card{position:fixed;inset:0;z-index:42;display:none;color:#eef0f5;font:500 13px/1.35 "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;pointer-events:none;user-select:text}
#mogg-partner-card.mpc-docked{position:relative;inset:auto;z-index:5;display:flex;pointer-events:auto;box-sizing:border-box;flex:0 0 185px;width:100%;height:185px;margin:6px 0}
#roulette.vertical .roulette-box .chat-container > #mogg-partner-card.mpc-docked{flex:0 0 clamp(220px,21vw,300px)!important;width:clamp(220px,21vw,300px)!important;height:100%!important;margin:0 calc(100vh / 768 * 10) 0 0!important;padding:calc(100vh / 768 * 10) 0 0 0!important}
#roulette:not(.vertical) .chat-container:has(> #mogg-partner-card.mpc-docked){display:flex!important;flex-direction:column!important;align-items:stretch!important}
#roulette:not(.vertical) .chat-container:has(> #mogg-partner-card.mpc-docked) > .buttons{flex:0 0 70px!important;height:70px!important}
#roulette:not(.vertical) .chat-container:has(> #mogg-partner-card.mpc-docked) > .chat{flex:1 1 0%!important;height:auto!important;min-height:0!important}
#roulette.vertical .roulette-box .chat-container:has(> #mogg-partner-card.mpc-docked){display:flex!important;flex-direction:row!important;align-items:stretch!important;justify-content:stretch!important}
#roulette.vertical .roulette-box .chat-container:has(> #mogg-partner-card.mpc-docked) > .buttons{flex:0 0 40%!important;min-width:300px!important;width:40%!important;max-width:46%!important}
#roulette.vertical .roulette-box .chat-container:has(> #mogg-partner-card.mpc-docked) > .chat{flex:1 1 0%!important;min-width:180px!important;width:auto!important}
#mogg-partner-card .mpc-info,#mogg-partner-card .mpc-map,#mogg-partner-card .mpc-panel,#mogg-partner-card .mpc-bar{position:fixed;background:rgba(15,16,21,.92);border:1px solid rgba(var(--mg-acc-rgb),.32);border-radius:12px;box-shadow:0 14px 36px rgba(0,0,0,.58),0 0 24px rgba(var(--mg-acc-rgb),.12),inset 0 1px 0 rgba(255,255,255,.07);backdrop-filter:blur(12px);pointer-events:auto;transition:border-color .18s ease,box-shadow .18s ease}
#mogg-partner-card.mpc-docked .mpc-panel{position:relative;left:auto!important;top:auto!important;width:100%;height:100%;max-width:none;border-radius:6px;box-shadow:none;backdrop-filter:none;border:1px solid var(--mg-line,#2b2b35);background:var(--mg-bg1,#141419)}
#mogg-partner-card.mpc-docked .mpc-panel:hover{border-color:rgba(var(--mg-acc-rgb),.45)}
#mogg-partner-card.mpc-docked .mpc-phead{cursor:default;background:rgba(255,255,255,.025);padding:4px 8px}
#mogg-partner-card .mpc-info:hover,#mogg-partner-card .mpc-map:hover,#mogg-partner-card .mpc-panel:hover,#mogg-partner-card .mpc-bar:hover{border-color:rgba(var(--mg-acc-rgb),.52)}
#mogg-partner-card.mpc-enter .mpc-info,#mogg-partner-card.mpc-enter .mpc-map,#mogg-partner-card.mpc-enter .mpc-panel,#mogg-partner-card.mpc-enter .mpc-bar{animation:moggCardIn .26s cubic-bezier(.16,1,.3,1) both}
#mogg-partner-card.mpc-enter .mpc-map{animation-delay:.04s}
#mogg-partner-card.mpc-leave .mpc-info,#mogg-partner-card.mpc-leave .mpc-map,#mogg-partner-card.mpc-leave .mpc-panel,#mogg-partner-card.mpc-leave .mpc-bar{animation:moggCardOut .16s ease-in forwards}
#remote-video-wrapper.mogg-skip::after{content:"";position:absolute;left:0;right:0;top:0;height:2px;z-index:45;pointer-events:none;background:linear-gradient(90deg,transparent,var(--mg-acc),#fff,var(--mg-acc),transparent);background-size:200% 100%;box-shadow:0 0 12px rgba(var(--mg-acc-rgb),.85);animation:moggSkipBar .9s ease-in-out infinite}
#remote-video-wrapper.mogg-skip #remote-video{opacity:.45!important;filter:blur(14px) saturate(.7)!important;transform:scale(1.03)!important}
#remote-video-wrapper.mogg-join #remote-video{animation:moggJoinIn .32s cubic-bezier(.16,1,.3,1)}
@keyframes moggFadeIn{from{opacity:0}}
@keyframes moggPopIn{from{opacity:0;transform:translateY(8px) scale(.94)}}
@keyframes moggCardIn{from{opacity:0;transform:translateY(12px) scale(.96)}}
@keyframes moggCardOut{to{opacity:0;transform:translateY(8px) scale(.97)}}
@keyframes moggSkipBar{0%{background-position:200% 0}100%{background-position:-200% 0}}
@keyframes moggJoinIn{from{opacity:.5;filter:blur(8px);transform:scale(1.02)}}
#mogg-partner-card .mpc-info{min-width:240px;max-width:320px;padding:10px 12px;display:flex;flex-direction:column;gap:6px}
#mogg-partner-card .mpc-loc{display:flex;align-items:center;gap:7px;color:var(--mg-acc);font-weight:700;font-size:14px;cursor:grab;user-select:none}
#mogg-partner-card .mpc-loc:active,#mogg-partner-card .mpc-map:active{cursor:grabbing}
#mogg-partner-card .mpc-loc b{color:#fff;font-weight:700}
#mogg-partner-card .mpc-row{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:#c9ccd6}
#mogg-partner-card .mpc-row .k{color:#8c90a0;text-transform:uppercase;letter-spacing:.04em;font-weight:600;font-size:11px}
#mogg-partner-card .mpc-row .v{color:#eef0f5;text-align:right;max-width:70%;overflow-wrap:anywhere}
#mogg-partner-card .mpc-ip{margin-top:4px;padding:6px 8px;border-radius:7px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);display:flex;align-items:center;justify-content:space-between;gap:8px;font:600 12px/1.2 ui-monospace,Consolas,"Cascadia Mono",monospace;color:#fff}
#mogg-partner-card .mpc-ip .t{margin-left:6px;padding:1px 6px;border-radius:999px;background:rgba(var(--mg-acc-rgb),.18);color:var(--mg-acc);font-size:10px;text-transform:uppercase;letter-spacing:.05em}
#mogg-partner-card .mpc-copy{flex:none;padding:2px 7px;border-radius:5px;border:1px solid rgba(255,255,255,.14);background:rgba(0,0,0,.35);color:#cfd2dc;font:600 10px/1.3 "Segoe UI",system-ui,sans-serif;cursor:pointer}
#mogg-partner-card .mpc-copy:hover{border-color:rgba(var(--mg-acc-rgb),.65);color:#fff}
#mogg-partner-card .mpc-map{width:260px;height:160px;min-height:160px;max-width:40vw;overflow:hidden;display:block;color:#8c90a0;font-size:12px;cursor:grab;user-select:none}
#mogg-partner-card .mpc-map canvas{display:block;width:100%;height:100%;pointer-events:none}
#mogg-partner-card .mpc-cap{position:absolute;left:8px;bottom:6px;padding:2px 8px;border-radius:6px;background:rgba(11,11,15,.75);color:#fff;font-size:11px;font-weight:600;letter-spacing:.02em;pointer-events:none}
#mogg-partner-card .mpc-hud{position:absolute;left:7px;top:7px;display:flex;align-items:center;gap:4px;opacity:.45;transition:opacity .15s;pointer-events:auto}
#mogg-partner-card .mpc-map:hover .mpc-hud,#mogg-partner-card .mpc-hud.on{opacity:1}
#mogg-partner-card .mpc-pill{padding:2px 7px;border-radius:6px;border:1px solid rgba(255,255,255,.14);background:rgba(11,11,15,.78);color:#d7d8e0;font:600 10px/1.3 "Segoe UI",system-ui,sans-serif;cursor:pointer}
#mogg-partner-card .mpc-pill:hover{border-color:rgba(var(--mg-acc-rgb),.7);color:#fff}
#mogg-partner-card .mpc-pill.on{border-color:var(--mg-acc);background:rgba(var(--mg-acc-rgb),.24);color:#fff}
#mogg-partner-card .mpc-z{padding:2px 6px;border-radius:6px;background:rgba(11,11,15,.72);color:#b6b8c4;font:600 10px/1.3 ui-monospace,Consolas,monospace;pointer-events:none}
#mogg-partner-card .mpc-src{position:absolute;right:8px;bottom:6px;padding:2px 7px;border-radius:6px;border:1px solid rgba(255,255,255,.14);background:rgba(11,11,15,.78);color:#d7d8e0;font:600 10px/1.3 "Segoe UI",system-ui,sans-serif;cursor:pointer;pointer-events:auto}
#mogg-partner-card .mpc-src:hover{border-color:rgba(var(--mg-acc-rgb),.7);color:#fff}
#mogg-partner-card .mpc-headtools{margin-left:auto;display:flex;align-items:center;gap:4px}
#mogg-partner-card .mpc-mini{padding:1px 6px;border-radius:5px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:#b8bccb;font:600 10px/1.3 "Segoe UI",system-ui,sans-serif;cursor:pointer}
#mogg-partner-card .mpc-mini:hover{border-color:rgba(var(--mg-acc-rgb),.65);color:#fff}
#mogg-partner-card .mpc-mini.on{border-color:var(--mg-acc);background:rgba(var(--mg-acc-rgb),.22);color:#fff}
#mogg-partner-card .mpc-chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:2px}
#mogg-partner-card .mpc-panel{width:308px;max-width:44vw;overflow:hidden;display:flex;flex-direction:column}
#mogg-partner-card .mpc-phead{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 8px;border-bottom:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.04);cursor:grab;user-select:none;flex:none}
#mogg-partner-card .mpc-phead:active,#mogg-partner-card .mpc-bar:active{cursor:grabbing}
#mogg-partner-card .mpc-ptitle{display:flex;align-items:center;gap:5px;min-width:0;font-weight:700;font-size:12px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mogg-partner-card .mpc-pbody{padding:8px 10px;display:flex;flex-direction:column;gap:5px;flex:1;min-height:132px;max-height:240px;overflow-y:auto}
#mogg-partner-card.mpc-docked .mpc-pbody{max-height:none;min-height:0}
#mogg-partner-card .mpc-pbody.map-mode{padding:0;overflow:hidden;height:168px}
#mogg-partner-card.mpc-docked .mpc-pbody.map-mode{height:auto}
#mogg-partner-card .mpc-pbody.map-mode .mpc-map{position:relative;left:auto;top:auto;width:100%;height:100%;min-height:120px;max-width:none;border:none;border-radius:0;box-shadow:none;background:none}
#mogg-partner-card .mpc-wait{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:#7e8394;font-size:12px;text-align:center;padding:12px;background:radial-gradient(circle at 50% 45%,rgba(var(--mg-acc-rgb),.08),transparent 70%)}
#mogg-partner-card .mpc-wait svg{opacity:.65;color:var(--mg-acc)}
#mogg-partner-card .mpc-ptabs{display:flex;border-top:1px solid rgba(255,255,255,.09);background:#0f1014;flex:none}
#mogg-partner-card .mpc-ptab{flex:1;padding:6px 4px;border:none;background:none;color:#8e92a3;font:600 12px/1.2 "Segoe UI",system-ui,sans-serif;cursor:pointer;transition:color .14s,background .14s}
#mogg-partner-card .mpc-ptab:hover{color:#fff;background:rgba(255,255,255,.04)}
#mogg-partner-card .mpc-ptab.on{color:#fff;background:rgba(var(--mg-acc-rgb),.2);box-shadow:inset 0 2px 0 var(--mg-acc)}
#mogg-partner-card .mpc-cands{display:flex;flex-direction:column;gap:4px}
#mogg-partner-card .mpc-cand{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 7px;border-radius:7px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.03);color:#d7d9e3;font:600 11px/1.25 ui-monospace,Consolas,monospace;cursor:pointer;text-align:left}
#mogg-partner-card .mpc-cand:hover{border-color:rgba(var(--mg-acc-rgb),.55);color:#fff}
#mogg-partner-card .mpc-cand.on{border-color:var(--mg-acc);background:rgba(var(--mg-acc-rgb),.18);color:#fff}
#mogg-partner-card .mpc-bar{padding:6px 10px;border-radius:999px;display:flex;align-items:center;gap:8px;max-width:80vw;cursor:grab;user-select:none;font-size:12px}
#mogg-partner-card .mpc-bar b{color:#fff;font-weight:700;white-space:nowrap}
#mogg-partner-card .mpc-bar .mono{font:600 12px/1 ui-monospace,Consolas,monospace;color:var(--mg-acc)}
#mogg-partner-card .mpc-bar .dim{color:#9ca0b0;max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mogg-partner-card .mpc-bdg{display:inline-block;padding:1px 6px;border-radius:999px;font:700 10px/1.3 "Segoe UI",system-ui,sans-serif;text-transform:uppercase;letter-spacing:.04em;background:rgba(52,211,153,.14);color:#34d399;border:1px solid rgba(52,211,153,.32)}
#mogg-partner-card .mpc-bdg.warn{background:rgba(251,146,60,.16);color:#fb923c;border-color:rgba(251,146,60,.4)}
#mogg-partner-card .mpc-bdg.vpn{background:rgba(255,92,122,.16);color:#ff6b81;border-color:rgba(255,92,122,.42)}
#mogg-partner-card .mpc-bdg.mob{background:rgba(56,189,248,.16);color:#38bdf8;border-color:rgba(56,189,248,.38)}
.camera-access-dummy{display:none!important}
#media-devices:has([data-mogg-sel]):not(.busy){visibility:visible!important}
#roulette .media-devices [data-mogg-sel=audio] .media-select__list-item:before{background-position:0 -36px!important;margin-right:4px!important}
`;

  // Dark Mode
  const DARK = `
:root{color-scheme:dark;--mg-bg0:#0c0c10;--mg-bg1:#141419;--mg-bg2:#1c1c23;--mg-bg3:#26262f;--mg-line:#2b2b35;--mg-text:#e8e8ef;--mg-dim:#a1a3b2}
html,body,#app{background-color:var(--mg-bg0)!important}
#roulette,#roulette.vertical,#roulette .video-container,#roulette .chat-container{background:var(--mg-bg0)!important}
#roulette .video-container__local-video{background:#07070a!important}
.chat,.chat .chat__body,.chat .chat__textfield .chat__textarea-container{background:var(--mg-bg1)!important;border-color:var(--mg-line)!important}
#chat-text{color:var(--mg-text)!important;background:transparent!important;caret-color:var(--mg-acc)}
#chat-text::placeholder{color:var(--mg-dim)!important;opacity:1}
.emoji-button i{filter:invert(1) opacity(.65)}
.chat .chat__body .chat__messages .message{filter:none!important}
.chat .chat__body .chat__messages .message .message-bubble{background:var(--mg-bg2)!important}
.chat .chat__body .chat__messages .message .message-bubble:after{border-top-color:var(--mg-bg2)!important}
.chat .chat__body .chat__messages .message.system{color:#cdd0da!important}
.chat .chat__body .chat__messages .message.in{color:#ff9d7e!important}
.chat .chat__body .chat__messages .message.out{color:#62d6a6!important}
.chat .chat__body .chat__messages a{color:var(--mg-acc)!important}
.chat .chat__body .chat__messages::-webkit-scrollbar-thumb{background:rgba(255,255,255,.14)!important}
.btn-gray>.btn__bg,.btn-gray>.btn__bg:before{background:var(--mg-bg2)!important;color:var(--mg-text)!important;border-color:var(--mg-line)!important;text-shadow:none!important}
.btn-gray:hover>.btn__bg{background:var(--mg-bg3)!important}
.btn-gray:after{background:#050507!important}
.btn-gray:before{background:rgba(255,255,255,.03)!important}
.country-filter-popup,.gender-selector .gender-selector__popup,.language-selector__popup,.select-wrapper,.select-wrapper .select-options{background:var(--mg-bg1)!important;color:var(--mg-text)!important;box-shadow:0 14px 36px rgba(0,0,0,.6),0 0 0 1px var(--mg-line)!important}
.country-filter-popup__country,.gender-selector__popup-item,.language-selector__popup-item{color:var(--mg-text)!important}
.country-filter-popup__country:not(.selected):hover,.gender-selector__popup-item:not(.selected):hover,.language-selector__popup-item:not(.selected):hover{background:var(--mg-bg3)!important}
.toggle,.popup.settings-popup .toggle{background-color:var(--mg-bg3)!important}
#roulette .resizer__icon,#roulette .resizer__icon:before,#roulette .resizer__icon:after{background:var(--mg-bg3)!important}
#roulette .video-container__local-video .media-devices .media-select .media-select__list .media-select__list-item:hover{background:var(--mg-bg3)!important}
#overlay .popup{background-color:var(--mg-bg1)!important;color:var(--mg-text)!important;box-shadow:0 24px 64px rgba(0,0,0,.6),0 0 0 1px var(--mg-line)!important}
#overlay .popup.login-popup{background:transparent!important}
.popup.login-popup .login-popup__content .login-popup__item.right{background:var(--mg-bg1)!important}
.popup .disclaimer,.popup .agreement,.popup .video-warning__text,.popup .disconnection-popup__message,.popup .popup-header{color:var(--mg-dim)!important}
.popup .agreement a,.popup .disclaimer a{color:var(--mg-acc)!important}
.safety-reminder-popup,.link-account-popup,.complete-profile-popup,.complete-profile-popup__header,.complete-profile-popup__content-block,.under-age-popup{background-color:var(--mg-bg1)!important;color:var(--mg-text)!important}
.snackbar.success,.snackbar.error{background-color:var(--mg-bg2)!important;color:var(--mg-text)!important}
#page-wrap,#page-wrap header,#page-wrap main,#page-wrap footer{background:var(--mg-bg0)!important;color:var(--mg-text)!important}
#page-wrap h1,#page-wrap h2,#page-wrap h3,#page-wrap h4,#page-wrap p,#page-wrap li,#page-wrap span{color:inherit!important}
#page-wrap a{color:var(--mg-acc)!important}
`;

  // Akzentfarbe auf ome.tvs Haupt-Buttons (Start/Weiter)
  const TINT = `
.btn-main>.btn__bg{background-color:var(--mg-acc)!important;border-color:var(--mg-acc)!important;text-shadow:none!important}
.btn-main:after{background:color-mix(in srgb,var(--mg-acc),#000 25%)!important}
::selection{background:rgba(var(--mg-acc-rgb),.4)}
`;

  // Clean-Modus: nur die Chat-App, ohne Landingpage
  const CLEAN = `
#page-wrap{display:none!important}
html,body{overflow:hidden!important}
`;

  const TIMESTAMPS = `
.chat__messages .message[data-mogg-ts]::after{content:attr(data-mogg-ts);position:absolute;bottom:3px;font:500 10px/1 "Segoe UI",system-ui,sans-serif;color:#8a8d9a;pointer-events:none}
.chat__messages .message.in[data-mogg-ts]::after,.chat__messages .message.system[data-mogg-ts]::after{right:12px}
.chat__messages .message.out[data-mogg-ts]::after{left:12px}
`;

  // Streamer-Modus
  const HIDE_LOCATION = `
.chat__messages .flag{visibility:hidden!important}
.chat__messages .message.system:has(.flag) .message-bubble{filter:blur(6px);transition:filter .15s}
.chat__messages .message.system:has(.flag) .message-bubble:hover{filter:none}
.country-filter__button .flag{filter:blur(5px)!important}
`;
  const BLUR_CHAT = `
.chat__messages .message.in .message-bubble{filter:blur(6px);transition:filter .15s}
.chat__messages .message.in .message-bubble:hover{filter:none}
`;
  const HIDE_SELF = `
#local-video{opacity:0!important}
#mogg-selfnote{display:flex!important}
`;
  const VEIL = `
#remote-video-wrapper{overflow:hidden!important}
#mogg-veil{display:flex!important}
`;

  function siteCss() {
    let css = `:root{--mg-acc:${S.accent};--mg-acc-rgb:${rgb(S.accent)}}` + BASE;
    if (S.dark) css += DARK;
    if (S.tint) css += TINT;
    if (S.compact) css += CLEAN;
    if (S.hideLikes) css += '#roulette .remote-video__likes{display:none!important}';
    if (S.hideBadges) css += '#roulette .caption__buttons{display:none!important}';
    if (S.hideOnline) css += '#roulette .online{visibility:hidden!important}';
    if (S.hideSiteLogo) css += '#roulette .caption__logo,#roulette .remote-video__watermark{visibility:hidden!important}';
    if (S.chatScale !== 100) {
      const k = clamp(S.chatScale, 80, 150) / 100;
      css += `.chat .chat__body .chat__messages,.chat .chat__body .chat__messages .message .message-bubble{font-size:${16 * k}px!important;line-height:${20 * k}px!important}`;
    }
    if (S.timestamps) css += TIMESTAMPS;
    // Partner-Video: Filter, Spiegeln, Verdecken
    const filter = [];
    const tf = [];
    if (S.bright !== 100) filter.push(`brightness(${S.bright / 100})`);
    if (S.contrast !== 100) filter.push(`contrast(${S.contrast / 100})`);
    if (S.sat !== 100) filter.push(`saturate(${S.sat / 100})`);
    if (S.mirrorPartner) tf.push('scaleX(-1)');
    if (ui.veiled) {
      filter.push(`blur(${clamp(S.veilBlur, 10, 80)}px)`, 'saturate(.6)');
      tf.push('scale(1.15)');
      css += VEIL;
    }
    if (filter.length) css += `#remote-video,#remote-video-wrapper .remote-video__preview{filter:${filter.join(' ')}!important}`;
    if (tf.length) css += `#remote-video{transform:${tf.join(' ')}!important}`;
    if (ui.veiled) css += '#remote-video-wrapper .remote-video__preview{transform:scale(1.15)!important}';
    if (S.fit === 'cover' || S.fit === 'contain') css += `#remote-video{object-fit:${S.fit}!important}`;
    if (!S.mirrorSelf) css += '#local-video{transform:none!important}';
    if (S.hideSelf) css += HIDE_SELF;
    if (S.streamer && S.hideLocation) css += HIDE_LOCATION;
    if (S.streamer && S.blurChat) css += BLUR_CHAT;
    if (!S.clickReveal) css += '#mogg-veil{pointer-events:none!important}';
    if (S.anim) css += '#remote-video,#remote-video-wrapper .remote-video__preview{transition:filter .26s cubic-bezier(.16,1,.3,1),transform .26s cubic-bezier(.16,1,.3,1),opacity .22s ease}';
    else css += '#mogg-veil,#mogg-veil .mv,#mogg-partner-card .mpc-info,#mogg-partner-card .mpc-map,#mogg-partner-card .mpc-panel,#mogg-partner-card .mpc-bar,#remote-video-wrapper.mogg-join #remote-video{animation:none!important}';
    return css;
  }

  // Ein eigenes Stylesheet, das sofort beim Seitenstart greift → kein weißes Aufblitzen.
  const sheet = new CSSStyleSheet();
  function render() {
    sheet.replaceSync(siteCss());
    if (!document.adoptedStyleSheets.includes(sheet)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  }

  // ── Partner verdecken (Streamer-Schutz) ─────────────────────────────────
  function setVeil(on, opts) {
    opts = opts || {};
    on = !!on;
    clearTimeout(ui.revealTimer);
    if (ui.veiled === on) return;
    ui.veiled = on;
    ui.autoVeiled = on && !!opts.auto;
    render();
    applyPartnerAudio();
    renderWidgets();
    syncMenu();
    if (!opts.quiet) toast(on ? 'partner <b>hidden</b>' : 'partner <b>revealed</b>');
  }
  function autoVeil() {
    if (S.streamer && S.autoVeil) setVeil(true, { quiet: true, auto: true });
  }

  function pulseSkipAnim(on) {
    if (!S.anim) return;
    const rw = document.getElementById('remote-video-wrapper');
    if (!rw) return;
    rw.classList.remove('mogg-join');
    rw.classList.toggle('mogg-skip', !!on);
  }
  function pulseJoinAnim() {
    if (!S.anim) return;
    const rw = document.getElementById('remote-video-wrapper');
    if (!rw) return;
    rw.classList.remove('mogg-skip', 'mogg-join');
    void rw.offsetWidth;
    rw.classList.add('mogg-join');
    setTimeout(() => rw.classList.remove('mogg-join'), 360);
  }

  // Partner-Wechsel am Klassenwechsel von #remote-video-wrapper erkennen.
  let watched = null;
  let prevCls = '';
  let partnerSeq = 0;
  const partnerObserver = new MutationObserver(() => {
    if (!watched) return;
    const c = watched.className;
    const rising = (s) => c.includes('--' + s) && !prevCls.includes('--' + s);
    if (rising('searching')) { partnerSeq++; retirePcs(); livePartner = null; liveMap.seq = 0; pulseSkipAnim(true); autoVeil(); stats.chatStart = 0; histStop(); if (S.ipStyle === 'panel') renderPartnerCard(null, null, null); else hidePartnerCard(); }
    if (rising('connected')) { pulseSkipAnim(false); pulseJoinAnim(); onPartnerConnected(); }
    if (rising('stopped')) { partnerSeq++; retirePcs(); livePartner = null; liveMap.seq = 0; pulseSkipAnim(false); stats.chatStart = 0; histStop(); if (S.ipStyle === 'panel') renderPartnerCard(null, null, null); else hidePartnerCard(); }
    prevCls = c;
  });
  // ── Partner-Karte (IP, Geo, Mini-Karte) ────────────────────────────────
  // Overlay unten links im Partner-Video: Stadt/Region, ISP, Domain, Land + Mini-Karte mit Marker.
  // Geo kommt live von ipwho.is / ip-api.com über den Host. Karte rendert der Host aus OSM/Carto-Kacheln.
  const geoCache = new Map();
  const geoResolvers = new Map();
  let selfGeo = null;

  function calcDistKm(lat1, lon1, lat2, lon2) {
    if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return null;
    const rad = Math.PI / 180;
    const dLat = (lat2 - lat1) * rad;
    const dLon = (lon2 - lon1) * rad;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  function fmtDist(km) {
    if (km == null || !isFinite(km)) return '';
    if (km < 1) return '< 1 km';
    if (km < 10) return km.toFixed(1) + ' km';
    return Math.round(km) + ' km';
  }
  const VPN_DC_RE = /(\bvpn\b|mullvad|nordvpn|expressvpn|proton|surfshark|cyberghost|private internet|windscribe|tailscale|wireguard|cloudflare|warp|hetzner|ovh|digitalocean|linode|vultr|contabo|aws|amazon|google llc|azure|oracle|datacamp|scaleway|leaseweb|choopa|m247|datacenter|hosting|\bvps\b|\bproxy\b|\btor\b)/i;
  function netBadgeInfo(g, type) {
    if (type === 'relay') return { label: 'TURN relay', cls: 'warn' };
    if (!g) return null;
    if (g.proxy) return { label: 'VPN / Proxy', cls: 'vpn' };
    const ispText = (g.isp || '') + ' ' + (g.domain || '');
    if (g.hosting || VPN_DC_RE.test(ispText)) return { label: 'VPN / DC', cls: 'vpn' };
    if (g.mobile) return { label: 'Mobile', cls: 'mob' };
    return { label: 'Residential', cls: '' };
  }

  function toGeoInfo(j, ip) {
    if (!j || j.success === false) return null;
    return {
      ip: j.ip || ip,
      provider: j.provider || '',
      city: j.city || '',
      region: j.region || '',
      country: j.country || '',
      code: (j.country_code || '').toUpperCase(),
      flag: (j.flag && j.flag.emoji) || '',
      lat: typeof j.latitude === 'number' ? j.latitude : null,
      lon: typeof j.longitude === 'number' ? j.longitude : null,
      isp: (j.connection && (j.connection.isp || j.connection.org)) || '',
      domain: (j.connection && j.connection.domain) || '',
      tz: (j.timezone && (j.timezone.id || j.timezone.abbr)) || '',
      proxy: !!j.proxy,
      hosting: !!j.hosting,
      mobile: !!j.mobile,
    };
  }

  const IP_PROVIDERS = [
    ['auto', 'auto (multi · fallback)'],
    ['ipapi', 'ip-api.com (city · isp)'],
    ['ipwho', 'ipwho.is (detailed · flag)'],
    ['ipinfo', 'ipinfo.io (asn · fast)'],
  ];
  const IP_STYLES = [
    ['cards', 'cards + map (floating)'],
    ['panel', 'compact panel (tabs)'],
    ['bar', 'mini bar (1 line)'],
    ['toast', 'toast only'],
  ];
  const IP_MODES = [
    ['best', 'best (srflx > prflx > relay)'],
    ['ipv4', 'prefer ipv4'],
    ['ipv6', 'prefer ipv6'],
    ['direct', 'direct only (skip turn)'],
  ];

  // Lookup läuft über den Host – ome.tv blockiert den direkten fetch per CSP, und ipwho.is-Treffer bei IPv6
  // sind vom Browserkontext aus unzuverlässig. Der Host nutzt denselben Dienst, nur ohne Browser-Einschränkungen.
  function lookupGeo(ip, provider) {
    if (!ip) return Promise.resolve(null);
    const prov = /^(auto|ipapi|ipwho|ipinfo)$/.test(provider || '') ? provider : S.ipProvider;
    const key = ip + '|' + prov;
    if (geoCache.has(key)) return Promise.resolve(geoCache.get(key));
    const prev = geoResolvers.get(key);
    if (prev) return prev.promise;
    const entry = {};
    entry.promise = new Promise((resolve) => {
      entry.resolve = (data) => {
        const info = toGeoInfo(data, ip);
        if (info) geoCache.set(key, info);
        geoResolvers.delete(key);
        resolve(info);
      };
      entry.timeout = setTimeout(() => entry.resolve(null), 12000);
    });
    geoResolvers.set(key, entry);
    if (bridge) send({ cmd: 'iplookup', ip, provider: prov });
    else entry.resolve(null);
    return entry.promise;
  }

  const MAP_STYLES = [
    ['hybrid', 'satellite · esri'],
    ['voyager', 'carto · pastel'],
    ['topo', 'google green · topo'],
    ['osm', 'trees & parks · osm'],
    ['opentopo', 'nature · opentopo'],
    ['street', 'apple street · esri'],
    ['dark', 'dark · esri'],
  ];
  const mapStyleName = (id) => { const f = MAP_STYLES.find((x) => x[0] === id); return f ? f[1] : 'satellite · esri'; };
  const MAP_DEF_ZOOM = 17;
  const tileCache = new Map();
  const tileWaiters = new Map();
  const activeMapViews = new Set();
  let livePartner = null;
  let liveMap = { seq: 0, vlat: 0, vlon: 0, curLat: 0, curLon: 0, plat: 0, plon: 0, zoom: MAP_DEF_ZOOM, curZoom: MAP_DEF_ZOOM, panMode: false, dragging: false, raf: 0, canvas: null, hudEl: null };
  const histMapViews = new Map();

  function latLonToWorldPx(lat, lon, zoom) {
    const n = Math.pow(2, zoom) * 256;
    const clat = clamp(lat, -85.05112878, 85.05112878);
    const clon = ((lon + 180) % 360 + 360) % 360 - 180;
    const x = ((clon + 180) / 360) * n;
    const rad = clat * Math.PI / 180;
    const y = (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2 * n;
    return { x, y, n };
  }

  function worldPxToLatLon(px, py, zoom) {
    const n = Math.pow(2, zoom) * 256;
    const lon = (((px / n) * 360 - 180 + 540) % 360) - 180;
    const yNorm = clamp(py / n, 0.0001, 0.9999);
    const rad = Math.PI * (1 - 2 * yNorm);
    const lat = clamp(Math.atan(Math.sinh(rad)) * 180 / Math.PI, -85.05, 85.05);
    return { lat, lon };
  }

  function redrawAllMaps() {
    for (const st of activeMapViews) scheduleMapDraw(st);
  }

  function getTileEntry(style, z, tx, ty) {
    const n = 1 << z;
    if (ty < 0 || ty >= n) return null;
    const wx = ((tx % n) + n) % n;
    const key = style + ':' + z + ':' + wx + ':' + ty;
    let ent = tileCache.get(key);
    if (ent) return ent;
    ent = { img: null, loaded: false, loading: true };
    if (tileCache.size >= 400) {
      const oldest = tileCache.keys().next().value;
      tileCache.delete(oldest);
    }
    tileCache.set(key, ent);
    if (bridge) {
      tileWaiters.set(key, ent);
      send({ cmd: 'tilelookup', key, style, z, x: wx, y: ty });
    } else {
      ent.loading = false;
    }
    return ent;
  }

  function resolveTile(key, dataUri) {
    const ent = tileWaiters.get(key);
    tileWaiters.delete(key);
    if (!ent) return;
    if (typeof dataUri === 'string' && dataUri.startsWith('data:image/')) {
      const img = new Image();
      img.onload = () => { ent.img = img; ent.loaded = true; ent.loading = false; redrawAllMaps(); };
      img.onerror = () => { ent.loading = false; };
      img.src = dataUri;
    } else {
      ent.loading = false;
    }
  }

  function drawTileFallback(ctx, style, z, tx, ty, dx, dy, size) {
    const n = 1 << z;
    const wx = ((tx % n) + n) % n;
    for (let pz = z - 1; pz >= Math.max(3, z - 4); pz--) {
      const div = 1 << (z - pz);
      const ptx = Math.floor(wx / div);
      const pty = Math.floor(ty / div);
      const pkey = style + ':' + pz + ':' + ptx + ':' + pty;
      const p = tileCache.get(pkey);
      if (p && p.loaded && p.img) {
        const sub = 256 / div;
        const sx = (wx % div) * sub;
        const sy = (ty % div) * sub;
        ctx.drawImage(p.img, sx, sy, sub, sub, dx, dy, size, size);
        return true;
      }
    }
    return false;
  }

  function updateMapHud(st) {
    const box = st.canvas && st.canvas.parentNode;
    if (!box) return;
    const moved = Math.abs(st.zoom - MAP_DEF_ZOOM) > 0.05 || Math.abs(st.vlat - st.plat) > 1e-4 || Math.abs(st.vlon - st.plon) > 1e-4;
    const zEl = box.querySelector('.mpc-z, .hmap-z');
    if (zEl) zEl.textContent = 'z' + Math.round(st.zoom);
    const hud = box.querySelector('.mpc-hud, .hmap-hud');
    if (hud) hud.classList.toggle('on', moved || !!st.panMode);
    const rst = box.querySelector('[data-mpc-reset], [data-hmap-reset]');
    if (rst) rst.classList.toggle('hidden', !moved);
  }

  function drawMapFrame(st) {
    st.raf = 0;
    const cv = st.canvas;
    if (!cv || !cv.isConnected) { activeMapViews.delete(st); return; }
    activeMapViews.add(st);
    const w = cv.clientWidth || 260;
    const h = cv.clientHeight || 160;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const bw = Math.round(w * dpr);
    const bh = Math.round(h * dpr);
    if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }

    let anim = false;
    if (!st.dragging) {
      const dz = st.zoom - st.curZoom;
      const dla = st.vlat - st.curLat;
      const dlo = st.vlon - st.curLon;
      if (Math.abs(dz) > 0.004 || Math.abs(dla) > 1e-5 || Math.abs(dlo) > 1e-5) {
        st.curZoom += dz * 0.28;
        st.curLat += dla * 0.28;
        st.curLon += dlo * 0.28;
        anim = true;
      } else {
        st.curZoom = st.zoom;
        st.curLat = st.vlat;
        st.curLon = st.vlon;
      }
    } else {
      st.curZoom = st.zoom;
      st.curLat = st.vlat;
      st.curLon = st.vlon;
    }

    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = S.mapStyle === 'dark' || S.mapStyle === 'hybrid' ? '#12141b' : '#e8ece6';
    ctx.fillRect(0, 0, w, h);

    const iz = clamp(Math.round(st.curZoom), 3, 17);
    const scale = Math.pow(2, st.curZoom - iz);
    const tileDraw = 256 * scale;
    const center = latLonToWorldPx(st.curLat, st.curLon, iz);
    const vx0 = center.x - w / (2 * scale);
    const vy0 = center.y - h / (2 * scale);
    const txMin = Math.floor(vx0 / 256);
    const txMax = Math.floor((vx0 + w / scale) / 256);
    const tyMin = Math.max(0, Math.floor(vy0 / 256));
    const tyMax = Math.min((1 << iz) - 1, Math.floor((vy0 + h / scale) / 256));

    for (let ty = tyMin; ty <= tyMax; ty++) {
      for (let tx = txMin; tx <= txMax; tx++) {
        const dx = (tx * 256 - vx0) * scale;
        const dy = (ty * 256 - vy0) * scale;
        const ent = getTileEntry(S.mapStyle, iz, tx, ty);
        if (ent && ent.loaded && ent.img) {
          ctx.drawImage(ent.img, dx, dy, tileDraw + 0.6, tileDraw + 0.6);
        } else {
          drawTileFallback(ctx, S.mapStyle, iz, tx, ty, dx, dy, tileDraw + 0.6);
        }
      }
    }

    // Google/Apple-Puck an echter Pin-Position
    const pin = latLonToWorldPx(st.plat, st.plon, st.curZoom);
    const vcur = latLonToWorldPx(st.curLat, st.curLon, st.curZoom);
    let dpx = pin.x - vcur.x;
    if (dpx > vcur.n / 2) dpx -= vcur.n;
    if (dpx < -vcur.n / 2) dpx += vcur.n;
    const px = w / 2 + dpx;
    const py = h / 2 + (pin.y - vcur.y);
    if (px >= -40 && px <= w + 40 && py >= -40 && py <= h + 40) {
      const acc = S.accent || '#0a84ff';
      const accRgb = rgb(acc);
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, 22, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${accRgb},0.18)`;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = `rgba(${accRgb},0.5)`;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(px, py + 1.5, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(px, py, 5.6, 0, Math.PI * 2);
      ctx.fillStyle = acc;
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(px, py - 2.1, 2.8, 1.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ctx.fill();
      ctx.restore();
    }

    updateMapHud(st);
    if (anim) st.raf = requestAnimationFrame(() => drawMapFrame(st));
  }

  function scheduleMapDraw(st) {
    if (!st || !st.canvas) return;
    if (!st.raf) st.raf = requestAnimationFrame(() => drawMapFrame(st));
  }

  function zoomMapAt(st, box, deltaY, clientX, clientY) {
    const r = box.getBoundingClientRect();
    const mx = clientX - r.left;
    const my = clientY - r.top;
    const step = clamp(-deltaY * 0.004, -0.85, 0.85);
    const nz = clamp(st.zoom + step, 3, 17);
    if (Math.abs(nz - st.zoom) < 1e-4) return;
    const before = latLonToWorldPx(st.vlat, st.vlon, st.zoom);
    const anchorX = before.x + (mx - r.width / 2);
    const anchorY = before.y + (my - r.height / 2);
    const scale = Math.pow(2, nz - st.zoom);
    const nextCx = anchorX * scale - (mx - r.width / 2);
    const nextCy = anchorY * scale - (my - r.height / 2);
    const nextLL = worldPxToLatLon(nextCx, nextCy, nz);
    st.vlat = nextLL.lat;
    st.vlon = nextLL.lon;
    st.zoom = nz;
    scheduleMapDraw(st);
  }

  function panMapBy(st, dx, dy) {
    const c = latLonToWorldPx(st.vlat, st.vlon, st.zoom);
    const p = worldPxToLatLon(c.x - dx, c.y - dy, st.zoom);
    st.vlat = p.lat;
    st.vlon = p.lon;
    st.curLat = p.lat;
    st.curLon = p.lon;
    scheduleMapDraw(st);
  }

  function refreshActiveMap() {
    if (livePartner && livePartner.seq === partnerSeq && livePartner.geo && livePartner.geo.lat != null && livePartner.geo.lon != null) {
      const btn = document.querySelector('#mogg-partner-card .mpc-src');
      if (btn) btn.textContent = mapStyleName(S.mapStyle);
      scheduleMapDraw(liveMap);
    }
    histChanged(false);
    redrawAllMaps();
  }

  function cycleMapStyle() {
    const idx = MAP_STYLES.findIndex((x) => x[0] === S.mapStyle);
    const next = MAP_STYLES[(idx + 1) % MAP_STYLES.length][0];
    set('mapStyle', next);
    toast('map style · <b>' + esc(mapStyleName(next)) + '</b>');
  }

  function resetLiveMapView() {
    if (!livePartner || !livePartner.geo || livePartner.geo.lat == null) return;
    liveMap.vlat = livePartner.geo.lat;
    liveMap.vlon = livePartner.geo.lon;
    liveMap.plat = livePartner.geo.lat;
    liveMap.plon = livePartner.geo.lon;
    liveMap.zoom = MAP_DEF_ZOOM;
    scheduleMapDraw(liveMap);
  }

  function onPartnerCardWheel(e) {
    const mapBox = e.target.closest('.mpc-map');
    if (!mapBox || !livePartner || !livePartner.geo || livePartner.geo.lat == null) return;
    e.preventDefault();
    e.stopPropagation();
    zoomMapAt(liveMap, mapBox, e.deltaY, e.clientX, e.clientY);
  }

  function onPartnerCardDblClick(e) {
    if (e.target.closest('.mpc-phead') && !e.target.closest('button')) {
      e.preventDefault();
      e.stopPropagation();
      S.panelX = -1;
      S.panelY = -1;
      saveSoon();
      renderPartnerCard(livePartner && livePartner.en, livePartner && livePartner.geo, livePartner && livePartner.ipInfo);
      return;
    }
    if (!e.target.closest('.mpc-map') || e.target.closest('button')) return;
    e.preventDefault();
    e.stopPropagation();
    resetLiveMapView();
  }

  let panelTab = 'map';
  function cycleIpStyle() {
    const order = ['panel', 'cards', 'bar'];
    const next = order[(order.indexOf(S.ipStyle) + 1) % order.length];
    set('ipStyle', next);
    toast('ip overlay · <b>' + esc(next) + '</b>');
  }

  function applyLiveGeo(geo, en, ipInfo) {
    if (geo && en) { en.geo = geo; histChanged(); }
    if (livePartner && livePartner.seq === partnerSeq) {
      livePartner.geo = geo;
      livePartner.ipInfo = ipInfo || livePartner.ipInfo;
    }
    if (geo && geo.lat != null && geo.lon != null) {
      liveMap = {
        seq: partnerSeq, vlat: geo.lat, vlon: geo.lon, curLat: geo.lat, curLon: geo.lon,
        plat: geo.lat, plon: geo.lon, zoom: MAP_DEF_ZOOM, curZoom: MAP_DEF_ZOOM,
        panMode: liveMap.panMode, dragging: false, raf: 0, canvas: null,
      };
    }
    renderPartnerCard(en, geo, ipInfo);
  }

  async function requeryPartnerGeo(prov) {
    if (!livePartner || !livePartner.ipInfo || !livePartner.ipInfo.ip) return;
    const seq = livePartner.seq;
    const geo = await lookupGeo(livePartner.ipInfo.ip, prov || S.ipProvider);
    if (seq !== partnerSeq) return;
    applyLiveGeo(geo, livePartner.en, livePartner.ipInfo);
  }

  async function selectPartnerCandidate(cand) {
    if (!livePartner || !cand || !cand.ip) return;
    const seq = livePartner.seq;
    const nextInfo = Object.assign({}, cand, { candidates: livePartner.candidates || [] });
    livePartner.ipInfo = nextInfo;
    livePartner.geo = null;
    if (livePartner.en) {
      livePartner.en.ip = cand.ip;
      livePartner.en.ipPort = cand.port || 0;
      livePartner.en.ipType = cand.type || '';
      histChanged();
    }
    renderPartnerCard(livePartner.en, null, nextInfo);
    renderWidgets();
    const geo = await lookupGeo(cand.ip, S.ipProvider);
    if (seq !== partnerSeq) return;
    applyLiveGeo(geo, livePartner.en, nextInfo);
  }

  function repickPartnerIp() {
    if (!livePartner || !livePartner.candidates || !livePartner.candidates.length) return;
    const best = pickBestCandidate(livePartner.candidates, S.ipMode) || livePartner.candidates[0];
    if (best && (!livePartner.ipInfo || best.ip !== livePartner.ipInfo.ip || best.type !== livePartner.ipInfo.type)) {
      selectPartnerCandidate(best);
    } else {
      renderPartnerCard(livePartner.en, livePartner.geo, livePartner.ipInfo);
    }
  }

  function refreshPartnerOverlay() {
    if (S.ipStyle === 'toast') { hidePartnerCard(); return; }
    if (livePartner) renderPartnerCard(livePartner.en, livePartner.geo, livePartner.ipInfo);
    else if (S.ipStyle === 'panel') renderPartnerCard(null, null, null);
    else hidePartnerCard();
  }

  function onPartnerCardPointerDown(e) {
    const tabBtn = e.target.closest('[data-mpc-tab]');
    if (tabBtn) {
      if (e.button === 0) {
        e.stopPropagation();
        panelTab = tabBtn.dataset.mpcTab || 'map';
        renderPartnerCard(livePartner && livePartner.en, livePartner && livePartner.geo, livePartner && livePartner.ipInfo);
      }
      return;
    }
    const provBtn = e.target.closest('[data-mpc-prov]');
    if (provBtn) {
      if (e.button === 0) {
        e.stopPropagation();
        const p = provBtn.dataset.mpcProv;
        set('ipProvider', p);
        toast('geo api · <b>' + esc(p) + '</b>');
      }
      return;
    }
    const modeBtn = e.target.closest('[data-mpc-mode]');
    if (modeBtn) {
      if (e.button === 0) {
        e.stopPropagation();
        const m = modeBtn.dataset.mpcMode;
        set('ipMode', m);
        toast('ip filter · <b>' + esc(m) + '</b>');
      }
      return;
    }
    const candBtn = e.target.closest('[data-mpc-cand]');
    if (candBtn) {
      if (e.button === 0) {
        e.stopPropagation();
        const idx = Number(candBtn.dataset.mpcCand);
        const list = (livePartner && livePartner.candidates) || [];
        if (list[idx]) selectPartnerCandidate(list[idx]);
      }
      return;
    }
    const styleBtn = e.target.closest('[data-mpc-ipstyle]');
    if (styleBtn) { if (e.button === 0) { e.stopPropagation(); cycleIpStyle(); } return; }
    const msBtn = e.target.closest('[data-mpc-style]');
    if (msBtn) { if (e.button === 0) { e.stopPropagation(); cycleMapStyle(); } return; }
    const panBtn = e.target.closest('[data-mpc-pan]');
    if (panBtn) {
      if (e.button === 0) {
        e.stopPropagation();
        liveMap.panMode = !liveMap.panMode;
        panBtn.classList.toggle('on', liveMap.panMode);
        panBtn.textContent = liveMap.panMode ? 'pan' : 'move';
        updateMapHud(liveMap);
      }
      return;
    }
    const rstBtn = e.target.closest('[data-mpc-reset]');
    if (rstBtn) { if (e.button === 0) { e.stopPropagation(); resetLiveMapView(); } return; }
    const cp = e.target.closest('[data-mpc-copy]');
    if (cp) {
      if (e.button !== 0) return;
      e.stopPropagation();
      if (navigator.clipboard) navigator.clipboard.writeText(cp.dataset.mpcCopy).catch(() => {});
      toast('ip <b>copied</b>');
      return;
    }
    const box = e.target.closest('.mpc-panel') || e.target.closest('.mpc-bar') || e.target.closest('.mpc-map') || e.target.closest('.mpc-info');
    if (!box) return;
    const isPanel = box.classList.contains('mpc-panel');
    const isBar = box.classList.contains('mpc-bar');
    const isMap = box.classList.contains('mpc-map');
    const inMapEl = !!e.target.closest('.mpc-map');
    const doPanMap = inMapEl && livePartner && livePartner.geo && livePartner.geo.lat != null
      && (e.button === 2 || e.button === 1 || (e.button === 0 && (e.shiftKey || liveMap.panMode)));
    if (!doPanMap && e.button !== 0) return;
    if (doPanMap) {
      e.preventDefault();
      e.stopPropagation();
      liveMap.dragging = true;
      let lx = e.clientX;
      let ly = e.clientY;
      const move = (ev) => {
        const dx = ev.clientX - lx;
        const dy = ev.clientY - ly;
        lx = ev.clientX;
        ly = ev.clientY;
        panMapBy(liveMap, dx, dy);
      };
      const up = () => {
        liveMap.dragging = false;
        window.removeEventListener('pointermove', move, true);
        window.removeEventListener('pointerup', up, true);
      };
      window.addEventListener('pointermove', move, true);
      window.addEventListener('pointerup', up, true);
      return;
    }
    if (isPanel && document.getElementById('mogg-partner-card')?.classList.contains('mpc-docked')) return;
    if (isPanel && !e.target.closest('.mpc-phead')) return;
    const kx = isPanel ? 'panelX' : ((isMap && !isPanel) ? 'mapX' : 'cardX');
    const ky = isPanel ? 'panelY' : ((isMap && !isPanel) ? 'mapY' : 'cardY');
    const immediate = isMap || isBar || !!e.target.closest('.mpc-loc') || !!e.target.closest('.mpc-phead');
    if (immediate) e.preventDefault();
    e.stopPropagation();
    const sx = e.clientX;
    const sy = e.clientY;
    const r = box.getBoundingClientRect();
    const dx = sx - r.left;
    const dy = sy - r.top;
    let dragging = immediate;
    const move = (ev) => {
      if (!dragging) {
        if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 4) return;
        dragging = true;
        try { window.getSelection().removeAllRanges(); } catch (_) { /* egal */ }
      }
      const nx = Math.round(clamp(ev.clientX - dx, 4, Math.max(4, window.innerWidth - r.width - 4)));
      const ny = Math.round(clamp(ev.clientY - dy, 4, Math.max(4, window.innerHeight - r.height - 4)));
      S[kx] = nx;
      S[ky] = ny;
      box.style.left = nx + 'px';
      box.style.top = ny + 'px';
    };
    const up = () => {
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', up, true);
      if (dragging) saveSoon();
    };
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', up, true);
  }

  function wantDockPanel() {
    if (S.ipStyle !== 'panel') return false;
    const cc = document.querySelector('#roulette .chat-container');
    return !!(cc && cc.offsetWidth > 0);
  }

  function ensurePartnerCard() {
    const dock = wantDockPanel();
    if (S.ipStyle === 'panel' && !dock) return null;
    const cc = dock ? document.querySelector('#roulette .chat-container') : null;
    const host = cc || document.getElementById('remote-video-wrapper');
    if (!host) return null;
    let el = document.getElementById('mogg-partner-card');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mogg-partner-card';
      el.addEventListener('pointerdown', onPartnerCardPointerDown);
      el.addEventListener('wheel', onPartnerCardWheel, { passive: false });
      el.addEventListener('dblclick', onPartnerCardDblClick);
      el.addEventListener('contextmenu', (e) => { if (e.target.closest('.mpc-map')) { e.preventDefault(); e.stopPropagation(); } });
    }
    el.classList.toggle('mpc-docked', !!cc);
    if (cc) {
      const chat = cc.querySelector('.chat');
      if (chat && el.nextSibling !== chat) cc.insertBefore(el, chat);
      else if (!chat && el.parentNode !== cc) cc.appendChild(el);
    } else if (el.parentNode !== host) {
      host.appendChild(el);
    }
    return el;
  }

  function placePartnerCard() {
    const el = document.getElementById('mogg-partner-card');
    if (!el || el.style.display === 'none' || el.classList.contains('mpc-docked')) return;
    const infoEl = el.querySelector('.mpc-info');
    const mapEl = el.querySelector('.mpc-panel') ? null : el.querySelector('.mpc-map');
    const panelEl = el.querySelector('.mpc-panel');
    const barEl = el.querySelector('.mpc-bar');
    const rw = document.getElementById('remote-video-wrapper');
    const rr = rw ? rw.getBoundingClientRect() : { left: 12, width: window.innerWidth - 24, bottom: window.innerHeight - 12 };
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let ir = null;
    if (panelEl) {
      const w = panelEl.offsetWidth || 308;
      const h = panelEl.offsetHeight || 226;
      const defX = Math.round(rr.left + ((rr.width || vw) - w) / 2);
      const defY = rr.bottom - h - 10;
      const x = Math.round(clamp(S.panelX >= 0 ? S.panelX : defX, 4, Math.max(4, vw - w - 4)));
      const y = Math.round(clamp(S.panelY >= 0 ? S.panelY : defY, 4, Math.max(4, vh - h - 4)));
      panelEl.style.left = x + 'px';
      panelEl.style.top = y + 'px';
      return;
    }
    if (barEl) {
      const w = barEl.offsetWidth || 280;
      const h = barEl.offsetHeight || 34;
      const defX = rr.left + 12;
      const defY = rr.bottom - h - 12;
      const x = Math.round(clamp(S.cardX >= 0 ? S.cardX : defX, 4, Math.max(4, vw - w - 4)));
      const y = Math.round(clamp(S.cardY >= 0 ? S.cardY : defY, 4, Math.max(4, vh - h - 4)));
      barEl.style.left = x + 'px';
      barEl.style.top = y + 'px';
      return;
    }
    if (infoEl) {
      const w = infoEl.offsetWidth || 240;
      const h = infoEl.offsetHeight || 120;
      const defX = rr.left + 12;
      const defY = rr.bottom - h - 12;
      const x = Math.round(clamp(S.cardX >= 0 ? S.cardX : defX, 4, Math.max(4, vw - w - 4)));
      const y = Math.round(clamp(S.cardY >= 0 ? S.cardY : defY, 4, Math.max(4, vh - h - 4)));
      infoEl.style.left = x + 'px';
      infoEl.style.top = y + 'px';
      ir = { left: x, top: y, right: x + w, bottom: y + h };
    }
    if (mapEl) {
      const w = mapEl.offsetWidth || 260;
      const h = mapEl.offsetHeight || 160;
      const sideOk = ir && ir.right + 10 + w <= vw - 4;
      const defX = ir ? (sideOk ? ir.right + 10 : ir.left) : rr.left + 12;
      const defY = ir ? (sideOk ? ir.bottom - h : Math.max(4, ir.top - h - 10)) : rr.bottom - h - 12;
      const x = Math.round(clamp(S.mapX >= 0 ? S.mapX : defX, 4, Math.max(4, vw - w - 4)));
      const y = Math.round(clamp(S.mapY >= 0 ? S.mapY : defY, 4, Math.max(4, vh - h - 4)));
      mapEl.style.left = x + 'px';
      mapEl.style.top = y + 'px';
    }
  }

  let cardHideT = 0;
  let cardVisibleSeq = 0;
  function hidePartnerCard() {
    const el = document.getElementById('mogg-partner-card');
    if (!el || el.style.display === 'none') return;
    clearTimeout(cardHideT);
    cardVisibleSeq = 0;
    if (!S.anim) { el.style.display = 'none'; return; }
    el.classList.remove('mpc-enter');
    el.classList.add('mpc-leave');
    cardHideT = setTimeout(() => {
      el.classList.remove('mpc-leave');
      el.style.display = 'none';
    }, 170);
  }

  function fmtHostPort(ip, port) {
    if (!ip) return '';
    if (!port) return ip;
    return ip.indexOf(':') >= 0 ? '[' + ip + ']:' + port : ip + ':' + port;
  }

  const PROV_CHIPS = [['auto', 'auto'], ['ipapi', 'ip-api'], ['ipwho', 'ipwho'], ['ipinfo', 'ipinfo']];
  const MODE_CHIPS = [['best', 'best'], ['ipv4', 'v4'], ['ipv6', 'v6'], ['direct', 'direct']];

  function renderPartnerCard(en, info, ipInfo) {
    if (S.ipStyle === 'toast') { hidePartnerCard(); return; }
    const el = ensurePartnerCard();
    if (!el) return;
    clearTimeout(cardHideT);
    el.classList.remove('mpc-leave');
    const isNew = cardVisibleSeq !== partnerSeq || el.style.display === 'none';
    cardVisibleSeq = partnerSeq;
    const ip = (ipInfo && ipInfo.ip) || (en && en.ip) || '';
    const port = (ipInfo && ipInfo.port) || (en && en.ipPort) || 0;
    const type = (ipInfo && ipInfo.type) || (en && en.ipType) || '';
    const cands = (ipInfo && ipInfo.candidates) || (livePartner && livePartner.candidates) || (ip ? [{ ip, port, type, proto: (ipInfo && ipInfo.proto) || '' }] : []);
    const title = info ? ((info.city || info.region || info.country) || 'unknown') + (info.region && info.city ? ', ' + info.region : '') : (ip ? 'looking up …' : '');
    const rows = [];
    const hasCoords = !!(info && info.lat != null && info.lon != null);
    const distKm = hasCoords && selfGeo ? calcDistKm(selfGeo.lat, selfGeo.lon, info.lat, info.lon) : null;
    const distStr = fmtDist(distKm);
    const nBadge = netBadgeInfo(info, type);
    if (info) {
      if (info.country) rows.push(['country', (info.flag ? info.flag + ' ' : '') + esc(info.country) + (info.code ? ' · ' + info.code : '')]);
      if (distStr) rows.push(['distance', esc(distStr)]);
      if (nBadge) rows.push(['network', `<span class="mpc-bdg ${nBadge.cls}">${esc(nBadge.label)}</span>`]);
      if (info.isp) rows.push(['isp', esc(info.isp)]);
      if (info.domain) rows.push(['domain', esc(info.domain)]);
      if (info.tz) rows.push(['timezone', esc(info.tz)]);
      if (info.provider) rows.push(['source', esc(info.provider)]);
    } else if (ip) {
      rows.push(['status', 'looking up geo …']);
    }
    const provChips = `<div class="mpc-chips">${PROV_CHIPS.map(([id, lbl]) => `<button type="button" class="mpc-mini${S.ipProvider === id ? ' on' : ''}" data-mpc-prov="${id}" title="lookup with ${lbl}">${lbl}</button>`).join('')}</div>`;
    const modeChips = `<div class="mpc-chips">${MODE_CHIPS.map(([id, lbl]) => `<button type="button" class="mpc-mini${S.ipMode === id ? ' on' : ''}" data-mpc-mode="${id}" title="webrtc selection: ${id}">${lbl}</button>`).join('')}</div>`;
    const hud = `<div class="mpc-hud${liveMap.panMode ? ' on' : ''}"><button type="button" class="mpc-pill${liveMap.panMode ? ' on' : ''}" data-mpc-pan title="toggle left-drag: move box / pan map">${liveMap.panMode ? 'pan' : 'move'}</button><span class="mpc-z">z${Math.round(liveMap.zoom)}</span>${nBadge && nBadge.cls ? `<span class="mpc-bdg ${nBadge.cls}">${esc(nBadge.label)}</span>` : ''}<button type="button" class="mpc-pill hidden" data-mpc-reset title="reset map center & zoom">⌖</button></div>`;
    const capText = (info ? (info.city || info.region || info.country || '') : '') + (distStr ? ' · ' + distStr : '');
    const mapHtml = !hasCoords ? ''
      : `<div class="mpc-map" title="scroll to zoom · right-drag or pan-mode to move map">${hud}<canvas data-mpc-cv></canvas><div class="mpc-cap">${esc(capText)}</div><button type="button" class="mpc-src" data-mpc-style title="switch map style">${esc(mapStyleName(S.mapStyle))}</button></div>`;

    if (S.ipStyle === 'bar') {
      const place = info ? ((info.flag ? info.flag + ' ' : '') + (info.city || info.country || 'partner')) : 'partner';
      el.innerHTML = `<div class="mpc-bar" title="drag to move">
        <b>${esc(place)}</b>
        ${ip ? `<span class="mono">${esc(fmtHostPort(ip, port))}</span>` : '<span class="dim">waiting for ip …</span>'}
        ${distStr ? `<span class="dim">${esc(distStr)}</span>` : ''}
        ${nBadge && nBadge.cls ? `<span class="mpc-bdg ${nBadge.cls}">${esc(nBadge.label)}</span>` : ''}
        ${info && info.isp ? `<span class="dim">${esc(info.isp)}</span>` : ''}
        ${ip ? `<button type="button" class="mpc-copy" data-mpc-copy="${esc(ip)}" title="copy ip">copy</button>` : ''}
        <button type="button" class="mpc-mini" data-mpc-ipstyle title="switch ip overlay variant (bar / cards / panel)">⊞</button>
      </div>`;
    } else if (S.ipStyle === 'panel') {
      let body = '';
      if (panelTab === 'map') {
        body = hasCoords
          ? mapHtml
          : `<div class="mpc-wait"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s7-7.6 7-13a7 7 0 1 0-14 0c0 5.4 7 13 7 13z"/><circle cx="12" cy="9" r="2.6"/></svg><span>${ip ? 'loading map …' : 'waiting for partner …'}</span><button type="button" class="mpc-mini" data-mpc-style title="switch map style">${esc(mapStyleName(S.mapStyle))}</button></div>`;
      } else {
        const candRows = cands.length > 1
          ? `<div class="mpc-cands">${cands.map((c, idx) => `<button type="button" class="mpc-cand${c.ip === ip && (c.type || '') === type ? ' on' : ''}" data-mpc-cand="${idx}" title="inspect this ip"><span>${esc(fmtHostPort(c.ip, c.port))}</span><span class="mpc-mini">${esc((c.ip.indexOf(':') >= 0 ? 'v6 ' : 'v4 ') + (c.type || 'host'))}</span></button>`).join('')}</div>`
          : '';
        body = ip
          ? `${rows.map((r) => `<div class="mpc-row"><span class="k">${r[0]}</span><span class="v">${r[1]}</span></div>`).join('')}
             ${provChips}${modeChips}${candRows}`
          : `<div class="mpc-wait"><span>waiting for partner ip …</span></div>${provChips}${modeChips}`;
      }
      const headLabel = info && (info.city || info.country) ? 'MoggTV · ' + (info.city || info.country) : 'MoggTV';
      const isDock = el.classList.contains('mpc-docked');
      el.innerHTML = `<div class="mpc-panel">
        <div class="mpc-phead">
          <div class="mpc-ptitle">${info && info.flag ? `<span>${info.flag}</span>` : ''}<span>${esc(headLabel)}</span></div>
          <div class="mpc-headtools">
            ${ip ? `<button type="button" class="mpc-copy" data-mpc-copy="${esc(ip)}" title="copy ${esc(ip)}">${esc(ip)}</button>` : ''}
            ${isDock ? '' : '<button type="button" class="mpc-mini" data-mpc-ipstyle title="switch overlay style (panel / cards / bar)">⊞</button>'}
          </div>
        </div>
        <div class="mpc-pbody${panelTab === 'map' ? ' map-mode' : ''}">${body}</div>
        <div class="mpc-ptabs">
          <button type="button" class="mpc-ptab${panelTab === 'ip' ? ' on' : ''}" data-mpc-tab="ip">IP</button>
          <button type="button" class="mpc-ptab${panelTab === 'map' ? ' on' : ''}" data-mpc-tab="map">Map</button>
        </div>
      </div>`;
    } else {
      el.innerHTML = `<div class="mpc-info">
          <div class="mpc-loc" title="drag to move"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-7.6 7-13a7 7 0 1 0-14 0c0 5.4 7 13 7 13z"/><circle cx="12" cy="9" r="2.6"/></svg><b>${esc(title || 'partner')}</b><span class="mpc-headtools"><button type="button" class="mpc-mini" data-mpc-ipstyle title="switch ip overlay variant (cards / panel / bar)">⊞</button></span></div>
          ${rows.map((r) => `<div class="mpc-row"><span class="k">${r[0]}</span><span class="v">${r[1]}</span></div>`).join('')}
          ${ip ? provChips : ''}
          ${ip ? `<div class="mpc-ip"><span>${esc(fmtHostPort(ip, port))}${type ? ' <span class="t">' + esc(type === 'relay' ? 'relay · turn' : type) + '</span>' : ''}${cands.length > 1 ? ' <span class="t">' + cands.length + ' ips</span>' : ''}</span><button type="button" class="mpc-copy" data-mpc-copy="${esc(ip)}" title="copy ip">copy</button></div>` : ''}
        </div>
        ${mapHtml}`;
    }
    el.style.display = el.classList.contains('mpc-docked') ? 'flex' : 'block';
    if (isNew && S.anim && !el.classList.contains('mpc-docked')) {
      el.classList.remove('mpc-enter');
      void el.offsetWidth;
      el.classList.add('mpc-enter');
    } else {
      el.classList.remove('mpc-enter');
    }
    placePartnerCard();
    const cv = el.querySelector('[data-mpc-cv]');
    if (hasCoords && cv) {
      liveMap.canvas = cv;
      scheduleMapDraw(liveMap);
    } else {
      liveMap.canvas = null;
    }
  }

  // ── Partner-IP aus WebRTC lesen ────────────────────────────────────────
  // Kandidaten je PeerConnection sammeln (setRemoteDescription + addIceCandidate + getStats).
  // Priorität: srflx > prflx > öffentliche host-IP > relay (TURN nur als letzter Ausweg).
  let pcSeq = 0;
  const pcMeta = new WeakMap();
  function getPcMeta(pc) {
    let m = pcMeta.get(pc);
    if (!m) {
      m = { seq: ++pcSeq, remoteAt: 0, retired: false, candidates: [] };
      pcMeta.set(pc, m);
    }
    return m;
  }
  function retirePcs() {
    for (const pc of pcs) {
      if (pc.signalingState === 'closed' || pc.connectionState === 'closed') { pcs.delete(pc); continue; }
      getPcMeta(pc).retired = true;
    }
  }
  function normIp(raw) {
    if (!raw || typeof raw !== 'string') return '';
    let s = raw.trim().replace(/^\[|\]$/g, '');
    const zone = s.indexOf('%');
    if (zone >= 0) s = s.slice(0, zone);
    const v4m = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(s);
    return v4m ? v4m[1] : s;
  }
  const looksLikeIp = (raw) => {
    const ip = normIp(raw);
    if (!ip) return false;
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return ip.split('.').every((o) => Number(o) <= 255);
    return ip.indexOf(':') >= 0 && /^[0-9a-f:]+$/i.test(ip);
  };
  const isPrivateIp = (raw) => {
    const ip = normIp(raw);
    if (!ip) return true;
    if (/^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|0\.|255\.|224\.|239\.)/.test(ip)) return true;
    return /^(::|::1|fe80:|fc|fd|ff)/i.test(ip);
  };
  function parseCandidateLine(line) {
    if (!line || typeof line !== 'string') return null;
    const s = line.trim().replace(/^a=/, '');
    if (!s.startsWith('candidate:')) return null;
    const p = s.split(/\s+/);
    const proto = (p[2] || '').toLowerCase();
    const ip = normIp(p[4]);
    const port = Number(p[5]) || 0;
    const ix = p.indexOf('typ');
    const typ = ix >= 0 ? (p[ix + 1] || '').toLowerCase() : '';
    if (!looksLikeIp(ip)) return null;
    return { ip, port, type: typ, proto };
  }
  function pushPcCandidate(meta, cand) {
    if (!cand || !looksLikeIp(cand.ip)) return;
    if (cand.type !== 'relay' && isPrivateIp(cand.ip)) return;
    if (!meta.candidates.some((c) => c.ip === cand.ip && c.port === cand.port && c.type === cand.type)) {
      meta.candidates.push(cand);
    }
  }
  function candRank(c, mode) {
    if (!c || !looksLikeIp(c.ip) || isPrivateIp(c.ip)) return 0;
    const m = mode || S.ipMode;
    if (m === 'direct' && c.type === 'relay') return 0;
    let base = 2;
    if (c.type === 'srflx') base = 4;
    else if (c.type === 'prflx') base = 3;
    else if (c.type === 'relay') base = 1;
    if (m === 'ipv4' && c.ip.indexOf(':') < 0) base += 10;
    if (m === 'ipv6' && c.ip.indexOf(':') >= 0) base += 10;
    return base;
  }
  function pickBestCandidate(list, mode) {
    const m = mode || S.ipMode;
    let best = null;
    let bestRank = 0;
    for (const c of list) {
      const r = candRank(c, m);
      if (r > bestRank) { best = c; bestRank = r; }
    }
    return best;
  }
  const PC_PROTO = window.RTCPeerConnection && RTCPeerConnection.prototype;
  if (PC_PROTO && !PC_PROTO.__moggSdpHook) {
    if (typeof PC_PROTO.setRemoteDescription === 'function') {
      const nativeSrd = PC_PROTO.setRemoteDescription;
      PC_PROTO.setRemoteDescription = function (desc) {
        try {
          pcs.add(this);
          const m = getPcMeta(this);
          m.retired = false;
          m.remoteAt = Date.now();
          m.candidates = [];
          const sdp = desc && (desc.sdp || (typeof desc === 'object' && desc.toJSON && desc.toJSON().sdp));
          if (sdp && typeof sdp === 'string') {
            for (const l of sdp.split(/\r?\n/)) {
              if (l.startsWith('a=candidate:')) pushPcCandidate(m, parseCandidateLine(l));
            }
          }
        } catch (_) { /* egal */ }
        return nativeSrd.apply(this, arguments);
      };
    }
    if (typeof PC_PROTO.addIceCandidate === 'function') {
      const nativeAddIce = PC_PROTO.addIceCandidate;
      PC_PROTO.addIceCandidate = function (cand) {
        try {
          pcs.add(this);
          const m = getPcMeta(this);
          m.retired = false;
          m.remoteAt = Date.now();
          const line = cand && (typeof cand === 'string' ? cand : cand.candidate);
          if (line) pushPcCandidate(m, parseCandidateLine(line));
          else if (cand && cand.address && looksLikeIp(cand.address)) {
            pushPcCandidate(m, { ip: normIp(cand.address), port: Number(cand.port) || 0, type: (cand.type || '').toLowerCase(), proto: (cand.protocol || '').toLowerCase() });
          }
        } catch (_) { /* egal */ }
        return nativeAddIce.apply(this, arguments);
      };
    }
    PC_PROTO.__moggSdpHook = true;
  }
  async function fetchPartnerIp(seq, tries) {
    tries = tries || 0;
    if (seq !== partnerSeq) return null;
    const candidatesByPc = [];
    for (const pc of pcs) {
      if (pc.signalingState === 'closed' || pc.iceConnectionState === 'closed' || pc.connectionState === 'closed') {
        pcs.delete(pc);
        continue;
      }
      const m = getPcMeta(pc);
      if (m.retired) continue;
      let pair = null;
      let pairRemote = null;
      const list = m.candidates.slice();
      try {
        const stats = await pc.getStats();
        stats.forEach((r) => {
          if (r.type === 'remote-candidate') {
            const ip = normIp(r.address || r.ip);
            if (looksLikeIp(ip)) {
              const c = { ip, port: r.port || 0, type: (r.candidateType || '').toLowerCase(), proto: (r.protocol || '').toLowerCase() };
              if (candRank(c) > 0) list.push(c);
            }
          } else if (r.type === 'candidate-pair' && ((r.nominated || r.selected) || r.state === 'succeeded')) {
            if (!pair || (r.nominated && !pair.nominated) || (r.bytesReceived || 0) > (pair.bytesReceived || 0)) {
              pair = r;
              const rc = stats.get(r.remoteCandidateId);
              const rip = rc && normIp(rc.address || rc.ip);
              if (rip && looksLikeIp(rip)) {
                pairRemote = { ip: rip, port: rc.port || 0, type: (rc.candidateType || '').toLowerCase(), proto: (rc.protocol || '').toLowerCase() };
              }
            }
          }
        });
      } catch (_) { /* egal */ }
      if (pairRemote && candRank(pairRemote, 'best') > 0) list.push(pairRemote);
      const best = pickBestCandidate(list, S.ipMode);
      if (best) {
        const uniq = [];
        for (const c of list) {
          if (candRank(c, 'best') <= 0) continue;
          if (!uniq.some((u) => u.ip === c.ip && u.port === c.port && u.type === c.type)) uniq.push(c);
        }
        uniq.sort((a, b) => candRank(b, S.ipMode) - candRank(a, S.ipMode));
        candidatesByPc.push({ best, candidates: uniq, rank: candRank(best, S.ipMode), hasPair: !!pair, remoteAt: m.remoteAt, seq: m.seq });
      }
    }
    candidatesByPc.sort((a, b) => (b.hasPair - a.hasPair) || (b.remoteAt - a.remoteAt) || (b.seq - a.seq));
    const chosen = candidatesByPc[0] || null;
    const result = chosen ? Object.assign({}, chosen.best, { candidates: chosen.candidates }) : null;
    // Wenn erst nur ein TURN-Relay zu sehen ist, kurz auf nachgereichte Trickle-ICE-Kandidaten (srflx/prflx) warten.
    if (chosen && (chosen.rank % 10) >= 2) return result;
    if (tries < (chosen ? 4 : 10)) {
      await new Promise((r) => setTimeout(r, 400));
      return fetchPartnerIp(seq, tries + 1);
    }
    return result;
  }

  function fmtIp(info) {
    if (!info || !info.ip) return '';
    const tag = info.type === 'relay' ? ' · relay (turn)' : (info.type === 'srflx' || info.type === 'prflx') ? ' · public' : info.type === 'host' ? ' · host' : '';
    return fmtHostPort(info.ip, info.port) + tag;
  }

  async function capturePartnerShot(en) {
    if (!bridge) return;
    const d = new Date();
    const stamp = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '_' + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
    const name = stamp + (en && en.c ? '_' + en.c : '') + (en ? '_' + en.id : '');
    send({ cmd: 'snapshot', name });
    if (en) { en.shot = name + '.png'; histChanged(); }
  }

  // Profilbild des Partners: Einzelbild aus #remote-video als JPEG-Daten-URL. Wird in history.json gespeichert.
  function capturePartnerThumb(en, tries) {
    if (!en || en !== hist.cur) return;
    tries = tries || 0;
    const v = document.getElementById('remote-video') || document.querySelector('#remote-video-wrapper video');
    const ready = v && v.videoWidth > 0 && v.videoHeight > 0 && v.readyState >= 2;
    if (!ready) {
      if (tries < 60) setTimeout(() => capturePartnerThumb(en, tries + 1), 500);
      return;
    }
    try {
      // Volles Partner-Bild, nur so weit skaliert, dass die lange Kante max. 720 px hat – bleibt scharf und passt in history.json.
      const MAX = 720;
      const vw2 = v.videoWidth;
      const vh2 = v.videoHeight;
      const k = Math.min(1, MAX / Math.max(vw2, vh2));
      const W = Math.max(2, Math.round(vw2 * k));
      const H = Math.max(2, Math.round(vh2 * k));
      const c = document.createElement('canvas');
      c.__moggInternal = true;
      c.width = W;
      c.height = H;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(v, 0, 0, W, H);
      // Sanity-Check: komplett schwarzes Bild → Partner hat noch kein Bild gesendet, später nochmal.
      const sw = Math.min(40, W);
      const sh = Math.min(40, H);
      const sample = ctx.getImageData((W - sw) / 2 | 0, (H - sh) / 2 | 0, sw, sh).data;
      let sum = 0;
      for (let i = 0; i < sample.length; i += 4) sum += sample[i] + sample[i + 1] + sample[i + 2];
      if (sum < sw * sh * 15 && tries < 30) { setTimeout(() => capturePartnerThumb(en, tries + 1), 600); return; }
      const data = c.toDataURL('image/jpeg', 0.86);
      if (!data || data.length < 500) return;
      en.thumb = data;
      histChanged();
      histRenderSoon();
    } catch (e) {
      if (tries < 5) setTimeout(() => capturePartnerThumb(en, tries + 1), 1000);
    }
  }

  // Großes Profilbild beim Klick – lebt im Shadow-DOM des Menüs, damit es über allem liegt (max z-index).
  function openShotModal(src) {
    if (!src || !R || !R.shot) return;
    R.shot.querySelector('img').src = src;
    R.shot.classList.remove('hidden');
  }
  function closeShotModal() { if (R && R.shot) R.shot.classList.add('hidden'); }

  function onPartnerConnected() {
    histStart();
    histScanSoon();
    stats.partners++;
    stats.chatStart = Date.now();
    if (ui.veiled && ui.autoVeiled && S.autoReveal > 0) {
      clearTimeout(ui.revealTimer);
      ui.revealTimer = setTimeout(() => setVeil(false, { quiet: true }), clamp(S.autoReveal, 1, 10) * 1000);
    }
    if (!document.hasFocus()) alertUser('partner');
    renderWidgets();
    // IP ermitteln und am aktuellen Partner festhalten; Bild zur gleichen Zeit aufnehmen.
    const seq = ++partnerSeq;
    const en = hist.cur;
    capturePartnerShot(en);
    setTimeout(() => capturePartnerThumb(en), 1200);
    renderPartnerCard(en, null, null);
    fetchPartnerIp(seq).then(async (info) => {
      if (seq !== partnerSeq) return;
      const label = fmtIp(info);
      if (!label) return;
      if (en) { en.ip = info.ip; en.ipPort = info.port || 0; en.ipType = info.type || ''; histChanged(); }
      livePartner = { seq, en, geo: null, ipInfo: info, candidates: info.candidates || [info] };
      toast('partner ip · <b>' + esc(label) + '</b>');
      renderPartnerCard(en, null, info);
      renderWidgets();
      const geo = await lookupGeo(info.ip, S.ipProvider);
      if (seq !== partnerSeq) return;
      applyLiveGeo(geo, en, info);
    });
  }
  document.addEventListener('loadstart', (e) => {
    if (!e.target || e.target.id !== 'remote-video') return;
    autoVeil();
    if (S.partnerVol !== 100) e.target.volume = clamp(S.partnerVol, 0, 100) / 100;
    applyPartnerAudio();
  }, true);

  // Neue Chat-Nachrichten: Zeitstempel + Hinweis, wenn MoggTV im Hintergrund ist.
  let chatEl = null;
  const chatObserver = new MutationObserver((muts) => {
    for (const m of muts) {
      for (const n of m.addedNodes) {
        if (n.nodeType !== 1 || !n.classList.contains('message')) continue;
        n.setAttribute('data-mogg-ts', clock());
        if (n.classList.contains('in')) { stats.msgs++; if (!document.hasFocus()) alertUser('message'); }
      }
    }
    histScanSoon();
  });

  // ── Partner-Verlauf (ohne Bilder) ───────────────────────────────────────
  // Pro Partner: Beginn, Ende, Land (aus ome.tvs Verbindungs-Nachricht) und der Chat. Die App speichert das in
  // history.json im Datenordner. Bilder vom Partner speichert MoggTV bewusst nicht.
  const HIST_MAX = 400;      // Einträge – mit Stern bleiben sie
  const HIST_MSGS = 150;     // Nachrichten pro Partner
  const HIST_BYTES = 20e6;
  const HIST_ROWS = 150;     // so viele Zeilen zeigt die Liste
  const hist = { list: [], loaded: !bridge, cur: null, sel: 0, q: '', ver: 0, dirty: false, saveT: 0, scanT: 0,
    seen: new WeakSet(), used: new WeakSet(), geoTried: new WeakSet(), mapTried: new Set(), flags: {}, key: '', dkey: '' };

  function geoClean(g) {
    if (!g || typeof g !== 'object') return null;
    const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
    const lat = typeof g.lat === 'number' && isFinite(g.lat) ? g.lat : null;
    const lon = typeof g.lon === 'number' && isFinite(g.lon) ? g.lon : null;
    const out = {
      ip: str(g.ip, 64), city: str(g.city, 80), region: str(g.region, 80), country: str(g.country, 80),
      code: str(g.code, 4).toUpperCase(), flag: str(g.flag, 12), lat, lon,
      isp: str(g.isp, 100), domain: str(g.domain, 80), tz: str(g.tz, 60),
      proxy: !!g.proxy, hosting: !!g.hosting, mobile: !!g.mobile,
    };
    return (out.country || out.city || out.isp || (lat != null && lon != null)) ? out : null;
  }

  function histClean(x) {
    if (!x || typeof x !== 'object') return null;
    const t = Number(x.t);
    if (!(t > 1.5e12 && t < 4e12)) return null;
    const m = (Array.isArray(x.m) ? x.m : []).filter((a) => Array.isArray(a) && typeof a[2] === 'string').slice(0, HIST_MSGS)
      .map((a) => [a[0] ? 1 : 0, Math.max(0, Number(a[1]) || 0), a[2].slice(0, 400)]);
    let e = Number(x.e) || 0;
    if (e < t) e = t + (m.length ? m[m.length - 1][1] : 0);   // App wurde mitten im Chat geschlossen
    return { id: Number(x.id) || t * 1000, t, e, c: /^[A-Z]{2}$/.test(x.c) ? x.c : '', cn: typeof x.cn === 'string' ? x.cn.slice(0, 60) : '',
      m, n: typeof x.n === 'string' ? x.n.slice(0, 300) : '', s: !!x.s,
      ip: typeof x.ip === 'string' ? x.ip.slice(0, 64) : '', ipPort: Number(x.ipPort) || 0, ipType: typeof x.ipType === 'string' ? x.ipType.slice(0, 16) : '',
      geo: geoClean(x.geo),
      shot: typeof x.shot === 'string' ? x.shot.slice(0, 120) : '',
      thumb: typeof x.thumb === 'string' && x.thumb.length < 180000 && x.thumb.startsWith('data:image') ? x.thumb : '' };
  }

  function histLoaded(list) {
    const have = new Set(hist.list.map((en) => en.id));
    const old = (Array.isArray(list) ? list : []).map(histClean).filter((en) => en && !have.has(en.id));
    hist.list = hist.list.concat(old).sort((a, b) => b.t - a.t);
    hist.loaded = true;
    if (hist.dirty) histSaveSoon();
    histChanged(false);
  }

  function histSaveSoon(now) {
    hist.dirty = true;
    clearTimeout(hist.saveT);
    hist.saveT = setTimeout(histFlush, now ? 0 : 1500);
  }

  function histFlush() {
    clearTimeout(hist.saveT);
    if (!hist.loaded || !bridge || !hist.dirty) return;   // erst nach dem Laden speichern – sonst wäre der alte Verlauf weg
    histDropOldest(hist.list.length - HIST_MAX);
    let json = JSON.stringify(hist.list);
    while (json.length > HIST_BYTES && histDropOldest(Math.ceil(hist.list.length / 10))) json = JSON.stringify(hist.list);
    hist.dirty = false;
    try { bridge.postMessage('mogg-history:' + json); } catch (_) { /* egal */ }
  }

  function histDropOldest(n) {
    let dropped = 0;
    for (let i = hist.list.length - 1; i >= 0 && dropped < n; i--) {
      const en = hist.list[i];
      if (en.s || en === hist.cur) continue;
      hist.list.splice(i, 1);
      dropped++;
    }
    return dropped > 0;
  }

  function histChanged(save = true) {
    hist.ver++;
    if (save) histSaveSoon();
    if (ui.open) histRenderSoon();
  }

  function histStart(fresh) {
    if (!S.histOn) return null;
    const now = Date.now();
    if (!fresh && hist.cur && now - hist.cur.t < 4000) return hist.cur;   // schon angelegt (die Verbindungs-Nachricht kam zuerst)
    histEnd();
    // Was jetzt schon im Chat steht, gehört zum vorigen Partner.
    const box = document.querySelector('.chat__messages');
    if (box) box.querySelectorAll('.message.in, .message.out').forEach((n) => hist.seen.add(n));
    const en = { id: now * 1000 + Math.floor(Math.random() * 1000), t: now, e: 0, c: '', cn: '', m: [], n: '', s: false, ip: '', ipPort: 0, ipType: '', geo: null, shot: '', thumb: '' };
    hist.list.unshift(en);
    hist.cur = en;
    histChanged();
    return en;
  }

  function histEnd() {
    const en = hist.cur;
    if (!en) return;
    hist.cur = null;
    en.e = Date.now();
    // Nur kurz verbunden, ohne Land und ohne Nachricht? Das war kein echter Partner.
    if (en.e - en.t < 1500 && !en.m.length && !en.c) { const i = hist.list.indexOf(en); if (i >= 0) hist.list.splice(i, 1); }
    histChanged();
  }

  // Chat endet: letzte Nachrichten mitnehmen, abschließen. Die Verbindungs-Nachricht gehört dann zum alten Partner.
  function histStop() {
    histScan();
    histEnd();
    const box = document.querySelector('.chat__messages');
    if (box) box.querySelectorAll('.connection-established-message').forEach((n) => hist.used.add(n));
  }

  // Chat durchgehen: Land aus der Verbindungs-Nachricht, neue Nachrichten zum aktuellen Partner.
  function histScan() {
    clearTimeout(hist.scanT);
    const box = document.querySelector('.chat__messages');
    if (!box) return;
    const conns = box.querySelectorAll('.connection-established-message');
    const conn = conns.length ? conns[conns.length - 1] : null;
    if (conn && !hist.used.has(conn)) {
      hist.used.add(conn);
      // Neue Verbindungs-Nachricht = neuer Partner – außer der Eintrag wurde gerade erst (ohne Land) angelegt.
      let en = hist.cur;
      if (!en || en.c || en.cn || Date.now() - en.t > 4000) en = histStart(true);
      if (en) histCountry(en, conn);
    }
    let changed = false;
    box.querySelectorAll('.message.in, .message.out').forEach((n) => {
      if (hist.seen.has(n)) return;
      hist.seen.add(n);
      const en = hist.cur;
      if (!en || en.m.length >= HIST_MSGS) return;
      const tEl = n.querySelector('.message-text') || n.querySelector('.message-bubble');
      const text = (tEl ? tEl.textContent : '').replace(/[​-‍⁠﻿]/g, '').replace(/\s+/g, ' ').trim();
      if (!text) return;
      en.m.push([n.classList.contains('in') ? 1 : 0, Date.now() - en.t, text.slice(0, 400)]);
      changed = true;
    });
    if (changed) histChanged();
  }
  function histScanSoon() { clearTimeout(hist.scanT); hist.scanT = setTimeout(histScan, 60); }

  function histCountry(en, conn) {
    const f = conn.querySelector('.flag');
    const m = f && /(?:^|\s)flags-([A-Za-z]{2})(?=\s|$)/.exec(f.className);
    const code = m ? m[1].toUpperCase() : '';
    if (code && code !== 'ZZ') en.c = code;
    const read = () => {
      const el = conn.querySelector('.tr-country');
      const name = el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
      if (name && name !== en.cn) { en.cn = name.slice(0, 60); histChanged(); }
      return !!name;
    };
    if (!read()) setTimeout(read, 1200);   // der Ländername kann einen Moment später kommen
    histChanged();
  }

  function histStar(id) {
    const en = hist.list.find((x) => x.id === id);
    if (!en) return;
    en.s = !en.s;
    histChanged();
    toast(en.s ? 'partner <b>starred</b>' : 'star <b>removed</b>');
  }

  function histDelete(id) {
    const i = hist.list.findIndex((x) => x.id === id);
    if (i < 0) return;
    if (hist.list[i] === hist.cur) hist.cur = null;
    hist.list.splice(i, 1);
    histChanged();
    toast('partner <b>deleted</b>');
  }

  function histNote(id, v) {
    const en = hist.list.find((x) => x.id === id);
    if (!en) return;
    en.n = String(v).slice(0, 300);
    hist.ver++;            // Liste zeigt das Notiz-Symbol; das Textfeld selbst bleibt, wie es ist
    histSaveSoon();
    histRenderSoon();
  }

  function histClear() {
    const keep = hist.list.filter((en) => en.s || en === hist.cur);
    const n = hist.list.length - keep.length;
    hist.list = keep;
    histChanged();
    toast(`history <b>cleared</b> · ${n} removed${keep.some((en) => en.s) ? ' · starred kept' : ''}`);
  }

  // Flagge so zeichnen wie ome.tv: dieselbe Sprite-Grafik. Die Position je Land steht in ome.tvs CSS,
  // die Sprite-Größe gilt dort nur im Chat/Länder-Knopf – daher an einer echten Flagge der Seite abmessen.
  function histFlag(code, cls) {
    const c = 'hfl' + (cls ? ' ' + cls : '');
    if (!code) return `<i class="${c}"></i>`;
    let st = hist.flags[code];
    if (!st) {
      st = '';
      try {
        if (!hist.flagGrid) {
          const ref = document.querySelector('.flag[class*="flags-"]');
          const rs = ref && getComputedStyle(ref);
          const k = rs ? parseFloat(rs.backgroundSize) / parseFloat(rs.width) : 0;
          if (k > 1 && k < 100) hist.flagGrid = Math.round(k * 100) + '%';
        }
        const i = document.createElement('i');
        i.className = 'flag message-flag flags-' + code;
        i.style.cssText = 'position:fixed;left:-99px;top:-99px';
        (document.body || document.documentElement).appendChild(i);
        const cs = getComputedStyle(i);
        if (cs.backgroundImage && cs.backgroundImage !== 'none') {
          st = `background-image:${cs.backgroundImage};background-position:${cs.backgroundPosition};background-size:${hist.flagGrid || '1600%'} auto`;
        }
        i.remove();
      } catch (_) { /* egal */ }
      if (st) hist.flags[code] = st;
    }
    return st ? `<i class="${c}" style="${esc(st)}"></i>` : `<i class="${c}">${esc(code)}</i>`;
  }

  function histWhen(t) {
    const d = new Date(t);
    const now = new Date();
    const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day(now) - day(d)) / 864e5);
    if (diff === 0) return 'today ' + clock(d);
    if (diff === 1) return 'yesterday ' + clock(d);
    return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + (d.getFullYear() !== now.getFullYear() ? d.getFullYear() : '') + ' ' + clock(d);
  }

  const histLen = (en) => (en === hist.cur ? '<em>live</em> ' : '') + dur((en.e || Date.now()) - en.t);
  const histName = (en) => {
    const city = en.geo && en.geo.city ? en.geo.city : '';
    const country = en.cn || (en.geo && en.geo.country) || en.c || 'unknown country';
    return esc(city && country ? city + ', ' + country : (city || country));
  };

  function getHistMapView(en) {
    const g = en && en.geo;
    if (!g || g.lat == null || g.lon == null) return null;
    let v = histMapViews.get(en.id);
    if (!v) {
      v = { vlat: g.lat, vlon: g.lon, curLat: g.lat, curLon: g.lon, plat: g.lat, plon: g.lon, zoom: MAP_DEF_ZOOM, curZoom: MAP_DEF_ZOOM, dragging: false, raf: 0, canvas: null };
      histMapViews.set(en.id, v);
    }
    return v;
  }

  function histEnsureGeo(en) {
    if (!en || !en.ip || !looksLikeIp(en.ip) || (en.ipType !== 'relay' && isPrivateIp(en.ip))) return;
    if (!en.geo && !hist.geoTried.has(en)) {
      hist.geoTried.add(en);
      lookupGeo(en.ip).then((geo) => {
        if (!geo) return;
        en.geo = geoClean(geo);
        histChanged(true);
      });
    }
  }

  function histView() {
    const q = hist.q.trim().toLowerCase();
    return hist.list.filter((en) => {
      if (S.histFilter === 'chat' && !en.m.length) return false;
      if (S.histFilter === 'star' && !en.s) return false;
      if (!q) return true;
      const g = en.geo;
      const meta = [en.cn, en.c, en.n, en.ip, g && g.city, g && g.region, g && g.country, g && g.isp].filter(Boolean).join(' ').toLowerCase();
      if (meta.includes(q)) return true;
      return en.m.some((a) => a[2].toLowerCase().includes(q));
    });
  }

  function histListHtml(view) {
    if (!hist.loaded && !hist.list.length) return '<div class="hnone">loading …</div>';
    if (!view.length) return `<div class="hnone">${hist.list.length ? 'nothing found.' : 'no partners yet. press start on ome.tv – every partner you meet shows up here.'}</div>`;
    const rows = view.slice(0, HIST_ROWS).map((en) => {
      const pic = en.thumb
        ? `<span class="hpic" data-hzoom="${en.id}" title="click to enlarge"><img src="${esc(en.thumb)}" alt="">${en.c ? histFlag(en.c, 'bdg') : ''}</span>`
        : `<span class="hpic empty">${histFlag(en.c)}</span>`;
      const ipShort = en.ip ? ' · ' + esc(fmtHostPort(en.ip, en.ipPort)) : '';
      return `<button type="button" class="hrow${en.id === hist.sel ? ' on' : ''}" data-hrow="${en.id}">${pic}`
        + `<span class="hmid"><b>${histName(en)}</b><small>${esc(histWhen(en.t))} · ${histLen(en)}${ipShort}</small></span>`
        + `<span class="hside">${en.n ? IC.note : ''}${en.m.length ? IC.chat + '<span>' + en.m.length + '</span>' : ''}${en.s ? '<i class="hstar">' + IC.star + '</i>' : ''}</span></button>`;
    }).join('');
    return rows + (view.length > HIST_ROWS ? `<div class="hnone">+${view.length - HIST_ROWS} more · use the search</div>` : '');
  }

  function histDetailHtml(en) {
    if (!en) return `<div class="hnone">${hist.list.length ? 'pick a partner on the left.' : 'nothing here yet.'}</div>`;
    const msgs = en.m.length
      ? en.m.map((a) => `<div class="hmsg ${a[0] ? 'pt' : 'me'}"><span class="hwho">${a[0] ? 'partner' : 'you'} · ${clock(new Date(en.t + a[1]))}</span><span class="htx">${esc(a[2])}</span></div>`).join('')
      : '<div class="hnone">no messages in this chat.</div>';
    const g = en.geo;
    const typeLabel = en.ipType === 'relay' ? 'relay · turn' : en.ipType;
    const geoRows = [];
    if (g) {
      const loc = [g.city, g.region].filter(Boolean).join(', ');
      if (loc) geoRows.push(['location', esc(loc)]);
      if (g.country) geoRows.push(['country', (g.flag ? g.flag + ' ' : '') + esc(g.country) + (g.code ? ' · ' + esc(g.code) : '')]);
      if (g.isp) geoRows.push(['isp', esc(g.isp)]);
      if (g.domain) geoRows.push(['domain', esc(g.domain)]);
      if (g.tz) geoRows.push(['timezone', esc(g.tz)]);
      const hDist = (g.lat != null && g.lon != null && selfGeo) ? fmtDist(calcDistKm(selfGeo.lat, selfGeo.lon, g.lat, g.lon)) : '';
      const hBadge = netBadgeInfo(g, en.ipType);
      if (hDist) geoRows.push(['distance', esc(hDist)]);
      if (hBadge) geoRows.push(['network', esc(hBadge.label)]);
      if (en.ipType === 'relay') geoRows.push(['route', 'TURN relay (server ip)']);
    } else if (en.ip) {
      geoRows.push(['status', hist.geoTried.has(en) ? 'no geo data' : 'looking up …']);
    }
    const hasCoords = !!(g && g.lat != null && g.lon != null);
    const hv = hasCoords ? getHistMapView(en) : null;
    const hHud = hasCoords ? `<div class="hmap-hud"><span class="hmap-z">z${Math.round(hv.zoom)}</span><button type="button" class="hmap-rst hidden" data-hmap-reset="${en.id}" title="reset map center & zoom">⌖</button></div>` : '';
    const mapBlock = !hasCoords ? ''
      : `<div class="hmap" data-hmap="${en.id}" title="scroll to zoom · drag to move">${hHud}<canvas data-hmap-cv="${en.id}"></canvas><span class="hmap-cap">${esc(g.city || g.region || g.country || 'map')}</span><button type="button" class="hmap-src" data-hmap-style title="switch map style">${esc(mapStyleName(S.mapStyle))}</button></div>`;
    const logSection = (en.ip || g)
      ? `<span class="lbl hlab">connection log</span><div class="hlog">`
        + (en.ip ? `<div class="hip"><span>${esc(fmtHostPort(en.ip, en.ipPort))}${typeLabel ? ' <i class="htag">' + esc(typeLabel) + '</i>' : ''}</span><button type="button" class="hcopy" data-hcopy="${esc(en.ip)}" title="copy ip">copy</button></div>` : '')
        + geoRows.map((r) => `<div class="hgr"><span class="k">${r[0]}</span><span class="v">${r[1]}</span></div>`).join('')
        + mapBlock
        + `</div>`
      : '';
    const head = en.thumb
      ? `<button type="button" class="hpic big" data-hzoom="${en.id}" title="click to enlarge"><img src="${esc(en.thumb)}" alt="">${en.c ? histFlag(en.c, 'bdg') : ''}</button>`
      : histFlag(en.c, 'big');
    return `<div class="hhead">${head}<div class="htit"><b>${histName(en)}</b><small>${esc(histWhen(en.t))} · ${histLen(en)}${en.ip ? ' · ' + esc(fmtHostPort(en.ip, en.ipPort)) : ''}</small></div>`
      + `<button type="button" class="hbtn${en.s ? ' on' : ''}" data-hstar="${en.id}" title="${en.s ? 'remove star' : 'star this partner'}">${IC.star}</button></div>`
      + logSection
      + `<span class="lbl hlab">note</span><textarea class="tin hnote" data-hnote="${en.id}" maxlength="300" spellcheck="false" placeholder="e.g. insta name or what you talked about">${esc(en.n)}</textarea>`
      + `<span class="lbl hlab">chat · ${en.m.length} ${en.m.length === 1 ? 'message' : 'messages'}</span><div class="hchat">${msgs}</div>`
      + `<button type="button" class="btn warn hdel" data-hdel="${en.id}">delete this partner</button>`;
  }

  function histRender() {
    if (!R || !ui.open) return;
    const listEl = R.root.querySelector('[data-hl]');
    const detEl = R.root.querySelector('[data-hd]');
    if (!listEl && !detEl) return;
    const view = histView();
    if (!view.some((en) => en.id === hist.sel)) hist.sel = view.length ? view[0].id : 0;
    const live = hist.cur ? Math.floor(Date.now() / 1000) : 0;
    const priv = S.streamer ? 1 : 0;
    const key = [hist.ver, hist.q, S.histFilter, hist.sel, live, priv, hist.loaded].join('|');
    if (key === hist.key) return;
    hist.key = key;
    if (listEl) { listEl.innerHTML = histListHtml(view); listEl.classList.toggle('priv', !!priv); }
    if (!detEl) return;
    const en = hist.list.find((x) => x.id === hist.sel) || null;
    if (en) histEnsureGeo(en);
    const dkey = en ? [en.id, en.m.length, en.e, en.s, en.c, en.cn, en.ip, en.ipPort, en.ipType, en.geo ? (en.geo.city + '|' + en.geo.lat + '|' + en.geo.lon) : '', S.mapStyle, S.accent, en.thumb ? en.thumb.length : 0, en === hist.cur ? live : 0, priv].join('|') : 'none|' + hist.list.length;
    if (dkey === hist.dkey) return;
    hist.dkey = dkey;
    const ta = detEl.querySelector('textarea');
    const keep = ta && R.root.activeElement === ta && en && Number(ta.dataset.hnote) === en.id ? [ta.selectionStart, ta.selectionEnd] : null;
    detEl.innerHTML = histDetailHtml(en);
    detEl.classList.toggle('priv', !!priv);
    if (keep) { const t2 = detEl.querySelector('textarea'); t2.focus(); t2.setSelectionRange(keep[0], keep[1]); }
    const hv = en && en.geo && en.geo.lat != null && en.geo.lon != null ? getHistMapView(en) : null;
    if (hv) {
      hv.canvas = detEl.querySelector(`[data-hmap-cv="${en.id}"]`);
      scheduleMapDraw(hv);
    }
  }
  let histRT = 0;
  function histRenderSoon() { if (!histRT) histRT = requestAnimationFrame(() => { histRT = 0; histRender(); }); }

  function nextPartner() {
    const b = document.querySelector('.buttons__button.start-button');
    if (!b) return;
    const r = b.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    pulseSkipAnim(true);
    if (bridge) send({ cmd: 'click', x: r.left + r.width / 2, y: r.top + r.height / 2 });
    else b.click();
    toast('<b>next</b> partner');
  }

  function setRec(on) {
    on = !!on;
    if (on === ui.rec) return;
    if (on) {
      toast(`recording view <b>on</b> · ${esc(keyName(S.key_rec))} to exit`);
      ui.rec = true;
      if (ui.open) toggleMenu(false);
      clearTimeout(ui.recTimer);
      ui.recTimer = setTimeout(() => { if (R && ui.rec) R.toasts.classList.add('hidden'); }, 1900);
    } else {
      ui.rec = false;
      clearTimeout(ui.recTimer);
      if (R) R.toasts.classList.remove('hidden');
      toast('recording view <b>off</b>');
    }
    syncMenu();
    renderWidgets();
  }

  function loginState() {
    try { const t = JSON.parse(localStorage.getItem('snid') || '{}'); return !!(t && t.token); } catch (_) { return false; }
  }

  // ── Icons ───────────────────────────────────────────────────────────────
  const svg = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const IC = {
    logo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 3.5 12 7l3.5-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="3" y="7" width="18" height="13" rx="3.5" fill="currentColor"/><path d="M10.4 10.6v5.8l4.6-2.9z" fill="#0b0b0f"/></svg>',
    eye: svg('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    eyeOff: svg('<path d="M3 3l18 18"/><path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c5 0 8.6 4.1 9.6 7-.4 1.1-1.1 2.4-2.2 3.6M6.6 6.6C4.6 7.9 3.1 9.9 2.4 12c1 2.9 4.6 7 9.6 7 1.9 0 3.6-.6 5-1.5"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
    cast: svg('<circle cx="12" cy="12" r="2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19.1 4.9a10 10 0 0 1 0 14.2M4.9 19.1a10 10 0 0 1 0-14.2"/>'),
    layers: svg('<path d="M12 3 2 8l10 5 10-5-10-5z"/><path d="m2 16 10 5 10-5"/><path d="m2 12 10 5 10-5"/>'),
    cam: svg('<path d="m15 10 5-3v10l-5-3"/><rect x="2" y="6" width="13" height="12" rx="2"/>'),
    mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/>'),
    alert: svg('<path d="M10.3 4.2 2.6 17.5a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4M12 17h.01"/>'),
    chat: svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'),
    monitor: svg('<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
    key: svg('<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>'),
    user: svg('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>'),
    star: svg('<path d="m12 3.3 2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.7l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8z"/>'),
    note: svg('<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3z"/><path d="m14.5 7.5 3 3"/>'),
    gauge: svg('<path d="M3.8 17.5a9 9 0 1 1 16.4 0"/><path d="m12 13.5 3.8-4.3"/><circle cx="12" cy="13.5" r="1.1" fill="currentColor"/>'),
    clock: svg('<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.1 1.9"/>'),
    users: svg('<circle cx="9" cy="8.5" r="3.2"/><path d="M2.8 19.5a6.2 6.2 0 0 1 12.4 0"/><path d="M15.6 5.6a3.2 3.2 0 0 1 0 6M17.6 13.7a6.2 6.2 0 0 1 3.6 5.8"/>'),
    timer: svg('<circle cx="12" cy="13.5" r="7.6"/><path d="M12 9.6v3.9l2.4 1.5M9.6 2.8h4.8M12 2.8v3.1"/>'),
    cog: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  };

  // ── Menü-Aufbau (Schema) ────────────────────────────────────────────────
  const chk = (k, label, o) => Object.assign({ t: 'chk', k, label }, o);
  const sld = (k, label, min, max, step, fmt, o) => Object.assign({ t: 'sld', k, label, min, max, step, fmt }, o);
  const sel = (k, label, opts, o) => Object.assign({ t: 'sel', k, label, opts }, o);
  const dev = (kind, label) => ({ t: 'dev', kind, label });
  const btn = (label, act, o) => Object.assign({ t: 'btn', label, act }, o);
  const bnd = (a, label) => ({ t: 'bind', a, label });
  const txt = (k, label, max, o) => Object.assign({ t: 'txt', k, label, max }, o);
  const clr = (label) => ({ t: 'clr', label });
  const inf = (id, label) => ({ t: 'info', id, label });
  const mtr = (label) => ({ t: 'meter', label });
  const note = (text) => ({ t: 'note', text });
  const pvw = () => ({ t: 'pv' });
  const swatch = (k, label, cols, o) => Object.assign({ t: 'sw', k, label, cols }, o);
  const grp = (title, items, show) => ({ title, items, show });
  const pct = (v) => Math.round(v) + '%';
  const px = (v) => Math.round(v) + 'px';
  const x2 = (v) => Number(v).toFixed(2) + 'x';

  const sideFmt = (a, b) => (v) => (v ? (v < 0 ? a : b) + ' ' + Math.abs(Math.round(v)) : 'center');
  const BG_COLORS = ['#14141a', '#2a2d3e', '#f2f2f5', '#ff4fa3', '#22c55e', '#3b82f6'];
  const fxNoPan = () => S.fxAuto || Number(S.fxZoom) <= 1;
  const WIDGETS = [['watermark', 'watermark'], ['stats', 'session stats'], ['clock', 'clock'], ['binds', 'keybinds']];
  const ANCHORS = [['auto', 'automatic'], ['tl', 'top left'], ['tc', 'top center'], ['tr', 'top right'], ['bl', 'bottom left'], ['br', 'bottom right']];
  const wsel = (id) => () => S.wSel === id;

  const BIND_LABEL = {
    menu: 'open menu', veil: 'hide / reveal partner', next: 'next partner', streamer: 'streamer mode', rec: 'recording view',
    widgets: 'show widgets', full: 'fullscreen', mic: 'mute microphone', cam: 'pause camera', partner: 'mute partner', ptt: 'push to talk',
  };

  const CATS = [
    { id: 'visuals', label: 'visuals', icon: IC.eye, tabs: [
      { id: 'theme', label: 'theme', cols: [
        [grp('menu theme', [
          sel('themePreset', 'preset', [['pink', 'pink'], ['purple', 'purple'], ['blue', 'blue'], ['cyan', 'cyan'], ['mint', 'mint'], ['red', 'red'], ['orange', 'orange'], ['custom', 'custom (saved)']], { pick: pickPreset }),
          clr('accent color'),
          sld('menuOpacity', 'background opacity', 40, 100, 1, pct),
          sld('menuBlur', 'background blur', 0, 30, 1, px),
          sld('menuScale', 'menu scale', 0.8, 1.3, 0.05, x2),
        ])],
        [grp('site', [
          chk('dark', 'dark mode'),
          chk('tint', 'accent color on site buttons'),
        ]), grp('menu', [
          chk('fab', 'show menu button'),
          chk('anim', 'animations'),
          chk('clickOutside', 'close on outside click'),
        ])],
      ] },
      { id: 'layout', label: 'layout', cols: [
        [grp('clean up', [
          chk('compact', 'clean mode (app only)'),
          chk('hideLikes', 'hide like buttons'),
          chk('hideBadges', 'hide app store badges'),
          chk('hideOnline', 'hide online counter'),
          chk('hideSiteLogo', 'hide site logo & watermark'),
        ])],
        [grp('chat', [
          sld('chatScale', 'text size', 80, 150, 5, pct),
          chk('timestamps', 'message timestamps'),
        ]), grp('partner ip & map', [
          sel('ipStyle', 'ip overlay style', IP_STYLES),
          sel('ipProvider', 'geo lookup api', IP_PROVIDERS),
          sel('ipMode', 'webrtc ip selection', IP_MODES),
          sel('mapStyle', 'geo map style', MAP_STYLES),
          note('switch api, candidate filter & overlay style live during a chat.'),
        ])],
      ] },
      { id: 'video', label: 'video', cols: [
        [grp('partner video', [
          sel('fit', 'video fit', [['auto', 'auto'], ['cover', 'fill (crop)'], ['contain', 'fit (whole image)']]),
          chk('mirrorPartner', 'mirror partner'),
          sld('bright', 'brightness', 50, 150, 1, pct),
          sld('contrast', 'contrast', 50, 150, 1, pct),
          sld('sat', 'saturation', 0, 200, 1, pct),
          btn('reset filters', 'resetFilters'),
        ])],
        [grp('own preview', [
          chk('mirrorSelf', 'mirror own preview'),
          chk('hideSelf', 'hide own preview'),
          note('only changes your screen – your partner still sees you.'),
        ])],
      ] },
    ] },
    { id: 'streamer', label: 'streamer', icon: IC.cast, tabs: [
      { id: 'protection', label: 'protection', cols: [
        [grp('streamer mode', [
          chk('streamer', 'streamer mode', { bind: 'streamer' }),
          chk('autoVeil', 'hide new partners', { dep: 'streamer' }),
          sld('veilBlur', 'hide strength', 10, 80, 1, px, { dep: 'streamer' }),
          sld('autoReveal', 'auto reveal after', 0, 10, 1, (v) => (v ? v + 's' : 'off'), { dep: 'streamer' }),
          chk('veilMute', 'mute partner while hidden', { dep: 'streamer' }),
          chk('clickReveal', 'click to reveal'),
        ])],
        [grp('quick actions', [
          btn('hide / reveal partner', 'veil', { bind: 'veil' }),
          btn('next partner', 'next', { bind: 'next' }),
          btn('recording view', 'rec', { bind: 'rec' }),
          note('recording view hides the menu button and notifications. your widgets stay visible.'),
        ])],
      ] },
      { id: 'privacy', label: 'privacy', cols: [
        [grp('location', [
          chk('hideLocation', 'hide flags & countries', { dep: 'streamer' }),
          note('hides flags in chat and in the country filter. location messages stay blurred until you hover them.'),
        ])],
        [grp('chat & camera', [
          chk('blurChat', 'blur partner messages', { dep: 'streamer' }),
          chk('hideSelf', 'hide own preview'),
        ])],
      ] },
    ] },
    { id: 'widgets', label: 'widgets', icon: IC.layers, tabs: [
      { id: 'widgets', label: 'widgets', cols: [
        [grp('select widget', [
          sel('wSel', null, WIDGETS),
          chk(() => 'w_' + S.wSel, 'show selected widget'),
          btn('reset widget position', 'resetWidget'),
          sel(() => S.wSel + 'Anchor', null, ANCHORS, { pick: pickAnchor }),
          sld(() => S.wSel + 'Scale', 'widget scale', 0.5, 2, 0.05, x2),
          btn('recording view', 'rec', { bind: 'rec' }),
        ])],
        [
          grp('watermark', [
            chk('watermarkTheme', 'follow menu theme'),
            chk('wmLogo', 'show logo'),
            txt('wmText', 'logo text', 24, { dep: 'wmLogo', ph: 'logo only' }),
            chk('wmName', 'show name'),
            txt('wmNick', 'your name', 24, { dep: 'wmName', ph: 'type your name' }),
            chk('wmFps', 'show fps'),
            chk('wmTime', 'show time'),
            chk('wmPartners', 'show partner count'),
            chk('wmSession', 'show session time'),
          ], wsel('watermark')),
          grp('session stats', [chk('statsTheme', 'follow menu theme'), chk('stSession', 'session time'), chk('stPartners', 'partners met'), chk('stCurrent', 'current chat time')], wsel('stats')),
          grp('clock', [chk('clockTheme', 'follow menu theme'), chk('clSeconds', 'show seconds'), chk('clDate', 'show date')], wsel('clock')),
          grp('keybinds', [chk('bindsTheme', 'follow menu theme'), chk('kbActive', 'only active features')], wsel('binds')),
        ],
      ] },
      { id: 'style', label: 'style', cols: [
        [grp('appearance', [
          sld('wBg', 'background opacity', 0, 100, 1, pct),
          chk('wLine', 'accent line'),
          chk('wShadow', 'drop shadow'),
          sel('wFont', 'font', [['segoe', 'segoe ui'], ['mono', 'monospace']]),
        ])],
        [grp('behaviour', [
          chk('widgetsOn', 'show widgets', { bind: 'widgets' }),
          btn('reset all positions', 'resetAllWidgets'),
          note('while this menu is open you can drag widgets with the mouse.'),
        ])],
      ] },
    ] },
    { id: 'media', label: 'media', icon: IC.cam, tabs: [
      { id: 'camera', label: 'camera', cols: [
        [grp('camera', [
          dev('videoinput', 'device'),
          sel('camQual', 'resolution', [['max', 'max sensor (up to 4k)'], ['1080p', '1080p full hd'], ['720p', '720p hd'], ['480p', '480p sd'], ['auto', 'auto (site default)']]),
          sel('camFps', 'target frame rate', [['max', 'max hardware (up to 120 fps)'], ['120', '120 fps'], ['60', '60 fps'], ['30', '30 fps'], ['auto', 'auto (site default)']]),
          sel('camBitrate', 'stream quality (bitrate)', [['max', 'max (4.5 mbps · sharp)'], ['high', 'high (2.5 mbps)'], ['auto', 'auto (browser default)']]),
          chk('camOff', 'pause camera', { bind: 'cam' }),
          chk('mirrorSelf', 'mirror own preview'),
          btn('refresh devices', 'refreshDevices'),
        ])],
        [grp('active camera', [
          inf('camName', 'device'), inf('camRes', 'resolution'), inf('camFps', 'frame rate'), inf('camMax', 'hardware max'), inf('camState', 'state'),
          btn('max studio preset', 'fxMaxPreset'),
          btn('reset camera & image', 'camReset'),
          note('note: many usb webcams run 60 fps only at 720p and cap 1080p at 30 fps.'),
        ])],
      ] },
      { id: 'image', label: 'image', cols: [
        [grp('image', [
          chk('fx', 'image controls'),
          chk('fxMirror', 'mirror image', { dep: 'fx' }),
          sel('fxRotate', 'rotate', [['0', 'normal'], ['90', '90° right'], ['180', 'upside down'], ['270', '90° left']], { dep: 'fx' }),
          chk('fxAuto', 'auto framing (follows your face)', { dep: 'fx' }),
          sld('fxZoom', 'zoom', 1, 4, 0.05, x2, { dep: 'fx', off: () => S.fxAuto }),
          sld('fxPanX', 'move left / right', -100, 100, 1, sideFmt('left', 'right'), { dep: 'fx', off: fxNoPan }),
          sld('fxPanY', 'move up / down', -100, 100, 1, sideFmt('up', 'down'), { dep: 'fx', off: fxNoPan }),
        ]), grp('enhance & color', [
          sld('fxSharp', 'sharpness', 0, 100, 1, (v) => (v ? Math.round(v) + '%' : 'off'), { dep: 'fx' }),
          sld('fxDenoise', 'noise / skin smooth', 0, 100, 1, (v) => (v ? Math.round(v) + '%' : 'off'), { dep: 'fx' }),
          sld('fxBright', 'brightness', 50, 150, 1, pct, { dep: 'fx' }),
          sld('fxContrast', 'contrast', 50, 150, 1, pct, { dep: 'fx' }),
          sld('fxSat', 'saturation', 50, 180, 1, pct, { dep: 'fx' }),
          sld('fxWarm', 'warmth', -100, 100, 1, (v) => (v ? (v < 0 ? 'cool ' : 'warm ') + Math.abs(Math.round(v)) : 'neutral'), { dep: 'fx' }),
          sld('fxBoost', 'low light boost', 0, 100, 1, (v) => (v ? Math.round(v) + '%' : 'off'), { dep: 'fx' }),
          btn('max studio preset', 'fxMaxPreset'),
          btn('reset image', 'fxReset'),
        ])],
        [grp('your partner sees', [
          pvw(),
          inf('fxState', 'state'),
          note('runs on your pc. ome.tv still gets your real camera – only the picture you send changes.'),
        ]), grp('background', [
          sel('fxBg', 'background', [['off', 'off'], ['blur', 'blur'], ['color', 'color']], { dep: 'fx' }),
          sld('fxBgBlur', 'blur strength', 10, 100, 1, pct, { dep: 'fx', show: () => S.fxBg === 'blur' }),
          swatch('fxBgColor', 'color', BG_COLORS, { dep: 'fx', show: () => S.fxBg === 'color' }),
          note('a small ai model finds you in the picture (google mediapipe, the same library ome.tv uses). it loads once and runs on your pc.'),
        ])],
      ] },
      { id: 'microphone', label: 'microphone', cols: [
        [grp('microphone', [
          dev('audioinput', 'device'),
          mtr('input level'),
          chk('micMute', 'mute microphone', { bind: 'mic' }),
          chk('ptt', 'push to talk (hold key)', { bind: 'ptt' }),
        ])],
        [grp('processing', [
          chk('ns', 'noise suppression'),
          chk('ec', 'echo cancellation'),
          chk('agc', 'auto gain control'),
          inf('micName', 'active'),
        ])],
      ] },
      { id: 'audio', label: 'audio', cols: [
        [grp('output', [
          dev('audiooutput', 'speaker'),
          btn('play test sound', 'testSound'),
        ])],
        [grp('partner', [
          sld('partnerVol', 'partner volume', 0, 100, 1, pct),
          chk('partnerMute', 'mute partner', { bind: 'partner' }),
        ])],
      ] },
      { id: 'access', label: 'access', cols: [
        [grp('camera & mic access', [
          sel('mediaAccess', 'when ome.tv asks', [['ask', 'ask me'], ['allow', 'always allow'], ['deny', 'always block']], { pick: pickAccess }),
          inf('access', 'right now'),
          inf('mediaState', 'last start'),
          btn('allow & retry', 'allowAccess'),
          note('moggtv asks before ome.tv may use your camera and microphone. "nur diesmal" lasts until you close moggtv.'),
        ])],
        [grp('devices', [
          inf('hasCam', 'camera'),
          inf('hasMic', 'microphone'),
          btn('check devices', 'scanDevices'),
          btn('windows camera settings', 'winCam'),
          btn('windows microphone settings', 'winMic'),
          note('ome.tv needs a real webcam and microphone. virtual cameras (obs, manycam …) are blocked by ome.tv.'),
        ])],
      ] },
    ] },
    { id: 'chat', label: 'chat', icon: IC.chat, tabs: [
      { id: 'history', label: 'history', cols: [
        [grp('partners', [
          chk('histOn', 'save partner history'),
          { t: 'hsearch' },
          sel('histFilter', null, [['all', 'all partners'], ['chat', 'only with messages'], ['star', 'only starred']]),
          { t: 'hlist' },
        ])],
        [
          grp('partner', [{ t: 'hdet' }]),
          grp('saved', [
            inf('histInfo', 'saved'),
            btn('clear history', 'histClear', { warn: true }),
            note('only on this pc, in the moggtv folder. no pictures – just time, country and chat. starred partners stay when you clear.'),
          ]),
        ],
      ] },
      { id: 'chat', label: 'chat', cols: [
        [grp('messages', [
          chk('timestamps', 'message timestamps'),
          sld('chatScale', 'text size', 80, 150, 5, pct),
          chk('blurChat', 'blur partner messages', { dep: 'streamer' }),
        ])],
        [grp('alerts', [
          chk('alertPartner', 'flash taskbar on new partner'),
          chk('alertMessage', 'flash taskbar on new message'),
          chk('alertSound', 'play sound'),
          sld('soundVol', 'sound volume', 0, 100, 1, pct, { dep: 'alertSound' }),
          btn('test sound', 'testSound'),
          note('alerts only fire while moggtv is in the background.'),
        ])],
      ] },
    ] },
    { id: 'app', label: 'app', icon: IC.monitor, tabs: [
      { id: 'window', label: 'window', cols: [
        [grp('window', [
          chk('topmost', 'always on top'),
          sld('$zoom', 'page zoom', 50, 200, 5, pct, { get: () => Math.round(ui.zoom * 100), put: (v) => send({ cmd: 'zoomSet', value: v / 100 }), lazy: true }),
          btn('fullscreen', 'fullscreen', { bind: 'full' }),
          btn('reload page', 'reload', { key: 'F5' }),
        ])],
        [grp('network', [
          chk('stayLoggedIn', 'stay logged in'),
          chk('blockTrackers', 'block trackers & analytics'),
          note('your ome.tv login stays in moggtv\'s own browser profile on this pc.'),
        ])],
      ] },
      { id: 'identity', label: 'identity', cols: [
        [grp('browser session & profile', [
          inf('fpProfile', 'active profile'),
          inf('fpUa', 'browser version'),
          inf('fpGpu', 'webgl adapter'),
          chk('fpSpoof', 'privacy fingerprint shield'),
        ])],
        [grp('reset & switch account', [
          btn('new browser session (reset & restart)', 'newSession', { warn: true }),
          btn('new fingerprint & clear data (reload)', 'newFpSeed'),
          note('closes ome.tv, rotates to a fresh local browser profile folder (no cookies, cache, storage or device ids) with a new browser/hardware fingerprint, and restarts ready to log in. public ip changes only via router/vpn.'),
        ])],
      ] },
      { id: 'updates', label: 'updates', cols: [
        [grp('auto update (github)', [
          inf('updCur', 'installed'),
          inf('updStatus', 'status'),
          chk('updCheck', 'check on startup'),
          chk('updAuto', 'auto install updates'),
          btn('check for updates', 'checkUpdate', { off: () => upd.checking }),
          btn('install update now', 'installUpdate', { off: () => upd.checking }),
        ])],
        [grp('repository', [
          txt('updRepo', 'github repo', 80, { ph: 'caedesdev/moggtv-releases' }),
          txt('updToken', 'access token (private repo)', 200, { ph: 'optional github token', pw: true }),
          note('keeps updates synced from github releases. private repos require a read-only token; public release repos work without one.'),
        ])],
      ] },
      { id: 'account', label: 'account', cols: [
        [grp('ome.tv account', [
          inf('login', 'status'),
          btn('log out & clear site data', 'clearData', { warn: true }),
          btn('new browser session (reset & restart)', 'newSession', { warn: true }),
          note('clear site data wipes cookies & cache. new browser session swaps to a brand-new profile folder + new fingerprint and restarts.'),
        ])],
        [grp('session', [inf('session', 'session time'), inf('partners', 'partners met'), inf('msgs', 'messages received')])],
      ] },
    ] },
    { id: 'binds', label: 'keybinds', icon: IC.key, tabs: [
      { id: 'hotkeys', label: 'hotkeys', cols: [
        [grp('general', [bnd('menu', 'open menu'), bnd('veil', 'hide / reveal partner'), bnd('next', 'next partner'), bnd('streamer', 'streamer mode'), bnd('rec', 'recording view'), bnd('widgets', 'show widgets'), bnd('full', 'fullscreen')])],
        [grp('media', [bnd('mic', 'mute microphone'), bnd('cam', 'pause camera'), bnd('partner', 'mute partner'), bnd('ptt', 'push to talk (hold)')]),
          grp('how it works', [note('click a key box, then press a key. esc cancels, backspace removes the bind. always active: F5 reload, ctrl +/−/0 zoom, esc closes.')])],
      ] },
    ] },
    { id: 'config', label: 'config', icon: IC.cog, bottom: true, tabs: [
      { id: 'config', label: 'config', cols: [
        [grp('updates', [
          btn('check for updates', 'checkUpdate', { off: () => upd.checking }),
          btn('install update now', 'installUpdate', { off: () => upd.checking }),
          inf('updCur', 'installed'),
          inf('updStatus', 'status'),
          chk('updCheck', 'check on startup'),
          chk('updAuto', 'auto install updates'),
        ]), grp('session & privacy', [
          btn('new browser session (reset & restart)', 'newSession', { warn: true }),
          chk('fpSpoof', 'privacy fingerprint shield'),
          inf('fpProfile', 'active profile'),
        ]), grp('export & import', [
          btn('export config (.json)', 'exportConfig'),
          btn('import config (.json)', 'importConfig'),
          btn('copy config json', 'copyConfig'),
          { t: 'cfgbox' },
          btn('apply pasted json', 'importConfigText'),
          note('exports and imports everything: theme, active features, widgets, overlay positions, image controls and keybinds.'),
        ])],
        [grp('settings', [
          btn('reset theme', 'resetTheme'),
          btn('reset overlay & widget positions', 'resetAllWidgets'),
          btn('reset all settings', 'resetAll', { warn: true }),
          note('everything is saved automatically. drag widgets (with menu open), the ip card, the geo map or the top banner freely.'),
        ]), grp('about', [inf('ver', 'version'), inf('engine', 'engine'), note('moggtv is an unofficial desktop client for ome.tv.')])],
      ] },
    ] },
  ];
  if (!CATS.some((c) => c.id === ui.cat)) ui.cat = 'visuals';

  const vtrack = () => liveTracks('video')[0];
  const vset = () => { const t = vtrack(); return (t && t.getSettings && t.getSettings()) || {}; };
  const INFO = {
    histInfo: () => {
      if (!hist.loaded) return 'loading …';
      const st = hist.list.filter((en) => en.s).length;
      return hist.list.length + (hist.list.length === 1 ? ' partner' : ' partners') + (st ? ' · ' + st + ' starred' : '');
    },
    camName: () => { const t = vtrack(); return t ? t.label || 'camera' : '—'; },
    camRes: () => { const s = vset(); return s.width ? `${s.width} × ${s.height}` : '—'; },
    camFps: () => { const s = vset(); return s.frameRate ? Math.round(s.frameRate) + ' fps' : '—'; },
    camMax: () => {
      const t = vtrack();
      if (!t || typeof t.getCapabilities !== 'function') return '—';
      try {
        const c = t.getCapabilities();
        const w = c.width && c.width.max;
        const h = c.height && c.height.max;
        const f = c.frameRate && c.frameRate.max;
        return (w && h ? `${w} × ${h}` : '—') + (f ? ` · ${Math.round(f)} fps` : '');
      } catch (_) { return '—'; }
    },
    camState: () => (!vtrack() ? 'not started' : S.camOff ? 'paused' : 'live'),
    fxState: () => {
      if (!FX_OK) return 'not supported here';
      if (fx.fails >= 3) return 'error · ' + fx.err;
      if (!S.fx) return 'off · original image';
      if (!mainCamTrack()) return 'camera not started';
      if (!fxLive()) return fxWanted() ? 'starting …' : 'original image';
      if (S.camOff) return 'camera paused';
      const bits = ['live', fx.fps + ' fps'];
      if (S.fxBg !== 'off' || S.fxAuto) {
        if (mp.state === 'loading') bits.push('loading ai …');
        else if (mp.state === 'failed') bits.push('ai unavailable');
        else if (S.fxAuto) bits.push(performance.now() - fx.faceT < 2000 ? 'face found' : 'looking for face');
      }
      return bits.join(' · ');
    },
    micName: () => { const t = liveTracks('audio')[0]; return t ? t.label || 'microphone' : 'not started'; },
    access: () => (access.ask ? 'waiting for your answer' : S.mediaAccess === 'allow' ? 'always allowed' : S.mediaAccess === 'deny' ? 'always blocked'
      : access.session === 'allow' ? 'allowed until restart' : access.session === 'deny' ? 'blocked until restart' : 'not asked yet'),
    mediaState: () => STATE_LABEL[access.state] || 'not started',
    hasCam: () => devState(access.scan && access.scan.camera),
    hasMic: () => devState(access.scan && access.scan.microphone),
    login: () => (loginState() ? 'session saved' : 'no session'),
    session: () => dur(Date.now() - stats.start),
    partners: () => String(stats.partners),
    msgs: () => String(stats.msgs),
    ver: () => 'v' + VERSION,
    fpProfile: () => ACTIVE_PROFILE + ' · ' + S.fpSeed,
    fpUa: () => PRIV.active ? 'Chrome ' + PRIV.maj : 'default',
    fpGpu: () => PRIV.active ? PRIV.renderer.replace(/^ANGLE \([^,]+,\s*/, '').replace(/ Direct3D11.*$/, '') : 'native gpu',
    updCur: () => 'v' + VERSION,
    updStatus: () => {
      if (upd.state === 'checking') return 'checking …';
      if (upd.state === 'up_to_date') return 'up to date (' + (upd.latest || 'v' + VERSION) + ')';
      if (upd.state === 'available') return 'update ' + upd.latest + ' available';
      if (upd.state === 'downloading') return 'downloading ' + upd.latest + ' …';
      if (upd.state === 'installing') return 'installing & restarting …';
      if (upd.state === 'error') return upd.err || 'update error';
      return 'ready';
    },
    engine: () => { const m = navigator.userAgent.match(/Edg\/([\d.]+)/); return m ? 'webview2 ' + m[1] : 'webview2'; },
  };
  const upd = { state: 'idle', latest: '', err: '', checking: false };

  // ── Menü-Styles (Shadow DOM → kollidiert nicht mit dem CSS der Seite) ───
  const UI_CSS = `
:host{all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;color:#e7e8ee;font:12px/1.4 "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;-webkit-font-smoothing:antialiased;--acc:#ff4fa3;--acc-rgb:255,79,163;--op:.86;--blur:16px;--ms:1}
*,*::before,*::after{box-sizing:border-box}
button,input{font:inherit;color:inherit;margin:0}
button{cursor:pointer}
svg{display:block}
.hidden{display:none!important}

.fab{position:fixed;top:12px;right:12px;width:34px;height:34px;padding:0;border-radius:9px;border:1px solid rgba(255,255,255,.08);background:rgba(11,11,15,.72);backdrop-filter:blur(10px);display:grid;place-items:center;color:var(--acc);pointer-events:auto;opacity:.58;box-shadow:0 6px 18px rgba(0,0,0,.35);transition:opacity .16s,border-color .16s,transform .16s cubic-bezier(.16,1,.3,1),box-shadow .16s}
.fab:hover,.fab.on{opacity:1;border-color:rgba(var(--acc-rgb),.6);transform:scale(1.06);box-shadow:0 8px 22px rgba(0,0,0,.45),0 0 16px rgba(var(--acc-rgb),.22)}
.fab:active{transform:scale(.95)}
.fab svg{width:18px;height:18px;filter:drop-shadow(0 0 6px rgba(var(--acc-rgb),.6))}
.fab .dot{position:absolute;top:-3px;right:-3px;width:10px;height:10px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 2px #0b0b0f;display:none}
.fab.live{opacity:.92}
.fab.live .dot{display:block;animation:pulseDot 1.6s ease-in-out infinite}

.widgets{position:fixed;inset:0;pointer-events:none}
.win{position:fixed;left:0;top:0;width:700px;height:470px;display:none;border-radius:11px;overflow:hidden;background:rgba(11,11,15,var(--op));backdrop-filter:blur(var(--blur)) saturate(1.25);border:1px solid rgba(255,255,255,.08);box-shadow:0 30px 80px rgba(0,0,0,.58),0 0 0 1px rgba(0,0,0,.35),0 0 44px rgba(var(--acc-rgb),.09),inset 0 1px 0 rgba(255,255,255,.06);pointer-events:auto;transform:scale(var(--ms));transform-origin:0 0}
.win.open{display:flex}
.win.anim.open{animation:pop .2s cubic-bezier(.16,1,.3,1)}
.win.anim.closing{animation:popOut .13s ease-in forwards;pointer-events:none}
.win .resize{position:absolute;right:0;bottom:0;width:18px;height:18px;cursor:nwse-resize;z-index:5;background:linear-gradient(135deg,transparent 0 50%,rgba(255,255,255,.18) 50% 58%,transparent 58% 66%,rgba(255,255,255,.3) 66% 76%,transparent 76%);border-bottom-right-radius:10px;opacity:.65;transition:opacity .15s}
.win .resize:hover{opacity:1;background:linear-gradient(135deg,transparent 0 50%,rgba(var(--acc-rgb),.45) 50% 58%,transparent 58% 66%,rgba(var(--acc-rgb),.75) 66% 76%,transparent 76%)}
.shot-modal{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(5,5,8,.9);backdrop-filter:blur(10px);cursor:zoom-out;pointer-events:auto;z-index:2147483000;animation:fadeIn .16s ease-out}
.shot-modal img{max-width:92vw;max-height:88vh;border-radius:14px;box-shadow:0 30px 80px rgba(0,0,0,.8),0 0 0 1px rgba(var(--acc-rgb),.35);animation:popImg .2s cubic-bezier(.16,1,.3,1)}
.shot-modal .close{position:absolute;top:18px;right:18px;width:40px;height:40px;border-radius:50%;border:none;background:rgba(0,0,0,.55);color:#fff;font:700 22px/1 "Segoe UI",system-ui,sans-serif;cursor:pointer;transition:background .15s,transform .15s}
.shot-modal .close:hover{background:var(--acc);transform:scale(1.06)}
@keyframes pop{from{opacity:0;transform:translateY(8px) scale(calc(var(--ms) * .955))}}
@keyframes popOut{to{opacity:0;transform:translateY(6px) scale(calc(var(--ms) * .96))}}
@keyframes popImg{from{opacity:0;transform:scale(.95)}}
@keyframes fadeIn{from{opacity:0}}
@keyframes pulseDot{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.22);opacity:.75}}

.side{width:56px;flex:none;display:flex;flex-direction:column;align-items:center;padding:12px 0 10px;background:rgba(0,0,0,.28);border-right:1px solid rgba(255,255,255,.05)}
.brand{width:36px;height:36px;display:grid;place-items:center;margin-bottom:12px;color:var(--acc);filter:drop-shadow(0 0 10px rgba(var(--acc-rgb),.55))}
.brand svg{width:24px;height:24px}
.cats{display:flex;flex-direction:column;align-items:center;gap:3px}
.grow{flex:1}
.cat{position:relative;width:40px;height:38px;padding:0;border:0;border-radius:8px;background:transparent;color:#5c5f6c;display:grid;place-items:center;transition:color .16s,background .16s,transform .14s cubic-bezier(.16,1,.3,1)}
.cat svg{width:18px;height:18px;transition:transform .16s cubic-bezier(.16,1,.3,1)}
.cat:hover{color:#b3b6c2;background:rgba(255,255,255,.04)}
.cat:active{transform:scale(.93)}
.cat.on{color:var(--acc);background:rgba(var(--acc-rgb),.11)}
.cat.on svg{filter:drop-shadow(0 0 6px rgba(var(--acc-rgb),.75));transform:scale(1.06)}
.cat.on::before{content:"";position:absolute;left:-8px;top:10px;bottom:10px;width:3px;border-radius:0 3px 3px 0;background:var(--acc);box-shadow:0 0 10px rgba(var(--acc-rgb),.9);animation:barY .18s cubic-bezier(.16,1,.3,1)}

.main{flex:1;min-width:0;display:flex;flex-direction:column}
.top{height:44px;flex:none;display:flex;align-items:stretch;padding:0 8px;border-bottom:1px solid rgba(255,255,255,.05);cursor:move;user-select:none}
.tabs{display:flex}
.tab{position:relative;padding:0 12px;border:0;background:transparent;color:#6c6f7c;font-weight:600;letter-spacing:.01em;transition:color .15s}
.tab:hover{color:#c3c5cf}
.tab.on{color:#f3f3f7}
.tab.on::after{content:"";position:absolute;left:12px;right:12px;bottom:-1px;height:2px;border-radius:2px;background:var(--acc);box-shadow:0 0 10px rgba(var(--acc-rgb),.85);animation:barX .18s cubic-bezier(.16,1,.3,1)}
.grab{flex:1}
.name{align-self:center;margin-right:6px;color:#4f525e;font-weight:700;font-size:10.5px;letter-spacing:.16em}
.name b{color:var(--acc);font-weight:700}
.x{align-self:center;width:26px;height:26px;padding:0;border:0;border-radius:6px;background:transparent;color:#6c6f7c;font-size:12px;transition:background .15s,color .15s,transform .12s}
.x:hover{background:rgba(255,255,255,.06);color:#fff}
.x:active{transform:scale(.9)}

.body{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:12px}
.pane{min-height:0;overflow:auto;display:flex;flex-direction:column;gap:12px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.12) transparent}
.grp{flex:none;padding:10px 12px 12px;border-radius:9px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.058);box-shadow:inset 0 1px 0 rgba(255,255,255,.035);transition:border-color .16s,background .16s}
.grp:hover{border-color:rgba(255,255,255,.1)}
.win.anim .pane.swap .grp{animation:grpIn .2s cubic-bezier(.16,1,.3,1) both}
.win.anim .pane.swap .grp:nth-child(2){animation-delay:.03s}
.win.anim .pane.swap .grp:nth-child(3){animation-delay:.06s}
.grp h4{margin:0 0 10px;display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;color:#eeeef3}
.grp h4::before{content:"";width:2px;height:12px;border-radius:2px;background:var(--acc);box-shadow:0 0 8px rgba(var(--acc-rgb),.9)}
.ctl+.ctl{margin-top:9px}
.ctl.off{opacity:.35;pointer-events:none}
.lbl{color:#b6b8c4;transition:color .14s}

.chk{display:flex;align-items:center;gap:9px;min-height:20px;cursor:pointer;user-select:none}
.chk:hover .lbl{color:#eceef3}
.chk input{position:absolute;opacity:0;pointer-events:none}
.box{position:relative;flex:none;width:14px;height:14px;border-radius:4px;border:1px solid #3a3c47;background:rgba(0,0,0,.35);transition:background .15s,border-color .15s,box-shadow .15s,transform .14s cubic-bezier(.16,1,.3,1)}
.box::after{content:"";position:absolute;left:4px;top:1.5px;width:4px;height:7px;border:solid #fff;border-width:0 1.8px 1.8px 0;transform:rotate(45deg) scale(0);opacity:0;transition:transform .14s cubic-bezier(.16,1,.3,1),opacity .12s}
.chk input:checked+.box{background:var(--acc);border-color:var(--acc);box-shadow:0 0 10px rgba(var(--acc-rgb),.65);transform:scale(1.04)}
.chk input:checked+.box::after{transform:rotate(45deg) scale(1);opacity:1}
.chk:active .box{transform:scale(.9)}
@keyframes barY{from{transform:scaleY(0);opacity:0}}
@keyframes barX{from{transform:scaleX(.25);opacity:0}}
@keyframes grpIn{from{opacity:0;transform:translateY(6px)}}
.chk input:focus-visible+.box{outline:1px solid var(--acc);outline-offset:2px}
.chk .lbl{flex:1}

kbd{flex:none;min-width:30px;height:18px;padding:0 6px;display:inline-grid;place-items:center;border-radius:4px;border:1px solid #2c2e38;background:rgba(0,0,0,.4);color:#8b8e9b;font:600 10px/1 "Segoe UI",sans-serif;letter-spacing:.04em;cursor:pointer;transition:color .12s,border-color .12s}
kbd:hover{color:#fff;border-color:rgba(var(--acc-rgb),.6)}
kbd.wait{color:var(--acc);border-color:var(--acc);box-shadow:0 0 8px rgba(var(--acc-rgb),.5)}
kbd.fixed{cursor:default}
kbd.fixed:hover{color:#8b8e9b;border-color:#2c2e38}

.sel .lbl,.txt .lbl,.clr .lbl{display:block;margin-bottom:5px}
.dd{width:100%;height:28px;display:flex;align-items:center;gap:8px;padding:0 10px;border-radius:5px;border:1px solid #2a2c36;background:rgba(0,0,0,.35);color:#d7d8e0;text-align:left;transition:border-color .12s}
.dd:hover,.dd.open{border-color:rgba(var(--acc-rgb),.55)}
.dd .v{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.dd i{flex:none;width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;border-top:5px solid #6c6f7c}
.dd.open i{border-top-color:var(--acc)}
.ddl{position:fixed;left:0;top:0;max-height:230px;overflow:auto;padding:4px;border-radius:7px;background:rgba(13,13,18,.98);border:1px solid rgba(var(--acc-rgb),.35);box-shadow:0 16px 40px rgba(0,0,0,.6);pointer-events:auto;transform:scale(var(--ms));transform-origin:0 0;scrollbar-width:thin;animation:ddIn .14s cubic-bezier(.16,1,.3,1)}
.opt{display:block;width:100%;padding:6px 8px;border:0;border-radius:4px;background:transparent;color:#c5c7d1;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:background .12s,color .12s}
.opt:hover{background:rgba(255,255,255,.06);color:#fff}
.opt.on{color:var(--acc)}
.ddl .empty{padding:6px 8px;color:#6c6f7c}

.sld .head,.meter .head{display:flex;justify-content:space-between;gap:10px;margin-bottom:5px;color:#b6b8c4}
.sld .val{color:var(--acc);font-weight:600;font-variant-numeric:tabular-nums}
.meter .val{color:#8b8e9b}
input[type=range]{-webkit-appearance:none;appearance:none;display:block;width:100%;height:14px;background:transparent;cursor:pointer;--p:50%}
input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:4px;background:linear-gradient(90deg,var(--acc) 0 var(--p),#262833 var(--p) 100%)}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;margin-top:-4px;border-radius:50%;background:#fff;border:2px solid var(--acc);box-shadow:0 0 8px rgba(var(--acc-rgb),.8);transition:transform .12s cubic-bezier(.16,1,.3,1),box-shadow .12s}
input[type=range]:hover::-webkit-slider-thumb,input[type=range]:active::-webkit-slider-thumb{transform:scale(1.18);box-shadow:0 0 12px rgba(var(--acc-rgb),.95)}
input[type=range]:focus{outline:none}

.btnrow,.bindrow{display:flex;align-items:center;gap:8px}
.bindrow{justify-content:space-between;min-height:20px}
.btn{flex:1;height:28px;padding:0 12px;border-radius:6px;border:1px solid #2a2c36;background:rgba(0,0,0,.32);color:#d0d1da;font-weight:600;transition:border-color .14s,background .14s,color .14s,transform .1s,box-shadow .14s}
.btn:hover{border-color:rgba(var(--acc-rgb),.6);background:rgba(var(--acc-rgb),.1);color:#fff;box-shadow:0 0 14px rgba(var(--acc-rgb),.14)}
.btn:active{transform:scale(.98)}
.btn.warn:hover,.btn.armed{border-color:#ef4444;background:rgba(239,68,68,.14);color:#fff;box-shadow:0 0 14px rgba(239,68,68,.18)}

.tin{display:block;width:100%;height:28px;padding:0 10px;border-radius:6px;border:1px solid #2a2c36;background:rgba(0,0,0,.35);color:#e7e8ee;outline:none;transition:border-color .14s,box-shadow .14s}
.tin:focus{border-color:rgba(var(--acc-rgb),.65);box-shadow:0 0 0 2px rgba(var(--acc-rgb),.14)}
.tin::placeholder{color:#5c5f6c}

.hlist{display:flex;flex-direction:column;gap:4px}
.hrow{display:flex;align-items:center;gap:9px;width:100%;min-height:40px;padding:5px 8px;border:1px solid transparent;border-radius:7px;background:rgba(255,255,255,.03);color:#dfe1e8;font:inherit;text-align:left;cursor:pointer;transition:background .14s,border-color .14s,transform .12s}
.hrow:hover{background:rgba(255,255,255,.065)}
.hrow:active{transform:scale(.99)}
.hrow.on{border-color:rgba(var(--acc-rgb),.55);background:rgba(var(--acc-rgb),.1)}
@keyframes ddIn{from{opacity:0;transform:translateY(-4px) scale(calc(var(--ms) * .97))}}
.hfl{flex:none;display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background-color:rgba(255,255,255,.08);background-repeat:no-repeat;color:#8b8e9b;font:700 8px/1 "Segoe UI",system-ui,sans-serif}
.hfl.big{width:30px;height:30px;font-size:10px}
.hmid,.htit{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.hmid b,.htit b{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.htit b{font-size:13px}
.hmid small,.htit small{color:#7f8290;font-size:10.5px}
.hmid em,.htit em{color:var(--acc);font-style:normal;font-weight:700}
.hside{flex:none;display:flex;align-items:center;gap:5px;color:#8b8e9b;font-size:10.5px}
.hside svg{width:12px;height:12px}
.hstar{display:flex;color:var(--acc)}
.hstar svg,.hbtn.on svg{fill:currentColor}
.hnone{padding:8px 2px;color:#6c6f7c;font-size:11.5px;line-height:1.45}
.hhead{display:flex;align-items:center;gap:10px}
.hbtn{flex:none;display:grid;place-items:center;width:30px;height:30px;padding:0;border:1px solid #2a2c36;border-radius:6px;background:rgba(0,0,0,.25);color:#9a9daa;cursor:pointer}
.hbtn:hover{color:#fff;border-color:rgba(var(--acc-rgb),.5)}
.hbtn.on{color:var(--acc);border-color:rgba(var(--acc-rgb),.55)}
.hbtn svg{width:15px;height:15px}
.hlab{display:block;margin:12px 0 5px}
.hnote{height:56px;padding:7px 10px;resize:none;font:inherit;line-height:1.35}
.hip{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:7px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);font:600 12.5px/1.3 ui-monospace,Consolas,"Cascadia Mono",monospace;color:#eef0f5;user-select:text}
.hip .htag{margin-left:6px;padding:1px 6px;border-radius:999px;background:rgba(var(--acc-rgb),.18);color:var(--acc);font:600 10px/1.3 "Segoe UI",system-ui,sans-serif;font-style:normal;text-transform:uppercase;letter-spacing:.04em}
.hcopy{flex:none;padding:2px 8px;border:1px solid #2a2c36;border-radius:5px;background:rgba(0,0,0,.35);color:#b6b8c4;font:600 10.5px/1.3 "Segoe UI",system-ui,sans-serif;cursor:pointer}
.hcopy:hover{border-color:rgba(var(--acc-rgb),.6);color:#fff}
.hlog{display:flex;flex-direction:column;gap:6px;padding:8px;border-radius:8px;background:rgba(255,255,255,.025);border:1px solid rgba(255,255,255,.06)}
.hgr{display:flex;justify-content:space-between;gap:10px;padding:0 2px;font-size:11.5px}
.hgr .k{color:#7f8290;text-transform:uppercase;letter-spacing:.04em;font-weight:600;font-size:10.5px}
.hgr .v{color:#dfe1e8;text-align:right;overflow-wrap:anywhere;user-select:text}
.hmap{position:relative;width:100%;height:150px;margin-top:2px;border-radius:7px;overflow:hidden;background:#101218;border:1px solid rgba(255,255,255,.08);display:block;color:#7f8290;font-size:11.5px;cursor:grab;user-select:none}
.hmap:active{cursor:grabbing}
.hmap canvas{display:block;width:100%;height:100%;pointer-events:none}
.hmap-hud{position:absolute;left:7px;top:6px;display:flex;align-items:center;gap:4px;opacity:.5;transition:opacity .15s}
.hmap:hover .hmap-hud,.hmap-hud.on{opacity:1}
.hmap-z{padding:2px 6px;border-radius:5px;background:rgba(11,11,15,.76);color:#b6b8c4;font:600 9.5px/1.3 ui-monospace,Consolas,monospace;pointer-events:none}
.hmap-rst{padding:2px 6px;border:1px solid rgba(255,255,255,.14);border-radius:5px;background:rgba(11,11,15,.78);color:#d7d8e0;font:600 10px/1.3 "Segoe UI",system-ui,sans-serif;cursor:pointer}
.hmap-rst:hover{border-color:rgba(var(--acc-rgb),.7);color:#fff}
.hmap-cap{position:absolute;left:7px;bottom:6px;padding:2px 7px;border-radius:5px;background:rgba(11,11,15,.78);color:#fff;font-size:10.5px;font-weight:600;pointer-events:none}
.hmap-src{position:absolute;right:7px;bottom:6px;padding:2px 7px;border:1px solid rgba(255,255,255,.14);border-radius:5px;background:rgba(11,11,15,.78);color:#d7d8e0;font:600 9.5px/1.3 "Segoe UI",system-ui,sans-serif;letter-spacing:.03em;cursor:pointer}
.hmap-src:hover{border-color:rgba(var(--acc-rgb),.7);color:#fff}
.hpic{position:relative;display:inline-block;width:36px;height:36px;border-radius:50%;overflow:hidden;background:#1a1a22;border:1px solid rgba(255,255,255,.08);flex:0 0 auto;padding:0}
.hpic img{display:block;width:100%;height:100%;object-fit:cover}
.hpic .bdg{position:absolute;right:-2px;bottom:-2px;width:16px;height:16px;border-radius:3px;background-size:cover;background-position:center;border:2px solid var(--mg-bg1);box-shadow:0 0 0 1px rgba(0,0,0,.4)}
.hpic.empty{display:flex;align-items:center;justify-content:center;background:transparent;border:none}
.hpic.big{width:56px;height:56px;cursor:zoom-in;transition:transform .15s}
.hpic.big:hover{transform:scale(1.04)}
.hpic.big .bdg{width:22px;height:22px;right:-4px;bottom:-4px;border-width:3px}
.priv .hpic img{filter:blur(6px);transition:filter .15s}
#mogg-shot-modal{position:fixed;inset:0;z-index:2147483646;display:none;align-items:center;justify-content:center;background:rgba(5,5,8,.85);backdrop-filter:blur(8px);cursor:zoom-out}
#mogg-shot-modal img{max-width:92vw;max-height:88vh;border-radius:14px;box-shadow:0 30px 80px rgba(0,0,0,.8),0 0 0 1px rgba(var(--mg-acc-rgb),.3)}
#mogg-shot-modal .close{position:absolute;top:16px;right:16px;width:36px;height:36px;border-radius:50%;border:none;background:rgba(0,0,0,.5);color:#fff;font:700 22px/1 "Segoe UI",system-ui,sans-serif;cursor:pointer}
#mogg-shot-modal .close:hover{background:var(--mg-acc)}
.hchat{display:flex;flex-direction:column;gap:6px;user-select:text}
.hmsg{max-width:88%;padding:6px 9px;border-radius:8px;background:rgba(255,255,255,.05);line-height:1.35;overflow-wrap:anywhere}
.hmsg.pt{align-self:flex-start;border-top-left-radius:3px}
.hmsg.me{align-self:flex-end;border-top-right-radius:3px;background:rgba(var(--acc-rgb),.13)}
.hwho{display:block;margin-bottom:2px;color:#7f8290;font-size:10px}
.htx{color:#e6e7ee;white-space:pre-wrap}
.hdel{width:100%;margin-top:12px}
.priv .htx,.priv .hnote,.priv .hfl,.priv .hmid b,.priv .hmid small,.priv .htit b,.priv .htit small,.priv .hlog,.priv .hmap canvas{filter:blur(5px);transition:filter .15s}
.priv .hmsg:hover .htx,.priv .hnote:focus,.priv .hrow:hover .hfl,.priv .hrow:hover b,.priv .hrow:hover small,.priv .hhead:hover .hfl,.priv .hhead:hover b,.priv .hhead:hover small,.priv .hlog:hover,.priv .hlog:hover .hmap canvas{filter:none}

.sws{display:flex;align-items:center;gap:7px}
.sws button{width:18px;height:18px;padding:0;border:0;border-radius:4px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.15);transition:transform .1s}
.sws button:hover{transform:scale(1.12)}
.sws button.on{box-shadow:0 0 0 2px #0b0b0f,0 0 0 3px #fff}
.sws input[type=color]{width:24px;height:20px;padding:0;border:1px solid #2a2c36;border-radius:4px;background:transparent;cursor:pointer}
.sws input[type=color]::-webkit-color-swatch-wrapper{padding:2px}
.sws input[type=color]::-webkit-color-swatch{border:0;border-radius:2px}
.hex{margin-left:auto;color:#8b8e9b;font:600 11px ui-monospace,Consolas,monospace}

.inf{display:flex;justify-content:space-between;gap:12px;min-height:18px;color:#8b8e9b}
.inf .val{min-width:0;color:#d7d8e0;text-align:right;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.meter .bar{height:6px;border-radius:6px;background:#262833;overflow:hidden}
.meter .bar i{display:block;width:0;height:100%;border-radius:6px;background:linear-gradient(90deg,var(--acc),#fff);box-shadow:0 0 8px rgba(var(--acc-rgb),.8)}
.note{margin:0;color:#6c6f7c;font-size:11px;line-height:1.45}
.pv{position:relative;aspect-ratio:16/9;border-radius:6px;overflow:hidden;background:#000;border:1px solid rgba(255,255,255,.06)}
.pv video{display:block;width:100%;height:100%;object-fit:contain}
.pv .pvs{position:absolute;inset:0;display:none;place-items:center;color:#6c6f7c;font-size:11px}
.pv.none .pvs{display:grid}
.pv.none video{visibility:hidden}

.bot{height:42px;flex:none;display:flex;align-items:center;gap:10px;padding:0 12px;border-top:1px solid rgba(255,255,255,.05)}
.bot .btn{flex:none}
.st{margin-left:auto;color:#5c5f6c;font-size:11px}
.st b{color:var(--acc);font-weight:600}

.toasts{position:fixed;top:14px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none}
.toast{display:flex;align-items:center;gap:8px;padding:7px 12px 7px 10px;border-radius:6px;background:rgba(11,11,15,.94);border:1px solid rgba(255,255,255,.07);box-shadow:0 10px 30px rgba(0,0,0,.5);font-weight:600;white-space:nowrap;pointer-events:auto;cursor:grab;user-select:none;animation:tin .16s ease-out;transition:opacity .2s,transform .2s}
.toast::before{content:"";flex:none;width:3px;height:14px;border-radius:2px;background:var(--acc);box-shadow:0 0 8px rgba(var(--acc-rgb),.9)}
.toast b{color:var(--acc);font-weight:600}
.toast.out{opacity:0;transform:translateY(-4px)}
@keyframes tin{from{opacity:0;transform:translateY(-6px)}}

.wg{position:fixed;color:#eceef3;font:600 12px/1.35 "Segoe UI",system-ui,sans-serif;white-space:nowrap;--wacc:var(--acc)}
.wg.mono{font-family:ui-monospace,"Cascadia Mono",Consolas,monospace;font-size:11.5px}
.card{border-radius:5px;overflow:hidden;background:rgba(10,10,14,var(--wbg,.72));box-shadow:var(--wsh,none)}
.wline{height:2px;background:var(--wacc);box-shadow:0 0 8px var(--wacc)}
.wrow{display:flex;align-items:center;padding:6px 10px}
.wsep{margin:0 7px;color:#5c5f6c}
.wbrand{color:var(--wacc)}
.card.pill{display:flex;align-items:center;height:28px;padding:0 2px;border-radius:8px;border:1px solid rgba(255,255,255,.08);background:rgba(12,12,16,var(--wbg,.72))}
.card.pill.ln{border-color:color-mix(in srgb,var(--wacc) 40%,transparent);box-shadow:var(--wsh,none),0 0 14px color-mix(in srgb,var(--wacc) 14%,transparent)}
.pill .seg{position:relative;display:flex;align-items:center;gap:6px;height:100%;padding:0 10px}
.pill .seg+.seg::before{content:"";position:absolute;left:0;top:8px;bottom:8px;width:1px;background:rgba(255,255,255,.13)}
.pill svg{width:14px;height:14px;flex:none;color:#8d90a0}
.pill .sg-logo,.pill .sg-logo svg{color:var(--wacc)}
.pill .sg-logo svg{filter:drop-shadow(0 0 5px color-mix(in srgb,var(--wacc) 55%,transparent))}
.pill .sg-fps span,.pill .sg-num span{font-variant-numeric:tabular-nums}
.pill .sg-fps span{display:inline-block;min-width:41px}
.wttl{padding:6px 10px 3px;color:var(--wacc)}
.wr{display:flex;justify-content:space-between;gap:22px;padding:2px 10px}
.wr:last-child{padding-bottom:7px}
.wr span:first-child{color:#8b8e9b;font-weight:500}
.wr.on span:last-child{color:var(--wacc)}
.wbig{padding:5px 12px 6px;font-size:20px;font-variant-numeric:tabular-nums;letter-spacing:.02em}
.wsub{padding:0 12px 7px;margin-top:-4px;color:#8b8e9b;font-weight:500}
.edit .wg{pointer-events:auto;cursor:move}
.edit .wg .card{outline:1px dashed rgba(var(--acc-rgb),.75);outline-offset:3px}

.mdl{position:fixed;inset:0;display:grid;place-items:center;padding:16px;pointer-events:auto;background:rgba(4,4,7,.55);backdrop-filter:blur(2px)}
.mdl.free{background:none;backdrop-filter:none;pointer-events:none}
.dlg{position:relative;width:min(392px,100%);border-radius:10px;overflow:hidden;pointer-events:auto;background:rgba(11,11,15,.96);backdrop-filter:blur(var(--blur)) saturate(1.25);border:1px solid rgba(var(--acc-rgb),.28);box-shadow:0 30px 80px rgba(0,0,0,.6),0 0 0 1px rgba(0,0,0,.35),0 0 44px rgba(var(--acc-rgb),.14)}
.dlg.in{animation:pop2 .18s ease-out}
@keyframes pop2{from{opacity:0;transform:translateY(8px) scale(.97)}}
.dlg::before{content:"";display:block;height:2px;background:var(--acc);box-shadow:0 0 12px rgba(var(--acc-rgb),.9)}
.mh{display:flex;align-items:center;gap:11px;padding:14px 12px 0 16px}
.mi{flex:none;width:34px;height:34px;border-radius:9px;display:grid;place-items:center;color:var(--acc);background:rgba(var(--acc-rgb),.1);border:1px solid rgba(var(--acc-rgb),.28)}
.mi svg{width:18px;height:18px;filter:drop-shadow(0 0 6px rgba(var(--acc-rgb),.75))}
.mi.bad{color:#ff6b81;background:rgba(255,92,122,.08);border-color:rgba(255,92,122,.3)}
.mi.bad svg{filter:drop-shadow(0 0 6px rgba(255,92,122,.6))}
.tt{flex:1;min-width:0}
.tt b{display:block;font-size:14px;font-weight:700;color:#f3f3f7}
.tt small{display:block;margin-top:1px;color:#6c6f7c;font-size:11px}
.tag{align-self:flex-start;margin:3px 4px 0 0;color:#4f525e;font-weight:700;font-size:10px;letter-spacing:.16em}
.tag b{color:var(--acc)}
.mh .x{align-self:flex-start}
.mp{margin:12px 16px 0;color:#b6b8c4;font-size:12.5px;line-height:1.5}
.rows{margin:12px 16px 0;border-radius:8px;background:rgba(255,255,255,.028);border:1px solid rgba(255,255,255,.055)}
.dr{display:flex;align-items:center;gap:10px;padding:8px 12px}
.dr+.dr{border-top:1px solid rgba(255,255,255,.05)}
.dr>svg{flex:none;width:16px;height:16px;color:#8b8e9b}
.dr .nm{flex:1;min-width:0}
.dr .nm span{display:block;color:#e7e8ee;font-weight:600}
.dr .nm small{display:block;color:#6c6f7c;font-size:11px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.dr .s{flex:none;display:flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:#8b8e9b}
.dr .s::before{content:"";width:7px;height:7px;border-radius:50%;background:currentColor;box-shadow:0 0 8px currentColor}
.dr .s.ok{color:#34d399}
.dr .s.bad{color:#ff5c7a}
.mw{margin:10px 16px 0;padding:8px 10px;border-radius:6px;background:rgba(255,92,122,.08);border:1px solid rgba(255,92,122,.25);color:#ffb3c1;font-size:11.5px;line-height:1.45}
.mb{display:flex;flex-wrap:wrap;gap:8px;padding:14px 16px 0}
.mb .btn{flex:1 0 auto;height:32px;padding:0 12px;white-space:nowrap}
.btn:focus-visible{outline:1px solid var(--acc);outline-offset:2px}
.btn.pri{background:var(--acc);border-color:var(--acc);color:#fff;box-shadow:0 0 16px rgba(var(--acc-rgb),.4)}
.btn.pri:hover{background:var(--acc);border-color:rgba(255,255,255,.7);color:#fff;filter:brightness(1.08)}
.mn{margin:12px 16px 14px;color:#6c6f7c;font-size:11px;line-height:1.45}
.mn b{color:#b6b8c4;font-weight:600}
`;

  // ── Menü ────────────────────────────────────────────────────────────────
  const MW = 700;
  const MH = 470;
  let R = null;
  let defs = [];
  let fitScale = 1;
  const kOf = (c) => (typeof c.k === 'function' ? c.k() : c.k);

  function buildUi() {
    if (R) {
      if (!R.host.isConnected) document.documentElement.appendChild(R.host);
      return;
    }
    const host = document.createElement('mogg-ui');
    const root = host.attachShadow({ mode: 'closed' });
    root.innerHTML = `<style>${UI_CSS}</style>
<button class="fab" type="button" title="moggtv menu" aria-label="moggtv menu">${IC.logo}<span class="dot"></span></button>
<div class="widgets"></div>
<div class="win" role="dialog" aria-label="moggtv">
  <aside class="side"><div class="brand">${IC.logo}</div><nav class="cats" data-top></nav><div class="grow"></div><nav class="cats" data-bot></nav></aside>
  <div class="main">
    <header class="top"><nav class="tabs"></nav><div class="grab"></div><span class="name">MOGG<b>TV</b></span><button class="x" type="button" data-act="close" aria-label="close">✕</button></header>
    <div class="body"><div class="pane"></div><div class="pane"></div></div>
    <footer class="bot"><button class="btn" type="button" data-act="saveTheme">save theme</button><span class="st"></span></footer>
  </div>
  <div class="resize" data-resize title="drag to resize"></div>
</div>
<div class="shot-modal hidden" data-shot><img alt=""><button type="button" class="close" data-shot-close title="close">×</button></div>
<div class="mdl free hidden" data-dlg="help"></div>
<div class="mdl hidden" data-dlg="ask"></div>
<div class="ddl hidden"></div>
<div class="toasts"></div>`;
    document.documentElement.appendChild(host);
    // Eingaben im Menü gehen die Seite nichts an (sonst schließt ome.tv z. B. eigene Popups beim Klick ins Menü).
    for (const type of ['click', 'dblclick', 'auxclick', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchstart', 'touchend',
      'wheel', 'keydown', 'keyup', 'keypress', 'input', 'change', 'focusin', 'focusout']) {
      host.addEventListener(type, (e) => e.stopPropagation());
    }
    const $ = (s) => root.querySelector(s);
    R = {
      host, root, fab: $('.fab'), win: $('.win'), tabs: $('.tabs'), panes: root.querySelectorAll('.pane'),
      catTop: $('[data-top]'), catBot: $('[data-bot]'), st: $('.st'), ddl: $('.ddl'), toasts: $('.toasts'), widgets: $('.widgets'),
      ask: $('[data-dlg=ask]'), help: $('[data-dlg=help]'), shot: $('[data-shot]'),
    };
    const cat = (c) => `<button class="cat" type="button" data-cat="${c.id}" title="${c.label}">${c.icon}</button>`;
    R.catTop.innerHTML = CATS.filter((c) => !c.bottom).map(cat).join('');
    R.catBot.innerHTML = CATS.filter((c) => c.bottom).map(cat).join('');
    root.addEventListener('click', onUiClick);
    root.addEventListener('input', onUiInput);
    root.addEventListener('change', onUiChange);
    root.addEventListener('pointerdown', onUiPointerDown);
    root.addEventListener('wheel', onUiWheel, { passive: false });
    root.addEventListener('dblclick', onUiDblClick);
    root.addEventListener('contextmenu', (e) => { if (e.target.closest('.hmap')) e.preventDefault(); });
    applyMenuVars();
    renderTab();
    renderWidgets();
  }

  function applyMenuVars() {
    if (!R) return;
    const h = R.host.style;
    h.setProperty('--acc', S.accent);
    h.setProperty('--acc-rgb', rgb(S.accent));
    h.setProperty('--op', String(clamp(S.menuOpacity, 30, 100) / 100));
    h.setProperty('--blur', clamp(S.menuBlur, 0, 40) + 'px');
    R.win.classList.toggle('anim', !!S.anim);
  }

  function renderTab() {
    if (!R) return;
    const cat = CATS.find((c) => c.id === ui.cat) || CATS[0];
    const tab = cat.tabs.find((t) => t.id === ui.tab[cat.id]) || cat.tabs[0];
    ui.tab[cat.id] = tab.id;
    closeDd();
    defs = [];
    R.root.querySelectorAll('.cat').forEach((el) => el.classList.toggle('on', el.dataset.cat === cat.id));
    R.tabs.innerHTML = cat.tabs.map((t) => `<button class="tab${t.id === tab.id ? ' on' : ''}" type="button" data-tab="${t.id}">${t.label}</button>`).join('');
    tab.cols.forEach((groups, i) => {
      R.panes[i].classList.remove('swap');
      R.panes[i].innerHTML = groups.map(groupHtml).join('');
      R.panes[i].scrollTop = 0;
      void R.panes[i].offsetWidth;
      R.panes[i].classList.add('swap');
    });
    if (cat.id === 'media') { refreshDevices(); scanDevices().then(syncMenu); }
    syncMenu();
    stopMeter();
    updateMeter();
  }

  function groupHtml(g) {
    const i = defs.push(g) - 1;
    return `<div class="grp" data-g="${i}"><h4>${g.title}</h4>${g.items.map(ctlHtml).join('')}</div>`;
  }

  function ctlHtml(c) {
    const i = defs.push(c) - 1;
    const chip = c.bind ? `<kbd data-bind="${c.bind}"></kbd>` : c.key ? `<kbd class="fixed">${c.key}</kbd>` : '';
    switch (c.t) {
      case 'chk': return `<label class="ctl chk" data-i="${i}"><input type="checkbox" data-k="${kOf(c)}"><i class="box"></i><span class="lbl">${c.label}</span>${chip}</label>`;
      case 'sld': return `<div class="ctl sld" data-i="${i}"><div class="head"><span>${c.label}</span><span class="val"></span></div><input type="range" min="${c.min}" max="${c.max}" step="${c.step}" data-i="${i}"></div>`;
      case 'sel':
      case 'dev': return `<div class="ctl sel" data-i="${i}">${c.label ? `<span class="lbl">${c.label}</span>` : ''}<button class="dd" type="button" data-dd="${i}"><span class="v"></span><i></i></button></div>`;
      case 'btn': return `<div class="ctl btnrow" data-i="${i}"><button class="btn${c.warn ? ' warn' : ''}" type="button" data-act="${c.act}">${c.label}</button>${chip}</div>`;
      case 'bind': return `<div class="ctl bindrow" data-i="${i}"><span class="lbl">${c.label}</span><kbd data-bind="${c.a}"></kbd></div>`;
      case 'hsearch': return `<div class="ctl txt" data-i="${i}"><input class="tin" type="text" maxlength="60" spellcheck="false" placeholder="search country, note or chat" data-i="${i}"></div>`;
      case 'hlist': hist.key = ''; return `<div class="ctl hlist" data-i="${i}" data-hl></div>`;
      case 'hdet': hist.key = ''; hist.dkey = ''; return `<div class="ctl hdet" data-i="${i}" data-hd></div>`;
      case 'cfgbox': return `<div class="ctl cfg" data-i="${i}"><textarea class="tin hnote" data-cfgbox spellcheck="false" placeholder="paste config json here to import …"></textarea></div>`;
      case 'txt': return `<div class="ctl txt" data-i="${i}"><span class="lbl">${c.label}</span><input class="tin" type="${c.pw ? 'password' : 'text'}" maxlength="${c.max || 40}" spellcheck="false" placeholder="${esc(c.ph || '')}" data-i="${i}"></div>`;
      case 'clr': return `<div class="ctl clr" data-i="${i}"><span class="lbl">${c.label}</span><div class="sws">${Object.keys(PRESETS).map((n) => `<button type="button" data-col="${PRESETS[n]}" title="${n}" style="background:${PRESETS[n]}"></button>`).join('')}<input type="color" data-i="${i}" title="custom color"><span class="hex"></span></div></div>`;
      case 'info': return `<div class="ctl inf" data-i="${i}"><span>${c.label}</span><span class="val" data-info="${c.id}"></span></div>`;
      case 'meter': return `<div class="ctl meter" data-i="${i}"><div class="head"><span>${c.label}</span><span class="val" data-meter-txt></span></div><div class="bar"><i data-meter></i></div></div>`;
      case 'note': return `<p class="ctl note">${c.text}</p>`;
      case 'pv': return `<div class="ctl pv none" data-i="${i}"><video data-pv muted autoplay playsinline></video><span class="pvs">camera not started</span></div>`;
      case 'sw': return `<div class="ctl clr" data-i="${i}"><span class="lbl">${c.label}</span><div class="sws">${c.cols.map((col) => `<button type="button" data-sw="${col}" title="${col}" style="background:${col}"></button>`).join('')}<input type="color" data-i="${i}" title="custom color"><span class="hex"></span></div></div>`;
      default: return '';
    }
  }

  function syncMenu() {
    if (!R) return;
    R.fab.classList.toggle('live', !!S.streamer);
    R.fab.classList.toggle('on', ui.open);
    R.fab.classList.toggle('hidden', !S.fab || ui.rec);
    if (ui.open) {
      clearTimeout(menuCloseT);
      R.win.classList.remove('closing');
      R.win.classList.add('open');
    } else if (R.win.classList.contains('open') && S.anim && !R.win.classList.contains('closing')) {
      R.win.classList.add('closing');
      menuCloseT = setTimeout(() => { R.win.classList.remove('open', 'closing'); }, 135);
    } else if (!S.anim) {
      clearTimeout(menuCloseT);
      R.win.classList.remove('open', 'closing');
    }
    R.root.querySelectorAll('[data-bind]').forEach((k) => {
      const a = k.dataset.bind;
      k.textContent = ui.binding === a ? '...' : keyName(S['key_' + a]);
      k.classList.toggle('wait', ui.binding === a);
      k.title = 'click to change the key';
    });
    const active = R.root.activeElement;
    R.root.querySelectorAll('.ctl[data-i]').forEach((el) => {
      const c = defs[+el.dataset.i];
      if (!c) return;
      el.classList.toggle('off', (!!c.dep && !S[c.dep]) || (!!c.off && c.off()));
      el.classList.toggle('hidden', !!c.show && !c.show());
      if (c.t === 'chk') {
        el.querySelector('input').checked = !!S[kOf(c)];
      } else if (c.t === 'sld') {
        const inp = el.querySelector('input');
        if (inp !== active) inp.value = String(c.get ? c.get() : S[kOf(c)]);
        const v = Number(inp.value);
        el.querySelector('.val').textContent = c.fmt(v);
        inp.style.setProperty('--p', ((v - c.min) / (c.max - c.min)) * 100 + '%');
      } else if (c.t === 'sel') {
        const v = S[kOf(c)];
        const o = c.opts.find((x) => x[0] === v);
        el.querySelector('.v').textContent = o ? o[1] : String(v);
      } else if (c.t === 'dev') {
        const cur = currentDevice(c.kind);
        el.querySelector('.v').textContent = cur.label || (cur.id ? 'selected device' : 'system default');
      } else if (c.t === 'txt') {
        const inp = el.querySelector('input');
        if (inp !== active) inp.value = S[c.k];
      } else if (c.t === 'hsearch') {
        const inp = el.querySelector('input');
        if (inp !== active) inp.value = hist.q;
      } else if (c.t === 'clr') {
        el.querySelectorAll('[data-col]').forEach((b) => b.classList.toggle('on', b.dataset.col.toLowerCase() === S.accent.toLowerCase()));
        el.querySelector('input').value = S.accent;
        el.querySelector('.hex').textContent = S.accent.toLowerCase();
      } else if (c.t === 'sw') {
        const v = String(S[c.k]).toLowerCase();
        el.querySelectorAll('[data-sw]').forEach((b) => b.classList.toggle('on', b.dataset.sw.toLowerCase() === v));
        el.querySelector('input').value = v;
        el.querySelector('.hex').textContent = v;
      } else if (c.t === 'pv') {
        syncPreview();
      } else if (c.t === 'info') {
        el.querySelector('.val').textContent = INFO[c.id] ? INFO[c.id]() : '';
      }
    });
    R.root.querySelectorAll('.grp[data-g]').forEach((g) => {
      const d = defs[+g.dataset.g];
      g.classList.toggle('hidden', !!(d && d.show && !d.show()));
    });
    R.st.textContent = 'v' + VERSION;
    histRender();
  }

  function placeMenu() {
    if (!R) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const ms = clamp(Number(S.menuScale) || 1, 0.8, 1.3);
    const baseW = clamp(Number(S.winW) || MW, 560, 1600);
    const baseH = clamp(Number(S.winH) || MH, 380, 1100);
    R.win.style.width = baseW + 'px';
    R.win.style.height = baseH + 'px';
    fitScale = Math.min(1, (vw - 16) / (baseW * ms), (vh - 16) / (baseH * ms));
    const s = ms * fitScale;
    R.host.style.setProperty('--ms', String(s));
    const w = baseW * s;
    const h = baseH * s;
    let x = S.menuX;
    let y = S.menuY;
    if (x < 0 || y < 0) { x = (vw - w) / 2; y = (vh - h) / 2; }
    R.win.style.left = clamp(x, 0, Math.max(0, vw - w)) + 'px';
    R.win.style.top = clamp(y, 0, Math.max(0, vh - h)) + 'px';
  }

  function resizeMenu(e) {
    e.preventDefault();
    const ms = clamp(Number(S.menuScale) || 1, 0.8, 1.3) * fitScale;
    const r = R.win.getBoundingClientRect();
    const startW = r.width / ms;
    const startH = r.height / ms;
    const startX = e.clientX;
    const startY = e.clientY;
    const move = (ev) => {
      const w = clamp(startW + (ev.clientX - startX) / ms, 560, 1600);
      const h = clamp(startH + (ev.clientY - startY) / ms, 380, 1100);
      S.winW = Math.round(w);
      S.winH = Math.round(h);
      placeMenu();
    };
    const up = () => {
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', up, true);
      saveSoon();
    };
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', up, true);
  }

  let menuCloseT = 0;
  function toggleMenu(force) {
    ui.open = typeof force === 'boolean' ? force : !ui.open;
    if (!ui.open) { closeDd(); ui.binding = null; }
    if (ui.open) {
      clearTimeout(menuCloseT);
      R.win.classList.remove('closing');
      placeMenu();
      if (ui.cat === 'media') refreshDevices();
    }
    syncMenu();
    renderWidgets();
    updateMeter();
  }

  function onUiClick(e) {
    const t = e.target;
    const ask = t.closest('[data-ask]');
    if (ask) { answerAsk(ask.dataset.ask); return; }
    const hb = t.closest('[data-help]');
    if (hb) { helpAct(hb.dataset.help); return; }
    const kbd = t.closest('kbd[data-bind]');
    if (kbd) {
      e.preventDefault();
      ui.binding = ui.binding === kbd.dataset.bind ? null : kbd.dataset.bind;
      syncMenu();
      return;
    }
    const opt = t.closest('.opt');
    if (opt) { pickOption(+R.ddl.dataset.i, opt.dataset.v, opt.textContent); closeDd(); return; }
    const dd = t.closest('[data-dd]');
    if (dd) { openDd(+dd.dataset.dd, dd); return; }
    closeDd();
    if (ui.binding) { ui.binding = null; syncMenu(); }
    const fab = t.closest('.fab');
    if (fab) { toggleMenu(); return; }
    const cat = t.closest('[data-cat]');
    if (cat) { ui.cat = cat.dataset.cat; S.menuCat = ui.cat; saveSoon(); renderTab(); return; }
    const tab = t.closest('[data-tab]');
    if (tab) { ui.tab[ui.cat] = tab.dataset.tab; renderTab(); return; }
    const col = t.closest('[data-col]');
    if (col) { setAccent(col.dataset.col); return; }
    const swb = t.closest('[data-sw]');
    if (swb) { const c = defs[+swb.closest('.ctl').dataset.i]; if (c) set(c.k, swb.dataset.sw.toLowerCase()); return; }
    const shotClose = t.closest('[data-shot-close]');
    if (shotClose || (R && R.shot && t === R.shot)) { closeShotModal(); return; }
    const hzoom = t.closest('[data-hzoom]');
    if (hzoom) { const z = hist.list.find((x) => x.id === Number(hzoom.dataset.hzoom)); if (z && z.thumb) openShotModal(z.thumb); return; }
    const hrow = t.closest('[data-hrow]');
    if (hrow) { hist.sel = Number(hrow.dataset.hrow); histRender(); return; }
    const hcopy = t.closest('[data-hcopy]');
    if (hcopy) { if (navigator.clipboard) navigator.clipboard.writeText(hcopy.dataset.hcopy).catch(() => {}); toast('ip <b>copied</b>'); return; }
    const hmapStyle = t.closest('[data-hmap-style]');
    if (hmapStyle) { cycleMapStyle(); return; }
    const hmapReset = t.closest('[data-hmap-reset]');
    if (hmapReset) {
      const en = hist.list.find((x) => x.id === Number(hmapReset.dataset.hmapReset));
      const hv = getHistMapView(en);
      if (hv && en && en.geo) {
        hv.vlat = en.geo.lat;
        hv.vlon = en.geo.lon;
        hv.zoom = MAP_DEF_ZOOM;
        scheduleMapDraw(hv);
      }
      return;
    }
    const hstar = t.closest('[data-hstar]');
    if (hstar) { histStar(Number(hstar.dataset.hstar)); return; }
    const hdel = t.closest('[data-hdel]');
    if (hdel) { if (confirmFirst('hdel', hdel)) histDelete(Number(hdel.dataset.hdel)); return; }
    const act = t.closest('[data-act]');
    if (act) runAct(act.dataset.act, act);
  }

  function onUiInput(e) {
    const t = e.target;
    if (t.dataset.hnote) { histNote(Number(t.dataset.hnote), t.value); return; }
    const c = defs[+t.dataset.i];
    if (!c) return;
    if (c.t === 'hsearch') { hist.q = t.value.slice(0, 60); histRender(); return; }
    if (c.t === 'sld') {
      const v = Number(t.value);
      if (!c.lazy) { if (c.put) c.put(v); else set(kOf(c), v); }
      syncMenu();
    } else if (c.t === 'txt') {
      set(c.k, t.value.slice(0, c.max || 40));
    } else if (c.t === 'clr') {
      setAccent(t.value);
    } else if (c.t === 'sw') {
      if (/^#[0-9a-f]{6}$/i.test(t.value)) set(c.k, t.value.toLowerCase());
    }
  }

  function onUiChange(e) {
    const t = e.target;
    if (t.type === 'checkbox' && t.dataset.k) { set(t.dataset.k, t.checked); return; }
    const c = defs[+t.dataset.i];
    if (c && c.t === 'sld' && c.lazy && c.put) c.put(Number(t.value));
  }

  function onUiWheel(e) {
    const hm = e.target.closest('[data-hmap]');
    if (!hm) return;
    const en = hist.list.find((x) => x.id === Number(hm.dataset.hmap));
    const hv = getHistMapView(en);
    if (!hv) return;
    e.preventDefault();
    e.stopPropagation();
    zoomMapAt(hv, hm, e.deltaY, e.clientX, e.clientY);
  }

  function onUiDblClick(e) {
    const hm = e.target.closest('[data-hmap]');
    if (!hm || e.target.closest('button')) return;
    const en = hist.list.find((x) => x.id === Number(hm.dataset.hmap));
    const hv = getHistMapView(en);
    if (!hv || !en || !en.geo) return;
    hv.vlat = en.geo.lat;
    hv.vlon = en.geo.lon;
    hv.zoom = MAP_DEF_ZOOM;
    scheduleMapDraw(hv);
  }

  function onUiPointerDown(e) {
    const t = e.target;
    const hm = t.closest('[data-hmap]');
    if (hm && !t.closest('button') && (e.button === 0 || e.button === 1 || e.button === 2)) {
      const en = hist.list.find((x) => x.id === Number(hm.dataset.hmap));
      const hv = getHistMapView(en);
      if (hv) {
        e.preventDefault();
        e.stopPropagation();
        hv.dragging = true;
        let lx = e.clientX;
        let ly = e.clientY;
        const move = (ev) => {
          const dx = ev.clientX - lx;
          const dy = ev.clientY - ly;
          lx = ev.clientX;
          ly = ev.clientY;
          panMapBy(hv, dx, dy);
        };
        const up = () => {
          hv.dragging = false;
          window.removeEventListener('pointermove', move, true);
          window.removeEventListener('pointerup', up, true);
        };
        window.addEventListener('pointermove', move, true);
        window.addEventListener('pointerup', up, true);
        return;
      }
    }
    if (e.button !== 0) return;
    if (t.closest('[data-resize]')) { resizeMenu(e); return; }
    const wg = t.closest('.wg');
    if (wg) { dragWidget(e, wg); return; }
    const tst = t.closest('.toast');
    if (tst) { dragToasts(e); return; }
    if (t.closest('.top') && !t.closest('button')) dragMenu(e);
  }

  function dragMenu(e) {
    const r = R.win.getBoundingClientRect();
    const dx = e.clientX - r.left;
    const dy = e.clientY - r.top;
    const move = (ev) => {
      R.win.style.left = clamp(ev.clientX - dx, 0, Math.max(0, window.innerWidth - r.width)) + 'px';
      R.win.style.top = clamp(ev.clientY - dy, 0, Math.max(0, window.innerHeight - r.height)) + 'px';
    };
    const up = () => {
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', up, true);
      const nr = R.win.getBoundingClientRect();
      S.menuX = Math.round(nr.left);
      S.menuY = Math.round(nr.top);
      saveSoon();
    };
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', up, true);
    e.preventDefault();
  }

  // Dropdown-Liste (liegt außerhalb des skalierten Fensters)
  function openDd(i, button) {
    if (!R.ddl.classList.contains('hidden') && R.ddl.dataset.i === String(i)) { closeDd(); return; }
    closeDd();
    const c = defs[i];
    if (!c) return;
    const opts = c.t === 'dev' ? [['', 'system default']].concat(devs[c.kind].map((d) => [d.id, d.label])) : c.opts;
    const cur = c.t === 'dev' ? currentDevice(c.kind).id : S[kOf(c)];
    R.ddl.textContent = '';
    for (const [v, label] of opts) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt' + (v === cur ? ' on' : '');
      b.dataset.v = v;
      b.textContent = label;
      R.ddl.appendChild(b);
    }
    if (c.t === 'dev' && !devs[c.kind].length) {
      const p = document.createElement('div');
      const noun = { videoinput: 'camera', audioinput: 'microphone', audiooutput: 'speaker' }[c.kind];
      p.className = 'empty';
      p.textContent = c.kind === 'audiooutput' ? `no ${noun} found – press "refresh devices"`
        : `no ${noun} found · ome.tv blocks virtual ${noun}s – press "refresh devices"`;
      R.ddl.appendChild(p);
    }
    const s = clamp(Number(S.menuScale) || 1, 0.8, 1.3) * fitScale;
    const r = button.getBoundingClientRect();
    R.ddl.dataset.i = String(i);
    R.ddl.style.width = r.width / s + 'px';
    R.ddl.style.left = r.left + 'px';
    R.ddl.style.top = r.bottom + 4 + 'px';
    R.ddl.classList.remove('hidden');
    const h = R.ddl.offsetHeight * s;
    if (r.bottom + 4 + h > window.innerHeight - 4) R.ddl.style.top = Math.max(4, r.top - 4 - h) + 'px';
    button.classList.add('open');
  }
  function closeDd() {
    if (!R) return;
    R.ddl.classList.add('hidden');
    R.ddl.dataset.i = '';
    R.root.querySelectorAll('.dd.open').forEach((b) => b.classList.remove('open'));
  }
  function pickOption(i, v, label) {
    const c = defs[i];
    if (!c) return;
    if (c.t === 'dev') pickDevice(c.kind, v, label);
    else if (c.pick) c.pick(v);
    else set(kOf(c), v);
  }

  // ── Einstellungen ändern ────────────────────────────────────────────────
  const SITE_KEYS = new Set(['dark', 'tint', 'compact', 'hideLikes', 'hideBadges', 'hideOnline', 'hideSiteLogo', 'chatScale', 'timestamps',
    'fit', 'mirrorPartner', 'mirrorSelf', 'bright', 'contrast', 'sat', 'veilBlur', 'clickReveal', 'hideSelf', 'hideLocation', 'blurChat', 'streamer']);

  function set(k, v) {
    if (!(k in D) || typeof v !== typeof D[k] || S[k] === v) return;
    S[k] = v;
    onChange(k, v);
    saveSoon();
  }

  function onChange(k, v) {
    if (k === 'accent' || k === 'menuOpacity' || k === 'menuBlur' || k === 'anim') applyMenuVars();
    if (k === 'accent') { render(); refreshActiveMap(); }
    if (k === 'mapStyle') refreshActiveMap();
    if (k === 'ipStyle') refreshPartnerOverlay();
    if (k === 'ipProvider') requeryPartnerGeo(v);
    if (k === 'ipMode') repickPartnerIp();
    if (k === 'menuScale' && ui.open) placeMenu();
    if (SITE_KEYS.has(k)) render();
    if (k === 'streamer') {
      toast('streamer mode <b>' + (v ? 'on' : 'off') + '</b>');
      if (!v && ui.veiled && ui.autoVeiled) setVeil(false, { quiet: true });
      applyPartnerAudio();
    }
    if (k === 'micMute' || k === 'camOff' || k === 'ptt') applyTracks();
    if (k === 'micMute') toast('microphone <b>' + (v ? 'muted' : 'live') + '</b>');
    if (k === 'camOff') toast('camera <b>' + (v ? 'paused' : 'live') + '</b>');
    if (k === 'ptt') toast(v ? `push to talk <b>on</b> · hold ${esc(keyName(S.key_ptt))}` : 'push to talk <b>off</b>');
    if (k === 'partnerMute') toast('partner <b>' + (v ? 'muted' : 'unmuted') + '</b>');
    if (k === 'partnerMute' || k === 'veilMute') applyPartnerAudio();
    if (k === 'partnerVol') { const rv = document.getElementById('remote-video'); if (rv) rv.volume = clamp(v, 0, 100) / 100; }
    if (k === 'ns' || k === 'ec' || k === 'agc') reacquireSoon('audio');
    if (k === 'camQual' || k === 'camFps') reacquireSoon('video');
    if (k === 'camBitrate' || k === 'camFps') applyVideoBitrate();
    if (k === 'fx') { fx.fails = 0; toast('image controls <b>' + (v ? 'on' : 'off') + '</b>'); }
    if ((k === 'fxBg' && v !== 'off') || (k === 'fxAuto' && v)) mpRetry();
    if (k === 'fx' || FX_ALL.includes(k)) fxSync();
    if (k === 'widgetsOn') toast('widgets <b>' + (v ? 'shown' : 'hidden') + '</b>');
    if (k === 'histOn') { toast('partner history <b>' + (v ? 'on' : 'off') + '</b>'); if (!v) histStop(); }
    if (k === 'wSel') renderTab();
    renderWidgets();
    syncMenu();
  }

  function setAccent(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return;
    const preset = Object.keys(PRESETS).find((n) => PRESETS[n].toLowerCase() === hex.toLowerCase());
    S.themePreset = preset || 'custom';
    set('accent', hex.toLowerCase());
    saveSoon();
    syncMenu();
  }

  function pickPreset(v) {
    if (v === 'custom') {
      let t = null;
      try { t = JSON.parse(S.themeSaved || 'null'); } catch (_) { t = null; }
      if (!t) { toast('no saved theme yet · press <b>save theme</b>'); return; }
      S.themePreset = 'custom';
      for (const k of ['menuOpacity', 'menuBlur', 'menuScale']) if (typeof t[k] === 'number') set(k, t[k]);
      if (typeof t.accent === 'string' && /^#[0-9a-f]{6}$/i.test(t.accent)) set('accent', t.accent);
    } else if (PRESETS[v]) {
      S.themePreset = v;
      set('accent', PRESETS[v]);
    }
    saveSoon();
    syncMenu();
  }

  function saveTheme() {
    S.themeSaved = JSON.stringify({ accent: S.accent, menuOpacity: S.menuOpacity, menuBlur: S.menuBlur, menuScale: S.menuScale });
    S.themePreset = 'custom';
    saveSoon();
    syncMenu();
    toast('theme <b>saved</b>');
  }

  function pickAnchor(v) {
    const id = S.wSel;
    if (v === 'auto' && R) {
      const el = R.widgets.querySelector(`.wg[data-w="${id}"]`);
      if (el) { const r = el.getBoundingClientRect(); S[id + 'X'] = Math.round(r.left); S[id + 'Y'] = Math.round(r.top); }
    }
    set(id + 'Anchor', v);
  }

  function resetWidget(id, quiet) {
    S[id + 'Anchor'] = D[id + 'Anchor'];
    S[id + 'X'] = -1;
    S[id + 'Y'] = -1;
    S[id + 'Scale'] = 1;
    saveSoon();
    renderWidgets();
    syncMenu();
    if (!quiet) toast('widget position <b>reset</b>');
  }

  function buildExportConfig() {
    const out = {};
    for (const k of Object.keys(D)) if (k !== 'updToken' && k !== 'fpSeed') out[k] = S[k];
    return JSON.stringify({ format: 'moggtv-config', version: VERSION, exportedAt: new Date().toISOString(), zoom: ui.zoom, settings: out }, null, 2);
  }

  function importConfigJson(raw) {
    let parsed;
    try { parsed = JSON.parse(String(raw || '')); } catch (_) { toast('invalid <b>config json</b>'); return false; }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) { toast('invalid <b>config json</b>'); return false; }
    const src = parsed.settings && typeof parsed.settings === 'object' && !Array.isArray(parsed.settings) ? parsed.settings : parsed;
    const hasKnown = parsed.format === 'moggtv-config' || Object.keys(D).some((k) => k in src);
    if (!hasKnown) { toast('no moggtv settings in <b>json</b>'); return false; }

    const prevToken = S.updToken;
    const prevSeed = S.fpSeed;
    for (const k of Object.keys(D)) {
      const v = src[k];
      if (typeof v === typeof D[k] && (typeof v !== 'number' || isFinite(v))) S[k] = v;
      else S[k] = D[k];
    }
    if (src.updToken === undefined) S.updToken = prevToken;
    if (src.fpSeed === undefined) S.fpSeed = prevSeed;
    if (!/^#[0-9a-f]{6}$/i.test(S.accent)) S.accent = D.accent;
    if (!/^(ask|allow|deny)$/.test(S.mediaAccess)) S.mediaAccess = 'ask';
    if (!/^(0|90|180|270)$/.test(S.fxRotate)) S.fxRotate = D.fxRotate;
    if (!/^(off|blur|color)$/.test(S.fxBg)) S.fxBg = D.fxBg;
    if (!/^#[0-9a-f]{6}$/i.test(S.fxBgColor)) S.fxBgColor = D.fxBgColor;
    if (!/^(all|chat|star)$/.test(S.histFilter)) S.histFilter = D.histFilter;
    if (!/^(topo|osm|opentopo|street|hybrid|dark|voyager)$/.test(S.mapStyle)) S.mapStyle = D.mapStyle;
    if (!/^(cards|panel|bar|toast)$/.test(S.ipStyle)) S.ipStyle = D.ipStyle;
    if (!/^(auto|ipapi|ipwho|ipinfo)$/.test(S.ipProvider)) S.ipProvider = D.ipProvider;
    if (!/^(best|ipv4|ipv6|direct)$/.test(S.ipMode)) S.ipMode = D.ipMode;
    if (S.camQual === '1080p60') { S.camQual = '1080p'; S.camFps = '60'; }
    if (S.camQual === '720p60') { S.camQual = '720p'; S.camFps = '60'; }
    if (!/^(auto|480p|720p|1080p|max)$/.test(S.camQual)) S.camQual = D.camQual;
    if (!/^(auto|30|60|120|max)$/.test(S.camFps)) S.camFps = D.camFps;
    if (!/^(auto|high|max)$/.test(S.camBitrate)) S.camBitrate = D.camBitrate;
    if (!WIDGETS.some(([id]) => id === S.wSel)) S.wSel = D.wSel;
    if (S.wFont !== 'segoe' && S.wFont !== 'mono') S.wFont = D.wFont;
    if (!CATS.some((c) => c.id === S.menuCat)) S.menuCat = D.menuCat;

    applyMenuVars();
    render();
    if (ui.open) placeMenu();
    renderTab();
    renderWidgets();
    placePartnerCard();
    placeToasts();
    applyTracks();
    fx.fails = 0;
    fxSync();
    applyPartnerAudio();
    applySink(true);
    access.session = '';
    send({ cmd: 'settings', settings: Object.assign({}, S) });
    send({ cmd: 'access', mode: S.mediaAccess, session: '' });
    const z = typeof parsed.zoom === 'number' ? parsed.zoom : (typeof src.zoom === 'number' ? src.zoom : null);
    if (z !== null && isFinite(z)) send({ cmd: 'zoomSet', value: clamp(z, 0.5, 2.0) });
    toast('config <b>imported</b>');
    return true;
  }

  function resetAllOverlayPositions() {
    WIDGETS.forEach(([id]) => resetWidget(id, true));
    S.cardX = -1;
    S.cardY = -1;
    S.mapX = -1;
    S.mapY = -1;
    S.panelX = -1;
    S.panelY = -1;
    S.toastX = -1;
    S.toastY = -1;
    saveSoon();
    refreshPartnerOverlay();
    placeToasts();
    toast('overlay &amp; widget positions <b>reset</b>');
  }

  function resetAll() {
    for (const k of Object.keys(D)) S[k] = D[k];
    ui.cat = S.menuCat;
    applyMenuVars();
    render();
    if (ui.open) placeMenu();
    renderTab();
    renderWidgets();
    placePartnerCard();
    placeToasts();
    applyTracks();
    fx.fails = 0;
    fxSync();
    applyPartnerAudio();
    applySink(true);
    access.session = '';
    send({ cmd: 'settings', settings: Object.assign({}, S) });
    send({ cmd: 'access', mode: 'ask', session: '' });
    toast('all settings <b>reset</b>');
  }

  const armed = {};
  function confirmFirst(act, el) {
    if (armed[act] && Date.now() - armed[act] < 3500) { armed[act] = 0; return true; }
    armed[act] = Date.now();
    const old = el.textContent;
    el.textContent = 'click again to confirm';
    el.classList.add('armed');
    setTimeout(() => { el.textContent = old; el.classList.remove('armed'); }, 3500);
    return false;
  }

  function runAct(a, el) {
    switch (a) {
      case 'close': toggleMenu(false); break;
      case 'saveTheme': saveTheme(); break;
      case 'resetWidget': resetWidget(S.wSel); break;
      case 'resetAllWidgets': resetAllOverlayPositions(); break;
      case 'exportConfig': {
        const json = buildExportConfig();
        if (bridge) send({ cmd: 'exportConfig', json });
        else { if (navigator.clipboard) navigator.clipboard.writeText(json).catch(() => {}); toast('config <b>copied</b>'); }
        break;
      }
      case 'importConfig':
        if (bridge) send({ cmd: 'importConfig' });
        break;
      case 'copyConfig': {
        const json = buildExportConfig();
        if (navigator.clipboard) navigator.clipboard.writeText(json).catch(() => {});
        const box = R && R.root.querySelector('[data-cfgbox]');
        if (box) box.value = json;
        toast('config json <b>copied</b>');
        break;
      }
      case 'importConfigText': {
        const box = R && R.root.querySelector('[data-cfgbox]');
        const val = box ? box.value.trim() : '';
        if (!val) { toast('paste config json first'); break; }
        importConfigJson(val);
        break;
      }
      case 'veil': setVeil(!ui.veiled); break;
      case 'next': nextPartner(); break;
      case 'rec': setRec(!ui.rec); break;
      case 'fullscreen': send({ cmd: 'fullscreen' }); break;
      case 'reload': send({ cmd: 'reload' }); break;
      case 'checkUpdate':
        upd.state = 'checking'; upd.err = ''; upd.checking = true;
        syncMenu();
        send({ cmd: 'checkUpdate', install: false });
        break;
      case 'installUpdate':
        upd.state = 'checking'; upd.err = ''; upd.checking = true;
        syncMenu();
        send({ cmd: 'installUpdate' });
        break;
      case 'newSession':
        toast('resetting browser session …');
        send({ cmd: 'newSession', reloadOnly: false });
        break;
      case 'newFpSeed':
        toast('rotating fingerprint & clearing data …');
        send({ cmd: 'newSession', reloadOnly: true });
        break;
      case 'resetFilters': ['bright', 'contrast', 'sat'].forEach((k) => set(k, 100)); break;
      case 'fxReset': FX_ALL.forEach((k) => set(k, D[k])); toast('image <b>reset</b>'); break;
      case 'camReset':
        ['camQual', 'camFps', 'camBitrate', 'camOff', 'mirrorSelf'].forEach((k) => { S[k] = D[k]; });
        FX_ALL.forEach((k) => { S[k] = D[k]; });
        fx.fails = 0;
        saveSoon();
        applyTracks();
        render();
        fxSync();
        reacquireSoon('video');
        applyVideoBitrate();
        syncMenu();
        toast('camera &amp; image <b>reset</b>');
        break;
      case 'fxMaxPreset':
        S.camQual = 'max';
        S.camFps = 'max';
        S.camBitrate = 'max';
        S.fx = true;
        S.fxSharp = 45;
        S.fxDenoise = 22;
        S.fxBright = 104;
        S.fxContrast = 106;
        S.fxSat = 112;
        S.fxWarm = 8;
        S.fxBoost = 25;
        fx.fails = 0;
        saveSoon();
        fxSync();
        reacquireSoon('video');
        applyVideoBitrate();
        syncMenu();
        toast('max studio preset <b>active</b>');
        break;
      case 'refreshDevices': refreshDevices(true).then(() => toast('devices <b>refreshed</b>')); break;
      case 'allowAccess': allowAndRetry(); break;
      case 'scanDevices': scanDevices().then(() => { syncMenu(); refreshDialogs(); toast('devices <b>checked</b>'); }); break;
      case 'winCam': send({ cmd: 'privacy', page: 'camera' }); break;
      case 'winMic': send({ cmd: 'privacy', page: 'microphone' }); break;
      case 'testSound': beep(); break;
      case 'clearData': if (confirmFirst(a, el)) { toast('logging out <b>...</b>'); send({ cmd: 'clearData' }); } break;
      case 'resetAll': if (confirmFirst(a, el)) resetAll(); break;
      case 'histClear': if (confirmFirst(a, el)) histClear(); break;
      case 'resetTheme':
        S.themePreset = D.themePreset;
        ['accent', 'menuOpacity', 'menuBlur', 'menuScale'].forEach((k) => set(k, D[k]));
        saveSoon();
        syncMenu();
        toast('theme <b>reset</b>');
        break;
      default: break;
    }
  }

  function toast(html) {
    if (!R || ui.rec) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = html;
    R.toasts.appendChild(el);
    while (R.toasts.children.length > 3) R.toasts.firstChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 220); }, 1800);
  }

  // ── Zugriff auf Kamera & Mikrofon ───────────────────────────────────────
  // Will ome.tv Kamera oder Mikro, hält MoggTV.exe die Anfrage an und schickt "perm" → wir fragen hier nach.
  // Klappt der Start trotzdem nicht (keine Kamera, belegt, Windows sperrt …), erklärt eine Karte den Grund.
  const ACCESS_LABEL = { ask: 'ask me', allow: 'always allow', deny: 'always block' };
  const STATE_LABEL = {
    ok: 'working', nocam: 'no camera found', nomic: 'no microphone found', virtual: 'only virtual camera',
    virtualmic: 'only virtual microphone', denied: 'access denied', system: 'blocked by windows', busy: 'in use by another app', error: 'failed',
  };
  const devState = (o) => (!o ? '…' : !o.n ? 'none found' : o.labels && !o.valid ? 'only virtual' : o.name || 'found');

  // Welche Kameras/Mikros gibt es? (Vor der Freigabe ohne Namen, aber die Anzahl stimmt.)
  async function scanDevices() {
    const md = navigator.mediaDevices;
    if (!md || !md.enumerateDevices) return access.scan;
    try {
      const list = await md.enumerateDevices();
      const out = {};
      for (const [kind, key] of [['videoinput', 'camera'], ['audioinput', 'microphone']]) {
        const all = list.filter((d) => d.kind === kind && d.deviceId !== 'default' && d.deviceId !== 'communications');
        const labels = all.some((d) => d.label);
        const ok = siteDevices(kind, labels ? all.filter((d) => d.label) : all);
        const pick = ok.find((d) => d.label) || all.find((d) => d.label);
        out[key] = { n: all.length, labels, valid: ok.length, name: pick ? pick.label : '' };
      }
      access.scan = out;
    } catch (_) { /* egal */ }
    return access.scan;
  }

  function devRows() {
    const row = (icon, name, o, kind) => {
      let st = '', txt = 'prüfe …', sub = kind;
      if (o) {
        if (!o.n) { st = 'bad'; txt = 'keine gefunden'; sub = 'nicht angeschlossen'; }
        else if (o.labels && !o.valid) { st = 'bad'; txt = 'nur virtuell'; sub = o.name || kind; }
        else { st = 'ok'; txt = 'bereit'; sub = o.name || 'angeschlossen'; }
      }
      return `<div class="dr">${icon}<div class="nm"><span>${name}</span><small>${esc(sub)}</small></div><span class="s ${st}">${txt}</span></div>`;
    };
    const s = access.scan || {};
    return row(IC.cam, 'Kamera', s.camera, 'Webcam') + row(IC.mic, 'Mikrofon', s.microphone, 'Mikrofon');
  }

  // Geräteliste in offenen Fenstern auffrischen (z. B. Kamera gerade eingesteckt).
  function refreshDialogs() {
    if (!R) return;
    for (const box of [R.ask, R.help]) {
      const rows = box.querySelector('.rows');
      if (rows) rows.innerHTML = devRows();
    }
    const warn = R.ask.querySelector('.mw');
    if (warn) warn.classList.toggle('hidden', !(access.scan && access.scan.camera && !access.scan.camera.n));
    syncMenu();
  }

  function showAsk(d) {
    if (!document.documentElement || typeof d.id !== 'number') return;
    buildUi();
    const same = access.ask && access.ask.id === d.id;
    access.ask = { id: d.id };
    if (!same) {
      hideHelp();
      closeDd();
      R.ask.innerHTML = `<div class="dlg in" role="dialog" aria-modal="true" aria-label="Kamera und Mikrofon">
<div class="mh"><span class="mi">${IC.cam}</span><div class="tt"><b>Kamera &amp; Mikrofon</b><small>ome.tv bittet um Zugriff</small></div><span class="tag">MOGG<b>TV</b></span></div>
<p class="mp">ome.tv möchte deine Kamera und dein Mikrofon benutzen, damit dich deine Chatpartner sehen und hören können.</p>
<div class="rows">${devRows()}</div>
<p class="mw hidden">Keine Kamera angeschlossen – ohne Webcam kann ome.tv nicht starten.</p>
<div class="mb"><button class="btn pri" type="button" data-ask="always">Immer erlauben</button><button class="btn" type="button" data-ask="once" title="gilt, bis du MoggTV schließt">Nur diesmal</button><button class="btn warn" type="button" data-ask="deny">Ablehnen</button></div>
<p class="mn">Ändern kannst du das jederzeit im Menü (${esc(keyName(S.key_menu))}) unter <b>media → access</b>.</p>
</div>`;
      R.ask.classList.remove('hidden');
    }
    scanDevices().then(refreshDialogs);
    syncMenu();
  }

  function hideAsk() {
    access.ask = null;
    if (!R) return;
    R.ask.classList.add('hidden');
    R.ask.textContent = '';
  }

  function answerAsk(choice) {
    if (!access.ask || !/^(always|once|deny)$/.test(choice)) return;
    send({ cmd: 'perm', id: access.ask.id, choice });
    access.session = choice === 'deny' ? 'deny' : 'allow';
    if (choice === 'always') S.mediaAccess = 'allow';
    hideAsk();
    toast(choice === 'deny' ? 'camera &amp; mic <b>blocked</b>'
      : choice === 'always' ? 'camera &amp; mic <b>always allowed</b>' : 'camera &amp; mic <b>allowed</b> · until you close moggtv');
    syncMenu();
  }

  // Titel, Text, Knöpfe – der erste Knopf ist der Hauptknopf.
  const HELP = {
    nocam: ['Keine Kamera gefunden', 'ome.tv braucht eine Webcam – ohne Kamera können dich deine Chatpartner weder sehen noch hören. Schließ eine Kamera an und klick auf „Nochmal versuchen“.',
      ['retry'], 'Virtuelle Kameras wie OBS oder ManyCam lässt ome.tv nicht zu.'],
    nomic: ['Kein Mikrofon gefunden', 'ome.tv braucht ein Mikrofon. Schließ eins an und klick auf „Nochmal versuchen“.', ['retry', 'winMic']],
    virtual: ['Nur virtuelle Kamera gefunden', 'ome.tv lässt virtuelle Kameras wie OBS Virtual Camera, ManyCam oder Snap Camera nicht zu. Schließ eine echte Webcam an und klick auf „Nochmal versuchen“.', ['retry']],
    virtualmic: ['Nur virtuelles Mikrofon gefunden', 'ome.tv lässt virtuelle Mikrofone nicht zu. Schließ ein echtes Mikrofon an und klick auf „Nochmal versuchen“.', ['retry']],
    denied: ['Zugriff abgelehnt', 'ome.tv darf deine Kamera und dein Mikrofon gerade nicht benutzen. So können dich deine Chatpartner weder sehen noch hören.', ['allow']],
    system: ['Windows blockiert den Zugriff', 'In den Windows-Einstellungen ist der Zugriff auf Kamera oder Mikrofon gesperrt. Schalte dort „Desktop-Apps den Zugriff erlauben“ ein und klick dann auf „Nochmal versuchen“.',
      ['winCam', 'winMic', 'retry']],
    busy: ['Kamera oder Mikrofon belegt', 'Eine andere App benutzt gerade deine Kamera oder dein Mikrofon (z. B. OBS, Discord, Teams oder Zoom). Schließ sie und klick auf „Nochmal versuchen“.', ['retry']],
    error: ['Kamera oder Mikrofon startet nicht', 'Beim Starten ist ein Fehler aufgetreten ({err}). Steck das Gerät neu ein und klick auf „Nochmal versuchen“.', ['retry']],
  };
  const HELP_BTN = { retry: 'Nochmal versuchen', allow: 'Zugriff erlauben', winCam: 'Kamera-Einstellungen', winMic: 'Mikrofon-Einstellungen' };

  function showHelp(cause, detail) {
    if (ui.rec || access.ask || access.helpSeen[cause] || !document.documentElement) return;
    const h = HELP[cause] || HELP.error;
    access.helpSeen[cause] = true;
    access.help = cause;
    buildUi();
    const note = h[3] || `Mehr dazu im Menü (${esc(keyName(S.key_menu))}) unter <b>media → access</b>.`;
    R.help.innerHTML = `<div class="dlg in" role="alertdialog" aria-label="${esc(h[0])}">
<div class="mh"><span class="mi bad">${IC.alert}</span><div class="tt"><b>${esc(h[0])}</b><small>ome.tv · Kamera &amp; Mikrofon</small></div><button class="x" type="button" data-help="close" aria-label="schließen" title="schließen">✕</button></div>
<p class="mp">${esc(h[1]).replace('{err}', esc(detail || 'unbekannt'))}</p>
<div class="rows">${devRows()}</div>
<div class="mb">${h[2].map((a, i) => `<button class="btn${i === 0 ? ' pri' : ''}" type="button" data-help="${a}">${HELP_BTN[a]}</button>`).join('')}</div>
<p class="mn">${note}</p>
</div>`;
    R.help.classList.remove('hidden');
  }

  function hideHelp() {
    access.help = null;
    if (!R) return;
    R.help.classList.add('hidden');
    R.help.textContent = '';
  }

  function helpAct(a) {
    if (a === 'close') hideHelp();
    else if (a === 'retry') { hideHelp(); send({ cmd: 'reload' }); }
    else if (a === 'allow') { hideHelp(); allowAndRetry(); }
    else if (a === 'winCam') send({ cmd: 'privacy', page: 'camera' });
    else if (a === 'winMic') send({ cmd: 'privacy', page: 'microphone' });
  }

  // "Zugriff erlauben": für diese Sitzung erlauben (ein "immer blockieren" wird zu "fragen") und neu laden.
  function allowAndRetry() {
    if (S.mediaAccess === 'deny') S.mediaAccess = 'ask';
    access.session = 'allow';
    send({ cmd: 'access', mode: S.mediaAccess, session: 'allow', reload: true });
  }

  function pickAccess(v) {
    if (!ACCESS_LABEL[v]) return;
    S.mediaAccess = v;
    access.session = '';
    send({ cmd: 'access', mode: v, session: '' });
    syncMenu();
    toast('camera &amp; mic · <b>' + ACCESS_LABEL[v] + '</b>');
  }

  // Ergebnis von ome.tvs getUserMedia auswerten (siehe Hook oben).
  async function mediaFailed(c, err) {
    try {
      const name = (err && err.name) || 'Error';
      const msg = String((err && err.message) || '');
      const scan = (await scanDevices()) || {};
      const cam = scan.camera || { n: 1 };
      const mic = scan.microphone || { n: 1 };
      let cause = 'error';
      if (/NotAllowed|PermissionDenied|Security/.test(name)) cause = /system/i.test(msg) ? 'system' : 'denied';
      else if (c && c.video && !cam.n) cause = 'nocam';
      else if (c && c.audio && !mic.n) cause = 'nomic';
      else if (/NotReadable|TrackStart|Abort/.test(name)) cause = 'busy';
      else if (/NotFound|DevicesNotFound|Overconstrained/.test(name)) cause = c && c.video ? 'nocam' : 'nomic';
      access.state = cause;
      showHelp(cause, name);
      syncMenu();
    } catch (_) { /* egal */ }
  }

  async function mediaOk(c) {
    try {
      access.state = 'ok';
      const camCard = /^(nocam|virtual)$/.test(access.help || '');
      const micCard = /^(nomic|virtualmic)$/.test(access.help || '');
      if (access.help && (!camCard || (c && c.video)) && (!micCard || (c && c.audio))) hideHelp();
      // ome.tv lehnt virtuelle Geräte selbst ab ("No valid devices found") – gleiche Regeln wie oben.
      const scan = (await scanDevices()) || {};
      const bad = (o) => !!o && o.labels && o.n > 0 && !o.valid;
      if (c && c.video && bad(scan.camera)) { access.state = 'virtual'; showHelp('virtual'); }
      else if (c && c.audio && bad(scan.microphone)) { access.state = 'virtualmic'; showHelp('virtualmic'); }
      syncMenu();
    } catch (_) { /* egal */ }
  }

  // ── Widgets ─────────────────────────────────────────────────────────────
  const BIND_STATES = [
    ['streamer', 'streamer mode', () => S.streamer],
    ['veil', 'partner hidden', () => ui.veiled],
    ['mic', 'mic muted', () => S.micMute],
    ['cam', 'camera paused', () => S.camOff],
    ['partner', 'partner muted', () => S.partnerMute],
    ['ptt', 'push to talk', () => S.ptt],
  ];
  let fps = 0;

  function widgetHtml(id) {
    const line = S.wLine ? '<div class="wline"></div>' : '';
    if (id === 'watermark') {
      // Leiste: Logo · Name · FPS · Uhr (· Partner · Sitzung) – jedes Teil einzeln abschaltbar
      const seg = (cls, icon, text) => `<span class="seg sg-${cls}">${icon}${text ? `<span>${text}</span>` : ''}</span>`;
      const brand = String(S.wmText || '').trim();
      const nick = String(S.wmNick || '').trim();
      const parts = [];
      if (S.wmLogo) parts.push(seg('logo', IC.logo, esc(brand)));
      if (S.wmName && nick) parts.push(seg('nick', IC.user, esc(nick)));
      if (S.wmFps) parts.push(seg('fps', IC.gauge, fps + ' fps'));
      if (S.wmTime) parts.push(seg('num', IC.clock, clock(new Date(), true)));
      if (S.wmPartners) parts.push(seg('num', IC.users, stats.partners + (stats.partners === 1 ? ' partner' : ' partners')));
      if (S.wmSession) parts.push(seg('num', IC.timer, dur(Date.now() - stats.start)));
      if (!parts.length) parts.push(seg('logo', IC.logo, ''));
      return parts.join('');
    }
    if (id === 'stats') {
      const rows = [];
      if (S.stSession) rows.push(['session', dur(Date.now() - stats.start)]);
      if (S.stPartners) rows.push(['partners', String(stats.partners)]);
      if (S.stCurrent) rows.push(['current chat', stats.chatStart ? dur(Date.now() - stats.chatStart) : '—']);
      return line + '<div class="wttl">session</div>' + rows.map(([a, b]) => `<div class="wr"><span>${a}</span><span>${b}</span></div>`).join('');
    }
    if (id === 'clock') {
      const d = new Date();
      const date = S.clDate ? `<div class="wsub">${esc(d.toLocaleDateString(undefined, { weekday: 'short', day: '2-digit', month: '2-digit' }))}</div>` : '';
      return line + `<div class="wbig">${clock(d, S.clSeconds)}</div>` + date;
    }
    const rows = BIND_STATES.map(([a, label, on]) => [label, S['key_' + a], on()]).filter((r) => !S.kbActive || r[2]);
    return line + '<div class="wttl">keybinds</div>' + (rows.length
      ? rows.map(([l, k, on]) => `<div class="wr${on ? ' on' : ''}"><span>${l}</span><span>[${esc(keyName(k))}] ${on ? 'on' : 'off'}</span></div>`).join('')
      : '<div class="wr"><span>nothing active</span><span></span></div>');
  }

  function positionWidget(el, id) {
    const a = S[id + 'Anchor'];
    const s = clamp(Number(S[id + 'Scale']) || 1, 0.5, 2);
    const st = el.style;
    st.left = st.top = st.right = st.bottom = 'auto';
    const off = 12;
    let origin = '0 0';
    let pre = '';
    if (a === 'auto' && S[id + 'X'] >= 0 && S[id + 'Y'] >= 0) {
      st.left = clamp(S[id + 'X'], 0, Math.max(0, window.innerWidth - 40)) + 'px';
      st.top = clamp(S[id + 'Y'], 0, Math.max(0, window.innerHeight - 20)) + 'px';
    } else {
      const an = a === 'auto' ? 'tl' : a;
      const fabOff = S.fab && !ui.rec ? 56 : off;
      if (an[0] === 't') st.top = off + 'px'; else st.bottom = off + 'px';
      if (an[1] === 'l') st.left = off + 'px';
      else if (an[1] === 'r') st.right = (an[0] === 't' ? fabOff : off) + 'px';
      else { st.left = '50%'; pre = 'translateX(-50%) '; }
      origin = (an[0] === 't' ? 'top ' : 'bottom ') + (an[1] === 'l' ? 'left' : an[1] === 'r' ? 'right' : 'center');
    }
    st.transformOrigin = origin;
    st.transform = pre + `scale(${s})`;
  }

  function renderWidgets() {
    if (!R) return;
    R.widgets.classList.toggle('edit', ui.open);
    for (const [id] of WIDGETS) {
      let el = R.widgets.querySelector(`.wg[data-w="${id}"]`);
      if (!S.widgetsOn || !S['w_' + id]) { if (el) el.remove(); continue; }
      if (!el) {
        el = document.createElement('div');
        el.className = 'wg';
        el.dataset.w = id;
        el.innerHTML = '<div class="card"></div>';
        el.title = 'drag to move';
        R.widgets.appendChild(el);
      }
      el.classList.toggle('mono', S.wFont === 'mono');
      el.style.setProperty('--wacc', S[id + 'Theme'] ? S.accent : '#e8e9ef');
      el.style.setProperty('--wbg', String(clamp(S.wBg, 0, 100) / 100));
      el.style.setProperty('--wsh', S.wShadow ? '0 8px 24px rgba(0,0,0,.45)' : 'none');
      const cls = id === 'watermark' ? 'card pill' + (S.wLine ? ' ln' : '') : 'card';
      if (el.firstChild.className !== cls) el.firstChild.className = cls;
      const html = widgetHtml(id);
      if (el._html !== html) { el.firstChild.innerHTML = html; el._html = html; }
      positionWidget(el, id);
    }
    placeToasts();
    tickFps();
  }

  // Meldungen erscheinen oben in der Mitte – steht dort das Overlay, rutschen sie darunter (oder frei verschiebbar).
  function placeToasts() {
    if (!R) return;
    if (S.toastX >= 0 && S.toastY >= 0) {
      R.toasts.style.left = clamp(S.toastX, 4, Math.max(4, window.innerWidth - 160)) + 'px';
      R.toasts.style.top = clamp(S.toastY, 4, Math.max(4, window.innerHeight - 40)) + 'px';
      R.toasts.style.transform = 'none';
      return;
    }
    R.toasts.style.left = '50%';
    R.toasts.style.transform = 'translateX(-50%)';
    const el = R.widgets.querySelector('.wg[data-w="watermark"]');
    let top = 14;
    if (el) {
      const r = el.getBoundingClientRect();
      const cx = window.innerWidth / 2;
      if (r.height && r.top < 80 && r.left < cx + 170 && r.right > cx - 170) top = Math.round(r.bottom + 8);
    }
    R.toasts.style.top = top + 'px';
  }

  function dragToasts(e) {
    const r = R.toasts.getBoundingClientRect();
    const dx = e.clientX - r.left;
    const dy = e.clientY - r.top;
    const move = (ev) => {
      S.toastX = Math.round(clamp(ev.clientX - dx, 4, Math.max(4, window.innerWidth - Math.max(120, r.width) - 4)));
      S.toastY = Math.round(clamp(ev.clientY - dy, 4, Math.max(4, window.innerHeight - Math.max(36, r.height) - 4)));
      placeToasts();
    };
    const up = () => {
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', up, true);
      saveSoon();
    };
    move(e);
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', up, true);
    e.preventDefault();
    e.stopPropagation();
  }

  function dragWidget(e, el) {
    const id = el.dataset.w;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - r.left;
    const dy = e.clientY - r.top;
    S[id + 'Anchor'] = 'auto';
    const move = (ev) => {
      S[id + 'X'] = Math.round(clamp(ev.clientX - dx, 0, Math.max(0, window.innerWidth - r.width)));
      S[id + 'Y'] = Math.round(clamp(ev.clientY - dy, 0, Math.max(0, window.innerHeight - r.height)));
      positionWidget(el, id);
    };
    const up = () => {
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', up, true);
      saveSoon();
      syncMenu();
    };
    move(e);
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', up, true);
    e.preventDefault();
    e.stopPropagation();
  }

  let fpsOn = false;
  let frames = 0;
  let fpsT = 0;
  function tickFps() {
    const need = S.widgetsOn && S.w_watermark && S.wmFps;
    if (need && !fpsOn) {
      fpsOn = true;
      frames = 0;
      fpsT = performance.now();
      requestAnimationFrame(fpsLoop);
    } else if (!need) {
      fpsOn = false;
    }
  }
  function fpsLoop(t) {
    if (!fpsOn) return;
    frames++;
    if (t - fpsT >= 1000) { fps = Math.round((frames * 1000) / (t - fpsT)); frames = 0; fpsT = t; }
    requestAnimationFrame(fpsLoop);
  }

  // ── Eigene Elemente in der Seite (Overlay für Partner & Vorschau) ───────
  function ensureDom() {
    buildUi();
    const rw = document.getElementById('remote-video-wrapper');
    if (rw) {
      let veil = document.getElementById('mogg-veil');
      if (!veil) {
        veil = document.createElement('div');
        veil.id = 'mogg-veil';
        veil.innerHTML = `<div class="mv">${IC.eyeOff}<span>partner hidden</span><small></small></div>`;
        veil.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); if (S.clickReveal) setVeil(false); });
        rw.appendChild(veil);
      }
      veil.querySelector('small').textContent = (S.clickReveal ? 'click or press ' : 'press ') + keyName(S.key_veil) + ' to reveal';
      if (rw !== watched) {
        watched = rw;
        prevCls = rw.className;
        partnerObserver.disconnect();
        partnerObserver.observe(rw, { attributes: true, attributeFilter: ['class'] });
      }
    }
    const lw = document.getElementById('local-video-wrapper');
    if (lw && !document.getElementById('mogg-selfnote')) {
      const n = document.createElement('div');
      n.id = 'mogg-selfnote';
      n.textContent = 'preview hidden';
      lw.appendChild(n);
    }
    const cm = document.querySelector('.chat__messages');
    if (cm && cm !== chatEl) {
      chatEl = cm;
      chatObserver.disconnect();
      chatObserver.observe(cm, { childList: true, subtree: true });
      histScanSoon();
    }
    applySink(false);
    applyPartnerAudio();
    syncBar();
    if (S.ipStyle === 'panel') {
      const mpc = document.getElementById('mogg-partner-card');
      const cc = document.querySelector('#roulette .chat-container');
      const chat = cc && cc.querySelector('.chat');
      const wantDock = wantDockPanel();
      if (!mpc || mpc.style.display === 'none' || mpc.classList.contains('mpc-docked') !== wantDock || (wantDock && (mpc.parentNode !== cc || (chat && mpc.nextSibling !== chat)))) {
        renderPartnerCard(livePartner && livePartner.en, livePartner && livePartner.geo, livePartner && livePartner.ipInfo);
      }
    }
    if (fxLive()) fxRoute();   // neue Verbindung oder neu gebaute Vorschau → wieder das bearbeitete Bild
  }

  // ── Tasten ──────────────────────────────────────────────────────────────
  const ACTIONS = {
    menu: () => toggleMenu(),
    veil: () => setVeil(!ui.veiled),
    next: () => nextPartner(),
    streamer: () => set('streamer', !S.streamer),
    rec: () => setRec(!ui.rec),
    widgets: () => set('widgetsOn', !S.widgetsOn),
    full: () => send({ cmd: 'fullscreen' }),
    mic: () => set('micMute', !S.micMute),
    cam: () => set('camOff', !S.camOff),
    partner: () => set('partnerMute', !S.partnerMute),
    ptt: null,
  };

  function typingNow(e) {
    let el = e.target;
    if (R && el === R.host) el = R.root.activeElement;
    while (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;
    return editable(el);
  }

  function setPtt(down) {
    if (ui.pttHeld === down) return;
    ui.pttHeld = down;
    applyTracks();
    renderWidgets();
  }

  function finishBinding(e) {
    const a = ui.binding;
    const code = e.code;
    ui.binding = null;
    if (code === 'Escape') { syncMenu(); return; }
    const nk = code === 'Backspace' || code === 'Delete' ? '' : code;
    if (nk === 'F5') { toast('F5 is reserved for <b>reload</b>'); syncMenu(); return; }
    if (a === 'menu' && !nk) { toast('the menu needs a key'); syncMenu(); return; }
    if (nk && a !== 'menu' && nk === S.key_menu) { toast(`${esc(keyName(nk))} already opens the <b>menu</b>`); syncMenu(); return; }
    if (nk) for (const b of Object.keys(ACTIONS)) if (b !== a && S['key_' + b] === nk) S['key_' + b] = '';
    S['key_' + a] = nk;
    saveSoon();
    syncMenu();
    renderWidgets();
    toast(`${BIND_LABEL[a]} · <b>${esc(keyName(nk))}</b>`);
  }

  // F-Tasten kommen doppelt an: von der Seite (keydown) und vom App-Fenster (auch wenn ein iframe oder
  // gar nichts im Fenster den Fokus hat). Ausgelöst wird nur der erste Eingang eines Tastendrucks.
  const keySeen = {};
  function freshPress(code, repeat) {
    if (!/^F\d+$/.test(code)) return !repeat;
    const now = performance.now();
    const dup = now - (keySeen[code] || -1e9) < 200;
    keySeen[code] = now;
    return !repeat && !dup;
  }

  function onKeyDown(e) {
    const fresh = freshPress(e.code, e.repeat);
    if (ui.binding) {
      e.preventDefault();
      e.stopPropagation();
      if (fresh && !/^(Shift|Control|Alt|Meta)/.test(e.code)) finishBinding(e);
      return;
    }
    const code = e.code;
    const ctrl = e.ctrlKey || e.metaKey;
    const stop = () => { e.preventDefault(); e.stopPropagation(); };
    if (code === 'F5' || (ctrl && (e.key === 'r' || e.key === 'R'))) { stop(); if (fresh) send({ cmd: 'reload' }); return; }
    if (ctrl && (e.key === '+' || e.key === '=')) { stop(); send({ cmd: 'zoom', value: 0.1 }); return; }
    if (ctrl && e.key === '-') { stop(); send({ cmd: 'zoom', value: -0.1 }); return; }
    if (ctrl && e.key === '0') { stop(); send({ cmd: 'zoom', value: 0 }); return; }
    if (code === 'Escape') {
      if (R && R.shot && !R.shot.classList.contains('hidden')) { stop(); closeShotModal(); return; }
      if (R && !R.ddl.classList.contains('hidden')) { stop(); closeDd(); return; }
      if (access.help) { stop(); hideHelp(); return; }
      if (ui.open) { stop(); toggleMenu(false); return; }
      if (ui.fullscreen) send({ cmd: 'exitFullscreen' });
      return;
    }
    if (ctrl || e.altKey || !code) return;
    for (const a of Object.keys(ACTIONS)) {
      if (S['key_' + a] !== code) continue;
      if (a === 'ptt' && (!S.ptt || e.fromApp)) continue;   // PTT braucht das Loslassen → nur direkt von der Seite
      if (typingNow(e) && printable(code)) return;
      stop();
      if (!fresh) return;
      if (a === 'ptt') setPtt(true);
      else ACTIONS[a]();
      return;
    }
  }
  window.addEventListener('keydown', onKeyDown, true);

  function onAppKey(code, repeat) {
    if (typeof code !== 'string' || !/^F\d{1,2}$/.test(code)) return;
    onKeyDown({
      code, key: code, repeat: !!repeat, fromApp: true, ctrlKey: false, metaKey: false, altKey: false, shiftKey: false,
      target: document.activeElement, preventDefault() {}, stopPropagation() {},
    });
  }
  window.addEventListener('keyup', (e) => { if (ui.pttHeld && e.code === S.key_ptt) setPtt(false); }, true);
  window.addEventListener('blur', () => setPtt(false));

  // Klick neben das Menü: Dropdown/Tastenwahl schließen (und optional das Menü).
  window.addEventListener('pointerdown', (e) => {
    if (!R || e.composedPath().includes(R.host)) return;
    closeDd();
    if (ui.binding) { ui.binding = null; syncMenu(); }
    if (ui.open && S.clickOutside) toggleMenu(false);
  }, true);

  window.addEventListener('resize', () => {
    if (ui.open) placeMenu();
    closeDd();
    renderWidgets();
    placePartnerCard();
  });

  // ── Nachrichten von der App ─────────────────────────────────────────────
  if (bridge) {
    bridge.addEventListener('message', (e) => {
      const d = e.data;
      if (!d || typeof d !== 'object') return;
      if (d.type === 'state') {
        if (typeof d.zoom === 'number') ui.zoom = d.zoom;
        if (typeof d.fullscreen === 'boolean') ui.fullscreen = d.fullscreen;
        syncMenu();
        if (d.toast) toast(esc(d.toast));
      } else if (d.type === 'menu') {
        toggleMenu(true);
      } else if (d.type === 'key') {
        onAppKey(d.code, d.repeat);
      } else if (d.type === 'perm') {
        showAsk(d);
      } else if (d.type === 'access') {
        if (/^(ask|allow|deny)$/.test(d.mode)) S.mediaAccess = d.mode;
        access.session = d.session === 'allow' || d.session === 'deny' ? d.session : '';
        if (!d.asking && access.ask) hideAsk();
        syncMenu();
      } else if (d.type === 'history') {
        histLoaded(d.list);
      } else if (d.type === 'iplookup') {
        if (typeof d.selfLat === 'number' && typeof d.selfLon === 'number') selfGeo = { lat: d.selfLat, lon: d.selfLon };
        const key = d.ip + '|' + (d.provider || 'auto');
        const r = geoResolvers.get(key) || geoResolvers.get(d.ip);
        if (r) { clearTimeout(r.timeout); r.resolve(d.data); }
      } else if (d.type === 'tilelookup') {
        resolveTile(d.key, d.dataUri);
      } else if (d.type === 'exportConfig') {
        if (d.ok) toast('config <b>exported</b>');
      } else if (d.type === 'importConfig') {
        if (d.error) toast(esc(d.error));
        else if (d.json) importConfigJson(d.json);
      } else if (d.type === 'update') {
        upd.state = d.state || 'idle';
        if (d.latest) upd.latest = d.latest;
        upd.err = d.error || '';
        upd.checking = upd.state === 'checking' || upd.state === 'downloading' || upd.state === 'installing';
        syncMenu();
        if (d.note !== 'quiet') {
          if (upd.state === 'up_to_date') toast('up to date · <b>' + esc(upd.latest || 'v' + VERSION) + '</b>');
          else if (upd.state === 'available') toast('update ready · <b>' + esc(upd.latest) + '</b> (app → updates)');
          else if (upd.state === 'downloading') toast('downloading update · <b>' + esc(upd.latest) + '</b>');
          else if (upd.state === 'error' && upd.err) toast('update · <b>' + esc(upd.err) + '</b>');
        } else if (upd.state === 'available') {
          toast('update ready · <b>' + esc(upd.latest) + '</b> (app → updates)');
        }
      }
    });
  }

  // ── Start ───────────────────────────────────────────────────────────────
  render();
  let ticks = 0;
  const start = () => {
    ensureDom();
    setInterval(ensureDom, 1500);
    setInterval(() => {
      ticks++;
      if (S.widgetsOn) renderWidgets();
      if (ui.open && R && ticks % 2 === 0) {
        R.root.querySelectorAll('[data-info]').forEach((el) => { el.textContent = INFO[el.dataset.info](); });
        syncPreview();
        if (hist.cur) histRender();   // laufender Chat: Dauer weiterzählen
      }
    }, 500);
    // Neu laden oder App zu: laufenden Chat abschließen und sofort speichern.
    window.addEventListener('pagehide', () => { if (hist.cur) histStop(); histFlush(); });
    refreshDevices();
    scanDevices();
    try {
      if (navigator.keyboard && navigator.keyboard.getLayoutMap) {
        navigator.keyboard.getLayoutMap().then((m) => { layout = m; syncMenu(); renderWidgets(); }).catch(() => {});
      }
    } catch (_) { /* egal */ }
    send({ cmd: 'ready' });
    send({ cmd: 'historyLoad' });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
