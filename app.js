/* Coworkflow 3D. Prototipo del paisaje de aprendizaje y la biblioteca del Laboratorio 3D – Coworkflow.
   JavaScript sin dependencias. El visor 3D es model-viewer (Google), que se carga aparte. */
(function () {
  'use strict';
  var C = window.COWORK, CFG = C.config, ETAPAS = C.ETAPAS, MODELOS = C.MODELOS, NIVELES = C.NIVELES;
  var main = document.getElementById('main');
  var EN_ARTIFACT = !!(window.claude && window.claude.use);

  /* ---------- utilidades ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('cw3d_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('cw3d_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del: function (k) { try { localStorage.removeItem('cw3d_' + k); } catch (e) {} }
  };
  function nf(x, d) { return Number(x).toLocaleString('es-CR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function byId(id) { for (var i = 0; i < MODELOS.length; i++) if (MODELOS[i].id === id) return MODELOS[i]; return null; }
  function nivel(id) { for (var i = 0; i < NIVELES.length; i++) if (NIVELES[i].id === id) return NIVELES[i]; return NIVELES[0]; }
  function nivelTag(id) { var n = nivel(id); return '<span class="tag acc"><span class="nivel-dots" aria-hidden="true">' + n.puntos + '</span>' + esc(n.nombre) + '</span>'; }
  function medidasTxt(m) {
    if (!m.medidas_cm) return '';
    return m.medidas_cm.map(function (v) { return nf(v, 1); }).join(' × ') + ' cm' + (m.triangulos ? ' · ' + nf(m.triangulos) + ' triángulos' : '');
  }
  var toastT;
  function toast(t) {
    var el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 2600);
  }
  function slug(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'modelo'; }
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>';

  /* ---------- descargas y copiado ---------- */
  function descargar(nombre, texto) {
    var p = EN_ARTIFACT ? window.claude.use('downloads') : Promise.resolve(null);
    return p.then(function (dl) {
      if (dl) return dl.save({ filename: nombre, data: texto }).then(function () { toast('Archivo listo: ' + nombre); }, function (e) { if (!e || e.code !== 'dismissed') toast('No se pudo descargar. Usa el botón Copiar.'); });
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto], { type: 'application/json' })); a.download = nombre;
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast('Descargado: ' + nombre);
    }).catch(function () { toast('No se pudo descargar. Usa el botón Copiar.'); });
  }
  function copiar(texto, campo) {
    try {
      navigator.clipboard.writeText(texto).then(function () { toast('Copiado'); }, function () { if (campo) { campo.focus(); campo.select(); } toast('Selecciona el texto y cópialo'); });
    } catch (e) { if (campo) { campo.focus(); campo.select(); } toast('Selecciona el texto y cópialo'); }
  }

  /* ---------- visor 3D y QR ---------- */
  function ejes() {
    return '<svg class="axes" viewBox="0 0 46 46" aria-hidden="true"><line x1="10" y1="36" x2="38" y2="36" stroke="var(--ax-x)" stroke-width="2.5" stroke-linecap="round"/><line x1="10" y1="36" x2="10" y2="8" stroke="var(--ax-z)" stroke-width="2.5" stroke-linecap="round"/><line x1="10" y1="36" x2="26" y2="22" stroke="var(--ax-y)" stroke-width="2.5" stroke-linecap="round"/><text x="40" y="39" font-size="8" fill="var(--ax-x)" font-family="monospace">X</text><text x="7" y="7" font-size="8" fill="var(--ax-z)" font-family="monospace">Z</text><text x="27" y="21" font-size="8" fill="var(--ax-y)" font-family="monospace">Y</text></svg>';
  }
  function visor(m, o) {
    o = o || {};
    var ar = o.ar !== false;
    return '<div class="stage grid-floor">' +
      '<model-viewer data-mid="' + esc(m.id) + '" src="' + esc(o.src || m.archivo) + '" ' + (m.portada ? 'poster="' + esc(m.portada) + '" ' : '') +
      'alt="Modelo 3D: ' + esc(m.titulo) + '" camera-controls touch-action="pan-y" shadow-intensity="1" exposure="1.05" interaction-prompt="none" ' +
      (o.auto ? 'auto-rotate auto-rotate-delay="0" rotation-per-second="16deg" ' : '') +
      (ar ? 'ar ar-modes="webxr scene-viewer quick-look" ar-scale="auto" ' : '') + '>' +
      (ar ? '<button slot="ar-button" class="ar-btn" type="button">Ver en tu espacio (RA)</button>' : '') +
      '</model-viewer>' +
      (m.portada ? '<div class="poster-fallback"><img src="' + esc(m.portada) + '" alt="Imagen del modelo ' + esc(m.titulo) + '"></div>' : '') +
      (o.readout && m.medidas_cm ? '<div class="readout">' + medidasTxt(m) + '</div>' : '') + ejes() + '</div>';
  }
  function prepararVisores() {
    $$('model-viewer').forEach(function (mv) {
      if (mv._cw) return; mv._cw = true;
      mv.addEventListener('error', function () {
        var m = byId(mv.getAttribute('data-mid'));
        if (m && m.archivo && /^data:/.test(mv.getAttribute('src') || '') && !mv._blob) {
          mv._blob = true;
          try {
            var b64 = m.archivo.split(',')[1], bin = atob(b64), arr = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
            mv.setAttribute('src', URL.createObjectURL(new Blob([arr], { type: 'model/gltf-binary' })));
          } catch (e) {}
        }
      });
    });
  }
  function urlModelo(id) {
    var base = CFG.urlPublica || location.href.split('#')[0];
    return base + '#modelo-' + id;
  }
  function qrSvg(texto) {
    try {
      var m = window.QRMatriz(texto, 'M'), n = m.length, q = 4, s = n + 2 * q, d = '';
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (m[r][c]) d += 'M' + (c + q) + ' ' + (r + q) + 'h1v1h-1z';
      return '<svg viewBox="0 0 ' + s + ' ' + s + '" shape-rendering="crispEdges" role="img" aria-label="Código QR que abre ' + esc(texto) + '"><rect width="' + s + '" height="' + s + '" fill="#FFFFFF"/><path d="' + d + '" fill="#000000"/></svg>';
    } catch (e) { return ''; }
  }
  var urlLocal = location.protocol === 'file:';

  /* ---------- estado del paisaje (solo en este navegador) ---------- */
  var S = { nivel: store.get('nivel', 'inicial'), prog: store.get('prog', {}), refl: store.get('refl', ['', '', '']), ev: {} };
  function prog(n) { if (!S.prog[n]) S.prog[n] = { checks: [], lograda: false, nota: '' }; return S.prog[n]; }
  function guardarProg() { store.set('prog', S.prog); }
  function evid(n) { if (S.ev[n] === undefined) S.ev[n] = store.get('ev_' + n, null); return S.ev[n]; }
  function estado(n) {
    var p = S.prog[n];
    if (p && p.lograda) return 'lograda';
    if ((p && ((p.checks || []).some(Boolean) || p.nota)) || evid(n)) return 'curso';
    return 'pendiente';
  }
  var ESTADO_TXT = { lograda: 'Lograda', curso: 'En curso', pendiente: 'Pendiente' };

  /* ---------- votos ---------- */
  var V = { modo: 'local', uid: null, db: null, mios: {}, agg: {}, cola: Promise.resolve(), nota: '' };
  function cargarLocal() { var o = store.get('votos', {}); return o.periodo === CFG.periodo ? (o.r || {}) : {}; }
  function aggLocal() { V.agg = {}; Object.keys(V.mios).forEach(function (k) { V.agg[k] = { suma: V.mios[k], n: 1 }; }); }
  V.mios = cargarLocal(); aggLocal();
  function stats(id) {
    var m = byId(id), a = V.agg[id] || { suma: 0, n: 0 }, s = a.suma, n = a.n;
    if (CFG.votosDeEjemplo && m && m.votosEjemplo) { s += m.votosEjemplo.suma; n += m.votosEjemplo.n; }
    return { prom: n ? s / n : 0, n: n };
  }
  function scoreHtml(id) { var st = stats(id); return st.n ? '<span class="score">' + STAR + nf(st.prom, 1) + ' <span class="muted mono">(' + st.n + ')</span></span>' : '<span class="score muted">Sin votos</span>'; }
  function votar(id, v) {
    V.mios[id] = v;
    if (V.modo === 'compartido' && V.db && V.uid) {
      var cuerpo = { periodo: CFG.periodo, r: Object.assign({}, V.mios) };
      V.cola = V.cola.then(function () { return V.db.doc('votos/' + V.uid).set(cuerpo); }).catch(function () {
        V.modo = 'local'; V.mios = cargarLocal(); V.mios[id] = v; store.set('votos', { periodo: CFG.periodo, r: V.mios }); aggLocal();
        V.nota = 'No se pudo guardar el voto compartido. Quedó guardado solo en este dispositivo.'; refrescarVotos();
      });
    } else { store.set('votos', { periodo: CFG.periodo, r: V.mios }); aggLocal(); }
    refrescarVotos(); toast('Voto registrado: ' + v + ' de 5');
  }
  function modoVotosTxt() { return V.modo === 'compartido' ? 'Votos compartidos entre quienes abren esta página.' : 'En la fase 1 los votos se guardan solo en este dispositivo.'; }
  function refrescarVotos() {
    $$('[data-score]').forEach(function (el) { el.innerHTML = scoreHtml(el.getAttribute('data-score')); });
    $$('.stars[data-id]').forEach(function (el) {
      var mio = V.mios[el.getAttribute('data-id')] || 0;
      $$('.star-btn', el).forEach(function (b, i) { b.classList.toggle('on', i < mio); b.setAttribute('aria-pressed', String(i + 1 === mio)); });
    });
    var mt = $('#miVoto'); if (mt) { var v = V.mios[mt.getAttribute('data-id')]; mt.textContent = v ? 'Tu voto: ' + v + ' de 5' : 'Aún no votas este modelo'; }
    var nt = $('#votoNota'); if (nt) nt.textContent = V.nota || modoVotosTxt();
    if ((location.hash || '').slice(1) === 'ranking') pintarRanking();
  }
  (function votosCompartidos() {
    if (!EN_ARTIFACT) return;
    Promise.all([window.claude.use('db'), window.claude.use('user')]).then(function (r) {
      var d = r[0], u = r[1]; if (!d || !u) return;
      return u.id().then(function (id) {
        if (!id) return;
        V.db = d; V.uid = id;
        var t = setTimeout(function () { V.nota = 'Los votos compartidos tardan en responder. Se muestran los de este dispositivo.'; refrescarVotos(); }, 10000);
        d.collection('votos').onSnapshot(function (snap) {
          clearTimeout(t); V.modo = 'compartido'; V.nota = ''; V.agg = {}; var mios = {};
          snap.docs.forEach(function (doc) {
            var x = doc.data() || {}; if (x.periodo !== CFG.periodo) return; var rr = x.r || {};
            Object.keys(rr).forEach(function (k) {
              var v = Number(rr[k]); if (!(v >= 1 && v <= 5) || !byId(k)) return;
              (V.agg[k] = V.agg[k] || { suma: 0, n: 0 }); V.agg[k].suma += v; V.agg[k].n += 1;
              if (doc.id === V.uid) mios[k] = v;
            });
          });
          V.mios = mios; refrescarVotos();
        }, function () { clearTimeout(t); V.nota = 'No se pudieron leer los votos compartidos. Se muestran los de este dispositivo.'; refrescarVotos(); });
      });
    }).catch(function () {});
  })();

  /* ---------- vistas ---------- */
  function vInicio() {
    var dest = byId('carreta') || MODELOS[0];
    var logradas = ETAPAS.filter(function (e) { return estado(e.n) === 'lograda'; }).length;
    return '<section class="view">' +
      '<div class="hero">' +
        '<div class="hero-text">' +
          '<p class="eyebrow">Laboratorio 3D – Coworkflow · Escuela de Arte y Comunicación Visual · UNA</p>' +
          '<h1>Modela un objeto en 3D y míralo en tu espacio con Realidad Aumentada</h1>' +
          '<p>Un paisaje de aprendizaje de cinco etapas te guía en Blender desde el bloque inicial hasta un archivo listo para el celular. Al final, tu modelo entra a la biblioteca del laboratorio, donde otras personas pueden verlo, votarlo y conocer cómo lo hiciste.</p>' +
          '<div class="chips"><a class="btn primary" href="#' + (logradas ? 'paisaje' : 'etapa-1') + '">' + (logradas ? 'Continuar mi recorrido' : 'Empezar el paisaje') + '</a><a class="btn" href="#biblioteca">Explorar la biblioteca</a></div>' +
        '</div>' +
        '<div class="hero-stage">' + visor(dest, { auto: true, readout: true }) + '</div>' +
      '</div>' +
      '<div class="entries">' +
        '<a class="entry" href="#paisaje"><span class="eyebrow">Aprender</span><h2>Paisaje de aprendizaje</h2><p class="muted">Forma, modelado, detalle, preparación para RA y carga a la biblioteca. Avanzas a tu ritmo y el pantallazo de cada etapa es opcional.</p><span class="go">Ver las cinco etapas →</span></a>' +
        '<a class="entry" href="#biblioteca"><span class="eyebrow">Explorar</span><h2>Biblioteca del laboratorio</h2><p class="muted">' + MODELOS.length + ' modelos con visor 3D, código QR, ficha del proceso y voto de un clic. Los modelos actuales son ejemplos ficticios.</p><span class="go">Abrir la biblioteca →</span></a>' +
      '</div>' +
      '<div class="facts">' +
        '<div class="fact"><b>A tu ritmo</b><span>Sin horario fijo. Entras en la etapa que necesitas según tu experiencia.</span></div>' +
        '<div class="fact"><b>Del modelo al celular</b><span>El archivo GLB se ve en el navegador y, en celulares compatibles, en tu espacio.</span></div>' +
        '<div class="fact"><b>Procesos documentados</b><span>Cada modelo publicado deja su ficha para que otras personas aprendan de él.</span></div>' +
      '</div></section>';
  }

  function paisajeSvg() {
    function dibujar(cls, vb, pts, labelPos, contornos, extra) {
      var tramo = '';
      for (var i = 0; i < 4; i++) {
        var ok = estado(i + 1) === 'lograda' && estado(i + 2) !== 'pendiente', a = pts[i], b = pts[i + 1];
        var c1 = cls === 'h' ? [a[0] + 80, a[1]] : [a[0], a[1] + 60], c2 = cls === 'h' ? [b[0] - 80, b[1]] : [b[0], b[1] - 60];
        tramo += '<path d="M' + a[0] + ' ' + a[1] + ' C ' + c1[0] + ' ' + c1[1] + ', ' + c2[0] + ' ' + c2[1] + ', ' + b[0] + ' ' + b[1] + '" fill="none" stroke="' + (ok ? 'var(--ok)' : 'var(--muted)') + '" stroke-width="3" ' + (ok ? '' : 'stroke-dasharray="2 8" stroke-linecap="round"') + '/>';
      }
      var nodos = ETAPAS.map(function (e, i) {
        var st = estado(e.n), x = pts[i][0], y = pts[i][1], lp = labelPos(i, x, y);
        var fill = st === 'lograda' ? 'var(--ok)' : st === 'curso' ? 'var(--pend)' : 'var(--surface)', tc = st === 'pendiente' ? 'var(--ink)' : 'var(--surface)';
        return '<a class="nodo" href="#etapa-' + e.n + '" aria-label="Etapa ' + e.n + ', ' + esc(e.nombre) + ', ' + ESTADO_TXT[st] + '">' +
          '<circle class="ring" cx="' + x + '" cy="' + y + '" r="24" fill="' + fill + '" stroke="var(--ink)" stroke-width="2"/>' +
          '<text x="' + x + '" y="' + (y + 6) + '" text-anchor="middle" font-size="17" font-weight="700" style="fill:' + tc + '">' + (st === 'lograda' ? '✓' : e.n) + '</text>' +
          '<text class="lbl-t" x="' + lp[0] + '" y="' + lp[1] + '" text-anchor="' + lp[2] + '">' + esc(e.nombre) + '</text>' +
          '<text class="lbl-s" x="' + lp[0] + '" y="' + (lp[1] + 18) + '" text-anchor="' + lp[2] + '">' + esc(e.sub) + ' · ' + ESTADO_TXT[st] + '</text></a>';
      }).join('');
      return '<svg class="' + cls + '" viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="' + (cls === 'v') + '">' + contornos + tramo + nodos + extra + '</svg>';
    }
    var ch = '', cv = '';
    for (var k = 0; k < 6; k++) {
      var off = k * 26;
      ch += '<path d="M0 ' + (300 - off * 0.35) + ' C 180 ' + (262 - off) + ', 330 ' + (250 - off) + ', 500 ' + (212 - off) + ' S 820 ' + (150 - off) + ', 1000 ' + (118 - off) + '" fill="none" stroke="var(--line)" stroke-width="1.2"/>';
      var yy = 40 + k * 110;
      cv += '<path d="M0 ' + yy + ' C 90 ' + (yy - 26) + ', 200 ' + (yy + 30) + ', 360 ' + (yy - 8) + '" fill="none" stroke="var(--line)" stroke-width="1.2"/>';
    }
    var hSvg = dibujar('h', '0 0 1000 320', [[100, 228], [300, 196], [500, 160], [700, 122], [900, 84]], function (i, x, y) { return [x, y + 50, 'middle']; }, ch,
      '<text class="lbl-n" x="20" y="24">BLOQUE INICIAL</text><text class="lbl-n" x="980" y="24" text-anchor="end">MODELO EN RA</text>');
    var vSvg = dibujar('v', '0 0 360 640', [[70, 70], [70, 190], [70, 310], [70, 430], [70, 550]], function (i, x, y) { return [x + 40, y - 2, 'start']; }, cv,
      '<text class="lbl-n" x="350" y="22" text-anchor="end">BLOQUE INICIAL</text><text class="lbl-n" x="350" y="628" text-anchor="end">MODELO EN RA</text>');
    return '<div class="landscape panel grid-floor" role="group" aria-label="Paisaje de aprendizaje en cinco etapas">' + hSvg + vSvg + '</div>';
  }
  function vPaisaje() {
    var n = nivel(S.nivel);
    var rec = ETAPAS.map(function (e) {
      var ev = evid(e.n), st = estado(e.n);
      return '<a class="rec" href="#etapa-' + e.n + '"><span class="eyebrow">Etapa ' + e.n + '</span><b>' + esc(e.nombre) + '</b>' +
        '<div class="thumb grid-floor">' + (ev ? '<img src="' + ev + '" alt="Pantallazo de la etapa ' + e.n + '">' : '<span>Sin pantallazo (opcional)</span>') + '</div>' +
        '<span class="tag ' + (st === 'lograda' ? 'ok' : st === 'curso' ? 'pend' : '') + '">' + ESTADO_TXT[st] + '</span></a>';
    }).join('');
    return '<section class="view">' +
      '<div class="view-head"><p class="eyebrow">Paisaje de aprendizaje</p><h1>Del bloque a la Realidad Aumentada en cinco etapas</h1>' +
      '<p>Cada etapa tiene un objetivo, una explicación, un enlace de refuerzo y material adicional. Puedes cargar un pantallazo de lo que lograste, pero no es obligatorio para avanzar.</p></div>' +
      '<div class="card-sec"><h3>¿Con qué experiencia llegas?</h3><div class="niveles" role="group" aria-label="Nivel de experiencia">' +
      NIVELES.map(function (x) { return '<button type="button" class="nivel" data-nivel="' + x.id + '" aria-pressed="' + (x.id === S.nivel) + '"><b><span class="nivel-dots" aria-hidden="true">' + x.puntos + '</span> ' + esc(x.nombre) + '</b><span>' + esc(x.texto) + '</span></button>'; }).join('') +
      '</div></div>' + paisajeSvg() +
      '<div class="card-sec"><div class="toolbar"><h2>Mi recorrido</h2><div class="chips"><button class="btn small" type="button" id="bajarRecorrido">Descargar mi recorrido</button><button class="btn small" type="button" id="borrarRecorrido">Borrar mi progreso</button></div></div>' +
      '<p class="muted">Tu avance se guarda solo en este navegador. Nivel elegido: ' + esc(n.nombre) + '.</p><div class="recorrido">' + rec + '</div></div></section>';
  }

  function vEtapa(k) {
    var e = ETAPAS[k - 1], p = prog(k), ev = evid(k), st = estado(k);
    var bar = ETAPAS.map(function (x) { var s2 = estado(x.n); return '<a href="#etapa-' + x.n + '" class="' + (s2 === 'lograda' ? 'lograda' : s2 === 'curso' ? 'curso' : '') + '"' + (x.n === k ? ' aria-current="step"' : '') + '><i></i><span><span class="sb-n">' + x.n + '</span><span class="sb-t">. ' + esc(x.nombre) + '</span></span></a>'; }).join('');
    var refl = '';
    if (e.reflexion) {
      refl = '<div class="panel card-sec"><h3>Reflexión breve</h3>' + e.reflexion.map(function (q, i) { return '<label class="f" for="refl' + i + '">' + esc(q) + '<textarea id="refl' + i + '" data-refl="' + i + '">' + esc(S.refl[i] || '') + '</textarea></label>'; }).join('') +
        '<p class="muted">La reflexión se copia a la ficha cuando publicas tu modelo.</p><div><a class="btn primary" href="#publicar">Completar la ficha y publicar</a></div></div>';
    }
    return '<section class="view">' +
      '<nav class="steps-bar" aria-label="Etapas">' + bar + '</nav>' +
      '<div class="etapa-head"><p class="eyebrow">Etapa ' + k + ' de 5 · ' + ESTADO_TXT[st] + '</p><h1>' + esc(e.nombre) + '</h1><p class="objetivo"><span class="eyebrow">Objetivo</span><br>' + esc(e.objetivo) + '</p></div>' +
      '<div class="etapa">' +
        '<div class="card-sec">' +
          '<div class="panel card-sec"><h3>Explicación</h3><p>' + esc(e.explicacion) + '</p><ol class="pasos">' + e.pasos.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>' +
          '<details class="ext"' + (S.nivel !== 'inicial' ? ' open' : '') + '><summary>Extensión para intermedio y con experiencia</summary><p>' + e.extension + '</p></details></div>' +
          '<div class="panel card-sec"><h3>Refuerzo e información adicional</h3><div class="recursos"><span class="pendiente-link" title="El laboratorio definirá este enlace">Enlace de refuerzo · por definir</span>' +
          '<button class="btn" type="button" id="btnInfo" aria-expanded="false" aria-controls="infoExtra">Información adicional</button></div>' +
          '<div class="info-extra" id="infoExtra" hidden><b>Material para profundizar</b><ul><li>Videos tutoriales <span class="tag pend">Por definir</span></li><li>Material teórico <span class="tag pend">Por definir</span></li></ul><p class="muted">El laboratorio elegirá estos materiales. Este espacio muestra dónde aparecerán.</p></div></div>' +
          refl +
        '</div>' +
        '<aside class="side">' +
          '<div class="panel card-sec"><h3>Autoevaluación</h3><div class="checks">' + e.criterios.map(function (c, i) { return '<label><input type="checkbox" id="chk' + k + '_' + i + '" data-chk="' + i + '"' + (p.checks[i] ? ' checked' : '') + '><span>' + esc(c) + '</span></label>'; }).join('') + '</div></div>' +
          '<div class="panel card-sec"><h3>Pantallazo <span class="tag">Opcional</span></h3><p class="muted">' + esc(e.evidencia) + '</p>' +
          '<div class="drop" id="drop">' + (ev ? '<img src="' + ev + '" alt="Tu pantallazo de la etapa ' + k + '">' : '<span class="muted">Arrastra una imagen aquí o elígela</span>') +
          '<div class="chips"><label class="btn small" for="fileEv">' + (ev ? 'Cambiar imagen' : 'Elegir imagen') + '</label>' + (ev ? '<button class="btn small" type="button" id="quitarEv">Quitar</button>' : '') + '</div>' +
          '<input type="file" id="fileEv" accept="image/*" hidden></div>' +
          '<label class="f" for="nota' + k + '">Nota breve <small>Opcional. Qué hiciste o qué te costó.</small><textarea id="nota' + k + '" data-nota>' + esc(p.nota || '') + '</textarea></label></div>' +
          '<button class="btn ' + (p.lograda ? '' : 'primary') + '" type="button" id="lograda">' + (p.lograda ? 'Etapa lograda ✓ · desmarcar' : 'Marcar etapa como lograda') + '</button>' +
          '<div class="etapa-nav">' + (k > 1 ? '<a class="btn" href="#etapa-' + (k - 1) + '">← Etapa ' + (k - 1) + '</a>' : '<a class="btn" href="#paisaje">← Paisaje</a>') +
          (k < 5 ? '<a class="btn" href="#etapa-' + (k + 1) + '">Etapa ' + (k + 1) + ' →</a>' : '<a class="btn" href="#publicar">Publicar →</a>') + '</div>' +
        '</aside></div></section>';
  }

  var filtro = { nivel: 'todos', q: '' };
  function cardsHtml() {
    var q = filtro.q.trim().toLowerCase();
    var lista = MODELOS.filter(function (m) { return (filtro.nivel === 'todos' || m.nivel === filtro.nivel) && (!q || (m.titulo + ' ' + m.autoria + ' ' + m.objetivo).toLowerCase().indexOf(q) >= 0); });
    if (!lista.length) return '<div class="panel"><p>No hay modelos con ese filtro. Prueba con otro nivel o con otra palabra.</p></div>';
    return '<div class="cards">' + lista.map(function (m) {
      return '<a class="mcard" href="#modelo-' + esc(m.id) + '"><div class="pic grid-floor">' + (m.portada ? '<img src="' + esc(m.portada) + '" alt="" loading="lazy">' : '') + '</div>' +
        '<div class="body"><div class="row">' + nivelTag(m.nivel) + '<span data-score="' + esc(m.id) + '">' + scoreHtml(m.id) + '</span></div><h3>' + esc(m.titulo) + '</h3>' +
        '<p class="muted" style="font-size:.9rem">' + esc(m.autoria) + '</p><p class="meta mono">' + medidasTxt(m) + '</p></div></a>';
    }).join('') + '</div>';
  }
  function vBiblioteca() {
    return '<section class="view"><div class="view-head"><p class="eyebrow">Biblioteca del laboratorio</p><h1>Modelos listos para Realidad Aumentada</h1>' +
      '<p>Abre un modelo para girarlo, verlo en tu espacio desde el celular, conocer su ficha de proceso y votarlo. Los ' + MODELOS.length + ' modelos actuales son ejemplos ficticios.</p></div>' +
      '<div class="toolbar"><div class="chips" role="group" aria-label="Filtrar por nivel">' +
      [{ id: 'todos', nombre: 'Todos' }].concat(NIVELES).map(function (x) { return '<button class="chip" type="button" data-fn="' + x.id + '" aria-pressed="' + (filtro.nivel === x.id) + '">' + esc(x.nombre) + '</button>'; }).join('') +
      '</div><input type="text" id="buscar" placeholder="Buscar por nombre o autoría" aria-label="Buscar modelos" value="' + esc(filtro.q) + '"></div>' +
      '<div id="lista">' + cardsHtml() + '</div></section>';
  }

  function vModelo(id) {
    var m = byId(id);
    if (!m) return '<section class="view"><div class="panel"><h2>No encontramos ese modelo</h2><p class="muted">Puede que se haya retirado de la biblioteca.</p><p><a class="btn" href="#biblioteca">Volver a la biblioteca</a></p></div></section>';
    var url = urlModelo(m.id);
    return '<section class="view"><div><a href="#biblioteca">← Biblioteca</a></div><div class="modelo">' +
      '<div class="card-sec"><div class="stage-box">' + visor(m, { readout: true }) + '</div>' +
      '<p class="viewer-note">Gira el modelo con el dedo o el mouse. El botón <b>Ver en tu espacio (RA)</b> aparece solo en celulares compatibles.' + (urlLocal ? ' Abriste el sitio como archivo local: para ver los modelos en 3D publícalo o ábrelo con un servidor (ver LEEME).' : '') + '</p></div>' +
      '<div class="card-sec">' +
        '<div class="card-sec"><div class="chips">' + nivelTag(m.nivel) + '<span class="tag">Ejemplo ficticio</span></div><h1>' + esc(m.titulo) + '</h1><p class="muted">' + esc(m.autoria) + '</p></div>' +
        '<div class="panel card-sec"><div class="toolbar"><h3>¿Qué tanto te gusta?</h3><span data-score="' + esc(m.id) + '">' + scoreHtml(m.id) + '</span></div>' +
        '<div class="stars" data-id="' + esc(m.id) + '" role="group" aria-label="Votar de 1 a 5 estrellas">' + [1, 2, 3, 4, 5].map(function (v) { return '<button type="button" class="star-btn" data-voto="' + v + '" aria-label="' + v + ' de 5">' + STAR + '</button>'; }).join('') + '</div>' +
        '<p class="mono muted" id="miVoto" data-id="' + esc(m.id) + '"></p><p class="muted" style="font-size:.85rem" id="votoNota"></p></div>' +
        '<div class="panel qr-box"><div class="qr">' + qrSvg(url) + '</div><div class="card-sec"><b>Ábrelo en tu celular</b><p class="muted" style="font-size:.9rem">Escanea el código con la cámara.' + (urlLocal ? ' El código solo sirve cuando el sitio está publicado en internet.' : '') + '</p>' +
        '<div class="urlrow"><input type="text" id="urlModelo" readonly value="' + esc(url) + '" aria-label="Enlace del modelo"><button class="btn small" type="button" id="copiarUrl">Copiar</button></div></div></div>' +
        '<div class="panel card-sec"><h3>Ficha del proceso</h3><dl class="ficha">' +
          '<dt>Objetivo</dt><dd>' + esc(m.objetivo) + '</dd><dt>Tecnologías</dt><dd>' + esc((m.tecnologias || []).join(', ')) + '</dd>' +
          '<dt>Participantes</dt><dd>' + esc(m.participantes) + '</dd><dt>Duración</dt><dd>' + esc(m.duracion) + '</dd>' +
          '<dt>Dificultades</dt><dd>' + esc(m.dificultades) + '</dd>' + (m.medidas_cm ? '<dt>Medidas</dt><dd class="mono">' + medidasTxt(m) + '</dd>' : '') + '</dl>' +
          (m.etapas ? '<h3>Etapas documentadas</h3><ol class="timeline">' + m.etapas.map(function (t, i) { return '<li><b>' + (i + 1) + '</b><span><span class="muted">' + esc(ETAPAS[i] ? ETAPAS[i].nombre : '') + '.</span> ' + esc(t) + '</span></li>'; }).join('') + '</ol>' : '') +
        '</div></div></div></section>';
  }

  function rankingCol(nv) {
    var lista = MODELOS.filter(function (m) { return m.nivel === nv.id; }).map(function (m) { return { m: m, s: stats(m.id) }; })
      .sort(function (a, b) { return (b.s.prom - a.s.prom) || (b.s.n - a.s.n); });
    return '<div class="panel rank card-sec"><h3><span class="nivel-dots" aria-hidden="true">' + nv.puntos + '</span> ' + esc(nv.nombre) + '</h3>' +
      (lista.length ? '<ol>' + lista.map(function (x, i) { return '<li><a href="#modelo-' + esc(x.m.id) + '"><span class="pos">' + (i + 1) + '</span>' + (x.m.portada ? '<img src="' + esc(x.m.portada) + '" alt="">' : '<span></span>') + '<span>' + esc(x.m.titulo) + '</span>' + scoreHtml(x.m.id) + '</a></li>'; }).join('') + '</ol>' : '<p class="muted">Aún no hay modelos en este nivel.</p>') + '</div>';
  }
  function pintarRanking() { var b = $('#ranks'); if (b) b.innerHTML = NIVELES.map(rankingCol).join(''); var n = $('#rankNota'); if (n) n.textContent = modoVotosTxt() + (CFG.votosDeEjemplo ? ' El ranking incluye votos de ejemplo para ilustrar su funcionamiento.' : ''); }
  function vRanking() {
    return '<section class="view"><div class="view-head"><p class="eyebrow">Ranking rotativo · ' + esc(CFG.periodo) + '</p><h1>Los modelos más votados por nivel</h1>' +
      '<p>Cada nivel tiene su propio ranking, así los modelos de quienes empiezan no compiten con los de quienes tienen experiencia. Al cambiar de periodo, el ranking vuelve a empezar. El voto muestra el interés de la comunidad, no mide el aprendizaje.</p></div>' +
      '<div class="ranks" id="ranks"></div><p class="muted" id="rankNota"></p></section>';
  }

  /* Publicar: ficha de proceso y revisión del archivo GLB */
  var P = { glbUrl: null, analisis: null, portada: null, portadaTipo: 'png', glbNombre: '' };
  function analizarGLB(buf) {
    var dv = new DataView(buf);
    if (buf.byteLength < 20 || dv.getUint32(0, true) !== 0x46546C67) throw new Error('El archivo no es un GLB válido.');
    var jl = dv.getUint32(12, true), g = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl)));
    var mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity], tri = 0;
    (g.meshes || []).forEach(function (me) { (me.primitives || []).forEach(function (pr) {
      var a = g.accessors[pr.attributes.POSITION];
      if (a && a.min && a.max) for (var i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], a.min[i]); mx[i] = Math.max(mx[i], a.max[i]); }
      var cnt = pr.indices != null ? g.accessors[pr.indices].count : (a ? a.count : 0);
      if (pr.mode == null || pr.mode === 4) tri += Math.floor(cnt / 3);
    }); });
    var dims = isFinite(mn[0]) ? [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]] : null;
    var avisos = [];
    if (buf.byteLength > 15 * 1024 * 1024) avisos.push('El archivo pesa más de 15 MB. Reduce texturas o triángulos para que cargue rápido en el celular.');
    if (dims) {
      var mayor = Math.max.apply(null, dims);
      if (mayor > 5) avisos.push('El objeto mide más de 5 m. Revisa que la escala esté en metros.');
      if (mayor < 0.02) avisos.push('El objeto mide menos de 2 cm. Revisa la escala antes de exportar.');
      if (Math.abs(mn[1]) > Math.max(0.01, dims[1] * 0.03)) avisos.push('La base no está en el suelo. Ubica el objeto con su base en Z = 0 en Blender.');
    }
    if ((g.extensionsUsed || []).indexOf('KHR_draco_mesh_compression') >= 0) avisos.push('El archivo usa compresión Draco. Revisa que se vea bien en el visor.');
    return { dims: dims, tri: tri, bytes: buf.byteLength, avisos: avisos };
  }
  function fichaObj() {
    var val = function (id) { var el = $('#' + id); return el ? el.value.trim() : ''; };
    var id = slug(val('pTitulo'));
    var o = {
      id: id, titulo: val('pTitulo'), autoria: val('pAutoria'), nivel: val('pNivel') || 'inicial',
      objetivo: val('pObjetivo'), tecnologias: val('pTec').split(',').map(function (s) { return s.trim(); }).filter(Boolean),
      participantes: val('pPart'), duracion: val('pDur'), dificultades: val('pDif'),
      etapas: ETAPAS.map(function (e) { return val('pEt' + e.n); }),
      reflexion: [0, 1, 2].map(function (i) { return val('pRef' + i); }), comentario: val('pCom'),
      archivo: 'modelos/' + id + '.glb', portada: 'portadas/' + id + '.' + P.portadaTipo,
      periodo: CFG.periodo, fecha: new Date().toISOString().slice(0, 10)
    };
    if (P.analisis && P.analisis.dims) { o.medidas_cm = P.analisis.dims.map(function (v) { return Math.round(v * 1000) / 10; }); o.triangulos = P.analisis.tri; }
    return o;
  }
  function faltantes(o) {
    var f = [];
    if (!o.titulo) f.push('título'); if (!o.autoria) f.push('autoría'); if (!o.objetivo) f.push('objetivo');
    if (!o.tecnologias.length) f.push('tecnologías'); if (!o.participantes) f.push('participantes'); if (!o.duracion) f.push('duración');
    if (!o.dificultades) f.push('dificultades'); if (!P.analisis) f.push('archivo .glb');
    return f;
  }
  function actualizarFicha() {
    var o = fichaObj(), f = faltantes(o), pre = $('#fichaJson'), msg = $('#pubMsg');
    if (pre) pre.textContent = JSON.stringify(o, null, 2);
    if (msg) { msg.className = 'msg ' + (f.length ? '' : 'ok'); msg.textContent = f.length ? 'Falta completar: ' + f.join(', ') + '.' : 'La ficha está completa. Descárgala y envíala con el archivo .glb a quien administra la biblioteca.'; }
    return o;
  }
  function vPublicar() {
    var campo = function (id, label, ph, ayuda, area) {
      return '<label class="f" for="' + id + '">' + label + (ayuda ? ' <small>' + ayuda + '</small>' : '') + (area ? '<textarea id="' + id + '" placeholder="' + esc(ph) + '"></textarea>' : '<input type="text" id="' + id + '" placeholder="' + esc(ph) + '">') + '</label>';
    };
    return '<section class="view"><div class="view-head"><p class="eyebrow">Etapa 5 · Carga a la biblioteca</p><h1>Ficha de proceso</h1>' +
      '<p>Completa la ficha, revisa tu archivo en el visor y descarga la ficha. En la fase 1, quien administra la biblioteca la recibe junto con el archivo .glb y la agrega al sitio. En la fase 2 este formulario publicará directamente.</p>' +
      '<div class="chips"><button class="btn small" type="button" id="pEjemplo">Llenar con un ejemplo</button><button class="btn small" type="button" id="pMiRefl">Usar mi reflexión del paisaje</button></div></div>' +
      '<div class="pub"><form class="form panel" id="pubForm" novalidate>' +
        campo('pTitulo', 'Título del modelo', 'Ej.: Taza de café con plato') +
        '<div class="two">' + campo('pAutoria', 'Autoría', 'Nombres o alias') + '<label class="f" for="pNivel">Nivel<select id="pNivel">' + NIVELES.map(function (n) { return '<option value="' + n.id + '"' + (n.id === S.nivel ? ' selected' : '') + '>' + esc(n.nombre) + '</option>'; }).join('') + '</select></label></div>' +
        campo('pObjetivo', 'Objetivo', 'Qué querías lograr con este modelo', '', true) +
        '<div class="two">' + campo('pTec', 'Tecnologías', 'Blender, Exportador glTF 2.0', 'Separadas por comas') + campo('pPart', 'Participantes', 'Ej.: 2 personas') + '</div>' +
        '<div class="two">' + campo('pDur', 'Duración', 'Ej.: 3 sesiones cortas') + campo('pCom', 'Comentario', 'Opcional', 'Lo que quieras contar') + '</div>' +
        campo('pDif', 'Dificultades', 'Qué te costó y cómo lo resolviste', '', true) +
        '<details class="ext"><summary>Qué hiciste en cada etapa (opcional)</summary><div class="form" style="margin-top:10px">' + ETAPAS.map(function (e) { return campo('pEt' + e.n, e.n + '. ' + e.nombre, 'Una o dos frases'); }).join('') + '</div></details>' +
        '<details class="ext"><summary>Reflexión breve</summary><div class="form" style="margin-top:10px">' + ETAPAS[4].reflexion.map(function (q, i) { return campo('pRef' + i, q, '', '', true); }).join('') + '</div></details>' +
        '<div class="two"><label class="f" for="pGlb">Archivo del modelo <small>.glb exportado desde Blender</small><input type="file" id="pGlb" accept=".glb,model/gltf-binary"></label>' +
        '<label class="f" for="pPortada">Imagen de portada <small>Opcional</small><input type="file" id="pPortada" accept="image/png,image/jpeg"></label></div>' +
      '</form>' +
      '<div class="card-sec"><div class="preview-box" id="pPreview"><div class="stage grid-floor" style="display:grid;place-items:center"><p class="muted" style="padding:20px;text-align:center">Carga tu archivo .glb para verlo aquí antes de enviarlo.</p></div></div>' +
        '<div id="pAnalisis"></div><p class="msg" id="pubMsg" role="status"></p>' +
        '<div class="chips"><button class="btn primary" type="button" id="pBajar">Descargar ficha</button><button class="btn" type="button" id="pCopiar">Copiar ficha</button></div>' +
        '<details class="ext"><summary>Ver la ficha en formato de datos</summary><pre class="json" id="fichaJson"></pre></details>' +
      '</div></div></section>';
  }

  var K = { i: 0, timer: null, raf: null, t0: 0, pausa: false, dur: 18000 };
  function vPantalla() {
    return '<section class="view"><div class="kiosk" id="kiosk"><div class="k-stage" id="kStage"></div><div class="k-side" id="kSide"></div></div>' +
      '<p class="muted">Modo pantalla para exhibir la biblioteca fuera del laboratorio. Cambia de modelo cada ' + (K.dur / 1000) + ' segundos.</p></section>';
  }
  function kioskPintar() {
    var m = MODELOS[K.i], url = urlModelo(m.id);
    $('#kStage').innerHTML = visor(m, { auto: true, ar: false });
    $('#kSide').innerHTML = '<p class="eyebrow" style="color:var(--stage-muted)">Biblioteca del Laboratorio 3D – Coworkflow</p><div class="chips"><span class="tag">' + esc(nivel(m.nivel).nombre) + '</span><span class="tag">' + (K.i + 1) + ' de ' + MODELOS.length + '</span></div>' +
      '<h2>' + esc(m.titulo) + '</h2><p class="muted">' + esc(m.autoria) + '</p><div class="qr">' + qrSvg(url) + '</div>' +
      '<p>Escanea el código con tu celular para ver este modelo en tu espacio con Realidad Aumentada.</p>' +
      '<div class="k-progress" aria-hidden="true"><i id="kBar"></i></div>' +
      '<div class="k-ctrl"><button class="btn small" type="button" data-k="prev">← Anterior</button><button class="btn small" type="button" data-k="pausa">' + (K.pausa ? 'Reanudar' : 'Pausar') + '</button><button class="btn small" type="button" data-k="next">Siguiente →</button><button class="btn small" type="button" data-k="full">Pantalla completa</button></div>';
    prepararVisores(); K.t0 = performance.now();
  }
  function kioskTick() {
    if (!$('#kiosk')) return;
    if (!K.pausa) {
      var p = (performance.now() - K.t0) / K.dur, bar = $('#kBar');
      if (bar) bar.style.width = Math.min(100, p * 100) + '%';
      if (p >= 1) { K.i = (K.i + 1) % MODELOS.length; kioskPintar(); }
    } else K.t0 = performance.now() - (K.t0p || 0);
    K.raf = requestAnimationFrame(kioskTick);
  }
  function kioskStop() { if (K.raf) cancelAnimationFrame(K.raf); K.raf = null; }

  /* ---------- enrutador ---------- */
  var NAV = { inicio: 'inicio', paisaje: 'paisaje', biblioteca: 'biblioteca', ranking: 'ranking', publicar: 'publicar', pantalla: 'pantalla' };
  function ruta() {
    var h = (location.hash || '').slice(1) || 'inicio', html, nav = h;
    kioskStop();
    if (h === 'inicio') html = vInicio();
    else if (h === 'paisaje') html = vPaisaje();
    else if (/^etapa-[1-5]$/.test(h)) { html = vEtapa(Number(h.slice(6))); nav = 'paisaje'; }
    else if (h === 'biblioteca') html = vBiblioteca();
    else if (h.indexOf('modelo-') === 0) { html = vModelo(h.slice(7)); nav = 'biblioteca'; }
    else if (h === 'ranking') html = vRanking();
    else if (h === 'publicar') html = vPublicar();
    else if (h === 'pantalla') html = vPantalla();
    else { html = vInicio(); nav = 'inicio'; }
    main.innerHTML = html;
    $$('.nav a').forEach(function (a) { if (a.getAttribute('href') === '#' + (NAV[nav] || 'inicio')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    window.scrollTo(0, 0);
    prepararVisores(); refrescarVotos();
    if (h === 'ranking') pintarRanking();
    if (h === 'publicar') actualizarFicha();
    if (h === 'pantalla') { kioskPintar(); K.raf = requestAnimationFrame(kioskTick); }
    var t = { inicio: 'Inicio', paisaje: 'Paisaje de aprendizaje', biblioteca: 'Biblioteca', ranking: 'Ranking', publicar: 'Publicar', pantalla: 'Modo pantalla' }[nav];
    document.title = 'Coworkflow 3D' + (t && nav !== 'inicio' ? ' · ' + t : '');
  }

  /* ---------- eventos ---------- */
  function guardarImagen(n, file) {
    if (!file || !/^image\//.test(file.type)) { toast('Elige un archivo de imagen'); return; }
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 1000, s = Math.min(1, max / Math.max(img.width, img.height)), cv = document.createElement('canvas');
        cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        var url = cv.toDataURL('image/jpeg', 0.82); S.ev[n] = url;
        if (!store.set('ev_' + n, url)) toast('La imagen se ve ahora, pero este navegador no pudo guardarla');
        else toast('Pantallazo guardado');
        ruta();
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('button, a'); if (!t) return;
    var h = (location.hash || '').slice(1);
    if (t.matches('[data-nivel]')) { S.nivel = t.getAttribute('data-nivel'); store.set('nivel', S.nivel); ruta(); return; }
    if (t.matches('[data-fn]')) { filtro.nivel = t.getAttribute('data-fn'); $$('[data-fn]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === t)); }); $('#lista').innerHTML = cardsHtml(); return; }
    if (t.matches('.star-btn')) { votar(t.parentNode.getAttribute('data-id'), Number(t.getAttribute('data-voto'))); return; }
    if (t.id === 'copiarUrl') { copiar($('#urlModelo').value, $('#urlModelo')); return; }
    if (t.id === 'btnInfo') { var box = $('#infoExtra'); box.hidden = !box.hidden; t.setAttribute('aria-expanded', String(!box.hidden)); return; }
    if (t.id === 'lograda') { var k = Number(h.slice(6)), p = prog(k); p.lograda = !p.lograda; guardarProg(); toast(p.lograda ? 'Etapa ' + k + ' lograda' : 'Etapa ' + k + ' desmarcada'); ruta(); return; }
    if (t.id === 'quitarEv') { var k2 = Number(h.slice(6)); S.ev[k2] = null; store.del('ev_' + k2); ruta(); return; }
    if (t.id === 'bajarRecorrido') {
      var datos = { nivel: nivel(S.nivel).nombre, fecha: new Date().toISOString().slice(0, 10), etapas: ETAPAS.map(function (e) { var p3 = prog(e.n); return { etapa: e.n, nombre: e.nombre, estado: ESTADO_TXT[estado(e.n)], criterios: e.criterios.map(function (c, i) { return { criterio: c, cumplido: !!p3.checks[i] }; }), nota: p3.nota || '', pantallazo: evid(e.n) || null }; }), reflexion: ETAPAS[4].reflexion.map(function (q, i) { return { pregunta: q, respuesta: S.refl[i] || '' }; }) };
      descargar('mi-recorrido-coworkflow.json', JSON.stringify(datos, null, 2)); return;
    }
    if (t.id === 'borrarRecorrido') {
      if (t.getAttribute('data-confirmar') !== '1') { t.setAttribute('data-confirmar', '1'); t.textContent = 'Confirmar: borrar todo'; t.classList.add('primary'); setTimeout(function () { if (t.isConnected) { t.removeAttribute('data-confirmar'); t.textContent = 'Borrar mi progreso'; t.classList.remove('primary'); } }, 5000); return; }
      S.prog = {}; S.refl = ['', '', '']; S.ev = {}; store.del('prog'); store.del('refl'); ETAPAS.forEach(function (e) { store.del('ev_' + e.n); }); toast('Progreso borrado'); ruta(); return;
    }
    if (t.id === 'pEjemplo') {
      var ej = { pTitulo: 'Maceta con relieve', pAutoria: 'Estudiante de ejemplo', pObjetivo: 'Practicar la extrusión de caras para crear un relieve.', pTec: 'Blender, Exportador glTF 2.0', pPart: '1 persona', pDur: '2 sesiones cortas', pDif: 'Mantener el grosor de la pared al extruir el borde.', pCom: 'Ejemplo para probar el formulario' };
      Object.keys(ej).forEach(function (k3) { $('#' + k3).value = ej[k3]; }); actualizarFicha(); toast('Ejemplo cargado. Falta adjuntar el .glb'); return;
    }
    if (t.id === 'pMiRefl') { [0, 1, 2].forEach(function (i) { $('#pRef' + i).value = S.refl[i] || ''; }); ETAPAS.forEach(function (e) { var n2 = prog(e.n).nota; if (n2) $('#pEt' + e.n).value = n2; }); actualizarFicha(); toast('Se copiaron tu reflexión y tus notas'); return; }
    if (t.id === 'pBajar' || t.id === 'pCopiar') {
      var o = actualizarFicha(), f = faltantes(o);
      if (f.length) { toast('Completa la ficha antes de ' + (t.id === 'pBajar' ? 'descargarla' : 'copiarla')); return; }
      var txt = JSON.stringify(o, null, 2);
      if (t.id === 'pBajar') descargar('ficha-' + o.id + '.json', txt); else copiar(txt, null);
      return;
    }
    if (t.matches('[data-k]')) {
      var a = t.getAttribute('data-k');
      if (a === 'next' || a === 'prev') { K.i = (K.i + (a === 'next' ? 1 : MODELOS.length - 1)) % MODELOS.length; kioskPintar(); }
      if (a === 'pausa') { K.pausa = !K.pausa; if (K.pausa) K.t0p = performance.now() - K.t0; t.textContent = K.pausa ? 'Reanudar' : 'Pausar'; }
      if (a === 'full') { var el = $('#kiosk'); try { var pr = el.requestFullscreen ? el.requestFullscreen() : null; if (pr && pr.catch) pr.catch(function () { toast('Este navegador no permite pantalla completa aquí'); }); } catch (e) { toast('Este navegador no permite pantalla completa aquí'); } }
    }
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target, h = (location.hash || '').slice(1);
    if (t.matches('[data-chk]')) { var k = Number(h.slice(6)), p = prog(k); p.checks[Number(t.getAttribute('data-chk'))] = t.checked; guardarProg(); var bar = $('.steps-bar a[aria-current]'); if (bar) bar.className = estado(k) === 'lograda' ? 'lograda' : estado(k) === 'curso' ? 'curso' : ''; return; }
    if (t.id === 'fileEv') { guardarImagen(Number(h.slice(6)), t.files[0]); return; }
    if (t.id === 'pGlb') {
      var f = t.files[0]; if (!f) return;
      var box = $('#pAnalisis');
      if (!/\.glb$/i.test(f.name)) { box.innerHTML = '<p class="msg err">El archivo debe tener extensión .glb. En Blender exporta con el formato glTF Binary.</p>'; return; }
      f.arrayBuffer().then(function (buf) {
        try { P.analisis = analizarGLB(buf); } catch (e) { P.analisis = null; box.innerHTML = '<p class="msg err">' + esc(e.message) + '</p>'; actualizarFicha(); return; }
        if (P.glbUrl) URL.revokeObjectURL(P.glbUrl);
        P.glbUrl = URL.createObjectURL(new Blob([buf], { type: 'model/gltf-binary' }));
        var a = P.analisis, m = { id: 'vista', titulo: f.name, medidas_cm: a.dims ? a.dims.map(function (v) { return Math.round(v * 1000) / 10; }) : null, triangulos: a.tri };
        $('#pPreview').innerHTML = visor(m, { src: P.glbUrl, readout: true });
        box.innerHTML = '<div class="panel card-sec"><b>Revisión del archivo</b><p class="mono" style="font-size:.85rem">' + (a.dims ? medidasTxt(m) + ' · ' : '') + nf(a.bytes / 1048576, 2) + ' MB</p>' +
          (a.avisos.length ? a.avisos.map(function (x) { return '<p class="msg err">' + esc(x) + '</p>'; }).join('') : '<p class="msg ok">Escala, apoyo en el suelo y peso dentro de lo esperado.</p>') + '</div>';
        prepararVisores(); actualizarFicha();
      });
      return;
    }
    if (t.id === 'pPortada') { var fp = t.files[0]; P.portadaTipo = fp && /jpe?g$/i.test(fp.name) ? 'jpg' : 'png'; actualizarFicha(); return; }
  });
  document.addEventListener('input', function (ev) {
    var t = ev.target, h = (location.hash || '').slice(1);
    if (t.id === 'buscar') { filtro.q = t.value; $('#lista').innerHTML = cardsHtml(); return; }
    if (t.matches('[data-refl]')) { S.refl[Number(t.getAttribute('data-refl'))] = t.value; store.set('refl', S.refl); return; }
    if (t.matches('[data-nota]')) { var k = Number(h.slice(6)); prog(k).nota = t.value; guardarProg(); return; }
    if (h === 'publicar' && t.closest('#pubForm')) actualizarFicha();
  });
  document.addEventListener('dragover', function (ev) { var d = ev.target.closest && ev.target.closest('#drop'); if (d) { ev.preventDefault(); d.classList.add('over'); } });
  document.addEventListener('dragleave', function (ev) { var d = ev.target.closest && ev.target.closest('#drop'); if (d) d.classList.remove('over'); });
  document.addEventListener('drop', function (ev) { var d = ev.target.closest && ev.target.closest('#drop'); if (d) { ev.preventDefault(); d.classList.remove('over'); guardarImagen(Number((location.hash || '').slice(7)), ev.dataTransfer.files[0]); } });

  /* Si el visor 3D no carga (sin internet), se muestran las portadas. */
  if (window.customElements) {
    var listo = false;
    customElements.whenDefined('model-viewer').then(function () { listo = true; document.body.classList.remove('sin-visor'); });
    setTimeout(function () { if (!listo) document.body.classList.add('sin-visor'); }, 8000);
  }
  $('#estadoVotos').textContent = modoVotosTxt();
  window.addEventListener('hashchange', ruta);
  ruta();
})();
