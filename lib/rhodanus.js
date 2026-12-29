/* Murus ad Rhodanum: a 3D walk along Caesar's wall on the Rhone (Latin 3 Honors S2, Module 2, Lesson 2.02).
   Caesar, Bellum Gallicum 1.7 to 1.8 (58 BCE). The student walks the Roman bank from Lake Lemannus toward the Jura:
   the order to build, the digging, the guard post, the Helvetian envoys and Caesar's refusal, the night crossing on rafts,
   the defense of the wall, and dawn. Eight stops, each a Latin sentence with one gap: jussive, hortatory or imperative.
   Only Latin taught by Lesson 2.02. No spoken Latin: on-screen text and sounds only. Nothing is shown that Caesar does not report.
   Markup: <div class="rhodanus" data-cfg="games/rhodanus-m02.json"></div> + <script src="../lib/rhodanus.js"></script>
   Built from the same kit as castra.js (Latin 1) and inferi.js (Latin 2). Fires 'mw-game' at the end.
   Every moving thing is placed by pose() from the numbers in this.K (one per staged beat, 0 to 1), so every moment of every
   beat can be checked by the shared check kit (fourday/latin/games/kit). */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var DIR = SRC ? SRC.replace(/[^\/]*$/, '') : '../lib/';
  var THREE, ASSET = {};
  var CSS = [
    '.ca{font-family:"Segoe UI",Lato,Arial,sans-serif;color:#3b2a1a;border:2px solid #8a6a43;border-radius:6px;background:#f6eedb;margin:18px 0;overflow:hidden;user-select:none}',
    '.ca-head{display:flex;align-items:center;gap:12px;padding:8px 14px;background:linear-gradient(#fbf5e4,#efe2c2);border-bottom:2px solid #8a6a43;flex-wrap:wrap}',
    '.ca-title{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:26px;color:#7a2e1c;line-height:1.05;font-weight:bold}',
    '.ca-title small{display:block;font-family:"Segoe UI",Arial,sans-serif;font-weight:600;font-size:13px;color:#6b5d4a;letter-spacing:.04em}',
    '.ca-btns{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}',
    '.ca-hb{font:600 14px "Segoe UI",Arial,sans-serif;border:2px solid #8a6a43;background:#fff8e6;color:#3b2a1a;border-radius:6px;padding:4px 10px;cursor:pointer}.ca-hb:hover{background:#fdeec8}',
    '.ca-stage{position:relative;background:#1a2230;overflow:hidden;outline:none;height:580px}',
    '.ca:fullscreen{display:flex;flex-direction:column;width:100vw;height:100vh;margin:0;border:0;border-radius:0}.ca:fullscreen .ca-stage{flex:1;height:auto}',
    '.ca-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}.ca-stage canvas.hot{cursor:pointer}',
    '.ca-obj{position:absolute;z-index:3;left:12px;top:12px;max-width:58%;background:rgba(43,29,18,.86);color:#fff5df;font:600 16px/1.35 "Segoe UI",Arial,sans-serif;padding:8px 14px;border-radius:10px}',
    '.ca-obj b{color:#f3cf7a}',
    '.ca-prog{position:absolute;z-index:3;right:12px;top:12px;background:rgba(43,29,18,.86);color:#f3cf7a;font:700 15px "Segoe UI",Arial,sans-serif;padding:6px 12px;border-radius:14px}',
    '.ca-help{position:absolute;z-index:2;right:12px;top:50px;background:rgba(255,248,230,.92);font:13.5px/1.5 "Segoe UI",Arial,sans-serif;padding:6px 10px;border-radius:8px;border:1px solid #c9b58a;max-width:250px}',
    '.ca-help kbd,.ca-card kbd{font:700 12px "Segoe UI";border:1px solid #b9a77f;border-bottom-width:2px;border-radius:4px;padding:0 4px;background:#fff}',
    '.ca-luca{position:absolute;z-index:3;left:12px;bottom:12px;display:flex;align-items:flex-end;gap:8px;max-width:min(620px,72%);pointer-events:none}',
    '.ca-luca img{width:92px;height:auto;filter:drop-shadow(0 3px 4px rgba(0,0,0,.45))}',
    '.ca-luca .b{background:rgba(255,250,236,.96);border:2px solid #8a6a43;border-radius:12px;padding:8px 12px;font:16px/1.45 "Segoe UI",Arial,sans-serif;color:#3b2a1a;margin-bottom:14px}',
    '.ca-luca .b b{color:#7a2e1c}',
    '.ca-label{position:absolute;transform:translate(-50%,-100%);pointer-events:none;background:#fff8e6;border:2px solid #2f6f73;color:#1f4f52;font:700 16px "Segoe UI";padding:1px 10px;border-radius:12px;white-space:nowrap;z-index:2;text-align:center}',
    '.ca-label i{display:block;font:600 12px "Segoe UI";font-style:normal;color:#6b5d4a}',
    '.ca-label.ok{border-color:#2A9D5C;background:#e7f5ea}.ca-label.hover{background:#ffe9a8;border-color:#a5482b;color:#5e2214}',
    '.ca-label.next{animation:capulse 1.6s infinite}@keyframes capulse{50%{box-shadow:0 0 0 6px rgba(243,207,122,.7)}}',
    '.ca-choose{position:absolute;z-index:5;left:50%;top:46%;transform:translate(-50%,-50%);width:min(660px,88%);background:#fbf6ea;border:2px solid #8a6a43;border-radius:10px;padding:16px 20px;box-shadow:0 10px 30px rgba(0,0,0,.45);display:none;max-height:92%;overflow:auto}',
    '.ca-choose.on{display:block}',
    '.ca-choose .k{font:700 12px "Segoe UI";letter-spacing:.14em;text-transform:uppercase;color:#a5482b}',
    '.ca-choose .s{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:30px;line-height:1.3;margin:8px 0 2px}',
    '.ca-choose .s .gap{display:inline-block;min-width:120px;border-bottom:3px solid #a5482b;color:#a5482b;text-align:center}',
    '.ca-choose .s .gap.ok{color:#1A6B3D;border-color:#2A9D5C}',
    '.ca-choose .en{font-size:17px;color:#5b4a35;margin-bottom:12px}',
    '.ca-choose .opts{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}',
    '.ca-choose .opts button{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:27px;min-width:150px;padding:6px 16px;border:2px solid #2f6f73;background:#fff;color:#1f4f52;border-radius:10px;cursor:pointer}',
    '.ca-choose .opts button:hover{background:#e6f2f1}.ca-choose .opts button.no{border-color:#b9a77f;color:#9b8c70;background:#f1ead8;cursor:default;text-decoration:line-through}',
    '.ca-choose .opts button.yes{border-color:#2A9D5C;background:#e7f5ea;color:#1A6B3D}',
    '.ca-choose .fb{min-height:24px;margin-top:10px;font:600 16px/1.45 "Segoe UI";color:#9b2c1c}.ca-choose .fb.ok{color:#1A6B3D}',
    '.ca-choose .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}',
    '.ca-choose .row button{font:700 15px "Segoe UI";border:2px solid #8a6a43;background:#fff8e6;color:#3b2a1a;border-radius:16px;padding:5px 14px;cursor:pointer}',
    '.ca-forms{display:none;margin-top:10px;background:#fffaf0;border:1px solid #d9c9a6;border-left:6px solid #2f6f73;border-radius:6px;padding:8px 14px}',
    '.ca-forms.on{display:block}.ca-forms h4{font-family:Garamond,Georgia,serif;font-size:22px;margin:0 0 4px;color:#3b2a1a}',
    '.ca-forms table{border-collapse:collapse;font-size:19px}.ca-forms th{font:700 14px "Segoe UI";color:#6b5d4a;text-align:left;padding:3px 14px}',
    '.ca-forms td{padding:3px 14px;border-bottom:1px solid #eadfc4;font-family:Garamond,Georgia,serif}.ca-forms td:first-child{color:#6b5d4a;font:15px "Segoe UI"}',
    '.ca-card{position:absolute;z-index:6;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(30,20,12,.55)}',
    '.ca-card .in{width:min(680px,88%);background:#fbf6ea;border:2px solid #8a6a43;border-radius:10px;padding:20px 26px;box-shadow:0 10px 30px rgba(0,0,0,.45);max-height:92%;overflow:auto;display:flex;gap:18px;align-items:flex-start}',
    '.ca-card .in img{width:120px;flex:none}',
    '.ca-card h3{font-family:Garamond,"Palatino Linotype",Georgia,serif;font-size:32px;color:#7a2e1c;margin:0 0 4px}',
    '.ca-card p,.ca-card li{font-size:16px;line-height:1.5}',
    '.ca-card .go,.ca-card .alt{font:700 18px "Segoe UI";background:#7a2e1c;color:#fff;border:0;border-radius:999px;padding:10px 26px;cursor:pointer;margin:8px 8px 0 0}',
    '.ca-card .alt{background:#fff8e6;color:#7a2e1c;border:2px solid #7a2e1c}',
    '.ca-conf{position:absolute;top:-16px;width:9px;height:14px;z-index:8;pointer-events:none;border-radius:2px}',
    '.ca-banner{position:absolute;z-index:9;left:50%;top:18px;transform:translateX(-50%);background:linear-gradient(#a3241a,#7a1810);color:#ffe9a0;border:3px solid #d9a930;border-radius:8px;padding:8px 26px;font:700 28px Garamond,"Palatino Linotype",Georgia,serif;letter-spacing:.06em;text-shadow:0 2px 3px rgba(0,0,0,.5);box-shadow:0 6px 20px rgba(0,0,0,.4);text-align:center;pointer-events:none}',
    '.ca-banner small{display:block;font:600 14px "Segoe UI";letter-spacing:.02em;color:#fff3cf}',
    '.ca-skip{position:absolute;z-index:8;right:14px;bottom:14px;font:700 15px "Segoe UI";background:rgba(255,248,230,.95);border:2px solid #8a6a43;border-radius:16px;padding:6px 14px;cursor:pointer}',
    '.ca-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px;text-align:center;padding:20px;background:#1a2230}',
    '.ca-ldp{position:absolute;z-index:4;left:50%;bottom:16px;transform:translateX(-50%);background:rgba(43,29,18,.8);color:#f3cf7a;font:600 14px "Segoe UI";padding:4px 12px;border-radius:12px}',
    '.ca-narr{position:absolute;z-index:4;left:8%;right:8%;top:64px;text-align:center;font:29px/1.3 Garamond,"Palatino Linotype",Georgia,serif;color:#fff6e2;text-shadow:0 2px 8px #000,0 0 4px #000,0 0 2px #000;opacity:0;transition:opacity .9s;pointer-events:none}.ca-narr.on{opacity:1}.ca-narr i{display:block;font:italic 17px "Segoe UI",Arial,sans-serif;color:#efe6d2;margin-top:3px}',
    '.ca-forms .nt{font-size:15px;color:#5b4a35;margin:6px 0 0}.ca-forms td{white-space:nowrap}.rho .ca-forms table{font-size:18px}.rho .ca-forms td{padding:3px 10px}',
    '.rho .ca-label{background:rgba(255,248,230,.94)}',
    '.rho .ca-stage{height:640px}.rho .ca-card h3{font-size:27px;letter-spacing:.02em;text-transform:none}.rho .ca-card p,.rho .ca-card li{font-size:15.5px;line-height:1.45}.rho .ca-card .in{padding:16px 22px}',
    ''
  ].join('\n');

  function addCSS() { if (document.getElementById('rho-css')) return; var s = document.createElement('style'); s.id = 'rho-css'; s.textContent = CSS; document.head.appendChild(s); }
  function h(tag, cls, html, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function ease(k) { return k * k * (3 - 2 * k); }

  /* browser chimes (only for wrong answers and small clicks; the fanfares are recordings) */
  var AC = null, muted = false;
  try { muted = localStorage.getItem('dg-muted') === '1'; } catch (e) {}
  function ctx() { if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C(); } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f, t, dur, type, vol) {
    var a = ctx(); if (!a || muted) return;
    var o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + t;
    o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol || .15, t0 + .02);
    g.gain.exponentialRampToValueAtTime(.001, t0 + dur); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + .05);
  }
  function no() { tone(220, 0, .22, 'square', .06); }

  /* ================================================================== textures drawn in code */
  function canvasTex(w, hh, draw) { var c = document.createElement('canvas'); c.width = w; c.height = hh; draw(c.getContext('2d'), w, hh); var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  function glowTex() {
    return canvasTex(256, 256, function (g, w) {
      var r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,240,180,1)'); r.addColorStop(.25, 'rgba(255,205,90,.55)'); r.addColorStop(1, 'rgba(255,180,60,0)');
      g.fillStyle = r; g.fillRect(0, 0, w, w);
    });
  }
  function raysTex() {
    return canvasTex(512, 512, function (g, w) {
      g.translate(w / 2, w / 2);
      for (var i = 0; i < 24; i++) { g.rotate(Math.PI * 2 / 24); var gr = g.createLinearGradient(0, 0, w / 2, 0); gr.addColorStop(0, 'rgba(255,230,150,.75)'); gr.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, -10); g.lineTo(w / 2, 10); g.fill(); }
    });
  }

  var BODY_BONES = /^Bip01_(Pelvis|Spine\d?|Neck|Head|[LR]_(Clavicle|UpperArm|Forearm|Hand|Finger\d+|Thigh|Calf|Foot|Toe0))\./;
  function cloneSkinned(src) {
    var c = src.clone(true), bones = {};
    c.traverse(function (o) { if (o.isBone) bones[o.name] = o; });
    c.traverse(function (o) { if (o.isSkinnedMesh) { var sk = o.skeleton, nb = sk.bones.map(function (b) { return bones[b.name]; }); o.bind(new THREE.Skeleton(nb, sk.boneInverses.map(function (m) { return m.clone(); })), o.bindMatrix.clone()); } });
    return c;
  }
  // Lucas's clips on the other men: only body rotations (no face, no scale), and the walk made "in place"
  function retarget(clip) {
    var drift = 0, tracks = [];
    clip.tracks.forEach(function (t) {
      if (!BODY_BONES.test(t.name) || /\.scale$/.test(t.name)) return;
      if (/\.position$/.test(t.name)) {
        if (!/^Bip01_Pelvis\./.test(t.name)) return;
        var v = t.values.slice(), n = t.times.length, dur = t.times[n - 1] || 1, d = [v[(n - 1) * 3] - v[0], v[(n - 1) * 3 + 1] - v[1], v[(n - 1) * 3 + 2] - v[2]];
        drift = Math.hypot(d[0], d[2]) > Math.abs(d[1]) ? Math.hypot(d[0], d[1], d[2]) : 0;
        if (drift) for (var i = 0; i < n; i++) { var f = t.times[i] / dur; v[i * 3] -= d[0] * f; v[i * 3 + 1] -= d[1] * f; v[i * 3 + 2] -= d[2] * f; }
        t = new THREE.VectorKeyframeTrack(t.name, t.times, v);
      }
      tracks.push(t);
    });
    var c = new THREE.AnimationClip(clip.name, clip.duration, tracks); c.drift = drift; return c;
  }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  // a steady pace with a short start and stop: distance done (0 to 1) after the share k of the time
  function trap(k) { var r = .14, v = 1 / (1 - r); return k < r ? v * k * k / (2 * r) : k > 1 - r ? 1 - v * (1 - k) * (1 - k) / (2 * r) : v * (k - r / 2); }
  function softTex(rgb) { return canvasTex(128, 128, function (g, w) { var r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(' + rgb + ',1)'); r.addColorStop(.35, 'rgba(' + rgb + ',.45)'); r.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }); }
  function mixAng(a, b, k) { var d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; }
  // a walking line through some points: where you are after s meters, and which way you face
  function route(pts) {
    var L = [0], i; for (i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    function xy(s) { s = clamp(s, 0, L[L.length - 1]); var j = 0; while (j < L.length - 2 && s > L[j + 1]) j++; var k = (s - L[j]) / Math.max(1e-6, L[j + 1] - L[j]); return [lerp(pts[j][0], pts[j + 1][0], k), lerp(pts[j][1], pts[j + 1][1], k)]; }
    return { len: L[L.length - 1], at: function (s) { var p = xy(s), a = xy(s - .45), b = xy(s + .45); return [p[0], p[1], Math.atan2(b[0] - a[0], b[1] - a[1])]; } };
  }

  /* ================================================================== the lie of the land
     You walk toward -z, from the lake (z 56) toward the Jura. The river is on your right (+x).
     Across the bank: open ground, the earth rampart (wall-walk at WY, palisade to WY + PAL = 4.7 m = 16 Roman feet), a berm, the ditch,
     the shore, the Rhone, and the Helvetian bank beyond XFAR. */
  var WY = 3.4, PAL = 1.3, XW0 = .4, XW1 = 4.2, XPAL = 4.02, XLINE = 3.2, XFAR = 46, WATER_Y = -.55, GATE = [-25.6, -22.4], ZMIN = -78.4, ZMAX = 56.5;
  function inGate(z) { return z > GATE[0] && z < GATE[1]; }
  // the breastwork: 1.3 m high, with an opening 0.8 m wide and 0.8 m high every 2 m to see and throw through
  function palH(z) { return ((z % 2) + 2) % 2 < .8 ? .8 : PAL; }
  // how much of the wall stands at z (b = how far the first stretch, by the lake, has been built: 0 to 1)
  function hfac(z, b) { if (z > 46 || inGate(z)) return 0; if (z > 21) return Math.min(1, (46 - z) / 2.5) * lerp(.2, 1, b); return 1; }
  function prof(z, b) {
    var k = hfac(z, b), wy = WY * k, dk = (z > 47 || inGate(z)) ? 0 : Math.min(1, (47 - z) / 2), lk = z > 57 ? (z - 57) * .2 : 0;
    return [[-330, 11 - lk], [-120, 1.2 - lk], [-16, -lk], [XW0 - 1.3 * k, -lk], [XW0, wy - lk], [XW1, wy - lk], [XW1 + 1.6 * k, -lk], [6.3, -lk], [8.1, -2.2 * dk - lk], [9.9, -lk], [12, -.12 - lk], [14, -1 - lk], [19, -3.4 - lk]];
  }
  function profY(x, z, b) { var p = prof(z, b), i = 0; if (x <= p[0][0]) return p[0][1]; while (i < p.length - 2 && x > p[i + 1][0]) i++; var a = p[i], c = p[i + 1]; return c[0] - a[0] < 1e-6 ? c[1] : lerp(a[1], c[1], clamp((x - a[0]) / (c[0] - a[0]), 0, 1)); }
  function farY(x, z) { var y = lerp(-1.4, .4, ease(seg(x, XFAR, XFAR + 3.2))); if (x > 84) { var u = (x - 84) / 100; y += u * u * 9 * (.7 + .3 * Math.sin(z * .013 + 1)) + Math.min(1, u * 3) * (.8 * Math.sin(x * .09 + z * .05) * Math.sin(z * .07 + 2) + .35 * Math.sin(x * .23 + 1) * Math.sin(z * .19)); } return y; }
  //           z     cx    half-width  floor
  var PATH = [[58, -4.5, 3.6, 0], [20.5, -4.5, 3.6, 0], [18, -1.1, 1.2, 0], [10, -1.1, 1.2, WY], [8.6, -1.1, 1.2, WY], [6.6, 1.55, 1.1, WY],
    [-5.6, 1.55, 1.1, WY], [-7.6, -1.1, 1.2, WY], [-9, -1.1, 1.2, WY], [-17, -1.1, 1.2, 0], [-19.5, -6, 4.6, 0], [-28.5, -6, 4.6, 0], [-31, -1.1, 1.2, 0],
    [-39, -1.1, 1.2, WY], [-40.4, -1.1, 1.2, WY], [-42.4, 1.55, 1.1, WY], [-90, 1.55, 1.1, WY]];
  function at(z) {
    var P = PATH, i = 0; if (z >= P[0][0]) return { cx: P[0][1], hw: P[0][2], y: P[0][3] };
    while (i < P.length - 2 && z < P[i + 1][0]) i++;
    var a = P[i], b = P[i + 1], k = clamp((a[0] - z) / (a[0] - b[0]), 0, 1);
    return { cx: lerp(a[1], b[1], k), hw: lerp(a[2], b[2], k), y: lerp(a[3], b[3], k) };
  }
  // the three ramps up to and down from the wall-walk: [foot z, top z, far end of the landing]
  var RAMPS = [[18, 10, 6], [-17, -9, -5], [-31, -39, -43]], TOWERS = [-1.5, -49, -82, -116, -150];

  /* ================================================================== the staged beats: how long each lasts, its sound, and the line of the reading shown with it */
  var DUR = { wall1: 7, wall2: 9, guards: 6, envoys: 42, rafts: 17, repel: 27.5, exodus: 66, legio: 44 };
  var BEAT = { imperium: 'wall1', opus: 'wall2', custodes: 'guards', responsum: 'envoys', rates: 'rafts', vallum: 'repel', socii: 'exodus' };
  var NARR = {
    wall2: ['Caesar ā lacū Lemannō ad montem Iūram mūrum et fossam perdūxit.', 'Caesar carried a wall and a ditch from Lake Lemannus to Mount Jura.'],
    guards: ['Praesidia in mūrō posuit.', 'He posted garrisons on the wall.'],
    rafts: ['Helvētiī flūmen Rhodanum trānsīre cōnātī sunt.', 'The Helvetians tried to cross the river Rhône.'],
    repel: ['Mīlitēs Rōmānī eōs ā mūrō et fossā repulērunt.', 'The Roman soldiers drove them back from the wall and the ditch.'],
    exodus: ['Ūna via relinquēbātur, per fīnēs Sēquanōrum.', 'One road was left, through the lands of the Sequani.']
  };
  var GO = {
    imperium: 'The order is given. Walk on along the foot of the wall to <b>the centurion</b> and his men.',
    opus: 'Sixteen feet high, with a ditch in front: that is how Caesar describes it. Go up the earth ramp ahead to <b>the guard post</b>.',
    custodes: 'The garrison is posted. Walk on along the wall, then down the ramp: <b>the Helvetian envoys</b> have come to Caesar.',
    legati: 'They have asked. Now click <b>Caesar</b> to hear his answer.',
    responsum: 'Caesar has refused. Night is coming. Go up the ramp ahead and watch the far bank from the wall.',
    rates: 'Boats lashed together, and rafts: Caesar says they tried by day, and more often by night. Walk on to <b>the soldiers on the wall</b>.',
    vallum: 'They are driven back by the wall, the soldiers and the javelins. Walk on to the end of the wall-walk.',
    socii: ''
  };
  var PLACE = { imperium: 55, opus: 37, custodes: 5.5, legati: -20.5, responsum: -20.5, rates: -50, vallum: -56, socii: -75 };
  var SKY = {
    day: { top: 0x3f7fca, hor: 0xc3dbee, fog: 0xbfd5e4, sun: 0xfff1da, sunI: 2.5, hs: 0xd6e6ff, hg: 0x6b6a4a, hi: 1.2, water: 0x4a7f98, dens: .0040, jura: 0x8296b0, dir: [-.45, .8, .4] },
    night: { top: 0x040818, hor: 0x18274a, fog: 0x0e1730, sun: 0xa9bdf0, sunI: 2.1, hs: 0x6176ae, hg: 0x1c2233, hi: 1.45, water: 0x1d3552, dens: .0058, jura: 0x121c33, dir: [.5, .72, -.3] },
    dawn: { top: 0x5a82bd, hor: 0xf6bd8e, fog: 0xe0c0ac, sun: 0xffc793, sunI: 2.4, hs: 0xf3d6c4, hg: 0x6a6150, hi: 1.4, water: 0x35557a, dens: .0046, jura: 0xd3a3a0, dir: [.78, .3, .5] }
  };

  /* ================================================================== Game */
  function Game(root, cfgPath, base) {
    var self = this;
    this.root = root; this.base = base; this.key = 'rhodanus:' + cfgPath; this.keys = {};
    addCSS(); root.classList.add('ca'); root.classList.add('rho');
    var head = h('div', 'ca-head', null, root);
    this.titleEl = h('div', 'ca-title', 'Mūrus ad Rhodanum<small>Loading…</small>', head);
    var btns = h('div', 'ca-btns', null, head);
    this.bSound = h('button', 'ca-hb', muted ? '🔇 Sound off' : '🔊 Sound on', btns);
    this.bFull = h('button', 'ca-hb', '⛶ Full screen', btns);
    this.bReset = h('button', 'ca-hb', '↺ Start over', btns);
    if (/legio/.test(location.hash)) { this.bPrev = h('button', 'ca-hb', '▶ Teacher preview: the legions arrive', btns); this.bPrev.onclick = function () { if (!self.parade && self.F) self.legio(true); }; }
    this.st = h('div', 'ca-stage', null, root); this.st.tabIndex = 0;
    this.loadEl = h('div', 'ca-load', 'Loading the wall on the Rhône…', this.st);
    this.bSound.onclick = function () { muted = !muted; try { localStorage.setItem('dg-muted', muted ? '1' : '0'); } catch (e) {} self.bSound.textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
      (self.loops || []).concat([self.music]).forEach(function (a) { if (a) a.muted = muted; }); if (!muted) self.startAmb(); };
    this.bFull.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else if (root.requestFullscreen) root.requestFullscreen(); };
    this.bReset.onclick = function () { if (self.parade === 'legio') self.endLegio(true); try { localStorage.removeItem(self.key); } catch (e) {} self.state = self.fresh(); self.resetScene(); self.place(); self.refresh(); self.intro(); };
    fetch(base + cfgPath).then(function (r) { if (!r.ok) throw new Error('cfg ' + r.status); return r.json(); }).then(function (cfg) {
      self.cfg = cfg; self.titleEl.innerHTML = esc(cfg.title) + '<small>' + esc(cfg.where) + '</small>';
      load(function (ok) { if (!ok) { self.loadEl.textContent = 'The 3D scene could not load in this browser.'; return; }
        if (cfg.oxen && cfg.oxen !== 'test' && KEYS.indexOf('bos') < 0) KEYS.push('bos');
        preload(function (n, of) { self.loadEl.textContent = 'Loading the wall on the Rhône… ' + n + ' / ' + of; }, function (good) { if (!good) { self.loadEl.textContent = 'The figures of the game could not load. Reload the page to try again.'; return; } try { self.build(); } catch (e) { self.loadEl.textContent = 'The game could not start (' + e.message + ').'; if (window.console) console.error('rhodanus', e); } }); });
    }).catch(function (e) { self.loadEl.textContent = 'The game could not load (' + e.message + ').'; });
  }
  Game.prototype.fresh = function () { return { done: {}, first: {}, tried: {}, finished: false }; };
  Game.prototype.save = function () { try { localStorage.setItem(this.key, JSON.stringify(this.state)); } catch (e) {} };
  Game.prototype.tex = function (f, rx, ry) { var t = this.TL.load(DIR + 'rhodanus/tex/' + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || rx || 1); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  // every hard thing is listed: a footprint (solid) for standing room, and its meshes (hard) so the check kit can prove nothing stands in it
  Game.prototype.solid = function (x, z, r, name) { this.solids.push({ x: x, z: z, r: r, name: name }); };
  Game.prototype.hard = function (o) { var W = this.walls; o.traverse(function (c) { if (c.isMesh) W.push(c); }); return o; };
  Game.prototype.mesh = function (geo, mat, x, y, z, parent) { var m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); (parent || this.S).add(m); return m; };
  Game.prototype.box = function (w, hh, d, mat, x, y, z, parent) { return this.mesh(new THREE.BoxGeometry(w, hh, d), mat, x, y, z, parent); };
  // a round timber between two points
  Game.prototype.log = function (a, b, r, mat, parent, r2) {
    var A = new THREE.Vector3(a[0], a[1], a[2]), B = new THREE.Vector3(b[0], b[1], b[2]), d = B.clone().sub(A), m = new THREE.Mesh(new THREE.CylinderGeometry(r2 == null ? r : r2, r, d.length(), 9), mat);
    m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); (parent || this.S).add(m); return m;
  };
  Game.prototype.floorY = function (x, z) {
    for (var i = 0; i < this.decks.length; i++) { var D = this.decks[i], p = D.g.position; if (Math.abs(x - p.x) <= D.hx && Math.abs(z - p.z) <= D.hz) return p.y + D.deck; }
    return x > XFAR - 2 ? farY(x, z) : profY(x, z, this.built);
  };

  Game.prototype.build = function () {
    var self = this, st = this.st;
    try { this.state = JSON.parse(localStorage.getItem(this.key)) || this.fresh(); } catch (e) { this.state = this.fresh(); }
    var r = this.r = new THREE.WebGLRenderer({ antialias: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
    st.insertBefore(r.domElement, st.firstChild); this.cv = r.domElement;
    var S = this.S = new THREE.Scene(); S.fog = new THREE.FogExp2(0xbfd5e4, .004);
    this.cam = new THREE.PerspectiveCamera(64, 1, .1, 1200); this.cam.rotation.order = 'YXZ'; S.add(this.cam); this.fovT = 64;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x666666, 1); S.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffffff, 2); S.add(this.sun);
    this.TL = new THREE.TextureLoader();
    var M = this.mats = {
      grass: new THREE.MeshStandardMaterial({ map: this.tex('grass_diff_1k.jpg'), roughness: 1, color: 0xc9d2b0 }),
      dirt: new THREE.MeshStandardMaterial({ map: this.tex('raked_dirt_diff_1k.jpg'), roughness: 1, color: 0xb9a78c }),
      dirtE: new THREE.MeshStandardMaterial({ map: this.tex('raked_dirt_diff_1k.jpg', .25), roughness: 1, color: 0xb9a78c }),
      wood: new THREE.MeshStandardMaterial({ map: this.tex('weathered_planks_diff_1k.jpg'), roughness: .9, color: 0xc9b89c }),
      woodE: new THREE.MeshStandardMaterial({ map: this.tex('weathered_planks_diff_1k.jpg', .4), roughness: .9, color: 0xc9b89c, side: THREE.DoubleSide }),
      bark: new THREE.MeshStandardMaterial({ map: this.tex('bark_brown_02_diff_1k.jpg', 1, 2), roughness: 1, color: 0xb8a58c }),
      pale: new THREE.MeshStandardMaterial({ map: this.tex('bark_brown_02_diff_1k.jpg', 1, 3), roughness: .95, color: 0xdcc8a2 }),
      hide: new THREE.MeshStandardMaterial({ map: this.tex('fabric_leather_02_diff_1k.jpg', 2), roughness: .9, color: 0xb59a78, side: THREE.DoubleSide }),
      hide2: new THREE.MeshStandardMaterial({ map: this.tex('fabric_leather_02_diff_1k.jpg', 2), roughness: .95, color: 0x8f7a66, side: THREE.DoubleSide }),
      iron: new THREE.MeshStandardMaterial({ color: 0x70747a, metalness: .7, roughness: .45 }),
      stone: new THREE.MeshStandardMaterial({ color: 0x77736c, roughness: 1 }),
      coal: new THREE.MeshStandardMaterial({ color: 0x1c1512, roughness: 1 }),
      sack: new THREE.MeshStandardMaterial({ map: this.tex('fabric_leather_02_diff_1k.jpg', 1), roughness: 1, color: 0xc9b58f }),
      gold: new THREE.MeshStandardMaterial({ color: 0xffc64d, metalness: .6, roughness: .34, emissive: 0x4a3000 })
    };
    this.glow = softTex('255,236,190'); this.flame = softTex('255,170,70'); this.blob = softTex('0,0,0');
    this.obst = []; this.stations = {}; this.hitMeshes = []; this.anims = []; this.solids = []; this.walls = []; this.decks = []; this.figs = []; this.fires = []; this.torches = []; this.wagons = [];
    // wagons and oxen: off unless the config says so AND the ox model is there ('test' = wagons only, for the checks)
    this.wagonsRoll = this.cfg.oxen === 'test' || !!(this.cfg.oxen && ASSET.bos); DUR.exodus = this.wagonsRoll ? 100 : 66;
    this.K = { wall1: 0, wall2: 0, guards: 0, envoys: 0, rafts: 0, repel: 0, exodus: 0, legio: 0 }; this.built = -1; this.caesarB = false;
    this.heaven(); this.terrain(); this.palisade(); this.works(); this.river(); this.farBank(); this.craft();
    this.people();
    this.cfg.stations.forEach(function (s) { self.station(s); });
    Object.keys(this.stations).forEach(function (k) { self.stations[k].label = h('div', 'ca-label', '', self.st); });
    this.objEl = h('div', 'ca-obj', '', st); this.progEl = h('div', 'ca-prog', '', st);
    this.helpEl = h('div', 'ca-help', '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrow keys to walk · drag to look · click a label', st);
    this.luca = h('div', 'ca-luca', '<img alt="Luca"><div class="b"></div>', st); this.luca.style.display = 'none';
    this.narr = h('div', 'ca-narr', '', st);
    this.choose = h('div', 'ca-choose', '', st);
    this.pos = new THREE.Vector3(-4.5, 1.65, 55); this.yaw = 0; this.pitch = -.03;
    this.controls(); this.resize(); window.addEventListener('resize', function () { self.resize(); });
    document.addEventListener('fullscreenchange', function () { setTimeout(function () { self.resize(); }, 60); });
    this.loadEl.remove(); this.clock = new THREE.Clock(); this.t = 0;
    this.resetScene(true); this.place(); this.refresh(); this.intro(); this.warm();
    var loop = function () { requestAnimationFrame(loop); self.frame(); }; loop();
  };

  /* ------------------------------------------------------------------ sky, sun and moon, stars, the Jura ahead */
  Game.prototype.heaven = function () {
    var S = this.S, U = this.skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } };
    var dome = new THREE.Mesh(new THREE.SphereGeometry(1000, 24, 14), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float hgt = max(normalize(vP).y, 0.0); gl_FragColor = vec4(mix(hor, top, pow(hgt, 0.5)), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    dome.renderOrder = -10; S.add(dome); this.dome = dome;
    var pts = [], i; for (i = 0; i < 1500; i++) { var a = rnd(i) * Math.PI * 2, e = Math.asin(.04 + rnd(i + 5000) * .95), R = 900; pts.push(Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R); }
    var sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xe6ecff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); S.add(this.stars);
    var moon = this.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, function (g, w) { var r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(244,246,255,1)'); r.addColorStop(.42, 'rgba(236,240,255,1)'); r.addColorStop(.5, 'rgba(190,205,255,.25)'); r.addColorStop(1, 'rgba(160,180,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }), transparent: true, opacity: 0, fog: false, depthWrite: false }));
    moon.scale.set(90, 90, 1); moon.position.set(420, 520, -260); S.add(moon);
    var sunS = this.sunS = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glow, transparent: true, opacity: 0, fog: false, depthWrite: false, blending: THREE.AdditiveBlending })); sunS.scale.set(210, 210, 1); sunS.position.set(700, 215, 450); S.add(sunS);
    // the long, level crest of the Jura closing the view ahead: two ridges, paler with distance
    function ridge(z, base, seed) { var jp = [], ji = [], n = 260, i; for (i = 0; i <= n; i++) { var x = -1100 + i * 2200 / n, hgt = base * (.74 + .26 * Math.sin(x * .0021 + seed)) + base * .12 * Math.sin(x * .0063 + seed * 2) + base * .05 * Math.sin(x * .017 + seed * 3) + base * .018 * Math.sin(x * .049 + seed) + base * .5 * Math.exp(-Math.pow((x - 260) / 520, 2)); jp.push(x, -14, z, x, hgt, z); }
      for (i = 0; i < n; i++) { var q = i * 2; ji.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
      var jg = new THREE.BufferGeometry(); jg.setAttribute('position', new THREE.Float32BufferAttribute(jp, 3)); jg.setIndex(ji); return new THREE.Mesh(jg, new THREE.MeshBasicMaterial({ fog: false, side: THREE.DoubleSide })); }
    this.jura = ridge(-860, 100, 1.3); this.jura2 = ridge(-930, 150, 4.1); this.jura.renderOrder = -8; this.jura2.renderOrder = -9; S.add(this.jura2); S.add(this.jura);
  };
  // n = night (0 to 1), d = dawn (0 to 1)
  Game.prototype.setSky = function (n, d) {
    if (this._n === n && this._d === d) return; this._n = n; this._d = d;
    var c = new THREE.Color(), c2 = new THREE.Color(), c3 = new THREE.Color();
    function col(k) { return c.setHex(SKY.day[k]).lerp(c2.setHex(SKY.night[k]), n).lerp(c3.setHex(SKY.dawn[k]), d); }
    function num(k) { return lerp(lerp(SKY.day[k], SKY.night[k], n), SKY.dawn[k], d); }
    this.skyU.top.value.copy(col('top')); this.skyU.hor.value.copy(col('hor')); this.S.fog.color.copy(col('fog')); this.S.fog.density = num('dens');
    this.sun.color.copy(col('sun')); this.sun.intensity = num('sunI'); this.hemi.color.copy(col('hs')); this.hemi.groundColor.copy(col('hg')); this.hemi.intensity = num('hi');
    var D = [0, 1, 2].map(function (i) { return lerp(lerp(SKY.day.dir[i], SKY.night.dir[i], n), SKY.dawn.dir[i], d); }); this.sun.position.set(D[0], D[1], D[2]).multiplyScalar(100);
    this.waterM.color.copy(col('water')); this.jura.material.color.copy(col('jura')).lerp(c2.copy(this.skyU.hor.value), .35); this.jura2.material.color.copy(col('jura')).lerp(c2.copy(this.skyU.hor.value), .68); this.farM.color.setHex(0xc9d2b0).multiplyScalar(lerp(1, .8, n));
    this.stars.material.opacity = n * (1 - d) * .9; this.moon.material.opacity = n * (1 - d); this.sunS.material.opacity = d * .6; this.waterM.roughness = lerp(.16, .34, d); this.lakeM.roughness = this.waterM.roughness;
    this.r.toneMappingExposure = lerp(1.0, 1.45, n * (1 - d)); this.night = n * (1 - d);
  };

  /* ------------------------------------------------------------------ the Roman bank: ground, rampart, ditch and shore in one skin */
  Game.prototype.terrain = function () {
    var zs = [], z, i, j; for (z = 78; z >= -100; z--) zs.push(z); for (z = -104; z >= -360; z -= 4) zs.push(z);
    [GATE[0], GATE[1], 21].forEach(function (e) { zs.push(e - .03, e + .03); }); zs.sort(function (a, b) { return b - a; });
    var NP = prof(0, 1).length, pos = new Float32Array(zs.length * NP * 3), uv = [], iG = [], iD = [];
    for (i = 0; i < zs.length; i++) { var p = prof(zs[i], 0), u = 0; for (j = 0; j < NP; j++) { if (j) u += Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]); pos[(i * NP + j) * 3] = p[j][0]; pos[(i * NP + j) * 3 + 1] = p[j][1]; pos[(i * NP + j) * 3 + 2] = zs[i]; uv.push(u / 4, zs[i] / 4); } }
    // which stretches of the cross-section are turf and which are bare earth
    for (i = 0; i < zs.length - 1; i++) for (j = 0; j < NP - 1; j++) { var a = i * NP + j, b = a + 1, c = a + NP, d = c + 1, earth = j === 4 || j === 5 || j === 7 || j === 8 || j >= 10 || (j === 3 && zs[i] > 21) || (j === 2 && zs[i] > 20 && zs[i] < 48); (earth ? iD : iG).push(a, b, c, b, d, c); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(iG.concat(iD)); g.addGroup(0, iG.length, 0); g.addGroup(iG.length, iD.length, 1); g.computeVertexNormals();
    var m = this.mesh(g, [this.mats.grass, this.mats.dirt], 0, 0, 0); m.name = 'the rampart'; m.frustumCulled = false;
    this.ter = { geo: g, zs: zs, NP: NP };
  };
  Game.prototype.palisade = function () {
    var M = this.mats, self = this, zz = [], z, i;
    for (z = 43.6; z > -200; z -= .2) if (!(z > GATE[0] - .05 && z < GATE[1] + .05)) zz.push(z);
    var prof2 = [[.001, 0], [.1, 0], [.088, .84], [.05, .94], [.001, 1]].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var pal = this.pal = new THREE.InstancedMesh(new THREE.LatheGeometry(prof2, 7), M.pale, zz.length); pal.name = 'the palisade'; pal.frustumCulled = false; this.S.add(pal);
    this.zoneStakes = []; var mt = new THREE.Matrix4();
    zz.forEach(function (z, i) { var q = new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd(i) - .5) * .05, rnd(i + 9) * 6, (rnd(i + 5) - .5) * .05)), jt = (rnd(i + 77) - .5) * .14, S = { i: i, z: z, q: q, j: jt };
      if (z > 21) self.zoneStakes.push(S); else { mt.compose(new THREE.Vector3(XPAL, WY - .3, z), q, new THREE.Vector3(1, palH(z) + .3 + jt * .5, 1)); pal.setMatrixAt(i, mt); } });
    // the rail the stakes are lashed to, on the inner side
    function rail(z0, z1) { var r = self.box(.07, .1, Math.abs(z0 - z1), M.bark, XPAL - .13, WY + .5, (z0 + z1) / 2); self.walls.push(r); return r; }
    this.zoneRail = rail(43.6, 21); rail(21, GATE[1]); rail(GATE[0], -200);
    // for the checks, each stretch of stakes also stands as one unseen slab of the same footprint and height
    function slab(z0, z1) { var m = self.box(.2, PAL + .1, Math.abs(z0 - z1), new THREE.MeshBasicMaterial({ visible: false }), XPAL, WY + PAL / 2, (z0 + z1) / 2); m.name = 'the palisade'; return m; }
    this.zoneSlab = slab(43.6, 21); this.walls.push(slab(21, GATE[1]), slab(GATE[0], -200));
  };
  Game.prototype.setBuilt = function (b) {
    if (this.built === b) return; this.built = b; var T = this.ter, a = T.geo.attributes.position, NP = T.NP, self = this;
    T.zs.forEach(function (z, i) { if (z < 20.5 || z > 47) return; var p = prof(z, b); for (var j = 0; j < NP; j++) { a.setX(i * NP + j, p[j][0]); a.setY(i * NP + j, p[j][1]); } });
    a.needsUpdate = true; T.geo.computeVertexNormals(); T.geo.computeBoundingSphere(); T.geo.computeBoundingBox();
    var mt = new THREE.Matrix4(), s = clamp((b - .62) / .38, 0, 1);
    this.zoneStakes.forEach(function (S) { mt.compose(new THREE.Vector3(XPAL, WY * hfac(S.z, b) - .3, S.z), S.q, new THREE.Vector3(1, Math.max(.0001, (palH(S.z) + .3 + S.j * .5) * s), 1)); self.pal.setMatrixAt(S.i, mt); });
    this.pal.instanceMatrix.needsUpdate = true; this.pal.computeBoundingSphere(); this.zoneRail.visible = b > .995;
  };

  /* ------------------------------------------------------------------ timber works: ramps, towers (castella), the gate, the cut bridge, the camp behind the wall */
  Game.prototype.works = function () {
    var self = this, M = this.mats, S = this.S, i;
    RAMPS.forEach(function (R) {
      var sh = new THREE.Shape(); sh.moveTo(R[0], -.3); sh.lineTo(R[0], 0); sh.lineTo(R[1], WY); sh.lineTo(R[2], WY); sh.lineTo(R[2], -.3); sh.lineTo(R[0], -.3);
      var m = self.mesh(new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false }), M.dirtE, XW0 + .02, 0, 0); m.rotation.y = -Math.PI / 2; m.name = 'the earth ramp'; self.walls.push(m);
      // a timber kerb and posts hold the open side of the ramp
      var zs = [R[0], R[1], R[2]], ys = [0, WY, WY]; for (var k = 0; k < 2; k++) self.walls.push(self.log([XW0 - 3.02, ys[k] + .06, zs[k]], [XW0 - 3.02, ys[k + 1] + .06, zs[k + 1]], .09, M.bark));
      for (k = 0; k <= 6; k++) { var zz = lerp(R[0], R[2], k / 6), top = zz === R[0] ? .3 : (Math.abs(zz - R[0]) >= Math.abs(R[1] - R[0]) ? WY : WY * Math.abs(zz - R[0]) / Math.abs(R[1] - R[0])) + .2; self.walls.push(self.log([XW0 - 3.06, -.3, zz], [XW0 - 3.06, top, zz], .1, M.bark)); }
    });
    TOWERS.forEach(function (z, i) { self.tower(z, i); });
    this.gateWorks();
    // the bridge at Geneva, cut by Caesar's order: a stub on each bank, bare piles between
    var bz = 51.5, by = .9;
    [[9.2, 17.6], [40.5, 49.5]].forEach(function (sp) { var d = self.box(sp[1] - sp[0], .16, 3.0, M.wood, (sp[0] + sp[1]) / 2, by, bz); d.material = M.wood; self.walls.push(d);
      [-1.42, 1.42].forEach(function (s) { self.log([sp[0], by + .1, bz + s], [sp[1], by + .1, bz + s], .09, M.bark); }); });
    [11.5, 14.5, 17.4, 22.5, 28, 33.5, 38.6, 41.5, 44.5, 47.5].forEach(function (x, k) { [-1.25, 1.25].forEach(function (s, q) { var broken = x > 18 && x < 40, top = broken ? WATER_Y + .5 + rnd(k * 2 + q) * 1.1 : by - .08, lean = broken ? (rnd(k + q * 7) - .5) * .5 : 0;
      self.log([x, -4, bz + s], [x + lean, top, bz + s + lean * .4], .15, M.bark, null, .13); }); if (!(x > 18 && x < 40)) self.log([x, by - .2, bz - 1.5], [x, by - .2, bz + 1.5], .1, M.bark); });
    // split ends of the broken deck
    [[17.6, 1], [40.5, -1]].forEach(function (e) { for (var k = 0; k < 7; k++) { var pl = self.box(.5 + rnd(k + 3) * .9, .07, .36, M.wood, e[0] + e[1] * (.2 + rnd(k) * .3), by - .02 - rnd(k + 5) * .12, bz - 1.26 + k * .42); pl.rotation.z = -e[1] * (.08 + rnd(k + 8) * .3); } });
    // where the work is going on: a stack of cut stakes, baskets of earth, a heap of spoil
    var pile = new THREE.Group(); pile.position.set(-9.4, 0, 31); S.add(pile);
    for (i = 0; i < 16; i++) { var row = i < 6 ? 0 : i < 11 ? 1 : i < 15 ? 2 : 3, k2 = i - [0, 6, 11, 15][row]; self.log([-1.1, .1 + row * .18, (k2 - (5 - row) / 2) * .21], [1.1, .1 + row * .18, (k2 - (5 - row) / 2) * .21 + (rnd(i) - .5) * .05], .1, M.pale, pile, .085); }
    this.solid(-9.4, 31, 1.3, 'the stack of stakes'); this.hard(pile);
    [[-8.9, 27.6], [-9.6, 26.9], [-8.6, 34.2]].forEach(function (p, k) { var b = new THREE.Group(); b.position.set(p[0], 0, p[1]); S.add(b);
      var wk = new THREE.Mesh(new THREE.CylinderGeometry(.27, .2, .36, 14, 1, true), M.sack); wk.position.y = .18; b.add(wk); var ea = new THREE.Mesh(new THREE.SphereGeometry(.26, 12, 8, 0, 6.3, 0, 1.3), M.dirt); ea.scale.y = .5; ea.position.y = .27; b.add(ea); var bt = new THREE.Mesh(new THREE.CircleGeometry(.2, 12), M.sack); bt.rotation.x = Math.PI / 2; bt.position.y = .005; b.add(bt); self.solid(p[0], p[1], .3, 'a basket of earth'); self.hard(b); });
    var heap = this.mesh(new THREE.SphereGeometry(1.5, 14, 8, 0, 6.3, 0, 1.5), M.dirt, -10.2, -.1, 38); heap.scale.set(1, .5, 1.2); this.solid(-10.2, 38, 1.6, 'the heap of earth'); this.walls.push(heap);
    // leather tents of the garrison, well back from the wall
    [[-17, 40, .1], [-21, 36, -.1], [-16.5, 8, 0], [-20.5, 4, .2], [-17, -2, -.1], [-18, -22, 0], [-22, -27, .15], [-17.5, -32, -.1], [-17, -52, .1], [-21, -58, 0], [-17, -66, -.2]].forEach(function (p) { self.tent(p[0], p[1], p[2], 3.0, 3.0, 1.55, M.hide); });
  };
  // a ridge tent of hides: two slopes, closed ends with a door flap, ridge pole and guy pegs
  Game.prototype.tent = function (x, z, yaw, w, d, hgt, mat, far) {
    var g = new THREE.Group(), y = far ? farY(x, z) : 0; g.position.set(x, y, z); g.rotation.y = yaw; this.S.add(g);
    var sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(0, hgt); sh.lineTo(w / 2, 0); sh.lineTo(-w / 2, 0);
    var body = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }), mat); body.position.z = -d / 2; g.add(body);
    this.log([0, hgt + .03, -d / 2 - .25], [0, hgt + .03, d / 2 + .25], .035, this.mats.bark, g); this.log([0, 0, d / 2 + .02], [0, hgt, d / 2 + .02], .04, this.mats.bark, g); this.log([0, 0, -d / 2 - .02], [0, hgt, -d / 2 - .02], .04, this.mats.bark, g);
    var flap = new THREE.Mesh(new THREE.PlaneGeometry(.55, hgt * .78), this.mats.coal); flap.position.set(.02, hgt * .39, d / 2 + .012); g.add(flap);
    this.solid(x, z, Math.hypot(w, d) / 2 + .1, 'a tent'); this.hard(g); return g;
  };
  /* a timber watch-tower on the rampart (the castella of BG 1.8): four posts, a platform with a plank breastwork, a ladder; the wall-walk runs under it */
  Game.prototype.tower = function (z, i) {
    var self = this, M = this.mats, g = new THREE.Group(), H = 3.15, xa = XW0 + .32, xb = XPAL - .14, hz = 1.6, top = WY + H; g.position.set(0, 0, z); this.S.add(g);
    [[xa, -hz], [xa, hz], [xb, -hz], [xb, hz]].forEach(function (p) { self.log([p[0], WY - .5, p[1]], [p[0], top + 1.15, p[1]], .15, M.bark, g, .13); self.solid(p[0], z + p[1], .17, 'a tower post'); });
    this.box(xb - xa + .7, .12, hz * 2 + .7, M.wood, (xa + xb) / 2, top, 0, g);
    [-1, 1].forEach(function (s) { self.log([xa - .3, top - .12, s * (hz - .1)], [xb + .3, top - .12, s * (hz - .1)], .09, M.bark, g); self.log([xa, top - .14, s * hz], [xa, top - .95, s * (hz - .8)], .06, M.bark, g); self.log([xb, top - .14, s * hz], [xb, top - .95, s * (hz - .8)], .06, M.bark, g);
      self.box(xb - xa + .5, 1.0, .06, M.wood, (xa + xb) / 2, top + .56, s * (hz + .2), g); });
    this.box(.06, 1.0, hz * 2 + .46, M.wood, xb + .22, top + .56, 0, g); this.box(.06, 1.0, hz * 2 - 1.2, M.wood, xa - .22, top + .56, -.6, g);
    [-1, 1].forEach(function (s) { self.log([xa, top - .14, s * hz], [xa + .8, top - .95, s * hz], .06, M.bark, g); });
    // the ladder, against the back of the platform
    var lz = hz - .55; [-.22, .22].forEach(function (s) { self.log([xa + .6, WY, lz + s], [xa - .6, top + .5, lz + s], .035, M.bark, g); });
    for (var k = 1; k < 10; k++) { var q = k / 10.4; this.log([lerp(xa + .6, xa - .6, q), lerp(WY, top + .5, q), lz - .22], [lerp(xa + .6, xa - .6, q), lerp(WY, top + .5, q), lz + .22], .022, M.bark, g); }
    this.solid(xa + .45, z + lz, .3, 'a tower ladder'); this.obst.push([xa + .3, z + lz, .6], [xa, z - hz, .42], [xa, z + hz, .42]);
    this.torch(xb + .1, top + 1.2, z + hz + .05); this.hard(g); return g;
  };
  Game.prototype.torch = function (x, y, z) {
    this.log([x, y, z], [x + .12, y + .5, z], .028, this.mats.bark); var hd = this.mesh(new THREE.SphereGeometry(.07, 8, 6), this.mats.coal, x + .13, y + .54, z);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.flame, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); sp.scale.set(.6, .9, 1); sp.position.set(x + .14, y + .82, z); this.S.add(sp);
    var L = new THREE.PointLight(0xffa858, 0, 22, 1.6); L.position.set(x - .9, y + .2, z); this.S.add(L); this.torches.push({ sp: sp, L: L, ph: rnd(z) * 6 });
  };
  /* the gate through the rampart, where the envoys come and go: timber-lined passage, two doors, the wall-walk carried over on beams */
  Game.prototype.gateWorks = function () {
    var self = this, M = this.mats, zc = (GATE[0] + GATE[1]) / 2, hw = (GATE[1] - GATE[0]) / 2, g = new THREE.Group(); g.position.set(0, 0, zc); this.S.add(g);
    [-1, 1].forEach(function (s) {
      self.box(XW1 - XW0 + 3.2, WY + .1, .12, M.wood, (XW0 + XW1) / 2, WY / 2, s * (hw + .02), g);
      [XW0 - .5, XW0 + 1.2, XW1 - 1.2, XW1 + .5].forEach(function (x) { self.log([x, -.3, s * (hw - .12)], [x, WY + .05, s * (hw - .12)], .13, M.bark, g); self.solid(x, zc + s * (hw - .12), .15, 'a gate post'); });
    });
    for (var k = 0; k < 6; k++) this.log([XW0 - .1 + k * .78, WY - .12, -hw - .3], [XW0 - .1 + k * .78, WY - .12, hw + .3], .1, M.bark, g);
    this.box(XW1 - XW0 + .1, .1, hw * 2 + .7, M.wood, (XW0 + XW1) / 2, WY + .02, 0, g);
    this.box(.1, PAL + .05, hw * 2 + .3, M.wood, XPAL, WY + PAL / 2, 0, g);
    this.doors = [-1, 1].map(function (s) { var p = new THREE.Group(); p.position.set(XW0 + 1.2, 0, s * (hw - .26)); g.add(p);
      var leaf = self.box(.09, 2.7, hw - .3, M.wood, 0, 1.4, -s * (hw - .3) / 2, p); [.5, 2.3].forEach(function (y) { self.box(.12, .12, hw - .34, M.bark, -.02, y, -s * (hw - .3) / 2, p); });
      return { p: p, s: s }; });
    this.hard(g); this.setGate(0);
  };
  // 0 = open (each leaf swung back against the side of the passage), 1 = shut
  Game.prototype.setGate = function (k) { if (this._gate === k) return; this._gate = k; this.doors.forEach(function (d) { d.p.rotation.y = d.s * (1 - k) * (Math.PI / 2 - .06); }); };

  /* ------------------------------------------------------------------ the Rhone and the lake */
  Game.prototype.river = function () {
    var n = 256, hg = new Float32Array(n * n), W = [[3, 1, .42], [2, 5, .45], [5, 8, .34], [6, 3, .34], [7, 9, .3], [13, 5, .2], [11, 17, .16], [23, 14, .1]], x, y, i;
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) { var v = 0; for (i = 0; i < W.length; i++) v += W[i][2] * Math.sin((W[i][0] * x + W[i][1] * y) / n * Math.PI * 2 + i * 1.7); hg[y * n + x] = v; }
    var nt = canvasTex(n, n, function (g) { var im = g.createImageData(n, n), d = im.data; for (y = 0; y < n; y++) for (x = 0; x < n; x++) { var dx = hg[y * n + (x + 1) % n] - hg[y * n + (x + n - 1) % n], dy = hg[((y + 1) % n) * n + x] - hg[((y + n - 1) % n) * n + x], l = Math.hypot(dx * 3, dy * 3, 1), o = (y * n + x) * 4; d[o] = 128 - dx * 3 / l * 127; d[o + 1] = 128 - dy * 3 / l * 127; d[o + 2] = 1 / l * 255; d[o + 3] = 255; } g.putImageData(im, 0, 0); });
    nt.colorSpace = THREE.NoColorSpace; nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.repeat.set(9, 90);
    var M = this.waterM = new THREE.MeshStandardMaterial({ color: 0x4a7f98, roughness: .16, metalness: .35, normalMap: nt, normalScale: new THREE.Vector2(.4, .4), transparent: true, opacity: .93 });
    var w = this.mesh(new THREE.PlaneGeometry(40, 520), M, 30, WATER_Y, -110); w.rotation.x = -Math.PI / 2; w.name = 'the river';
    var nt2 = nt.clone(); nt2.repeat.set(47, 31); nt2.needsUpdate = true; var M2 = this.lakeM = M.clone(); M2.normalMap = nt2; M2.normalScale = new THREE.Vector2(.3, .3);
    var lk = this.mesh(new THREE.PlaneGeometry(700, 480), M2, -100, WATER_Y, 390); lk.rotation.x = -Math.PI / 2; var lk2 = this.mesh(new THREE.PlaneGeometry(240, 93), M2, -110, WATER_Y - .02, 103.5); lk2.rotation.x = -Math.PI / 2;
    this.anims.push(function (t) { nt.offset.y = -t * .035; nt.offset.x = Math.sin(t * .1) * .02; nt2.offset.y = t * .004; M2.color.copy(M.color); });
  };
  Game.prototype.farBank = function () {
    var self = this, M = this.mats, xs = [], zs = [], x, z, i, j;
    for (x = 44; x <= 50; x++) xs.push(x); for (x = 54; x <= 84; x += 5) xs.push(x); for (x = 92; x <= 330; x += 14) xs.push(x); for (z = 420; z >= -420; z -= 12) zs.push(z);
    var pos = [], uv = [], idx = []; for (i = 0; i < zs.length; i++) for (j = 0; j < xs.length; j++) { pos.push(xs[j], farY(xs[j], zs[i]), zs[i]); uv.push(xs[j] / 5, zs[i] / 5); }
    for (i = 0; i < zs.length - 1; i++) for (j = 0; j < xs.length - 1; j++) { var a = i * xs.length + j, b = a + 1, c = a + xs.length, d = c + 1; idx.push(a, b, c, b, d, c); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    this.farM = M.grass.clone(); var fm = this.mesh(g, this.farM, 0, 0, 0); fm.name = 'the far bank';
    // the Helvetian camp: wagons, shelters of hides and fires, set back from the water. The people stand between them and the river.
    [[70.5, -31, .3, 1], [74, -40, -.2, 0], [70, -49, .1, 1], [75, -58, .35, 0], [71, -67, -.15, 1], [58, -8, 1.2, 1], [66, -2, .5, 0], [57, 8, -.4, 1], [70, 14, .2, 0], [61, 22, 1.0, 1]].forEach(function (w, k) { self.wagon(w[0], w[1], w[2], w[3], k); });
    [[79, -34, .2], [81, -46, -.1], [80, -62, .1], [63, -14, .6], [66, 6, -.3], [74, 2, .2], [64, 16, .1], [76, -22, 0]].forEach(function (t) { self.tent(t[0], t[1], t[2] + Math.PI / 2, 3.4, 2.6, 1.7, M.hide2, true); });
    [[68.5, -36], [68.5, -54], [69, -71], [61, -2], [62, 12]].forEach(function (f) { self.fire(f[0], f[1]); });
    // woods: dark stands of trees beyond the camp and where the bank bends toward the mountains
    var leaf = canvasTex(256, 256, function (c, w) { c.clearRect(0, 0, w, w); for (var k = 0; k < 420; k++) { var a = rnd(k) * 6.283, d = Math.pow(rnd(k + 900), .6) * w * .46, v = rnd(k + 3), lx = w / 2 + Math.cos(a) * d, ly = w / 2 + Math.sin(a) * d * .9;
      c.fillStyle = 'rgb(' + Math.round(28 + v * 58) + ',' + Math.round(52 + v * 72) + ',' + Math.round(20 + v * 34) + ')'; c.beginPath(); c.ellipse(lx, ly, 5 + rnd(k + 5) * 7, 2.5 + rnd(k + 7) * 3.5, rnd(k + 11) * 3.2, 0, 7); c.fill(); } });
    var LM = this.leafM = new THREE.MeshLambertMaterial({ map: leaf, alphaTest: .45, side: THREE.DoubleSide }), DM = new THREE.MeshLambertMaterial({ color: 0x1c2a16 });
    // a crown: many leafy cards facing every way, around a dark heart
    var cpz = [], cuv = [], cix = [], nq = 54; for (i = 0; i < nq; i++) { var ca = rnd(i + 1) * 6.283, ce = Math.asin(rnd(i + 2) * 2 - 1), cr = .25 + .6 * rnd(i + 3), cc = new THREE.Vector3(Math.cos(ca) * Math.cos(ce) * cr, Math.sin(ce) * cr * .8, Math.sin(ca) * Math.cos(ce) * cr), cs = .42 + rnd(i + 4) * .3,
      qq = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(i + 5) * 6.3, rnd(i + 6) * 6.3, rnd(i + 7) * 6.3));
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { var v = new THREE.Vector3(e[0] * cs, e[1] * cs, 0).applyQuaternion(qq).add(cc); cpz.push(v.x, v.y, v.z); cuv.push((e[0] + 1) / 2, (e[1] + 1) / 2); }); cix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
    var crown = new THREE.BufferGeometry(); crown.setAttribute('position', new THREE.Float32BufferAttribute(cpz, 3)); crown.setAttribute('uv', new THREE.Float32BufferAttribute(cuv, 2)); crown.setIndex(cix); crown.computeVertexNormals();
    var heart = new THREE.IcosahedronGeometry(.5, 1);
    function foliage(parent, x, y, z, sx, sy, k) { var cr = new THREE.Mesh(crown, LM); cr.scale.set(sx, sy, sx); cr.position.set(x, y, z); cr.rotation.y = rnd(k) * 6.3; parent.add(cr); var ht = new THREE.Mesh(heart, DM); ht.scale.set(sx, sy, sx); ht.position.set(x, y, z); parent.add(ht); return ht; }
    function edge(z) { return Math.min(59, 48.7 + clamp((-80 - z) / 36, 0, 1) * 12); }
    var spots = []; for (i = 0; i < 44; i++) { var wz = -93 - rnd(i + 80) * 42, wx = 47.4 + rnd(i + 40) * (edge(wz) - 1.3 - 47.4); spots.push([wx, wz, 1]); }
    for (i = 0; i < 40; i++) { var bz = -92 - (i % 20) * 2.1 - rnd(i + 60) * 1.5, bw = edge(bz) - 2.9 - 47.6, bx = 47.6 + (i < 20 ? rnd(i + 20) * .35 : .45 + rnd(i + 30) * .55) * bw, bs = 1.7 + rnd(i + 5) * .6, bu = foliage(self.S, bx, farY(bx, bz) + bs * .55, bz, bs * 1.9, bs * 1.5, i); self.solid(bx, bz, bs * 1.05, 'a thicket'); self.walls.push(bu); } for (i = 0; i < 60; i++) spots.push([86 + rnd(i + 300) * 60, 60 - rnd(i + 500) * 220]); for (i = 0; i < 26; i++) spots.push([-34 - rnd(i + 700) * 50, 70 - rnd(i + 800) * 260]);
    spots.forEach(function (p, k) { var far = p[0] > 40, y = far ? farY(p[0], p[1]) : profY(p[0], p[1], 1), hh = (p[2] ? 5.6 : 3.2) + rnd(k + 1) * 2.4, t = new THREE.Group(); t.position.set(p[0], y, p[1]); self.S.add(t);
      self.log([0, -.2, 0], [(rnd(k) - .5) * .3, hh, (rnd(k + 2) - .5) * .3], .26, M.bark, t, .13);
      for (var q = 0; q < 4; q++) { var s = ((p[2] ? 1.5 : 1.7) + rnd(k * 4 + q) * (p[2] ? .8 : 1.3)) * 1.8; foliage(t, (rnd(k * 3 + q) - .5) * 2.2, hh + .6 + q * .75 + rnd(k + q * 5) * .5, (rnd(k * 5 + q) - .5) * 2.2, s, s * (.8 + rnd(k + q) * .4), k * 7 + q); }
      if (p[2] || far) self.solid(p[0], p[1], .4, 'a tree'); });
  };
  /* a Gallic four-wheeled wagon (after the Dejbjerg wagons, 1st c. BCE): spoked wheels with iron tyres, plank body, draught pole; some carry a hide tilt */
  Game.prototype.wagon = function (x, z, yaw, tilt, k) {
    var self = this, M = this.mats, g = new THREE.Group(), wheels = []; g.position.set(x, farY(x, z), z); g.rotation.y = yaw; this.S.add(g);
    this.box(2.9, .07, 1.15, M.wood, 0, .78, 0, g); [-1, 1].forEach(function (s) { self.box(2.9, .36, .05, M.wood, 0, .99, s * .57, g); self.box(.05, .36, 1.15, M.wood, s * 1.45, .99, 0, g); self.log([s * 1.0, .5, -.78], [s * 1.0, .5, .78], .05, M.bark, g); self.box(.16, .26, .9, M.wood, s * 1.0, .63, 0, g); });
    [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { var w = new THREE.Group(); w.position.set(sx * 1.0, .5, sz * .74); g.add(w); wheels.push(w);
      var rim = new THREE.Mesh(new THREE.TorusGeometry(.46, .045, 8, 28), M.wood); w.add(rim); var tyre = new THREE.Mesh(new THREE.TorusGeometry(.5, .018, 6, 28), M.iron); w.add(tyre);
      var hub = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .2, 12), M.bark); hub.rotation.x = Math.PI / 2; w.add(hub);
      for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 + sx; self.log([0, 0, 0], [Math.cos(a) * .45, Math.sin(a) * .45, 0], .02, M.bark, w); } }); });
    this.log([1.45, .62, 0], [3.7, .12, 0], .045, M.bark, g); this.log([3.3, .22, -.6], [3.3, .22, .6], .035, M.bark, g);
    if (tilt) { var hood = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 2.7, 14, 1, true, 0, Math.PI), M.hide2); hood.rotation.set(0, 0, Math.PI / 2); hood.position.y = 1.15; g.add(hood);
      [-1.3, 0, 1.3].forEach(function (hx) { var hoop = new THREE.Mesh(new THREE.TorusGeometry(.6, .02, 5, 16, Math.PI), M.bark); hoop.rotation.y = Math.PI / 2; hoop.position.set(hx, 1.15, 0); g.add(hoop); }); }
    else for (var i = 0; i < 5; i++) { var sk = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), M.sack); sk.scale.set(1.25, .62, .9); sk.position.set(-1.0 + i * .5, 1.0 + (i % 2) * .14, (rnd(k * 7 + i) - .5) * .4); sk.rotation.y = rnd(i + k) * 3; g.add(sk); }
    this.solid(x, z, 2.2, 'a wagon'); this.hard(g);
    // the five wagons of the near camp can roll away at dawn (see pose): out between the shelters, then south and inland
    if (k < 5) { var gap = [-40, -40, -54, -54, -68.5][k]; this.wagons.push({ g: g, x: x, z: z, yaw: yaw, wheels: wheels, sol: this.solids[this.solids.length - 1], t0: [13, 9, 5, 1, 0][k], exit: route([[x, z], [75.2, gap], [75.2, -78], [92, -110], [92, -126]]) }); }
    return g;
  };
  Game.prototype.fire = function (x, z) {
    var self = this, M = this.mats, g = new THREE.Group(), y = farY(x, z); g.position.set(x, y, z); this.S.add(g);
    for (var i = 0; i < 9; i++) { var s = new THREE.Mesh(new THREE.DodecahedronGeometry(.13 + rnd(i + x) * .05, 0), M.stone); s.position.set(Math.cos(i * .7) * .52, .06, Math.sin(i * .7) * .52); s.rotation.set(i, i * 2, 0); g.add(s); }
    for (i = 0; i < 5; i++) this.log([Math.cos(i * 1.26) * .42, .05, Math.sin(i * 1.26) * .42], [-Math.cos(i * 1.26) * .12, .34, -Math.sin(i * 1.26) * .12], .055, M.coal, g);
    var fl = []; for (i = 0; i < 3; i++) { var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.flame, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .8 })); sp.position.set((i - 1) * .12, .5 + i * .16, 0); g.add(sp); fl.push(sp); }
    var L = new THREE.PointLight(0xff9a48, 0, 26, 1.5); L.position.set(0, 1.1, 0); g.add(L); this.fires.push({ fl: fl, L: L, ph: rnd(x + z) * 6 }); this.solid(x, z, .75, 'a camp fire'); this.hard(g);
  };

  /* ------------------------------------------------------------------ boats and rafts (BG 1.8: navibus iunctis ratibusque compluribus factis) */
  function hullGeo(len, hw, depth) {
    var hp = [], hi = [], NZ = 18, NA = 8, a, c;
    for (a = 0; a <= NZ; a++) { var u = a / NZ * 2 - 1, w = hw * Math.pow(1 - Math.pow(Math.abs(u), 2.4), .6) + .015, top = depth + .22 * Math.pow(Math.abs(u), 3), keel = top - depth * (.72 + .28 * (1 - u * u));
      for (c = 0; c <= NA; c++) { var q = c / NA * 2 - 1; hp.push(u * len / 2, keel + (top - keel) * Math.pow(Math.abs(q), 2.6), q * w); } }
    for (a = 0; a < NZ; a++) for (c = 0; c < NA; c++) { var k = a * (NA + 1) + c; hi.push(k, k + NA + 1, k + 1, k + 1, k + NA + 1, k + NA + 2); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3)); g.setIndex(hi); g.computeVertexNormals(); return g;
  }
  Game.prototype.craft = function () {
    var self = this, M = this.mats, S = this.S;
    var hullM = new THREE.MeshStandardMaterial({ map: this.tex('bark_brown_02_diff_1k.jpg', 3, 1), roughness: 1, color: 0x8a7458, side: THREE.DoubleSide });
    // the envoys' boat: a long dugout, at the Roman shore below the gate
    var b = this.boat = new THREE.Group(); b.position.set(15.6, WATER_Y - .16, -24); S.add(b); b.add(new THREE.Mesh(hullGeo(6.6, .78, .5), hullM));
    this.box(5.2, .05, 1.2, M.wood, 0, .3, 0, b); [-1.9, 0, 1.9].forEach(function (x) { self.box(.14, .06, 1.44, M.wood, x, .44, 0, b); }); b.userData.x0 = 15.6;
    this.decks.push({ g: b, hx: 3.3, hz: .8, deck: .325, name: 'the envoys\' boat' });
    // three log rafts and one pair of boats lashed together, on the Helvetian shore
    this.rafts = [-47, -53.5, -60, -66.5].map(function (z, i) {
      var g = new THREE.Group(); g.position.set(45.2, WATER_Y + .03, z); S.add(g); var R = { g: g, z0: z, x0: 45.2, i: i };
      if (i === 2) {
        [-1, 1].forEach(function (s) { var hl = new THREE.Mesh(hullGeo(6.0, .6, .46), hullM); hl.position.set(0, -.17, s * 1.0); g.add(hl); });
        [-1.9, -.65, .65, 1.9].forEach(function (x) { self.log([x, .36, -1.7], [x, .36, 1.7], .055, M.bark, g); }); self.box(4.4, .05, 2.3, M.wood, 0, .43, 0, g);
        self.decks.push({ g: g, hx: 2.2, hz: 1.15, deck: .455, name: 'the lashed boats' }); R.r = 2.6;
      } else {
        for (var k = 0; k < 9; k++) { var zz = -1.44 + k * .36; self.log([-2.5 + rnd(i * 9 + k) * .25, 0, zz], [2.5 - rnd(i * 5 + k) * .25, 0, zz], .17, M.bark, g, .155); }
        [-1.9, 0, 1.9].forEach(function (x) { self.log([x, .2, -1.66], [x, .2, 1.66], .06, M.pale, g); });
        self.decks.push({ g: g, hx: 2.5, hz: 1.6, deck: .17, name: 'a raft' }); R.r = 2.9;
      }
      return R;
    });
    // javelins in flight, and the rings they leave on the water
    var ring = canvasTex(128, 128, function (c, w) { c.strokeStyle = 'rgba(235,245,255,.9)'; c.lineWidth = 7; c.beginPath(); c.arc(w / 2, w / 2, w * .36, 0, 7); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(w / 2, w / 2, w * .2, 0, 7); c.stroke(); });
    this.pila = []; for (var v = 0; v < 2; v++) for (var j = 0; j < 5; j++) { var p = new THREE.Group(), n = v * 5 + j; this.log([0, -.75, 0], [0, .55, 0], .013, M.pale, p); this.log([0, .55, 0], [0, 1.15, 0], .006, M.iron, p); var pt = new THREE.Mesh(new THREE.ConeGeometry(.014, .06, 4), M.iron); pt.position.y = 1.18; p.add(pt); p.visible = false; S.add(p);
      var sp = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ring, transparent: true, opacity: 0, depthWrite: false })); sp.rotation.x = -Math.PI / 2; sp.visible = false; S.add(sp);
      this.pila.push({ g: p, ring: sp, v: v, j: j, to: [16.0 + rnd(n + 20) * 2.4, WATER_Y, (rnd(n + 40) - .5) * 3 - .4], t0: 7.8 + 2.1 * v + j * .13 + rnd(n) * .2 }); }
  };


  /* ================================================================== walking
     The figures that travel are the same approved figures exported WITH their skeletons (lib/rhodanus/<name>_rig.glb, kit/build_figure.py ... rig).
     A stride is not a recorded clip: it is worked out from how far the figure has gone. While a foot is on the ground it stays where it was put
     (so feet do not slide), the other swings forward, the hips dip a little at each step, and the knees bend to fit (a two-bone reach).
     Arms that carry a shield, a javelin or a staff stay as posed; a free arm swings. stride() is a pure function of distance, so every
     moment of every walk can be checked. */
  // The two women keep the old glide: their floor-length dress has no legs under it, and a walk showed their shoes stepping out from under a stiff skirt.
  var RIGGED = { legionarius: 1, aquilifer: 1, legatus: 1, bellator: 1, bellator2: 1, ratiarius: 1 };
  //            D = meters per full stride (two steps); lift = how high the swinging foot rises; armL / armR = that arm is free to swing;
  //            tilt = a held spear or javelin is sloped back so its butt clears the ground; drop = a raised left hand comes down
  var GAIT = { legionarius: { D: 1.3, lift: .085, tilt: .42, out: .25 }, aquilifer: { D: 1.3, lift: .085, armL: 1 }, legatus: { D: 1.15, lift: .07, armL: 1, armR: 1, drop: 1 },
    bellator: { D: 1.22, lift: .08, tilt: .42, out: .16 }, bellator2: { D: 1.22, lift: .08, tilt: .42, out: .16 }, ratiarius: { D: 1.2, lift: .08, armL: 1 } };
  var DUTY = .62, TOE = .17, AXX = null, AXY = null, AXZ = null, TQ = null;
  function cloneRig(src) {
    var c = src.clone(true), bones = {}, skel = {};
    c.traverse(function (o) { if (o.isBone) bones[o.name] = o; });
    c.traverse(function (o) { if (o.isSkinnedMesh) { var sk = o.skeleton; if (!skel[sk.uuid]) skel[sk.uuid] = new THREE.Skeleton(sk.bones.map(function (b) { return bones[b.name]; }), sk.boneInverses); o.bind(skel[sk.uuid], o.bindMatrix); } });
    return c;
  }
  Game.prototype.rigUp = function (F) {
    var m = F.m, root = F.root; root.updateMatrixWorld(true); if (!AXX) { AXX = new THREE.Vector3(1, 0, 0); AXY = new THREE.Vector3(0, 1, 0); AXZ = new THREE.Vector3(0, 0, 1); TQ = new THREE.Quaternion(); }
    var rq = root.getWorldQuaternion(new THREE.Quaternion()).invert(), rm = new THREE.Matrix4().copy(root.matrixWorld).invert();
    // a joint remembers how it lay at rest, so it can be turned about the figure's own sideways (or upright) axis whatever its bone's own axes are
    function J(n) { var b = m.getObjectByName(n.replace(/\./g, '')); if (!b) return null; var C = rq.clone().multiply(b.parent.getWorldQuaternion(new THREE.Quaternion())); return { b: b, q0: b.quaternion.clone(), C: C, Ci: C.clone().invert(), p: b.getWorldPosition(new THREE.Vector3()).applyMatrix4(rm) }; }
    var R = { w: 0, all: [] }; ['L', 'R'].forEach(function (s) { var g = R[s] = { hip: J('upperleg01.' + s), knee: J('lowerleg01.' + s), foot: J('foot.' + s), arm: J('upperarm01.' + s), fore: J('lowerarm01.' + s), wrist: J('wrist.' + s) };
      var h = g.hip.p, k = g.knee.p, a = g.foot.p; g.lt = Math.hypot(k.y - h.y, k.z - h.z); g.ls = Math.hypot(a.y - k.y, a.z - k.z); g.a1 = Math.atan2(k.z - h.z, h.y - k.y); g.a2 = Math.atan2(a.z - k.z, k.y - a.y); g.hy = h.y; g.hz = h.z; g.ay = a.y; g.az = a.z;
      R.all.push(g.hip, g.knee, g.foot, g.arm, g.fore, g.wrist); });
    // 163 bones a figure, most of them never moved (fingers, face, toes): none is recomputed unless stride() has turned it
    m.traverse(function (o) { if (o.isBone) { o.updateMatrix(); o.matrixAutoUpdate = false; } });
    var G = F.gt = {}, src = GAIT[F.key], k; for (k in src) G[k] = src[k];
    // how far the hips must come down at the moment both feet are on the ground, so that both legs can reach
    var g0 = R.L, S = G.D * DUTY, reach = (g0.lt + g0.ls) * .985, need = (g0.hy - g0.ay) - Math.sqrt(Math.max(.01, reach * reach - Math.pow(S * .5 * .86, 2))); G.dip = clamp(need, .012, .075);
    return R;
  };
  function turn(J, ang, ax) { J.b.quaternion.copy(J.Ci).multiply(TQ.setFromAxisAngle(ax || AXX, ang)).multiply(J.C).multiply(J.q0); J.b.updateMatrix(); }
  // s = meters walked so far; w = how fully the figure is walking (0 standing as posed, 1 in full stride)
  Game.prototype.stride = function (F, s, w) {
    var R = F.rig; if (!R) return; if (w <= 0) { if (R.w) { R.all.forEach(function (j) { j.b.quaternion.copy(j.q0); j.b.updateMatrix(); }); F.m.position.y = 0; if (F.staff) F.staff.position.y = 0; R.w = 0; } return; }
    R.w = w; var G = F.gt, D = G.D, S = D * DUTY, uL = ((s / D) % 1 + 1) % 1, PI2 = Math.PI * 2;
    var bob = w * (.006 + G.dip * (.5 + .5 * Math.cos(2 * PI2 * (uL - .04)))); F.m.position.y = -bob; if (F.staff) F.staff.position.y = bob + .05 * w;
    ['L', 'R'].forEach(function (sd, i) { var g = R[sd], u = (uL + i * .5) % 1, z, y, pitch, q, e;
      // on the ground the foot stays put, and near the end the heel comes up over the toes; in the air it swings through and the toes come up for the next heel strike
      if (u < DUTY) { q = u / DUTY; z = S / 2 - S * q; e = ease(seg(q, .7, 1)); pitch = .55 * e - .2 * (1 - ease(seg(q, 0, .14))); y = TOE * Math.sin(Math.max(0, pitch)); }
      else { q = (u - DUTY) / (1 - DUTY); e = ease(q); z = -S / 2 + S * e; pitch = lerp(.55, -.2, e); y = TOE * Math.sin(Math.max(0, pitch)) + G.lift * Math.sin(Math.PI * q); }
      z *= w; y *= w; pitch *= w;
      var vz = g.az - g.hz + z, vy = (g.ay + y) - (g.hy - bob), d = Math.min(Math.hypot(vz, vy), (g.lt + g.ls) * .9995), phi = Math.atan2(vz, -vy);
      var a = Math.acos(clamp((g.lt * g.lt + d * d - g.ls * g.ls) / (2 * g.lt * d), -1, 1)), kn = Math.acos(clamp((g.lt * g.lt + g.ls * g.ls - d * d) / (2 * g.lt * g.ls), -1, 1));
      var alpha = phi + a, gamma = alpha - (Math.PI - kn), d1 = alpha - g.a1, d2 = (gamma - g.a2) - d1;
      turn(g.hip, -d1); turn(g.knee, -d2); turn(g.foot, pitch + (gamma - g.a2)); });
    var sw = (G.swing || .32) * w, c = Math.cos(PI2 * uL);
    if (G.armL) { turn(R.L.arm, c * sw + (G.drop ? .42 * w : 0)); turn(R.L.fore, (G.drop ? 1.05 * w : 0) - .12 * w * (1 - c)); }
    if (G.armR) { turn(R.R.arm, -c * sw); turn(R.R.fore, -.12 * w * (1 + c)); }
    if (G.tilt) turn(R.R.wrist, G.tilt * w);
    // a shield hangs a little out from the body while its bearer walks, so the near knee passes inside it
    if (G.out) turn(R.L.arm, G.out * w, AXZ);
  };
  // a walk of a known length: full stride in the middle, easing out of and into the standing pose over the first and last steps
  Game.prototype.walk = function (F, s, len) { F._s = s; F._w = clamp(Math.min(s, len - s) / .4, 0, 1); };

  /* ================================================================== people */
  Game.prototype.cast = function (key, parent) {
    var src = ASSET[key];
    if (!src._prep) { src._prep = true; var lo = Infinity, sp = [];
      if (RIGGED[key]) src.updateMatrixWorld(true);
      src.traverse(function (o) { if (!o.isMesh) return; if (/body$/.test(o.material.name)) { o.material.transparent = false; o.material.alphaTest = 0; o.material.depthWrite = true; }
        if (/spear/.test(o.name) && !RIGGED[key]) { o.geometry.computeBoundingBox(); lo = Math.min(lo, o.geometry.boundingBox.min.y + o.position.y); sp.push(o); } });
      // a spear rests its butt on the ground beside the foot: it must not go down into the earth
      if (lo < -.005) sp.forEach(function (o) { o.position.y -= lo; }); }
    var m = RIGGED[key] ? cloneRig(src) : src.clone(true); parent.add(m); m.traverse(function (o) { if (o.isMesh) o.renderOrder = 2; }); return m;
  };
  Game.prototype.fig = function (name, key, x, z, yaw) {
    var root = new THREE.Group(); this.S.add(root); var m = this.cast(key, root);
    var sh = new THREE.Mesh(new THREE.CircleGeometry(.5, 16), new THREE.MeshBasicMaterial({ map: this.blob, transparent: true, opacity: .5, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .025; sh.renderOrder = 1; root.add(sh);
    var F = { name: name, key: key, root: root, m: m, r: /^(legionarius|bellator|bellator2)$/.test(key) ? .45 : .36, gait: 0, mv: 0, on: true }; this.figs.push(F); this.put(F, x, z, yaw || 0); if (RIGGED[key]) F.rig = this.rigUp(F); return F;
  };
  Game.prototype.put = function (F, x, z, yaw) { var p = F.root.position; p.set(x, this.floorY(x, z), z); if (yaw != null) F.root.rotation.y = yaw; };
  Game.prototype.show = function (F, on) { F.on = on; F.root.visible = on; F.m.visible = on; };
  // something that stands on the ground with the right hand on it: a spade, a raft pole, the eagle's staff
  Game.prototype.inHand = function (F, obj, shaft) { var hr = F.m.getObjectByName('hand_R'); F.root.updateMatrixWorld(true); var hp = F.m.worldToLocal(hr.getWorldPosition(new THREE.Vector3())), g = new THREE.Group(); g.position.set(hp.x, 0, hp.z + .035); g.add(obj); F.m.add(g); F.held = shaft; F.hand = hr; F.staff = obj; return obj; };
  Game.prototype.handY = function (F) { F.root.updateMatrixWorld(true); return F.m.worldToLocal(F.m.getObjectByName('hand_R').getWorldPosition(new THREE.Vector3())).y; };
  Game.prototype.people = function () {
    var self = this, M = this.mats, F = this.F = {}, PI = Math.PI, i;
    // Romans
    F.caesar = this.fig('Caesar', 'caesar', -3, 44.5, 0);
    F.e1 = this.fig('legionary beside Caesar at the lake 1', 'legionarius', -1.7, 43.2, 0); F.e2 = this.fig('legionary beside Caesar at the lake 2', 'legionarius', -4.4, 43.1, 0);
    F.e3 = this.fig('legionary beside Caesar at the gate 1', 'legionarius', -9.7, -23.5, PI / 2); F.e4 = this.fig('legionary beside Caesar at the gate 2', 'legionarius', -9.7, -26.5, PI / 2);
    F.centurio = this.fig('the centurion', 'centurio', -2.6, 30, .25);
    F.fossores = [26.2, 28.3, 32.2, 34.4].map(function (z, k) { var f = self.fig('digging legionary ' + (k + 1), 'fossor', -1.75, z, PI / 2 + (k % 2 ? .25 : -.2)), sp = new THREE.Group();
      var hy = self.handY(f) + .1, sh = self.log([0, .28, 0], [0, hy, 0], .017, M.pale, sp); var bl = new THREE.Mesh(new THREE.BoxGeometry(.17, .3, .012), M.iron); bl.position.y = .15; sp.add(bl); self.log([-.06, hy, 0], [.06, hy, 0], .016, M.pale, sp); self.inHand(f, sp, sh); return f; });
    F.guards = [-1.0, -2.0].map(function (z, k) { return self.fig('guard ' + (k + 1), 'legionarius', XLINE, z, PI / 2); });
    F.sentries = [-59.6, -61.6].map(function (z, k) { return self.fig('sentry ' + (k + 1), 'legionarius', XLINE, z, PI / 2); });
    F.runners = [-80.9, -81.8, -83.0].map(function (z, k) { var f = self.fig('soldier running to the wall ' + (k + 1), 'legionarius', XLINE, z, PI / 2); f.z0 = z; f.z1 = [-65.6, -67.6, -71.6][k]; return f; });
    // Helvetians
    F.legatus = this.fig('the Helvetian envoy', 'legatus', -5.6, -24.6, -PI / 2); F.comes = this.fig('the envoy\'s companion', 'bellator2', -4.7, -25.9, -PI / 2);
    F.nauta = this.fig('the boatman', 'ratiarius', 17.9, -24, PI / 2); this.pole(F.nauta);
    F.dux = this.fig('the warrior who speaks at the rafts', 'bellator', 49.6, -56.7, -PI / 2);
    F.bank = [['femina', 51.2, -50.2, -1.9], ['femina2', 52.4, -58.6, -1.3], ['bellator2', 50.4, -63.2, -1.7], ['femina', 53.6, -44.4, -2.2], ['femina2', 51.6, -68.4, -1.1]].map(function (q, k) { var f = self.fig('Helvetian on the bank ' + (k + 1), q[0], q[1], q[2], q[3]); f.home = [q[1], q[2], q[3]]; return f; });
    F.crew = []; this.rafts.forEach(function (R, k) { [['ratiarius', 1.35, .62], [k % 2 ? 'bellator2' : 'bellator', -1.0, -.55]].forEach(function (q, n) { var f = self.fig('man on ' + (k === 2 ? 'the lashed boats' : 'raft ' + (k + 1)) + ' ' + (n + 1), q[0], R.x0 + q[1], R.z0 + q[2], -PI / 2); f.raft = R; f.off = [q[1], q[2]]; if (!n) self.pole(f); F.crew.push(f); }); });
    // the legions of the reward: the eagle-bearer and twelve men, two abreast
    F.aquilifer = this.fig('the eagle-bearer', 'aquilifer', -5.8, 12, PI); var st = new THREE.Group(), staff = this.log([0, .03, 0], [0, 2.62, 0], .024, M.bark, st);
    var eg = ASSET.aquila.clone(true); eg.traverse(function (o) { if (o.isMesh) { var dark = /eye/.test(o.material.name); o.material = new THREE.MeshStandardMaterial({ color: dark ? 0x2a1206 : 0xffc64d, metalness: dark ? .5 : .62, roughness: dark ? .3 : .36, emissive: dark ? 0 : 0x3d2800, vertexColors: !!o.geometry.attributes.color }); } });
    eg.scale.setScalar(.62); st.add(eg); eg.updateMatrixWorld(true); var eb = new THREE.Box3().setFromObject(eg); eg.position.y = 2.58 - eb.min.y; eg.position.x = -(eb.min.x + eb.max.x) / 2; eg.position.z = -(eb.min.z + eb.max.z) / 2; eg.rotation.y = 0;
    var gl = this.eagleGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .0 })); gl.scale.set(1.9, 1.9, 1); gl.position.y = 3.0; st.add(gl); this.inHand(F.aquilifer, st, staff);
    F.legio = []; for (i = 0; i < 12; i++) F.legio.push(this.fig('legionary of the column ' + (i + 1), 'legionarius', i % 2 ? -5.2 : -6.4, 14 + Math.floor(i / 2) * 1.5, PI));
    // oxen, yoked in pairs to each wagon's pole. The model (bos.glb) is NOT part of the game until it is approved: scale, facing and yoke are set here once it is.
    if (this.wagonsRoll && ASSET.bos) this.wagons.forEach(function (W) { [-.55, .55].forEach(function (dz) { var ox = ASSET.bos.clone(true), b = new THREE.Box3().setFromObject(ox), sc = 1.4 / Math.max(.01, b.max.y - b.min.y); ox.scale.setScalar(sc); ox.position.set(2.9, -.5 * 0 - b.min.y * sc, dz); W.g.add(ox); });
      self.log([2.9, 1.32, -.95], [2.9, 1.32, .95], .05, M.bark, W.g); });
    // routes of the envoys: out through the gate to the boat, and from the far shore up to their camp
    this.RT = { comes: route([[-4.7, -25.9], [-2.6, -24], [12.2, -24], [16.4, -24]]), legatus: route([[-5.6, -24.6], [-4.2, -24], [12.2, -24], [14.9, -24]]),
      nauta2: route([[46.5, -24], [48.4, -24], [49.3, -22.3]]), comes2: route([[45.0, -24], [48.8, -24], [54.6, -29.5]]), legatus2: route([[43.5, -24], [48.8, -24], [52.6, -32.5]]) };
    // the way each Helvetian leaves at dawn: ashore, into a file of his or her own, and away toward the mountains
    var H = this.helv = [F.legatus, F.comes, F.nauta, F.dux].concat(F.bank, F.crew);
    H.forEach(function (f) { f.h0 = f === F.legatus ? [52.6, -32.5, .7] : f === F.comes ? [54.6, -29.5, .8] : f === F.nauta ? [49.3, -22.3, .5] : f === F.dux ? [49.6, -56.7, -PI / 2] : f.home ? f.home : [f.raft.x0 + f.off[0], f.raft.z0 + f.off[1], PI / 2]; });
    H.slice().sort(function (a, b) { return a.h0[0] - b.h0[0] || b.h0[1] - a.h0[1]; }).forEach(function (f, k) { var lx = 48.7 + k * .98, p = f.h0, pts = [[p[0], p[1]]]; if (p[0] < 47.6) pts.push([47.9, p[1] - .4]); var q = pts[pts.length - 1]; pts.push([lx, Math.max(-79.5, q[1] - Math.abs(lx - q[0]) * 1.25 - .6)], [lx, -80], [lx + 12, -116]); f.exit = route(pts); f.lane = k; });
  };
  Game.prototype.pole = function (F) { var g = new THREE.Group(), sh = this.log([0, .0, 0], [0, 3.1, 0], .022, this.mats.pale, g, .017); this.inHand(F, g, sh); };

  /* ================================================================== pose(): where everything is, from the beat numbers in this.K. Nothing else moves the cast. */
  Game.prototype.pose = function () {
    var self = this, K = this.K, F = this.F, PI = Math.PI, t, i;
    this.figs.forEach(function (f) { f._s = 0; f._w = 0; });
    this.setBuilt(.5 * K.wall1 + .5 * K.wall2);
    if (this.caesarB) this.put(F.caesar, -9, -25, PI / 2); else this.put(F.caesar, -3, 44.5, 0);
    // the guards go from under the tower to their posts along the palisade
    function facing(k, rest, go) { return lerp(rest, go, ease(Math.min(seg(k, 0, .12), seg(1 - k, 0, .12)))); }
    var gk = ease(K.guards); this.put(F.guards[0], XLINE, lerp(-1.0, 4.4, gk), facing(K.guards, PI / 2, 0)); this.put(F.guards[1], XLINE, lerp(-2.0, 2.4, gk), facing(K.guards, PI / 2, 0)); this.walk(F.guards[0], 5.4 * gk, 5.4); this.walk(F.guards[1], 4.4 * gk, 4.4);
    // the envoys leave: through the gate, into the boat, across the river, up to the camp; dusk falls and the gate is shut
    t = K.envoys * DUR.envoys; var bx = 28.6 * ease(seg(t, 19, 32)); this.boat.position.x = this.boat.userData.x0 + bx; var np = this.RT.nauta2.at((t - 32) * 1.3); if (t <= 32) this.put(F.nauta, 17.9 + bx, -24, PI / 2); else { this.put(F.nauta, np[0], np[1], np[2]); this.walk(F.nauta, (t - 32) * 1.3, this.RT.nauta2.len); }
    [[F.comes, 'comes', 1.2, 32.2, 16.4], [F.legatus, 'legatus', 2.6, 33.4, 14.9]].forEach(function (q) {
      var f = q[0], R = self.RT[q[1]], R2 = self.RT[q[1] + '2'], s = (t - q[2]) * 1.35, p;
      if (t >= q[3]) { p = R2.at((t - q[3]) * 1.5); self.put(f, p[0], p[1], (t - q[3]) * 1.5 >= R2.len ? mixAng(p[2], f.h0[2], 1) : p[2]); self.walk(f, Math.min((t - q[3]) * 1.5, R2.len), R2.len); }
      else if (s >= R.len) self.put(f, q[4] + bx, -24, PI / 2);
      else { p = R.at(s); self.put(f, p[0], p[1], s <= 0 ? mixAng(-PI / 2, p[2], ease(seg(t, 0, q[2]))) : p[2]); self.walk(f, Math.max(0, s), R.len); } });
    this.setGate(ease(seg(t, 19, 22)));
    // the rafts: out toward the wall, held there, and back again when the javelins fly
    var tl = K.rafts * DUR.rafts, tr = K.repel * DUR.repel, night = K.envoys >= .9;
    this.rafts.forEach(function (R) { var a = ease(seg(tl, R.i * .9, R.i * .9 + 13.5)), b = ease(seg(tr, 10.2 + R.i * .5, 23.7 + R.i * .5)), go = a * (1 - b), afloat = go > .02 ? 1 : 0;
      R.g.position.set(lerp(R.x0, 22.5, go), WATER_Y + .03 + afloat * Math.sin(self.t * 1.3 + R.i * 2) * .02, R.z0 - 1.6 * go); R.g.rotation.x = afloat * Math.sin(self.t * 1.1 + R.i) * .012; R.turn = ease(seg(tr, 9.2 + R.i * .5, 11 + R.i * .5)); });
    // the men on the wall: three run to their posts; then two flights of javelins, which fall short into the water
    F.runners.forEach(function (f) { var k = seg(tr, 0, 7.2), e = trap(k), len = Math.abs(f.z1 - f.z0); self.put(f, XLINE, lerp(f.z0, f.z1, e), facing(k, PI / 2, 0)); self.walk(f, len * e, len); });
    var posts = [-59.6, -61.6, -65.6, -67.6, -71.6];
    this.pila.forEach(function (P) { var u = (tr - P.t0) / 1.5, z0 = posts[P.j], g = P.g; g.visible = u > 0 && u < 1; P.ring.visible = u >= 1 && u < 1.9;
      if (g.visible) { var a = new THREE.Vector3(XPAL - .3, WY + 1.9, z0), b = new THREE.Vector3(P.to[0], P.to[1], z0 + P.to[2]), hh = 2.4; g.position.lerpVectors(a, b, u); g.position.y += 4 * hh * u * (1 - u);
        var vel = b.clone().sub(a); vel.y += 4 * hh * (1 - 2 * u); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vel.normalize()); }
      if (P.ring.visible) { var q = (u - 1) / .9; P.ring.position.set(P.to[0], WATER_Y + .02, z0 + P.to[2]); P.ring.scale.setScalar(.4 + q * 2.2); P.ring.material.opacity = .8 * (1 - q); } });
    // dawn: the Helvetians give up the river and move off
    var te = K.exodus * DUR.exodus;
    // SWITCHED OFF until the ox is approved (config "oxen": true and lib/rhodanus/bos.glb present): the five wagons of the near camp roll away behind yoked oxen
    if (this.wagonsRoll) this.wagons.forEach(function (W) { var s = Math.max(0, (te - W.t0) * 1.15), p = W.exit.at(s), on = s < W.exit.len - .5;
      if (te <= 0 || s <= 0) { W.g.position.set(W.x, farY(W.x, W.z), W.z); W.g.rotation.y = W.yaw; W.g.visible = true; W.sol.x = W.x; W.sol.z = W.z; W.sol.r = 2.2; W.sol.off = false; return; }
      W.g.position.set(p[0], farY(p[0], p[1]), p[1]); W.g.rotation.y = mixAng(W.yaw, p[2] - Math.PI / 2, ease(seg(s, 0, 3))); W.g.visible = on; W.wheels.forEach(function (w) { w.rotation.z = -s / .5; });
      W.sol.x = p[0]; W.sol.z = p[1]; W.sol.r = 1.5; W.sol.off = !on; });
    this.helv.forEach(function (f) {
      var s = (te - f.lane * .18) * 1.6, p;
      if (te > 0 && s > 0) { p = f.exit.at(s); self.put(f, p[0], p[1], p[2]); self.show(f, s < f.exit.len - .3); self.walk(f, s, f.exit.len + 9); return; }
      if (f.raft) { var R = f.raft; self.put(f, R.g.position.x + f.off[0], R.g.position.z + f.off[1], lerp(-PI / 2, PI / 2, R.turn)); self.show(f, night); }
      else if (f === F.dux) { self.put(f, f.h0[0], f.h0[1], f.h0[2]); self.show(f, true); }
      else if (f.home) { self.put(f, f.home[0], f.home[1], f.home[2]); self.show(f, true); }
      else self.show(f, true); });
    // the reward: the legions come up along the wall behind the eagle
    var lk = K.legio, zh = lerp(12, -58, lk), on = lk > 0; this.put(F.aquilifer, -4.6, zh, PI); this.show(F.aquilifer, on); this.walk(F.aquilifer, 70 * lk, 70);
    F.legio.forEach(function (f, n) { self.put(f, n % 2 ? -4.0 : -5.2, zh + 2 + Math.floor(n / 2) * 1.5, PI); self.show(f, on); self.walk(f, 70 * lk, 70); });
    this.figs.forEach(function (f) { if (f.rig && f.on) self.stride(f, f._s, f._w); });
    this.eagleGlow.material.opacity = on ? .14 + .05 * Math.sin(this.t * 2) : 0;
    // light
    var dusk = ease(seg(t, 2, 30)), grey = ease(seg(tr, 16.2, 27.2)), dawn = ease(seg(te, 0, 14));
    if (this.skyFix) this.setSky(this.skyFix[0], this.skyFix[1]); else this.setSky(dusk * (1 - .22 * grey) * (1 - dawn), dawn);
    var n = this.night, tt = this.t; this.fires.forEach(function (f) { var fl = .85 + .15 * Math.sin(tt * 9 + f.ph) * Math.sin(tt * 5.3 + f.ph * 2), live = 1 - .85 * seg(te, 6, 30); f.L.intensity = (20 + 150 * n) * fl * live; f.fl.forEach(function (s, q) { s.scale.set((.75 - q * .15) * fl * live + .05, (1.0 - q * .2) * fl * live + .05, 1); s.material.opacity = (.55 + .4 * n) * live; }); });
    this.torches.forEach(function (T) { var fl = .85 + .15 * Math.sin(tt * 11 + T.ph); T.L.intensity = 26 * n * fl; T.sp.material.opacity = seg(n, .15, .5) * .9; T.sp.scale.set(.55 * fl, .85 * fl, 1); });
  };
  // run one beat in real time, with its sound and its line of the reading
  Game.prototype.run = function (b) {
    var self = this; this.K[b] = 0; this.tween(DUR[b], function (k) { self.K[b] = k; });
    if (b === 'wall1') { this.sfx('cornu', .7); this.sfx('work', .7); } else if (b === 'wall2') this.sfx('work', .8); else if (b === 'guards') this.sfx('cornu', .55);
    else if (b === 'envoys') this.tween(19, function () {}, function () { self.sfx('oars', .5); });
    else if (b === 'rafts') this.sfx('oars', .8); else if (b === 'repel') { this.sfx('cornu', .7); this.tween(7.8, function () {}, function () { self.sfx('pila', .85); }); this.tween(11.2, function () {}, function () { self.sfx('oars', .6); }); }
    if (NARR[b]) this.tell(NARR[b][0], NARR[b][1], b === 'wall2' ? 8 : 9);
  };
  Game.prototype.tell = function (la, en, secs) { var n = this.narr, self = this; n.innerHTML = '<span lang="la">' + la + '</span><i>' + en + '</i>'; n.classList.add('on'); this.tween(secs || 8, function () {}, function () { if (n.innerHTML.indexOf(la) >= 0) n.classList.remove('on'); }); };

  // everything that will appear later (javelins, the column, the night crews) is made ready for drawing now, so its first appearance does not stall a scene
  Game.prototype.warm = function () {
    this.figs.forEach(function (f) { f.root.visible = true; f.m.visible = true; }); this.pila.forEach(function (P) { P.g.visible = true; P.ring.visible = true; });
    try { this.r.compile(this.S, this.cam); } catch (e) {} this.pose();
  };
  Game.prototype.station = function (s) {
    var self = this, g = new THREE.Group(), b = BEAT[s.kind]; this.S.add(g); g.position.set(s.x, s.x > 40 ? farY(s.x, s.z) : profY(s.x, s.z, 1), s.z);
    var S = { cfg: s, g: g, beat: b, headY: { imperium: 2.25, opus: 2.35, custodes: 2.6, legati: 2.3, responsum: 2.35, rates: 3.4, vallum: 2.7, socii: 2.3 }[s.kind] || 2.4 };
    S.reset = function () { if (b) self.K[b] = 0; };
    S.react = function (quiet) { if (!b) return; if (quiet) self.K[b] = 1; else self.run(b); };
    var box = s.kind === 'rates' ? [16, 5, 26] : s.kind === 'vallum' ? [2.2, 2.8, 12] : s.kind === 'socii' ? [3.4, 3, 3] : [1.8, 2.4, 1.8];
    var hit = new THREE.Mesh(new THREE.BoxGeometry(box[0], box[1], box[2]), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = box[1] / 2; hit.userData.hit = s.id; g.add(hit); this.hitMeshes.push(hit); S.hit = hit;
    this.stations[s.id] = S;
  };

  Game.prototype.tween = function (dur, fn, end) { this.tweens = this.tweens || []; this.tweens.push({ t: 0, dur: dur, fn: fn, end: end }); };
  Game.prototype.startAmb = function () {
    if (muted || !this.cfg.audio) return;
    if (!this.amb) { this.amb = new Audio(this.base + this.cfg.audio.amb); this.amb.loop = true; this.amb.volume = .4; }
        var p = this.amb.play(); if (p && p.catch) p.catch(function () {});
  };
  Game.prototype.sfx = function (k, vol) { if (muted || !this.cfg.audio[k]) return null; var src = this.cfg.audio[k];
    if (Array.isArray(src)) { var last = this._last = this._last || {}, i; do { i = Math.floor(Math.random() * src.length); } while (src.length > 1 && i === last[k]); last[k] = i; src = src[i]; }   // a different take each time, never the same twice in a row
    var a = new Audio(this.base + src); a.volume = vol == null ? .85 : vol; var p = a.play(); if (p && p.catch) p.catch(function () {}); return a; };

  Game.prototype.resize = function () { var w = this.st.clientWidth, hh = this.st.clientHeight; if (!w || !hh) return; this.r.setSize(w, hh, false); this.cam.aspect = w / hh; this.cam.updateProjectionMatrix(); };
  Game.prototype.controls = function () {
    var self = this, st = this.st, cv = this.cv, down = null;
    st.addEventListener('keydown', function (e) {
      if (e.target !== st) return;
      var k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(k) >= 0) { self.keys[k] = true; e.preventDefault(); self.startAmb(); }
    });
    st.addEventListener('keyup', function (e) { self.keys[e.key.toLowerCase()] = false; });
    st.addEventListener('blur', function () { self.keys = {}; });
    cv.addEventListener('pointerdown', function (e) { ctx(); self.startAmb(); st.focus({ preventScroll: true }); down = { x: e.clientX, y: e.clientY, moved: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', function (e) {
      self.mouse = self.ndc(e.clientX, e.clientY);
      if (down && !self.parade) { var dx = e.clientX - down.x, dy = e.clientY - down.y; down.moved += Math.abs(dx) + Math.abs(dy); down.x = e.clientX; down.y = e.clientY;
        if (down.moved > 5) { self.yaw -= dx * .005; self.pitch = clamp(self.pitch - dy * .004, -.7, .6); } }
    });
    cv.addEventListener('pointerup', function () { var click = down && down.moved <= 5; down = null; if (click && !self.parade) self.open(self.pick(self.mouse)); });
    cv.addEventListener('pointerleave', function () { self.mouse = null; });
  };
  Game.prototype.ndc = function (cx, cy) { var b = this.cv.getBoundingClientRect(); return new THREE.Vector2((cx - b.left) / b.width * 2 - 1, -(cy - b.top) / b.height * 2 + 1); };
  Game.prototype.pick = function (m) { if (!m) return null; var rc = new THREE.Raycaster(); rc.setFromCamera(m, this.cam); var hit = rc.intersectObjects(this.hitMeshes, false)[0]; return hit ? hit.object.userData.hit : null; };
  Game.prototype.say = function (img, html) {
    if (img) this.luca.querySelector('img').src = this.base + this.cfg.luca + img; this.luca.querySelector('.b').innerHTML = html; this.luca.style.display = html ? '' : 'none';
  };
  Game.prototype.closeChoose = function () { this.choose.classList.remove('on'); this.cur = null; if (this.st) this.st.focus({ preventScroll: true }); };
  Game.prototype.count = function () { var st = this.state; return this.cfg.stations.filter(function (s) { return st.done[s.id]; }).length; };
  Game.prototype.next = function () { var st = this.state; return this.cfg.stations.filter(function (s) { return !st.done[s.id]; })[0]; };
  Game.prototype.card = function (img, html, btn, fn, alt, altFn) {
    var self = this; this.cardOn = true;
    var c = h('div', 'ca-card', '<div class="in"><img src="' + this.base + this.cfg.luca + img + '" alt="Luca"><div>' + html + '<button class="go">' + esc(btn) + '</button>' + (alt ? '<button class="alt">' + esc(alt) + '</button>' : '') + '</div></div>', this.st);
    function close() { c.remove(); self.cardOn = false; self.st.focus({ preventScroll: true }); }
    c.querySelector('.go').onclick = function () { close(); if (fn) fn(); };
    if (alt) c.querySelector('.alt').onclick = function () { close(); if (altFn) altFn(); };
  };
  Game.prototype.confetti = function (n, cols) {
    var st = this.st;
    for (var i = 0; i < n; i++) { var c = h('div', 'ca-conf', null, st); c.style.left = Math.random() * 100 + '%'; c.style.background = cols[i % cols.length];
      c.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(' + (st.clientHeight + 40) + 'px) rotate(' + (360 + Math.random() * 360) + 'deg)' }], { duration: 2400 + Math.random() * 2000, delay: Math.random() * 1500, easing: 'ease-in', fill: 'forwards' }); }
    setTimeout(function () { [].forEach.call(st.querySelectorAll('.ca-conf'), function (e) { e.remove(); }); }, 6500);
  };

  /* three sounds run under the game: the river always, the camp by day, the crickets by night */
  Game.prototype.startAmb = function () {
    var self = this, A = this.cfg.audio; if (muted || !A) return;
    if (!this.loops) this.loops = ['amb', 'camp', 'night'].map(function (k) { var a = new Audio(self.base + A[k]); a.loop = true; a.volume = 0; return a; });
    this.loops.forEach(function (a) { var p = a.play(); if (p && p.catch) p.catch(function () {}); });
  };
  Game.prototype.closeChoose = function () { this.choose.classList.remove('on'); this.cur = null; this.fovT = 64; if (this.st) this.st.focus({ preventScroll: true }); };

  Game.prototype.resetScene = function (keepDone) {
    var self = this; this.tweens = []; if (this.narr) this.narr.classList.remove('on'); this.K.legio = 0;
    this.cfg.stations.forEach(function (s) { var S = self.stations[s.id]; if (!S) return; S.reset(); if (keepDone && self.state.done[s.id]) S.react(true); });
    this.caesarB = !!(keepDone && this.state.done.opus);
    if (this.choose) this.closeChoose(); this.pose();
  };
  // where you stand when the game opens: by the lake, or a few steps before the next unfinished stop
  Game.prototype.place = function () {
    var nx = this.next(), z = nx ? PLACE[nx.id] : -75; this.pos.set(at(z).cx, at(z).y + 1.65, z); this.yaw = 0; this.pitch = -.03;
  };
  Game.prototype.blocked = function (nx, nz) {
    var p = at(nz); if (Math.abs(nx - p.cx) > p.hw - .25 || nz < ZMIN || nz > ZMAX) return true;
    var nxt = this.next(); if (nxt && nz < nxt.stop) return true;
    if (this.obst.some(function (o) { return Math.hypot(o[0] - nx, o[1] - nz) < o[2]; })) return true;
    return this.figs.some(function (f) { var q = f.root.position; return f.on && q.x < 12 && Math.hypot(q.x - nx, q.z - nz) < f.r + .3; });
  };

  /* ================================================================== the sentences */
  Game.prototype.open = function (id) {
    if (!id || this.cardOn || this.parade) return;
    var self = this, S = this.stations[id], s = S.cfg, st = this.state;
    var d = Math.hypot(this.pos.x - S.g.position.x, this.pos.z - S.g.position.z);
    var nxt = this.next(); if (!st.done[id] && nxt && nxt.id !== id) { this.say('luca-muestra.png', 'First things first: the story goes in order. Next is <b>' + esc(nxt.label) + '</b>.'); return; }
    if (d > (s.reach || 11)) { this.say('luca-muestra.png', 'Walk closer to <b>' + esc(s.label) + '</b> first. Use <b>W</b> or the up arrow.'); return; }
    var done = !!st.done[id], c = this.choose; this.cur = id; if (s.zoom) { this.fovT = s.zoom; this.face(S); }
    var opts = shuffle([s.ans].concat(Object.keys(s.opts)));
    var gap = done ? '<span class="gap ok">' + esc(s.ans) + '</span>' : '<span class="gap">?</span>', F = s.forms;
    var rows = F.rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + esc(x) + '</td>'; }).join('') + '</tr>'; }).join('');
    c.innerHTML = '<div class="k">' + esc(s.label) + ' · <span lang="la">' + esc(s.word) + '</span> (' + esc(s.mean) + ')</div>'
      + '<div class="s" lang="la">' + esc(s.la).replace('___', gap) + '</div><div class="en">' + esc(s.en) + '</div>'
      + '<div class="opts">' + (done ? '' : opts.map(function (o) { return '<button lang="la">' + esc(o) + '</button>'; }).join('')) + '</div>'
      + '<div class="fb' + (done ? ' ok' : '') + '">' + (done ? '✓ ' + esc(s.why) : 'Who is being commanded? Pick the Latin that fits the gap.') + '</div>'
      + '<div class="row"><button class="fm">📖 ' + esc(F.btn) + '</button><button class="cl">Close</button></div>'
      + '<div class="ca-forms"><h4 lang="la">' + esc(F.head) + '</h4><table><tr>' + F.cols.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr>' + rows + '</table>' + (F.note ? '<p class="nt">' + esc(F.note) + '</p>' : '') + '</div>';
    c.classList.add('on');
    c.querySelector('.fm').onclick = function () { c.querySelector('.ca-forms').classList.toggle('on'); };
    c.querySelector('.cl').onclick = function () { self.closeChoose(); };
    [].forEach.call(c.querySelectorAll('.opts button'), function (b) {
      b.onclick = function () {
        if (b.classList.contains('no') || st.done[id]) return;
        var v = b.textContent, fb = c.querySelector('.fb');
        if (v === s.ans) {
          b.classList.add('yes'); st.done[id] = true; if (!st.tried[id]) st.first[id] = true; self.save();
          self.sfx('ok', .5);
          c.querySelector('.gap').outerHTML = '<span class="gap ok">' + esc(s.ans) + '</span>';
          fb.className = 'fb ok'; fb.innerHTML = '✓ ' + esc(s.why) + '<br>' + esc(s.react);
          [].forEach.call(c.querySelectorAll('.opts button'), function (x) { if (x !== b) x.classList.add('no'); });
          self.refresh(); self.say('luca-bien.png', '<b>Well done!</b> ' + esc(s.react) + (GO[id] ? ' ' + GO[id] : ''));
          var all = self.count() === self.cfg.stations.length;
          // the scene always answers, even if the card is closed at once; the timers run on the game's own clock, so Start over cancels them
          self.tween(1.7, function () {}, function () { if (self.cur === id) self.closeChoose(); self.face(S); S.react(); if (all) self.tween(10, function () {}, function () { self.finale(); }); });
        } else {
          b.classList.add('no'); st.tried[id] = true; self.save(); no();
          fb.className = 'fb'; fb.textContent = s.opts[v] + ' Try again.';
          self.say('luca-piensa.png', 'Read the <b>person</b>. An order about "him" or "them" is a jussive (3rd person). "Let us" is the hortatory (1st person plural). A command to "you" is the imperative. The <b>📖</b> button shows all the forms.');
        }
      };
    });
  };
  Game.prototype.face = function (S) {
    var self = this, y0 = this.yaw, dx = S.g.position.x - this.pos.x, dz = S.g.position.z - this.pos.z, y1 = Math.atan2(-dx, -dz), p0 = this.pitch, d = Math.hypot(dx, dz);
    var p1 = clamp(Math.atan2(S.headY * .6 + S.g.position.y - this.pos.y, Math.max(d, 3)), -.4, .4);
    while (y1 - y0 > Math.PI) y1 -= 2 * Math.PI; while (y1 - y0 < -Math.PI) y1 += 2 * Math.PI;
    this.tween(.8, function (k) { var e = ease(k); self.yaw = y0 + (y1 - y0) * e; self.pitch = p0 + (p1 - p0) * e; });
  };
  Game.prototype.refresh = function () {
    var n = this.count(), N = this.cfg.stations.length, nx = this.next();
    this.progEl.textContent = '🛡 ' + n + ' / ' + N;
    this.objEl.innerHTML = nx ? 'You are with Caesar\'s army on the <b lang="la">Rhodanus</b> (the Rhône), 58 BCE. ' + (n ? 'Next: <b>' + esc(nx.label) + '</b>.' : 'Walk forward. Start with <b>' + esc(nx.label) + '</b>.') : '<b>The wall held.</b> Every sentence is done.';
  };
  Game.prototype.intro = function () {
    var self = this, n = this.count();
    this.card('luca-hola.png', '<h3>Mūrus ad Rhodanum</h3><p>58 BCE. The Helvetians want to march through the Roman Province. Caesar has cut the bridge at Geneva, and now he builds a wall along the Rhône, from the lake to the Jura mountains. Walk the wall and watch what happens, as Caesar tells it in <i>Dē Bellō Gallicō</i> 1.7 to 1.8.</p>'
      + '<p>Eight places each hold a Latin command with one word missing. Ask every time: <b>who is being commanded?</b></p>'
      + '<ol><li>Walk with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or the arrow keys. Drag the picture to look around.</li><li>Click a label. Pick the Latin that fits the gap.</li><li>Get it right and the story moves on. It goes in order.</li></ol>'
      + '<p>Stuck? Every sentence has a <b>📖</b> button that shows all the forms. Wrong picks are fine: you can try again.</p><p><b>Get all eight right on the first try to see the legions arrive.</b></p>',
      n ? 'Keep going (' + n + ' of 8 done)' : 'Begin', function () {
      self.say('luca-hola.png', n ? 'Welcome back. The wall goes on toward the mountains.' : 'Hello! I am Luca. The lake is behind you, the river on your right. That is Caesar just ahead. Walk forward and click his label.'); self.startAmb(); ctx();
    });
  };
  Game.prototype.finale = function () {
    var self = this, st = this.state, first = Object.keys(st.first).length;
    if (st.finished && this.parade) return; st.finished = true; this.save();
    try { this.root.dispatchEvent(new CustomEvent('mw-game', { bubbles: true, detail: { game: 'rhodanus', first: first, of: 8 } })); } catch (e) {}
    if (first === 8) { this.legio(false); return; }
    this.sfx('victory', .7);
    this.card('luca-lee.png', '<h3>Ūna via</h3><p>The wall held. The Helvetians gave up the river, and one road was left to them: the narrow way through the lands of the Sequani. Soon the allies of Rome will call for Caesar, and the war will begin.</p><p>You chose all eight commands, <b>' + first + ' of 8</b> on the first try.</p>'
      + '<p>Get all eight right on the first try and you will see the legions arrive behind their eagle. Press <b>Start over</b> to try for 8 of 8.</p>',
      'Start over and try for 8 of 8', function () { self.bReset.onclick(); }, 'Stay on the wall');
  };

  /* ================================================================== 8 of 8: the legions arrive along the wall at dawn, behind the eagle */
  Game.prototype.legio = function (preview) {
    var self = this; if (this.parade) return; this.parade = 'legio'; this.closeChoose(); this.say('', ''); this._prev = !!preview;
    if (preview) { this.tweens = []; ['wall1', 'wall2', 'guards', 'envoys', 'rafts', 'repel', 'exodus'].forEach(function (b) { self.K[b] = 1; }); this.caesarB = true; }
    this.K.legio = .0001; this.startAmb(); this.music = this.sfx('triumph', .7); this.marchS = this.sfx('march', .5);
    this.banner = h('div', 'ca-banner', '<span lang="la">Legiōnēs veniunt</span><small>' + (preview ? 'Teacher preview' : '8 of 8 on the first try') + '</small>', this.st);
    this.skip = h('button', 'ca-skip', 'Skip ▶', this.st); this.skip.onclick = function () { self.endLegio(); };
    this.pos.set(1.55, WY + 1.65, -68); this.camFix = new THREE.Vector3(-8.4, 1.6, -64.5); this.yaw = Math.PI; this.pitch = 0; var y0 = this.yaw, p0 = this.pitch, cf = this.camFix;
    this.tell('Caesar cum legiōnibus venit.', 'Caesar comes with the legions.', 12);
    this.legioTw = { t: 0, dur: DUR.legio, fn: function (k) { self.K.legio = Math.max(.0001, k); var zh = lerp(12, -58, k), dx = -4.6 - cf.x, dz = zh - cf.z, y1 = Math.atan2(-dx, -dz), p1 = Math.atan2(lerp(1.5, 2.5, seg(k, .8, 1)) - cf.y, Math.hypot(dx, dz)), q = ease(seg(k, 0, .05));
      self.yaw = mixAng(y0, y1, q); self.pitch = lerp(p0, p1, q); self.fovT = lerp(24, 56, ease(seg(k, .05, .85))); }, end: function () { self.endLegio(); } };
    this.tweens.push(this.legioTw);
  };
  Game.prototype.endLegio = function (silent) {
    var self = this; if (this.parade !== 'legio') return; this.parade = null; this.camFix = null; this.tweens = this.tweens.filter(function (t) { return t !== self.legioTw; }); this.K.legio = 1; this.fovT = 64; this.narr.classList.remove('on');
    if (this.banner) this.banner.remove(); if (this.skip) this.skip.remove(); if (this.music) { this.music.pause(); this.music = null; } if (this.marchS) { this.marchS.pause(); this.marchS = null; }
    this.yaw = 2.35; this.pitch = -.42; this.pos.set(1.55, WY + 1.65, -62.5);
    if (this._prev) { this.resetScene(true); this.place(); }
    if (silent) return; this.confetti(90, ['#a3241a', '#d9a930', '#f6eedb']); this.sfx('victory', .7);
    this.card('luca-eureka.png', '<h3>Legiōnēs</h3><p><b>Eight of eight on the first try.</b> You read every command by its person: an order about them, a call to us, a command to you.</p><p>The eagle, the <i lang="la">aquila</i>, went in front of every legion. Caesar now brings five legions over the Alps, and the Helvetian war begins.</p>', 'Stay on the wall', null, 'Start over', function () { self.bReset.onclick(); });
  };

  Game.prototype.frame = function () {
    var raw = this.clock.getDelta(), dt = Math.min(raw, .05), dtT = Math.min(raw, 2), K = this.keys, self = this; this.t += dt;   // staged scenes keep real time even at one picture a second: each is placed by its progress, so a long step does no harm
    if (!this.parade) {
      var turn = (K.a || K.arrowleft ? 1 : 0) - (K.d || K.arrowright ? 1 : 0), go = (K.w || K.arrowup ? 1 : 0) - (K.s || K.arrowdown ? 1 : 0);
      if (this.choose.classList.contains('on') || this.cardOn) { turn = go = 0; }
      this.yaw += turn * 1.6 * dt;
      if (go) {
        var nx = this.pos.x - Math.sin(this.yaw) * go * 3.8 * dt, nz = this.pos.z - Math.cos(this.yaw) * go * 3.8 * dt, c1 = at(nz).cx, slide = this.pos.x + clamp(c1 - this.pos.x, -3 * dt, 3 * dt);
        if (!this.blocked(nx, nz)) { this.pos.x = nx; this.pos.z = nz; }
        else if (!this.blocked(nx, this.pos.z)) this.pos.x = nx; else if (!this.blocked(this.pos.x, nz)) this.pos.z = nz;
        else if (!this.blocked(slide, nz)) { this.pos.x = slide; this.pos.z = nz; }
        else if (!this.blocked(slide, this.pos.z) && Math.abs(slide - this.pos.x) > 1e-4) this.pos.x = slide;
        // Luca explains a closed way whichever of the moves above was tried
        if (go > 0 && Math.cos(this.yaw) > .3 && this.next() && nz < this.next().stop && this.t - (this._warn || -9) > 6) { this._warn = this.t; this.say('luca-muestra.png', 'The way is closed until you finish <b>' + esc(this.next().label) + '</b>. Click its label.'); }
      }
      // Caesar goes from the lake to the gate while your back is turned
      if (!this.caesarB && this.state.done.opus && this.pos.z < 14 && Math.cos(this.yaw) > .5) this.caesarB = true;
    }
    (this.tweens || []).slice().forEach(function (tw) { tw.t += dtT; var k = Math.min(1, tw.t / tw.dur); tw.fn(k); if (k >= 1) { tw.done = true; if (tw.end) tw.end(); } });
    this.tweens = (this.tweens || []).filter(function (tw) { return !tw.done; });
    var gy = at(this.pos.z).y; this.pos.y += (gy + 1.65 - this.pos.y) * Math.min(1, dt * 9);
    this.cam.position.copy(this.camFix || this.pos); this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    if (Math.abs(this.cam.fov - this.fovT) > .05) { this.cam.fov += (this.fovT - this.cam.fov) * Math.min(1, dt * 3.5); this.cam.updateProjectionMatrix(); }
    this.pose();
    this.anims.forEach(function (f) { f(self.t); });
    // a figure that moves sways a little as it steps; far figures are not drawn
    var cp = this.cam.position; this.figs.forEach(function (f) { var fp = f.root.position, mv = f.px == null ? 0 : Math.hypot(fp.x - f.px, fp.z - f.pz), m = f.m; f.px = fp.x; f.pz = fp.z; if (f.rig) { } else if (mv > 1e-4 && mv < 1) { f.gait += mv * 3.3; m.position.y = Math.abs(Math.sin(f.gait)) * .016; m.rotation.z = Math.sin(f.gait) * .022; m.rotation.x = .03; } else { m.position.y = 0; m.rotation.z *= .8; m.rotation.x *= .8; }
      if (f.on) f.root.visible = Math.hypot(f.root.position.x - cp.x, f.root.position.z - cp.z) < 110; });
    if (this.loops) { var n = this.night || 0; this.loops[0].volume = muted ? 0 : .42; this.loops[1].volume = muted ? 0 : .3 * (1 - n); this.loops[2].volume = muted ? 0 : .5 * n; }
    this.dome.position.copy(cp); this.stars.position.copy(cp);
    var hv = this.parade ? null : this.pick(this.mouse); this.cv.classList.toggle('hot', !!hv);
    var w = this.st.clientWidth, hh = this.st.clientHeight, st = this.state, nxt = this.next();
    Object.keys(this.stations).forEach(function (k) {
      var S = self.stations[k], L = S.label, gp = S.g.position, v = new THREE.Vector3(gp.x, gp.y + S.headY + .3, gp.z).project(self.cam);
      var d = Math.hypot(cp.x - gp.x, cp.z - gp.z), isNext = !!(nxt && nxt.id === k), reach = (S.cfg.reach || 11);
      if (self.parade || v.z > 1 || Math.abs(v.x) > 1.2 || (d > reach + 8 && !isNext) || d > Math.max(40, reach + 12)) { L.style.display = 'none'; return; }
      L.style.display = ''; L.style.left = ((v.x + 1) / 2 * w) + 'px'; L.style.top = ((1 - v.y) / 2 * hh) + 'px';
      var html = (st.done[k] ? '✓ ' : '') + '<span lang="la">' + esc(S.cfg.word) + '</span><i>' + esc(S.cfg.label) + '</i>';
      if (L._h !== html) { L.innerHTML = html; L._h = html; }
      L.classList.toggle('ok', !!st.done[k]); L.classList.toggle('hover', hv === k); L.classList.toggle('next', isNext);
    });
    this.fpsN = (this.fpsN || 0) + 1; this.fpsT = (this.fpsT || 0) + dt;
    if (this.fpsT > 4) { var fps = this.fpsN / this.fpsT; this.fps = fps; this.fpsN = this.fpsT = 0; if (fps < 35 && !this.lowQ) { this.lowQ = true; this.r.setPixelRatio(1); this.resize(); } }
    this.r.render(this.S, this.cam);
  };

  /* three.js + the glTF loader, once per page; then the figures and the eagle */
  var waiting = null;
  function script(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function load(cb) {
    if (THREE && THREE.GLTFLoader) { cb(true); return; }
    if (waiting) { waiting.push(cb); return; } waiting = [cb];
    (window.THREE ? Promise.resolve() : script(DIR + 'three.min.js')).then(function () { THREE = window.THREE; return THREE.GLTFLoader ? null : script(DIR + 'gltf-loader.js'); })
      .then(function () { var w = waiting; waiting = null; w.forEach(function (f) { try { f(!!(THREE && THREE.GLTFLoader)); } catch (e) { if (window.console) console.error('rhodanus', e); } }); })
      .catch(function () { var w = waiting || []; waiting = null; w.forEach(function (f) { f(false); }); });
  }
  var KEYS = ['caesar', 'centurio', 'legionarius', 'fossor', 'aquilifer', 'legatus', 'bellator', 'bellator2', 'ratiarius', 'femina', 'femina2', 'aquila'];
  function preload(tick, cb) {
    var left = KEYS.length, bad = false, L = new THREE.GLTFLoader();
    function fin() { tick(KEYS.length - left + 1, KEYS.length); if (--left) return; cb(!bad); }
    // a file that fails to arrive is asked for again, twice, before the game gives up
    function get(k, tries) { L.load(DIR + 'rhodanus/' + k + (RIGGED[k] ? '_rig' : '') + '.glb', function (g) { ASSET[k] = g.scene;
      // the eagle's vertex colors were baked dark for a shinier material: lift them, as castra.js does
      if (k === 'aquila') g.scene.traverse(function (o) { var c = o.isMesh && o.geometry.attributes.color; if (c) { for (var i = 0; i < c.array.length; i++) if (c.itemSize === 3 || i % c.itemSize < 3) { var d = c.normalized ? (c.array instanceof Uint16Array ? 65535 : 255) : 1, v = c.array[i] / d; c.array[i] = (.42 + .58 * v) * d; } c.needsUpdate = true; } });
      fin(); }, undefined, function () { if (tries > 0) setTimeout(function () { get(k, tries - 1); }, 900); else { if (k !== 'bos') bad = true; fin(); } }); }
    KEYS.forEach(function (k) { if (ASSET[k]) fin(); else get(k, 2); });
  }
  function init() {
    [].forEach.call(document.querySelectorAll('.rhodanus'), function (el) {
      if (el._ca) return;
      var base = el.getAttribute('data-base') || ''; if (base && !/\/$/.test(base)) base += '/';
      el._ca = new Game(el, el.getAttribute('data-cfg') || 'games/rhodanus-m02.json', base);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
