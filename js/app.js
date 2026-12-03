/* Mérida: dónde crecer — Reto Datlas.
   Datos en data/*.js (generados con preparar_datos.py). */
const R = window.RESULTADOS, N = window.NEGOCIOS, G = window.AGEBS, P = window.PERSONAS;
const INDS = ['Fitness y deporte', 'Servicios para mascotas', 'Servicios profesionales'];
const ABR = { 'Fitness y deporte': 'fit', 'Servicios para mascotas': 'mas', 'Servicios profesionales': 'pro' };
const CORTO = { 'Fitness y deporte': 'Fitness', 'Servicios para mascotas': 'Mascotas', 'Servicios profesionales': 'Serv. profesionales' };
const COL = { 'Fitness y deporte': '#2f6690', 'Servicios para mascotas': '#b5543c', 'Servicios profesionales': '#6b5b95' };
const SCOL = { Positivo: '#3f8a5b', Neutral: '#b3aa9b', Negativo: '#c2412d' };
const PCOL = { A: '#3f8a5b', B: '#d9a441', C: '#6b5b95', D: '#c2412d' };
const PERFILES = {
  A: ['Comercio de barrio consolidado', 52, 'Comercio minorista y negocios pequeños; estable. Centro, Este y Sur.'],
  B: ['Corredor de servicios especializados', 27, '2.3 veces más servicios profesionales que el promedio; negocios grandes. Norte.'],
  C: ['Enclave industrial y de mayoreo', 3, 'Solo 3% de los negocios pero 14% de los ingresos; casi sin mascotas.'],
  D: ['Periferia en expansión', 19, '+25% de negocios netos; más gimnasios y estéticas que el promedio. Oeste y Sur.'],
};
const ORDEN = ['Positivo', 'Neutral', 'Negativo'];
const fmt = n => n.toLocaleString('es-MX');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Cifras de los reportes de las etapas 2 y 3 (ENIGH 2024)
const FICHA = {
  'Fitness y deporte': { tam: 232, sam: 138, porNegocio: 385, prioridad: 2,
    lectura: 'Mercado grande ($232 M) y la oferta que más crece (+30%). Entrar donde aún hay hueco, Las Américas, y competir con instalaciones bien mantenidas.',
    cliente: 'Hogar de ingreso alto con jefe de 30 a 59 años. Los hogares con niños gastan más por los cursos deportivos (11% contra 6%).' },
  'Servicios para mascotas': { tam: 245, sam: 163, porNegocio: 1000, prioridad: 1,
    lectura: 'La mayor demanda y la menor oferta por cliente. Entrar en el norte de nivel alto (Montebello, Altabrisa, Benito Juárez Norte) con citas a tiempo y urgencias que contestan.',
    cliente: 'Hogar de ingreso medio-alto sin niños pequeños; más probable si la jefa del hogar es mujer. 1 de cada 7 hogares paga veterinario.' },
  'Servicios profesionales': { tam: 137, sam: 104, porNegocio: 91, prioridad: 3,
    lectura: 'Saturado en hogares y con menos negocios que en 2024. Su cliente son las empresas del corredor norte; diferenciarse por comunicación y seguimiento.',
    cliente: 'Personas que viven solas u hogares pequeños, de ingreso y escolaridad altos. Su mercado principal son las empresas del corredor norte.' },
};
const REC = {
  'Precio': 'Publicar precios y dar un presupuesto antes de cobrar; evitar cargos sorpresa.',
  'Atención y trato': 'Capacitar a recepción y al personal en trato al cliente y dar seguimiento a cada inconformidad.',
  'Profesionalismo': 'Explicar diagnósticos y procesos en lenguaje claro y mostrar certificaciones.',
  'Calidad del resultado': 'Revisar los casos con quejas y ofrecer garantía o corrección sin costo.',
  'Tiempo y espera': 'Dar citas con hora real, avisar demoras y comprometer tiempos de entrega por escrito.',
  'Instalaciones y limpieza': 'Programa de mantenimiento visible y limpieza constante de baños, vestidores y equipo.',
  'Comunicación y seguimiento': 'Responder WhatsApp y teléfono el mismo día y avisar avances sin que el cliente tenga que preguntar.',
};

/* ---------- Estado ---------- */
let sel = [...INDS], vista = 'decision', capaMapa = 'oportunidad', sentNube = 'Negativo', sentEj = 'Negativo', temaSel = null;
const activa = i => sel.includes(i);
const charts = {};
Chart.defaults.font.family = 'Inter, system-ui, sans-serif';
Chart.defaults.color = '#6b645a';
Chart.defaults.plugins.legend.labels.boxWidth = 12;
function hacer(id, cfg) { if (charts[id]) charts[id].destroy(); charts[id] = new Chart(document.getElementById(id), cfg); }

/* ===================== 00 TABLERO ===================== */
function matriz() {
  const pts = INDS.map(i => {
    const c = R.crecimiento.industrias[i];
    return { i, x: R.zonas_ref[i], y: +((c.n2026 / c.n2024 - 1) * 100).toFixed(1), r: Math.sqrt(FICHA[i].tam) * 2.6 };
  });
  hacer('g-matriz', {
    type: 'bubble',
    data: { datasets: pts.map(p => ({ label: p.i, data: [p], backgroundColor: COL[p.i] + (activa(p.i) ? 'cc' : '22'), borderColor: COL[p.i], borderWidth: 2 })) },
    options: { maintainAspectRatio: false, layout: { padding: 20 },
      plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: c => {
        const p = c.raw; return [`${p.i}`, `${fmt(p.x)} hogares objetivo por negocio`, `Oferta 2024-2026: ${p.y > 0 ? '+' : ''}${p.y}%`, `Gasto de hogares: $${FICHA[p.i].tam} M al año`]; } } } },
      scales: { x: { min: 0, max: 420, title: { display: true, text: 'Hogares A/B y C+ por negocio (más = menos competencia)' } },
        y: { min: -15, max: 40, title: { display: true, text: 'Cambio en el número de negocios, %' } } } },
  });
}

function podio() {
  document.getElementById('podio').innerHTML = [...INDS].sort((a, b) => FICHA[a].prioridad - FICHA[b].prioridad).map(i =>
    `<li class="${activa(i) ? '' : 'fuera'}" style="--c:${COL[i]}"><span class="num">${FICHA[i].prioridad}</span><div><h4>${i}</h4><p>${FICHA[i].lectura}</p></div></li>`).join('');
}

function comparativa() {
  const S = R.sentimiento.industrias, pct = (i, s) => Math.round(100 * S[i][s] / ORDEN.reduce((a, k) => a + S[i][k], 0));
  const filas = [
    ['Negocios en Mérida (2026)', i => R.crecimiento.industrias[i].n2026, v => fmt(v), null],
    ['Cambio de negocios 2024-2026', i => (R.crecimiento.industrias[i].n2026 / R.crecimiento.industrias[i].n2024 - 1) * 100, v => `${v > 0 ? '+' : ''}${v.toFixed(1)}%`, null],
    ['Gasto anual de los hogares', i => FICHA[i].tam, v => `$${v} M`, 'max'],
    ['Gasto de hogares por negocio', i => FICHA[i].porNegocio, v => (v >= 1000 ? '$1.0 millón' : `$${v} mil`), 'max'],
    ['Hogares objetivo por negocio', i => R.zonas_ref[i], v => fmt(v), 'max'],
    ['Concentración (HHI)', i => R.concentracion.industrias[i].hhi, v => fmt(v), null],
    ['Reseñas positivas', i => pct(i, 'Positivo'), v => `${v}%`, null],
    ['Reseñas negativas (clientes insatisfechos)', i => pct(i, 'Negativo'), v => `${v}%`, 'max'],
  ];
  document.getElementById('comparativa').innerHTML =
    `<tr><th></th>${INDS.map(i => `<th class="${activa(i) ? '' : 'fuera'}"><i class="punto ${ABR[i]}"></i>${CORTO[i]}</th>`).join('')}</tr>` +
    filas.map(([t, f, form, regla]) => {
      const vals = INDS.map(f), mejor = regla ? Math.max(...vals.filter((_, k) => activa(INDS[k]))) : null;
      return `<tr><td>${t}</td>${INDS.map((i, k) => `<td class="${activa(i) ? '' : 'fuera'} ${regla && activa(i) && vals[k] === mejor && sel.length > 1 ? 'mejor' : ''}">${form(vals[k])}</td>`).join('')}</tr>`;
    }).join('');
}

/* ===================== 01 TERRITORIO ===================== */
function grafZonas() {
  const zonas = ['Norte', 'Este', 'Centro', 'Oeste', 'Sur'];
  hacer('g-zonas', {
    type: 'bar',
    data: { labels: zonas, datasets: sel.map(i => ({ label: CORTO[i], data: zonas.map(z => R.por_zona[i][z]), backgroundColor: COL[i], borderRadius: 6 })) },
    options: { maintainAspectRatio: false, plugins: { tooltip: { callbacks: { label: c => `${c.dataset.label}: ${fmt(c.raw)} negocios` } } },
      scales: { x: { grid: { display: false } }, y: { title: { display: true, text: 'Negocios' } } } },
  });
}

function anatomia() {
  document.getElementById('anatomia').innerHTML = Object.entries(PERFILES).map(([k, v]) =>
    `<div style="width:${v[1]}%;background:${PCOL[k]}" title="Perfil ${k}: ${v[1]}%">${v[1] >= 8 ? k + ' · ' + v[1] + '%' : k}</div>`).join('');
  document.getElementById('perfiles-lista').innerHTML = Object.entries(PERFILES).map(([k, v]) =>
    `<div class="pf"><i style="background:${PCOL[k]}">${k}</i><div><b>${v[0]}</b><span>${v[2]}</span></div></div>`).join('');
}

/* ===================== 02 ATRACTIVIDAD ===================== */
function grafTam() {
  hacer('g-tam', {
    type: 'bar',
    data: { labels: sel.map(i => CORTO[i]), datasets: [
      { label: 'Cliente ideal', data: sel.map(i => FICHA[i].sam), backgroundColor: sel.map(i => COL[i]), borderRadius: 6 },
      { label: 'Resto de los hogares', data: sel.map(i => FICHA[i].tam - FICHA[i].sam), backgroundColor: sel.map(i => COL[i] + '44'), borderRadius: 6 }] },
    options: { maintainAspectRatio: false, plugins: { tooltip: { callbacks: { label: c => `${c.dataset.label}: $${c.raw} M`, footer: it => `Total: $${FICHA[sel[it[0].dataIndex]].tam} M al año` } } },
      scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, title: { display: true, text: 'Millones de pesos al año' } } } },
  });
}

function grafRanking() {
  const r = R.ranking;
  hacer('g-ranking', {
    type: 'bar',
    data: { labels: r.map(x => x.industria), datasets: [{ data: r.map(x => x.score), borderRadius: 4,
      backgroundColor: r.map(x => (x.foco ? (activa(x.industria) ? COL[x.industria] : COL[x.industria] + '44') : '#d8d0c2')) }] },
    options: { indexAxis: 'y', maintainAspectRatio: false, plugins: { legend: { display: false },
      tooltip: { callbacks: { label: c => { const x = r[c.dataIndex]; return [`Puntaje: ${x.score}`, `Negocios: ${fmt(x.negocios)}`, `Nuevos en 24 meses: ${Math.round(x.tasa_reciente * 100)}%`]; } } } },
      scales: { x: { max: 100 }, y: { grid: { display: false } } } },
  });
}

function grafCrec() {
  const subs = R.crecimiento.subcategorias.filter(s => activa(s.industria))
    .map(s => ({ ...s, cambio: s.n2024 ? (s.n2026 / s.n2024 - 1) * 100 : 100 })).sort((a, b) => b.cambio - a.cambio).slice(0, 14);
  const et = s => (s.subcategoria.length > 40 ? s.subcategoria.slice(0, 38) + '…' : s.subcategoria);
  hacer('g-crec', {
    type: 'bar',
    data: { labels: subs.map(et), datasets: [{ data: subs.map(s => +s.cambio.toFixed(1)), borderRadius: 4, backgroundColor: subs.map(s => (s.cambio >= 0 ? COL[s.industria] : '#c2412d88')) }] },
    options: { indexAxis: 'y', maintainAspectRatio: false, plugins: { legend: { display: false },
      tooltip: { callbacks: { title: it => subs[it[0].dataIndex].subcategoria, label: c => { const s = subs[c.dataIndex]; return [`${s.cambio > 0 ? '+' : ''}${s.cambio.toFixed(1)}%`, `${s.n2024} → ${s.n2026} negocios`]; } } } },
      scales: { x: { title: { display: true, text: '% de cambio' } }, y: { grid: { display: false }, ticks: { font: { size: 11 } } } } },
  });
}

function clienteIdeal() {
  document.getElementById('cliente-ideal').innerHTML = '<p class="nota">En las tres industrias el cliente es un hogar de ingreso y escolaridad altos: el 20% más rico tiene de 4 a 9 veces más probabilidad de gastar en ellas. En Mérida hay unos 92 mil hogares así, la mayoría en el norte.</p>' +
    sel.map(i => `<div class="ideal" style="--c:${COL[i]}"><h4>${i}</h4><p>${FICHA[i].cliente}</p></div>`).join('');
}

/* ===================== 03 COMPETENCIA ===================== */
function grafHhi() {
  const subs = R.concentracion.subcategorias.filter(s => activa(s.industria)).sort((a, b) => b.hhi - a.hhi);
  document.getElementById('g-hhi').parentElement.style.height = (90 + 26 * subs.length) + 'px';
  const umbral = { id: 'umbral', afterDatasetsDraw(ch) {
    const x = ch.scales.x.getPixelForValue(1500); if (x < ch.chartArea.left || x > ch.chartArea.right) return;
    const ctx = ch.ctx; ctx.save(); ctx.strokeStyle = '#b5543c'; ctx.setLineDash([5, 4]); ctx.beginPath();
    ctx.moveTo(x, ch.chartArea.top); ctx.lineTo(x, ch.chartArea.bottom); ctx.stroke();
    ctx.fillStyle = '#b5543c'; ctx.font = '11px Inter'; ctx.fillText('1,500', x + 4, ch.chartArea.top + 10); ctx.restore(); } };
  const et = s => (s.subcategoria.length > 44 ? s.subcategoria.slice(0, 42) + '…' : s.subcategoria);
  hacer('g-hhi', {
    type: 'bar', plugins: [umbral],
    data: { labels: subs.map(et), datasets: [{ data: subs.map(s => s.hhi), borderRadius: 4, backgroundColor: subs.map(s => COL[s.industria]) }] },
    options: { indexAxis: 'y', maintainAspectRatio: false, plugins: { legend: { display: false },
      tooltip: { callbacks: { title: it => subs[it[0].dataIndex].subcategoria, label: c => { const s = subs[c.dataIndex]; return [`HHI: ${fmt(s.hhi)}`, `${s.negocios} negocios de ${s.empresas} empresas`, `4 más grandes: ${Math.round(s.cr4 * 100)}%`, `Más grande: ${s.lider} (${Math.round(s.lider_part * 100)}%)`]; } } } },
      scales: { x: { max: Math.max(2000, ...subs.map(s => s.hhi)) * 1.05 }, y: { grid: { display: false }, ticks: { font: { size: 11 } } } } },
  });
}

function topZonas(i, est, n) {
  // Recomendadas: de mayor a menor índice. Saturadas: las que tienen más negocios primero (como en el reporte de la Etapa 3)
  const t = ABR[i], vistas = new Set(), out = [];
  const orden = est === 'recomendada' ? (a, b) => b.properties[t + '_idx'] - a.properties[t + '_idx'] : (a, b) => b.properties[t + '_neg'] - a.properties[t + '_neg'];
  for (const f of G.features.filter(f => f.properties[t + '_est'] === est).sort(orden)) {
    const c = f.properties.colonia || f.properties.clave, p = f.properties;
    // como en la Guía de la Etapa 3: no repetir colonia ni elegir una zona a menos de 1.5 km de otra ya elegida
    const lejos = out.every(o => km(p.lat, p.lon, o.properties.lat, o.properties.lon) > 1.5);
    if (!vistas.has(c) && lejos) { vistas.add(c); out.push(f); } if (out.length === n) break;
  }
  return out;
}

function dondeEntrar() {
  document.getElementById('donde-entrar').innerHTML = sel.map(i => {
    const t = ABR[i], top = topZonas(i, 'recomendada', 5), max = top.length ? top[0].properties[t + '_idx'] : 1;
    return `<div class="zona-ind" style="--c:${COL[i]}"><h4><i class="punto ${t}"></i>${i}</h4>` +
      top.map(f => `<div class="zona-fila"><span>${esc(f.properties.colonia || f.properties.clave)}</span><div class="barra-z"><i style="width:${100 * f.properties[t + '_idx'] / max}%"></i></div><b>${f.properties[t + '_idx']}x</b></div>`).join('') +
      `<div class="zona-sat">Saturadas: ${topZonas(i, 'saturada', 5).map(f => esc(f.properties.colonia || f.properties.clave)).join(', ')}</div></div>`;
  }).join('');
}

/* ===================== 04 VOZ DEL CLIENTE ===================== */
function cifrasVoz() {
  const S = R.sentimiento.industrias, suma = k => sel.reduce((a, i) => a + S[i][k], 0), tot = ORDEN.reduce((a, k) => a + suma(k), 0);
  document.getElementById('cifras-voz').innerHTML =
    `<div><b>${fmt(tot)}</b><span>reseñas de Google Maps con texto</span></div>` +
    `<div><b style="color:${SCOL.Positivo}">${Math.round(100 * suma('Positivo') / tot)}%</b><span>hablan bien del negocio</span></div>` +
    `<div><b style="color:${SCOL.Negativo}">${Math.round(100 * suma('Negativo') / tot)}%</b><span>son quejas</span></div>` +
    `<div><b>89.9%</b><span>de coincidencia del modelo con las estrellas del cliente</span></div>`;
}

function colorQueja(p) { // verde (pocas quejas) → amarillo → rojo (muchas)
  const t = Math.min(p / 60, 1);
  const a = [63, 138, 91], b = [217, 164, 65], c = [194, 65, 45];
  const mix = (x, y, u) => x.map((v, k) => Math.round(v + (y[k] - v) * u));
  const rgb = t < 0.5 ? mix(a, b, t / 0.5) : mix(b, c, (t - 0.5) / 0.5);
  return `rgb(${rgb.join(',')})`;
}

const POCAS = 30;
function semaforo() {
  const A = R.sentimiento.aspectos, temas = A[INDS[0]].map(a => a.aspecto);
  const celda = (i, tema) => {
    const a = A[i].find(x => x.aspecto === tema);
    if (a.menciones < 15) return `<td class="vacia">muy pocas reseñas</td>`;
    const p = Math.round(100 * a.negativas / a.menciones);
    const s = temaSel && temaSel[0] === i && temaSel[1] === tema ? 'sel' : '';
    // Con menos de POCAS reseñas el porcentaje es frágil: la celda se ve tenue y rayada para que no pese igual que las demás
    if (a.menciones < POCAS) return `<td class="celda pocas ${s}" data-i="${i}" data-t="${tema}" style="--fondo:${colorQueja(p)}" title="Solo ${a.menciones} reseñas: tómalo con cuidado">${p}%<small>${a.menciones} reseñas · pocos datos</small></td>`;
    return `<td class="celda ${s}" data-i="${i}" data-t="${tema}" style="background:${colorQueja(p)};color:#fff">${p}%<small>${a.menciones} reseñas</small></td>`;
  };
  document.getElementById('semaforo').innerHTML = `<tr><th>Tema</th>${sel.map(i => `<th><i class="punto ${ABR[i]}"></i>${CORTO[i]}</th>`).join('')}</tr>` +
    temas.map(t => `<tr><td>${t}</td>${sel.map(i => celda(i, t)).join('')}</tr>`).join('');
  document.querySelectorAll('#semaforo .celda').forEach(c => c.addEventListener('click', () => { temaSel = [c.dataset.i, c.dataset.t]; semaforo(); }));
  if (!temaSel || !activa(temaSel[0])) {
    let mejor = null; sel.forEach(i => A[i].forEach(a => { if (a.menciones >= 30) { const p = a.negativas / a.menciones; if (!mejor || p > mejor[2]) mejor = [i, a.aspecto, p]; } }));
    if (mejor) { temaSel = [mejor[0], mejor[1]]; return semaforo(); }
  }
  detalleTema();
}

function detalleTema() {
  const el = document.getElementById('detalle-tema');
  if (!temaSel) { el.innerHTML = ''; return; }
  const [i, t] = temaSel, a = R.sentimiento.aspectos[i].find(x => x.aspecto === t), ev = R.sentimiento.evidencia[i][t] || {};
  const lista = (arr, color) => (arr && arr.length ? arr.map(x => `<blockquote style="--q:${color}">${esc(x)}</blockquote>`).join('') : '<p class="nota">Sin ejemplos claros.</p>');
  el.innerHTML = `<div class="det"><h4>${t} · ${i}</h4>
    <p class="nota">${a.menciones} reseñas lo mencionan; ${Math.round(100 * a.negativas / a.menciones)}% son quejas y ${a.menciones - a.negativas} no.</p>
    ${a.menciones < POCAS ? `<p class="aviso-pocas"><b>Pocos datos:</b> este porcentaje sale de solo ${a.menciones} reseñas (${a.negativas} quejas). Con tan pocos casos, 3 o 4 reseñas más o menos lo pueden mover más de 10 puntos; tómalo como una señal, no como una conclusión.</p>` : ''}
    <div class="rec"><b>Qué haría un negocio nuevo:</b> ${REC[t]}</div>
    <div class="dos-col"><div><h5 style="color:${SCOL.Negativo}">Lo que reclaman</h5>${lista(ev.Negativo, SCOL.Negativo)}</div>
    <div><h5 style="color:${SCOL.Positivo}">Lo que elogian</h5>${lista(ev.Positivo, SCOL.Positivo)}</div></div></div>`;
}

function grafSent() {
  const S = R.sentimiento.industrias, pct = (i, s) => +(100 * S[i][s] / ORDEN.reduce((a, k) => a + S[i][k], 0)).toFixed(1);
  hacer('g-sent', {
    type: 'bar',
    data: { labels: sel.map(i => CORTO[i]), datasets: ORDEN.map(s => ({ label: { Positivo: 'Elogios', Neutral: 'Neutral', Negativo: 'Quejas' }[s], data: sel.map(i => pct(i, s)), backgroundColor: SCOL[s] })) },
    options: { indexAxis: 'y', maintainAspectRatio: false, plugins: { tooltip: { callbacks: { label: c => `${c.dataset.label}: ${c.raw}%` } } },
      scales: { x: { stacked: true, max: 100, title: { display: true, text: '% de reseñas' } }, y: { stacked: true, grid: { display: false } } } },
  });
}

function nube() {
  const cuenta = {};
  sel.forEach(i => R.sentimiento.palabras[i][sentNube].forEach(([w, n]) => { cuenta[w] = (cuenta[w] || 0) + n; }));
  const lista = Object.entries(cuenta).sort((a, b) => b[1] - a[1]).slice(0, 80);
  if (!lista.length) return;
  const max = lista[0][1];
  const tonos = { Negativo: ['#7a2416', '#a8331f', '#c2412d', '#d9705c'], Positivo: ['#1f4d33', '#2f6b47', '#3f8a5b', '#6aa883'], Neutral: ['#4a443c', '#6b645a', '#8d8578', '#a99f90'] }[sentNube];
  WordCloud(document.getElementById('nube'), { list: lista, fontFamily: 'Fraunces, Georgia, serif', weightFactor: n => 13 + 62 * Math.sqrt(n / max),
    color: () => tonos[Math.floor(Math.random() * tonos.length)], rotateRatio: 0, backgroundColor: '#fffdf9', gridSize: 7, shuffle: false });
}

// Las reseñas se barajan una vez al cargar la página; al mostrarlas se intercalan por industria (fitness, mascotas, profesionales…)
// para que el mosaico tenga las tres desde el inicio y no solo las primeras del archivo
const barajar = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Todas las reseñas (data/resenas.js): [industria, sentimiento, negocio, estrellas, texto]
const RS = window.RESENAS;
const sinAcento = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const RES_TODAS = RS.filas.map(f => ({ industria: RS.industrias[f[0]], sentimiento: RS.sentimientos[f[1]], negocio: f[2], estrellas: f[3], texto: f[4], plano: sinAcento(f[4]) }));
const EJ_GRUPOS = Object.fromEntries(INDS.map(i => [i, barajar(RES_TODAS.filter(e => e.industria === i))]));
const POR_PAG = 30;
let pagEj = 0, ultimaBusqueda = '';
// Resalta la búsqueda aunque el texto lleve acentos ("cobro" marca "cobró")
const VARIANTES = { a: 'aáàä', e: 'eéèë', i: 'iíìï', o: 'oóòö', u: 'uúùü', n: 'nñ' };
const regexBusqueda = q => new RegExp([...q].map(c => VARIANTES[c] ? `[${VARIANTES[c]}]` : c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join(''), 'gi');
function ejemplos() {
  const q = sinAcento(document.getElementById('buscar').value.trim());
  if (q !== ultimaBusqueda) { pagEj = 0; ultimaBusqueda = q; }
  const grupos = sel.map(i => EJ_GRUPOS[i].filter(e => e.sentimiento === sentEj && (!q || e.plano.includes(q))));
  const lista = []; for (let k = 0; grupos.some(g => k < g.length); k++) grupos.forEach(g => { if (k < g.length) lista.push(g[k]); });
  const paginas = Math.max(1, Math.ceil(lista.length / POR_PAG));
  pagEj = Math.min(pagEj, paginas - 1);
  const re = q ? regexBusqueda(q) : null;
  const marcar = t => (re ? esc(t).replace(re, m => `<mark>${m}</mark>`) : esc(t));
  const estrellas = n => (n ? ` · ${'★'.repeat(n)}${'☆'.repeat(5 - n)}` : '');
  const caja = document.getElementById('ejemplos');
  caja.innerHTML = lista.length
    ? lista.slice(pagEj * POR_PAG, (pagEj + 1) * POR_PAG).map(e => `<div class="resena"><div class="meta"><i class="punto ${ABR[e.industria]}"></i>${CORTO[e.industria]}${e.negocio ? ' · ' + esc(e.negocio) : ''}${estrellas(e.estrellas)}</div>${marcar(e.texto)}</div>`).join('')
    : '<p class="nota">No hay reseñas con esa palabra en esta selección.</p>';
  caja.scrollTop = 0;
  const tipo = { Negativo: 'quejas', Neutral: 'reseñas neutras', Positivo: 'elogios' }[sentEj];
  document.getElementById('ej-conteo').textContent = lista.length
    ? `${fmt(lista.length)} ${tipo}${q ? ' con “' + document.getElementById('buscar').value.trim() + '”' : ''} · mostrando ${fmt(pagEj * POR_PAG + 1)}–${fmt(Math.min(lista.length, (pagEj + 1) * POR_PAG))}`
    : '';
  document.getElementById('ej-pag').hidden = paginas < 2;
  document.getElementById('ej-ant').disabled = pagEj === 0;
  document.getElementById('ej-sig').disabled = pagEj >= paginas - 1;
  document.getElementById('ej-num').textContent = `Página ${pagEj + 1} de ${fmt(paginas)}`;
}

/* ===================== 05 ÍNDICE DE POTENCIAL ===================== */
const PT = R.potencial, FACT = ['competencia', 'demanda', 'crecimiento', 'nivel'];
const FNOM = { competencia: 'Poca competencia', demanda: 'Demanda', crecimiento: 'Crecimiento', nivel: 'Nivel socioeconómico' };
const FCORTO = { competencia: 'Compet.', demanda: 'Demanda', crecimiento: 'Crecim.', nivel: 'Nivel' };
const FDESC = { competencia: 'hogares A/B y C+ por negocio de la industria a 1.5 km', demanda: 'hogares A/B y C+ a 1.5 km',
  crecimiento: 'cambio de la actividad comercial alrededor, 2024 a 2026', nivel: '% de hogares A/B y C+ alrededor' };
const IP_COL = [[80, '#1f5f3f', '80 a 100'], [65, '#4f9a6b', '65 a 79'], [50, '#a9cf9e', '50 a 64'], [35, '#f0d58c', '35 a 49'], [0, '#e8a77f', 'Menos de 35']];
const colorIP = v => (v == null ? '#f1ede6' : IP_COL.find(([c]) => v >= c)[1]);
let mapaIP, capaIP;

function cifrasPotencial() {
  const i = indMapa(), d = PT.industrias[i];
  document.getElementById('cifras-potencial').innerHTML =
    `<div><b>${d.mejores[0].ip}</b><span>puntaje de la mejor zona: ${esc(d.mejores[0].colonia)}</span></div>` +
    `<div><b>${Math.round(d.e3.recomendadas)} vs ${Math.round(d.e3.saturadas)}</b><span>puntaje promedio de las zonas recomendadas frente a las saturadas de la Etapa 3</span></div>` +
    `<div><b>${d.estable_top50} de 50</b><span>mejores AGEB se mantienen si los cuatro factores pesan igual</span></div>` +
    `<div><b>${G.features.filter(f => f.properties[ABR[i] + '_ip'] >= 80).length}</b><span>AGEB con 80 puntos o más</span></div>`;
  document.getElementById('ip-industria').innerHTML = `<i class="punto ${ABR[i]}"></i>${i}` +
    (sel.length > 1 ? ' <small>(deja una sola industria activa en el menú para cambiarla)</small>' : '');
}

function pesosPotencial() {
  document.getElementById('pesos-potencial').innerHTML = FACT.map(k =>
    `<div class="peso"><b>${Math.round(PT.pesos[k] * 100)}%</b><span><strong>${FNOM[k]}</strong>${FDESC[k]}</span></div>`).join('');
}

function popupIP(p) {
  const t = ABR[indMapa()], v = p[t + '_ip'];
  if (v == null) return `<b>${esc(p.colonia || 'AGEB ' + p.clave)}</b><br>Menos de 100 viviendas: no se calcula el índice.`;
  return `<b>${esc(p.colonia || 'AGEB ' + p.clave)}</b> · nivel ${p.nse}<br><span class="ip-grande">${v}</span> de 100 para ${indMapa()}` +
    `<div class="ip-fac">${FACT.map((k, j) => `<div><span>${FNOM[k]}</span><i><em style="width:${p[t + '_ipf'][j]}%"></em></i><b>${p[t + '_ipf'][j]}</b></div>`).join('')}</div>` +
    `<small>${p[t + '_neg']} negocios de la industria a 1.5 km · ${fmt(p[t + '_hog'])} hogares A/B y C+</small>`;
}

function mapaPotencial() {
  if (!mapaIP) {
    mapaIP = L.map('mapa-ip', { scrollWheelZoom: false }).setView([21.0, -89.62], 11.5);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Mapa base &copy; Esri, HERE, Garmin, &copy; OpenStreetMap', maxZoom: 16 }).addTo(mapaIP);
    capaIP = L.geoJSON(G, { onEachFeature: (f, l) => l.bindPopup(() => popupIP(f.properties), { maxWidth: 320, minWidth: 260 }) }).addTo(mapaIP);
    setTimeout(() => { mapaIP.invalidateSize(); mapaIP.fitBounds(capaIP.getBounds(), { paddingBottomRight: [280, 0] }); }, 60);
  } else mapaIP.invalidateSize();
  capaIP.setStyle(f => ({ weight: 0.6, color: '#fffdf9', fillOpacity: 0.8, fillColor: colorIP(f.properties[ABR[indMapa()] + '_ip']) }));
  document.getElementById('leyenda-ip').innerHTML = IP_COL.map(([, c, t]) => `<div class="fila"><span class="caja-l" style="background:${c}"></span>${t}</div>`).join('') +
    `<div class="fila"><span class="caja-l" style="background:#f1ede6"></span>Menos de 100 viviendas</div>`;
}

function mejoresPotencial() {
  const i = indMapa(), d = PT.industrias[i];
  const el = document.getElementById('mejores-potencial');
  el.innerHTML = `<p class="nota">Las 8 mejores colonias para ${i}. ★ = también es zona recomendada en la Etapa 3. Da clic para verla en el mapa.</p>` +
    d.mejores.map((m, n) => `<div class="mejor" data-clave="${m.clave}"><div class="m-cab"><b>${n + 1}. ${esc(m.colonia)}${m.e3 === 'recomendada' ? ' ★' : ''}</b><span class="ip-chip">${m.ip}</span></div>` +
      `<div class="m-fac">${FACT.map(k => `<span title="${FNOM[k]}: ${m.factores[k]} de 100"><b>${m.factores[k]}</b><i style="height:${Math.max(2, m.factores[k] * 0.22)}px"></i><small>${FCORTO[k]}</small></span>`).join('')}</div>` +
      `<small>Nivel ${m.nse} · ${m.negocios} negocios de la industria a 1.5 km</small></div>`).join('');
  el.querySelectorAll('.mejor').forEach(x => x.addEventListener('click', () => capaIP.eachLayer(l => {
    if (l.feature.properties.clave === x.dataset.clave) { mapaIP.fitBounds(l.getBounds(), { maxZoom: 14 }); l.openPopup(); } })));
}

function validacionPotencial() {
  const filas = [
    ['Mejores 50 AGEB que se mantienen con pesos iguales', d => `${d.estable_top50} de 50`],
    ['Puntaje promedio: zonas recomendadas en la Etapa 3', d => Math.round(d.e3.recomendadas)],
    ['Puntaje promedio: resto de la ciudad', d => Math.round(d.e3.resto)],
    ['Puntaje promedio: zonas saturadas en la Etapa 3', d => Math.round(d.e3.saturadas)],
    ['Negocios de 2024 que seguían abiertos en 2026', d => Math.round(d.supervivencia.total * 100) + '%'],
    ['…en el 20% de ubicaciones con puntaje más bajo', d => Math.round(d.supervivencia.quintiles[0] * 100) + '%'],
    ['…en el 20% de ubicaciones con puntaje más alto', d => Math.round(d.supervivencia.quintiles[4] * 100) + '%'],
  ];
  document.getElementById('tabla-validacion').innerHTML =
    `<tr><th></th>${sel.map(i => `<th><i class="punto ${ABR[i]}"></i>${CORTO[i]}</th>`).join('')}</tr>` +
    filas.map(([t, f]) => `<tr><td>${t}</td>${sel.map(i => `<td>${f(PT.industrias[i])}</td>`).join('')}</tr>`).join('');
}

/* ===================== MAPA 3D (deck.gl + MapLibre, se cargan al abrir la vista) ===================== */
const CB = window.CAMBIOS;
const LIBS_3D = ['https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.min.js', 'https://unpkg.com/deck.gl@9.0.38/dist.min.js'];
let m3Etiquetas, m3Anio = 2026, m3Play = null;
let m3Ind = 'Servicios para mascotas', m3Modo = 'zonas', m3Alt = 'negocios', m3Ver = { aparecio: true, desaparecio: true }, mapa3d, capa3d, libs3d;
const cargarScript = u => new Promise((ok, mal) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = mal; document.head.appendChild(s); });
function cargarLibs3d() {
  if (!libs3d) {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.min.css'; document.head.appendChild(css);
    libs3d = LIBS_3D.reduce((p, u) => p.then(() => cargarScript(u)), Promise.resolve());
  }
  return libs3d;
}
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// Cada industria se pinta con su propio color (el mismo del resto de la página): de arena clara a su tono más oscuro
const RAMPAS_HEX = {
  fit: ['#e9e3d6', '#bccfdc', '#7ea3c2', '#2f6690', '#173550'],
  mas: ['#e9e3d6', '#eac4b0', '#d68b6c', '#b5543c', '#62281b'],
  pro: ['#e9e3d6', '#d2cae0', '#a092c2', '#6b5b95', '#352a52'],
};
const RAMPAS = Object.fromEntries(Object.entries(RAMPAS_HEX).map(([k, v]) => [k, v.map(hexRgb)]));
const C_SUMO = [224, 165, 38], C_PERDIO = [43, 39, 36];
function colorEscala(t) {
  const R = RAMPAS[ABR[m3Ind]];
  if (t == null || isNaN(t)) return [225, 220, 210, 120];
  const x = Math.max(0, Math.min(1, t)) * (R.length - 1), i = Math.min(Math.floor(x), R.length - 2), f = x - i;
  return R[i].map((c, k) => Math.round(c + (R[i + 1][k] - c) * f)).concat(245);
}
const gradienteCSS = () => `linear-gradient(90deg, ${RAMPAS_HEX[ABR[m3Ind]].join(', ')})`;
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Vuela a una AGEB (desde el top 5)
function irAgeb(k) {
  const c = CEN[k]; if (!c || !mapa3d) return;
  mapa3d.flyTo({ center: [c.lon, c.lat], zoom: 12.9, pitch: 55, bearing: mapa3d.getBearing(), duration: sinMovimiento ? 0 : 1600 });
}
// Cada AGEB se encoge un poco hacia su centro para que entre bloque y bloque se vean las calles del mapa base
function encoger(f, k = 0.82) {
  const g = f.geometry, anillos = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  const todos = anillos.flatMap(p => p[0]), cx = todos.reduce((a, c) => a + c[0], 0) / todos.length, cy = todos.reduce((a, c) => a + c[1], 0) / todos.length;
  const nuevo = anillos.map(p => p.map(r => r.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k])));
  return { ...f, geometry: { type: 'MultiPolygon', coordinates: nuevo } };
}
let G_ENC = null, AGEB_CB = null, m3CB = null;
const RAMPA_SUMA_HEX = ['#d4e8d2', '#93c79c', '#4f9d68', '#2b7346', '#16452a'], RAMPA_RESTA_HEX = ['#f2d7cc', '#e3a189', '#cc6b4f', '#a3402b', '#5c1f12'];
const RAMPA_SUMA = RAMPA_SUMA_HEX.map(hexRgb), RAMPA_RESTA = RAMPA_RESTA_HEX.map(hexRgb);
function colorRampa(R, t) {
  const x = Math.max(0, Math.min(1, t)) * (R.length - 1), i = Math.min(Math.floor(x), R.length - 2), f = x - i;
  return R[i].map((c, k) => Math.round(c + (R[i + 1][k] - c) * f)).concat(245);
}
// AGEB de cada negocio (punto en polígono, una sola vez) para contar cuántos había en cada AGEB en cada año
G.features.forEach((f, k) => { f.properties._k = k; });
let AGEB_NEG = null, AGEB_IDOS = null;
function agebDe(filas) {
  const pol = G.features.map(f => { const r = f.geometry.type === 'Polygon' ? [f.geometry.coordinates[0]] : f.geometry.coordinates.map(p => p[0]);
    const xs = r.flat().map(c => c[0]), ys = r.flat().map(c => c[1]); return { r, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; });
  const dentro = (x, y, a) => { let d = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) { const [xi, yi] = a[i], [xj, yj] = a[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d; } return d; };
  return filas.map(f => pol.findIndex(q => f[1] >= q.x0 && f[1] <= q.x1 && f[0] >= q.y0 && f[0] <= q.y1 && q.r.some(a => dentro(f[1], f[0], a))));
}
// Negocios por AGEB en cada año: los del DENUE 2026 desde su año de registro, y los que estaban en el DENUE 2024 pero ya no en
// el de 2026 (cerraron, se mudaron o cambiaron de registro) desde su año de registro hasta 2024; en 2025 se quitan.
const IDOS = CB.filas.filter(f => f[3] === 1);
function conteoTiempo(ii, hasta) {
  if (!AGEB_NEG) { AGEB_NEG = agebDe(N.filas); AGEB_IDOS = agebDe(IDOS); }
  const n = G.features.length, cero = () => new Array(n).fill(0), anio = f => +String(f[f.length - 1]).slice(0, 4);
  const r = { cuenta: cero(), c24: cero(), c26: cero(), nuevos: cero(), quitados: cero(), total: 0, nuevosTot: 0, quitadosTot: 0, acum: new Array(17).fill(0) };
  const sumar = (f, k, fin) => { const a = anio(f);
    for (let y = Math.max(a, 2010); y <= fin; y++) r.acum[y - 2010]++;
    if (k >= 0) { if (a <= 2024) r.c24[k]++; if (fin === 2026) r.c26[k]++; }
    if (a <= hasta && hasta <= fin) { r.total++; if (k >= 0) r.cuenta[k]++; if (a === hasta) { r.nuevosTot++; if (k >= 0) r.nuevos[k]++; } }
    if (fin === 2024 && hasta === 2025) { r.quitadosTot++; if (k >= 0) r.quitados[k]++; } };
  N.filas.forEach((f, i) => { if (f[2] === ii) sumar(f, AGEB_NEG[i], 2026); });
  IDOS.forEach((f, i) => { if (f[2] === ii) sumar(f, AGEB_IDOS[i], 2024); });
  r.pico = r.c24.map((v, k) => Math.max(v, r.c26[k]));
  return r;
}
let m3T = null;
const ALTURAS = {
  negocios: { nombre: 'Negocios de la industria en la AGEB', valor: p => (m3T ? m3T.pico[p._k] : p.mix[MIX.indexOf(m3Ind)]), fmt: v => `${v} negocios` },
  objetivo: { nombre: 'Hogares A/B y C+ en la AGEB', valor: p => p.objetivo, fmt: v => `${fmt(v)} hogares A/B y C+` },
  potencial: { nombre: 'Índice de potencial', valor: p => p[ABR[m3Ind] + '_ip'], fmt: v => `índice ${v} de 100` },
};

function iniciar3d() {
  document.getElementById('m3-cargando').style.display = 'block';
  cargarLibs3d().then(() => {
    document.getElementById('m3-cargando').style.display = 'none';
    mapa3d = new maplibregl.Map({
      // Empieza visto desde arriba; al cargar se inclina a 3D (la única animación automática de la vista)
      container: 'mapa-3d', center: [-89.62, 20.985], zoom: 11.1, pitch: sinMovimiento ? 52 : 0, bearing: sinMovimiento ? -18 : 0, maxPitch: 70,
      style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json', attributionControl: { compact: true },
    });
    mapa3d.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
    // Luz fija y sin brillo: el techo de cada bloque conserva su color real desde cualquier ángulo y las paredes solo se oscurecen un poco
    const luz = new deck.LightingEffect({
      ambiente: new deck.AmbientLight({ color: [255, 255, 255], intensity: 1 }),
      sol: new deck.DirectionalLight({ color: [255, 255, 255], intensity: 0.9, direction: [-3, -4, -6] }),
      relleno: new deck.DirectionalLight({ color: [255, 255, 255], intensity: 0.3, direction: [3, 2, -2] }),
    });
    capa3d = new deck.MapboxOverlay({ interleaved: true, layers: [], effects: [luz], getTooltip: tooltip3d });
    mapa3d.addControl(capa3d);
    document.getElementById('m3-incl').onclick = () => mapa3d.easeTo({ pitch: 55, bearing: -20, duration: 900 });
    document.getElementById('m3-plano').onclick = () => mapa3d.easeTo({ pitch: 0, bearing: 0, duration: 900 });
    document.getElementById('m3-anio').oninput = e => { pararPlay(); m3Anio = +e.target.value; pintar3d(); };
    document.getElementById('m3-play').onclick = () => {
      if (m3Play) return pararPlay(true);
      if (m3Anio >= 2026) m3Anio = 2009;
      document.getElementById('m3-play').textContent = '❚❚';
      m3Play = setInterval(() => { m3Anio++; pintar3d(); if (m3Anio >= 2026) pararPlay(true); }, 900);
      pintar3d();
    };
    mapa3d.on('load', () => {
      // nuestras capas van encima de calles y manzanas, y debajo de los nombres (la primera capa de texto después de la última capa de calles)
      const capasBase = mapa3d.getStyle().layers;
      let ultimaNoTexto = -1; capasBase.forEach((l, i) => { if (l.type !== 'symbol') ultimaNoTexto = i; });
      m3Etiquetas = (capasBase.slice(ultimaNoTexto + 1).find(l => l.type === 'symbol') || {}).id;
      // nombres de calles más grandes y con contorno para que se lean sobre los edificios
      capasBase.filter(l => l.type === 'symbol' && /road|street|calle/i.test(l.id)).forEach(l => {
        mapa3d.setPaintProperty(l.id, 'text-halo-color', '#ffffff'); mapa3d.setPaintProperty(l.id, 'text-halo-width', 1.6);
      });
      agregarRelieve();
      agregarEdificios();
      mapa3d.on('zoom', aplicarZoom3d);
      pintar3d();
      if (!sinMovimiento) mapa3d.easeTo({ pitch: 52, bearing: -18, zoom: 11.35, duration: 2400, easing: t => 1 - Math.pow(1 - t, 3) });
    });
  }).catch(() => { document.getElementById('m3-cargando').textContent = 'No se pudo cargar el mapa 3D. Revisa tu conexión y recarga la página.'; });
}

function tooltip3d({ object, layer }) {
  if (!object) return null;
  const caja = h => ({ html: h, style: { background: '#fffdf9', color: '#1f2a24', fontSize: '12px', borderRadius: '8px', padding: '8px 10px', boxShadow: '0 4px 14px rgba(0,0,0,.18)' } });
  if (layer.id === 'agebs' && m3Alt === 'negocios' && m3T) { const p = object.properties, k = p._k;
    return caja(`<b>${esc(p.colonia || 'AGEB ' + p.clave)}</b><br><b>${m3T.cuenta[k]} negocios</b> de ${CORTO[m3Ind]} registrados hasta ${m3Anio}` +
      (m3T.nuevos[k] ? `<br><span style="color:#b07a10">+${m3T.nuevos[k]} se sumaron en ${m3Anio}</span>` : '') +
      (m3T.quitados[k] ? `<br><span style="color:#2b2724">−${m3T.quitados[k]} ya no aparecen (estaban en 2024)</span>` : '') + `<br>En 2024: ${m3T.c24[k]} · en 2026: ${m3T.c26[k]} · Nivel ${p.nse} · índice de potencial ${p[ABR[m3Ind] + '_ip'] ?? '—'}`); }
  if (layer.id === 'agebs') { const p = object.properties, v = ALTURAS[m3Alt].valor(p);
    return caja(`<b>${esc(p.colonia || 'AGEB ' + p.clave)}</b><br>Nivel ${p.nse} · ${fmt(p.viviendas)} viviendas<br>${v == null ? 'Sin dato (menos de 100 viviendas)' : ALTURAS[m3Alt].fmt(v)}` +
      `<br>${p.mix[MIX.indexOf(m3Ind)]} negocios de ${CORTO[m3Ind]} · índice de potencial ${p[ABR[m3Ind] + '_ip'] ?? '—'}`); }
  if (layer.id === 'cambios-agebs' && m3CB) { const p = object.properties, k = p._k, a = m3CB.nAp[k], d = m3CB.nDes[k];
    return caja(`<b>${esc(p.colonia || 'AGEB ' + p.clave)}</b><br><span style="color:#2f8c55">+${a} aparecieron</span> · <span style="color:#c2412d">−${d} desaparecieron</span><br>Saldo de ${CORTO[m3Ind]}: <b>${a - d >= 0 ? '+' : ''}${a - d}</b> negocios entre 2024 y 2026`); }
  if (layer.id === 'cambios') object = object.f;
  if (layer.id === 'cambios') return caja(`<b>${esc(object[4])}</b><br>${object[3] === 0 ? '🟢 Apareció entre 2024 y 2026' : '🔴 Ya no aparece en 2026'}<br>${object[5]} personas`);
  return null;
}

function opciones3d() {
  const el = document.getElementById('m3-opciones');
  if (m3Modo === 'zonas') {
    el.innerHTML = `<select id="m3-alt" aria-label="Qué muestra la altura">${Object.entries(ALTURAS).map(([k, v]) => `<option value="${k}" ${k === m3Alt ? 'selected' : ''}>${v.nombre}</option>`).join('')}</select>`;
    el.querySelector('#m3-alt').onchange = e => { m3Alt = e.target.value; pintar3d(); };
  } else if (m3Modo === 'cambios') {
    el.innerHTML = `<label class="check"><input type="checkbox" id="m3-ap" ${m3Ver.aparecio ? 'checked' : ''}> <span class="punto" style="background:#2f8c55"></span>Aparecieron</label>` +
      `<label class="check"><input type="checkbox" id="m3-des" ${m3Ver.desaparecio ? 'checked' : ''}> <span class="punto" style="background:#c2412d"></span>Desaparecieron</label>`;
    el.querySelector('#m3-ap').onchange = e => { m3Ver.aparecio = e.target.checked; pintar3d(); };
    el.querySelector('#m3-des').onchange = e => { m3Ver.desaparecio = e.target.checked; pintar3d(); };
  } else el.innerHTML = '';
}
// Lista del top 5: cada nombre es un botón que lleva el mapa a esa zona
function listaTop(filas) {
  return `<ol class="m3-top">${filas.map(x => `<li><button data-k="${x.p._k}">${esc(x.p.colonia || 'AGEB ' + x.p.clave)}</button><span>${x.t}</span></li>`).join('')}</ol>`;
}
document.getElementById('m3-info').addEventListener('click', e => { const b = e.target.closest('.m3-top button'); if (b) irAgeb(+b.dataset.k); });
function pararPlay(repintar) { if (m3Play) { clearInterval(m3Play); m3Play = null; document.getElementById('m3-play').textContent = '▶'; if (repintar) pintar3d(); } }

function pintar3d() {
  if (!mapa3d) return;
  opciones3d();
  const ii = INDS.indexOf(m3Ind), ley = document.getElementById('m3-leyenda'), info = document.getElementById('m3-info');
  let capas = [];
  if (m3Modo === 'zonas') {
    // Con "Negocios de la industria" la barra de abajo controla el año: cada edificio crece con los negocios registrados hasta ese año
    const conTiempo = m3Alt === 'negocios';
    m3T = conTiempo ? conteoTiempo(ii, m3Anio) : null;
    const A3 = ALTURAS[m3Alt], vals = G.features.map(f => A3.valor(f.properties)).filter(v => v != null), max = Math.max(...vals, 1);
    const orden = [...vals].sort((a, b) => a - b), q = v => (v == null ? null : orden.findIndex(x => x >= v) / Math.max(orden.length - 1, 1));
    const valorHoy = p => (conTiempo ? m3T.cuenta[p._k] : A3.valor(p));
    const cambioA = p => { if (!conTiempo || m3Anio >= 2026) return 0; const k = p._k, a = m3T.nuevos[k], q = m3T.quitados[k]; return q > a ? -1 : a > 0 ? 1 : 0; };
    if (!G_ENC) G_ENC = { type: 'FeatureCollection', features: G.features.map(f => encoger(f)) };
    capas = [new deck.GeoJsonLayer({ id: 'agebs', data: G_ENC, extruded: true, opacity: 0.95, pickable: true, autoHighlight: true, highlightColor: [224, 165, 38, 220],
      getElevation: f => { const v = valorHoy(f.properties); return v == null || (conTiempo && v === 0) ? 0 : 30 + 1800 * v / max; },
      getFillColor: f => (cambioA(f.properties) === 1 ? [...C_SUMO, 250] : cambioA(f.properties) === -1 ? [...C_PERDIO, 240] : conTiempo && valorHoy(f.properties) === 0 ? [225, 220, 210, 90] : colorEscala(q(valorHoy(f.properties)))),
      getLineColor: [255, 253, 249], lineWidthMinPixels: 0.3, material: { ambient: 0.65, diffuse: 0.45, shininess: 0, specularColor: [0, 0, 0] },
      transitions: { getElevation: { duration: sinMovimiento ? 0 : 650 }, getFillColor: { duration: sinMovimiento ? 0 : 400 } },
      updateTriggers: { getElevation: [m3Alt, m3Ind, m3Anio], getFillColor: [m3Alt, m3Ind, m3Anio] } })];
    const lc = `style="--c:var(--${ABR[m3Ind]})"`;
    ley.innerHTML = `<p class="nota">Cada bloque es una AGEB. Más alto y más oscuro, mayor valor comparado con el resto de la ciudad.</p>` +
      `<div class="m3-grad" style="background:${gradienteCSS()}"></div><div class="m3-grad-et"><span>Menor</span><span>Mayor</span></div>` +
      (conTiempo ? `<p class="nota" style="margin-top:6px"><span class="m3-dorado">■</span> sumó negocios ese año &nbsp; <span style="color:#2b2724">■</span> perdió negocios ese año</p>` : '');
    if (conTiempo) {
      document.getElementById('m3-lt-anio').textContent = m3Anio;
      document.getElementById('m3-lt-cuenta').innerHTML = `${fmt(m3T.total)} negocios en ${m3Anio}` + (m3T.nuevosTot && m3Anio < 2026 ? ` · <b class="m3-dorado">+${fmt(m3T.nuevosTot)} ese año</b>` : '') + (m3T.quitadosTot ? ` · <b style="color:#2b2724">−${fmt(m3T.quitadosTot)} ya no aparecen</b>` : '');
      document.getElementById('m3-anio').value = m3Anio;
      const lista = G.features.map(f => ({ p: f.properties, v: m3T.cuenta[f.properties._k] })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 5), maxA = m3T.acum[16] || 1;
      info.innerHTML = `<div ${lc}><h5>Las 5 zonas más altas en ${m3Anio}</h5>${listaTop(lista.map(x => ({ p: x.p, t: x.v + (x.v === 1 ? ' negocio' : ' negocios') })))}</div>` +
        `<div><h5>Negocios de ${CORTO[m3Ind].toLowerCase()} acumulados por año</h5>` +
        `<div class="m3-hist">${m3T.acum.map((v, k) => `<i title="${2010 + k}: ${v} negocios" class="${2010 + k === m3Anio ? 'on' : 2010 + k < m3Anio ? 'pasado' : ''}" style="height:${4 + 46 * v / maxA}px"></i>`).join('')}</div>` +
        `<div class="m3-grad-et"><span>2010</span><span>2026</span></div></div>` +
        `<div><h5>Cómo leer la línea de tiempo</h5><p class="nota">Mueve la barra de abajo del mapa o dale ▶ para ver cómo crecen los bloques con los negocios registrados cada año. Los que estaban en el DENUE 2024 y ya no en el de 2026 se quitan en 2025.</p><p class="aviso">Ojo: es la fecha en que el INEGI <b>registró</b> el negocio, no cuando abrió. El INEGI registra por tandas (2010, 2014, 2019 y 2024), por eso hay saltos grandes en esos años. Solo tenemos el DENUE de 2024 y de 2026: los que cerraron entre esas dos ediciones se quitan en 2025, pero los que cerraron antes de 2024 no aparecen en ningún año.</p></div>`;
    } else {
      const top = G.features.map(f => ({ p: f.properties, v: A3.valor(f.properties) })).filter(x => x.v != null).sort((a, b) => b.v - a.v);
      const vistos = new Set(), lista = []; for (const x of top) { const c = x.p.colonia || 'AGEB ' + x.p.clave; if (!vistos.has(c)) { vistos.add(c); lista.push(x); } if (lista.length === 5) break; }
      info.innerHTML = `<div ${lc}><h5>Las 5 zonas más altas</h5>${listaTop(lista.map(x => ({ p: x.p, t: A3.fmt(x.v) })))}</div>` +
        `<div><h5>Qué mide la altura</h5><p class="nota"><b>${A3.nombre}</b> de ${CORTO[m3Ind].toLowerCase()}. Cambia la medida en el selector de la tarjeta del mapa.</p></div>` +
        `<div><h5>Cómo moverte</h5><p class="nota">Arrastra para mover el mapa, clic derecho y arrastra (o Ctrl + arrastrar) para girarlo e inclinarlo. Toca una zona de la lista para ir directo a ella.</p></div>`;
    }
  } else {
    // Cambios por AGEB: cada bloque muestra el saldo de la zona (verde = se sumaron negocios, rojo = se perdieron) y su altura
    // cuántos. Los negocios aparecen como puntos en el piso al acercarse a vista de calle.
    if (!AGEB_CB) AGEB_CB = agebDe(CB.filas);
    const n = G.features.length, nAp = new Array(n).fill(0), nDes = new Array(n).fill(0);
    const filas = CB.filas.map((f, i) => ({ f, k: AGEB_CB[i] })).filter(x => x.f[2] === ii);
    filas.forEach(({ f, k }) => { if (k >= 0) (f[3] === 0 ? nAp : nDes)[k]++; });
    const ap = filas.filter(x => x.f[3] === 0).length, des = filas.length - ap;
    const valor = k => (m3Ver.aparecio ? nAp[k] : 0) - (m3Ver.desaparecio ? nDes[k] : 0);
    m3CB = { nAp, nDes };
    const maxAbs = Math.max(1, ...G.features.map(f => Math.abs(valor(f.properties._k))));
    if (!G_ENC) G_ENC = { type: 'FeatureCollection', features: G.features.map(f => encoger(f)) };
    const ver = filas.filter(x => (x.f[3] === 0 && m3Ver.aparecio) || (x.f[3] === 1 && m3Ver.desaparecio));
    capas = [
      new deck.GeoJsonLayer({ id: 'cambios-agebs', data: G_ENC, extruded: true, opacity: 0.95, pickable: true, autoHighlight: true, highlightColor: [224, 165, 38, 220],
        getElevation: f => { const v = valor(f.properties._k); return v === 0 ? 0 : 30 + 1800 * Math.abs(v) / maxAbs; },
        getFillColor: f => { const v = valor(f.properties._k), k = f.properties._k;
          if (v === 0) return nAp[k] + nDes[k] ? [226, 214, 190, 170] : [225, 220, 210, 60];
          return colorRampa(v > 0 ? RAMPA_SUMA : RAMPA_RESTA, 0.25 + 0.75 * Math.abs(v) / maxAbs); },
        getLineColor: [255, 253, 249], lineWidthMinPixels: 0.3, material: { ambient: 0.65, diffuse: 0.45, shininess: 0, specularColor: [0, 0, 0] },
        transitions: { getElevation: { duration: sinMovimiento ? 0 : 650 }, getFillColor: { duration: sinMovimiento ? 0 : 400 } },
        updateTriggers: { getElevation: [m3Ind, m3Ver.aparecio, m3Ver.desaparecio], getFillColor: [m3Ind, m3Ver.aparecio, m3Ver.desaparecio] } }),
      new deck.ScatterplotLayer({ id: 'cambios', data: ver, getPosition: x => [x.f[1], x.f[0], 8], radiusUnits: 'pixels', getRadius: 6, stroked: true,
        getLineColor: [255, 253, 249], lineWidthMinPixels: 1.5, pickable: true, autoHighlight: true, highlightColor: [224, 165, 38, 255],
        getFillColor: x => (x.f[3] === 0 ? [47, 140, 85, 255] : [194, 65, 45, 255]), updateTriggers: { getFillColor: [m3Ind] } }),
    ];
    ley.innerHTML = `<p class="nota">Cada bloque es una AGEB. Verde: ganó negocios entre 2024 y 2026; rojo: perdió. Más alto y más oscuro, más negocios de diferencia.</p>` +
      `<div class="m3-grad" style="background:linear-gradient(90deg, ${RAMPA_RESTA_HEX.slice().reverse().join(', ')}, #e2d6be, ${RAMPA_SUMA_HEX.join(', ')})"></div><div class="m3-grad-et"><span>Perdió</span><span>Ganó</span></div>` +
      `<p class="nota" style="margin-top:6px">Acércate para ver cada negocio como un punto.</p>`;
    const top = G.features.map(f => ({ p: f.properties, v: valor(f.properties._k) })).filter(x => x.v !== 0);
    const gano = [...top].sort((a, b) => b.v - a.v).filter(x => x.v > 0).slice(0, 5), perdio = [...top].sort((a, b) => a.v - b.v).filter(x => x.v < 0).slice(0, 5);
    const signo = v => (v > 0 ? '+' : '−') + Math.abs(v);
    info.innerHTML = `<div><h5>Saldo 2024 → 2026</h5><div class="sim-mini"><div><b style="color:#2f8c55">+${ap}</b><span>aparecieron</span></div><div><b style="color:#c2412d">−${des}</b><span>desaparecieron</span></div></div>` +
      `<p class="nota">Saldo: <b>${ap - des >= 0 ? '+' : ''}${ap - des}</b> negocios de ${m3Ind} entre mayo de 2024 y 2026 (DENUE). Un negocio que "desaparece" pudo cerrar, mudarse o cambiar de registro.</p></div>` +
      `<div style="--c:#2f8c55"><h5>Las zonas que más ganaron</h5>${gano.length ? listaTop(gano.map(x => ({ p: x.p, t: signo(x.v) }))) : '<p class="nota">Ninguna con los filtros elegidos.</p>'}</div>` +
      `<div style="--c:#c2412d"><h5>Las zonas que más perdieron</h5>${perdio.length ? listaTop(perdio.map(x => ({ p: x.p, t: signo(x.v) }))) : '<p class="nota">Ninguna con los filtros elegidos.</p>'}</div>`;
  }
  const ltVisible = m3Modo === 'zonas' && m3Alt === 'negocios';
  if (!ltVisible) { pararPlay(); m3T = null; }
  document.getElementById('m3-lt').hidden = !ltVisible;
  m3Capas = capas;
  aplicarZoom3d();
}

// Edificios reales de OpenStreetMap (vía OpenFreeMap) al acercarse a nivel de calle. Como nuestros bloques miden cientos de metros
// (son datos, no construcciones), al acercarse se aplanan hasta quedar como un piso de color con los edificios reales encima;
// al alejarse vuelven a crecer.
const Z_CALLE = [13.4, 14.6];
let m3Capas = [];
function vistaCalle(z) {
  const t = Math.max(0, Math.min(1, (z - Z_CALLE[0]) / (Z_CALLE[1] - Z_CALLE[0])));
  return { opacity: 0.95 - 0.4 * t, elevationScale: Math.max(0.002, 1 - t) };
}
function aplicarZoom3d() {
  if (!capa3d) return;
  const v = vistaCalle(mapa3d.getZoom());
  // los puntos de negocios solo aparecen de cerca; de lejos se ve el bloque de su zona
  const zz = mapa3d.getZoom(), opPuntos = Math.max(0, Math.min(1, (zz - 12.8) / 0.8));
  capa3d.setProps({ layers: m3Capas.map(c => c.id === 'cambios' ? c.clone({ beforeId: m3Etiquetas, opacity: opPuntos, visible: opPuntos > 0 }) : c.clone({ beforeId: m3Etiquetas, ...v })) });
  const aviso = document.getElementById('m3-calle');
  if (aviso) aviso.hidden = mapa3d.getZoom() < Z_CALLE[1] - 0.3;
}
// Relieve: modelo de elevación gratuito de AWS (Terrain Tiles, formato terrarium). Mérida es casi plana (8 a 10 m sobre el nivel
// del mar), así que solo se usa como sombreado: le da al terreno de alrededor la textura de la piedra caliza y sus desniveles.
const DEM = { type: 'raster-dem', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], encoding: 'terrarium', tileSize: 256, maxzoom: 15,
  attribution: 'Relieve: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank">AWS Terrain Tiles</a>' };
function agregarRelieve() {
  mapa3d.addSource('dem-sombra', DEM);
  const capas = mapa3d.getStyle().layers, primeraLinea = (capas.find(l => l.type === 'line') || {}).id;
  mapa3d.addLayer({ id: 'relieve', type: 'hillshade', source: 'dem-sombra',
    paint: { 'hillshade-exaggeration': 0.7, 'hillshade-shadow-color': '#6b5d48', 'hillshade-highlight-color': '#fffaf0', 'hillshade-accent-color': '#8a7a62', 'hillshade-illumination-direction': 315 } }, primeraLinea);
  // No se levanta el terreno en 3D: aun exagerado 8 veces Mérida se ve plana, y taparía el piso de color de la vista de calle.
}
function agregarEdificios() {
  mapa3d.addSource('osm-edificios', { type: 'vector', url: 'https://tiles.openfreemap.org/planet',
    attribution: '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank">OpenMapTiles</a>' });
  mapa3d.addLayer({ id: 'edificios-3d', type: 'fill-extrusion', source: 'osm-edificios', 'source-layer': 'building', minzoom: Z_CALLE[0],
    filter: ['!=', ['get', 'hide_3d'], true],
    paint: {
      'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 6], 4, '#e4ddd0', 12, '#d6cdbd', 40, '#bfb3a0'],
      // la mayoría de los edificios de Mérida no tienen altura registrada en OpenStreetMap: OpenMapTiles les pone una altura estándar
      'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 6],
      'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
      'fill-extrusion-opacity': ['interpolate', ['linear'], ['zoom'], Z_CALLE[0], 0, Z_CALLE[1], 0.92],
    } }, m3Etiquetas);
}

/* ===================== SIMULADOR DE LOCAL (MODELO DE HUFF) ===================== */
// Probabilidad de que los hogares de la AGEB i elijan el local j: (A_j^alfa / d_ij^beta) / suma_k (A_k^alfa / d_ik^beta),
// con k = todos los locales de la industria a dmax km o menos. A = personal ocupado (punto medio del rango del DENUE).
const HUFF = { alfa: 0.5, beta: 2, dmax: 5, dmin: 0.25 };
const TAM_MED = { '0 a 5': 3, '6 a 10': 8, '11 a 30': 20, '31 a 50': 40, '51 a 100': 75, '101 a 250': 175, '251 y más': 300 };
const KX = 111.32 * Math.cos(21 * Math.PI / 180), KY = 110.57;
const km = (la1, lo1, la2, lo2) => Math.hypot((lo2 - lo1) * KX, (la2 - la1) * KY);
// Centro geométrico de cada AGEB (calculado en preparar_datos.py, igual que en el reporte de la Etapa 3)
const CEN = G.features.map(f => ({ lat: f.properties.lat, lon: f.properties.lon, h: f.properties.objetivo, p: f.properties }));
let simInd = 'Servicios para mascotas', simTam = '6 a 10', mapaSim, capaSim, capaComp, marcaSim, simPunto = null, huffCache = {};

function huffBase(ind) {
  // Atractivo acumulado de la competencia en cada AGEB (S_i) y captación de cada local existente
  const clave = ind + '|' + HUFF.beta;
  if (huffCache[clave]) return huffCache[clave];
  // Competencia = negocios privados, igual que en la Etapa 3 (los módulos y gimnasios públicos no compiten igual)
  const comp = N.filas.filter(f => N.industrias[f[2]] === ind && !/sector público/.test(N.subcategorias[f[3]]))
    .map(f => ({ lat: f[0], lon: f[1], a: Math.pow(TAM_MED[f[5]] || 3, HUFF.alfa), nombre: f[4], sub: N.subcategorias[f[3]], per: f[5] }));
  const S = CEN.map(c => comp.reduce((s, k) => { const d = km(c.lat, c.lon, k.lat, k.lon); return d <= HUFF.dmax ? s + k.a / Math.pow(Math.max(d, HUFF.dmin), HUFF.beta) : s; }, 0));
  const capt = comp.map(k => CEN.reduce((s, c, i) => { const d = km(c.lat, c.lon, k.lat, k.lon);
    return d <= HUFF.dmax && S[i] > 0 ? s + c.h * (k.a / Math.pow(Math.max(d, HUFF.dmin), HUFF.beta)) / S[i] : s; }, 0));
  const orden = [...capt].sort((a, b) => a - b), mediana = orden[Math.floor(orden.length / 2)];
  return (huffCache[clave] = { comp, S, capt, mediana });
}

function huffLocal(lat, lon, ind, tam) {
  const B = huffBase(ind), a = Math.pow(TAM_MED[tam], HUFF.alfa);
  let total = 0, alcance = 0; const prob = new Array(CEN.length).fill(0), tn = new Array(CEN.length).fill(0), aporte = [];
  CEN.forEach((c, i) => {
    const d = km(c.lat, c.lon, lat, lon); if (d > HUFF.dmax) return;
    const t = a / Math.pow(Math.max(d, HUFF.dmin), HUFF.beta), pr = t / (B.S[i] + t);
    prob[i] = pr; tn[i] = t; total += c.h * pr; alcance += c.h; if (c.h * pr >= 1) aporte.push({ i, h: c.h * pr, d });
  });
  // Cuántos clientes le quitas a cada competidor cercano
  const perdida = B.comp.map((k, j) => {
    let p = 0;
    CEN.forEach((c, i) => {
      if (!prob[i]) return; const d = km(c.lat, c.lon, k.lat, k.lon); if (d > HUFF.dmax) return;
      const tk = k.a / Math.pow(Math.max(d, HUFF.dmin), HUFF.beta);
      p += c.h * (tk / B.S[i] - tk / (B.S[i] + tn[i]));
    });
    return { j, p };
  }).filter(x => x.p >= 1).sort((x, y) => y.p - x.p);
  return { total, alcance, prob, aporte: aporte.sort((x, y) => y.h - x.h), perdida, mediana: B.mediana, a };
}

function huffCiudad(ind, tam) {
  // Captación si el local se abriera en el centro de cada AGEB habitada
  const B = huffBase(ind), a = Math.pow(TAM_MED[tam], HUFF.alfa);
  return CEN.map((o, j) => o.p.viviendas < 100 ? null : CEN.reduce((s, c, i) => {
    const d = km(c.lat, c.lon, o.lat, o.lon); if (d > HUFF.dmax) return s;
    const t = a / Math.pow(Math.max(d, HUFF.dmin), HUFF.beta); return s + c.h * t / (B.S[i] + t); }, 0));
}

const SIM_COL = v => (v >= 0.5 ? '#08306b' : v >= 0.3 ? '#2171b5' : v >= 0.15 ? '#6baed6' : v >= 0.05 ? '#c6dbef' : null);
const CIU_COL = (v, q) => (v == null ? '#f1ede6' : v >= q[3] ? '#08306b' : v >= q[2] ? '#2171b5' : v >= q[1] ? '#6baed6' : v >= q[0] ? '#c6dbef' : '#eef3f8');

function iniciarSim() {
  mapaSim = L.map('mapa-sim', { scrollWheelZoom: false }).setView([21.0, -89.62], 12);
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Mapa base &copy; Esri, HERE, Garmin, &copy; OpenStreetMap', maxZoom: 17 }).addTo(mapaSim);
  capaSim = L.geoJSON(G, { style: { weight: 0.4, color: '#fffdf9', fillOpacity: 0, fillColor: '#fff' } }).addTo(mapaSim);
  setTimeout(() => { mapaSim.invalidateSize(); mapaSim.setView([20.995, -89.62], 12); }, 60);
  mapaSim.on('click', e => ponerLocal(e.latlng.lat, e.latlng.lng));
  document.querySelectorAll('#sim-ind button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#sim-ind button').forEach(x => x.classList.toggle('on', x === b)); simInd = b.dataset.i; pintarSim(); }));
  document.getElementById('sim-tam').addEventListener('change', e => { simTam = e.target.value; pintarSim(); });
  document.getElementById('sim-ciudad').addEventListener('change', pintarSim);
  document.querySelectorAll('#sim-beta button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#sim-beta button').forEach(x => x.classList.toggle('on', x === b)); HUFF.beta = +b.dataset.b; pintarSim(); }));
}

function ponerLocal(lat, lon) {
  simPunto = [lat, lon];
  if (!marcaSim) {
    marcaSim = L.marker(simPunto, { draggable: true, title: 'Tu local (arrástralo)', zIndexOffset: 1000,
      icon: L.divIcon({ className: 'pin-local', html: '<span><i>★</i></span>', iconSize: [30, 30], iconAnchor: [15, 30] }) }).addTo(mapaSim);
    marcaSim.on('dragend', () => { const p = marcaSim.getLatLng(); simPunto = [p.lat, p.lng]; pintarSim(); });
  } else marcaSim.setLatLng(simPunto);
  document.getElementById('sim-ayuda').style.display = 'none';
  pintarSim();
}

function pintarSim() {
  const B = huffBase(simInd), ciudad = document.getElementById('sim-ciudad').checked;
  if (capaComp) mapaSim.removeLayer(capaComp);
  capaComp = L.layerGroup(B.comp.map((k, j) => L.circleMarker([k.lat, k.lon], { radius: 2.5 + Math.sqrt(TAM_MED[k.per] || 3) * 0.9, weight: 0.8, color: '#fff', fillColor: COL[simInd], fillOpacity: 0.9 })
    .bindPopup(`<b>${esc(k.nombre)}</b><br>${esc(k.sub)}<br>${k.per} personas · capta unos ${fmt(Math.round(B.capt[j]))} hogares`))).addTo(mapaSim);
  const el = document.getElementById('sim-res');
  let res = null;
  if (simPunto) res = huffLocal(simPunto[0], simPunto[1], simInd, simTam);
  if (ciudad) {
    const v = huffCiudad(simInd, simTam), q = [0.2, 0.4, 0.6, 0.8].map(x => { const o = v.filter(y => y != null).sort((a, b) => a - b); return o[Math.floor(o.length * x)]; });
    capaSim.setStyle(f => { const k = G.features.indexOf(f); return { weight: 0.4, color: '#fffdf9', fillOpacity: 0.75, fillColor: CIU_COL(v[k], q) }; });
    const mejores = v.map((x, k) => ({ x, k })).filter(o => o.x != null).sort((a, b) => b.x - a.x), vistas = new Set(), top = [];
    for (const o of mejores) { const c = CEN[o.k].p.colonia || 'AGEB ' + CEN[o.k].p.clave; if (!vistas.has(c)) { vistas.add(c); top.push(o); } if (top.length === 6) break; }
    el.innerHTML = (res ? resultadoHtml(res) : '') + `<div class="sim-bloque"><h5>Mejores puntos para un local ${document.getElementById('sim-tam').selectedOptions[0].text.split(' ·')[0].toLowerCase()}</h5><ol class="sim-top">${top.map(o =>
      `<li data-k="${o.k}">${esc(CEN[o.k].p.colonia || 'AGEB ' + CEN[o.k].p.clave)} · ${fmt(Math.round(o.x))} hogares</li>`).join('')}</ol>
      <p class="nota">Color del mapa: hogares que captaría el local si se abriera en el centro de cada AGEB (más oscuro = más). Da clic en un punto de la lista para probarlo.</p></div>`;
    el.querySelectorAll('.sim-top li').forEach(li => li.addEventListener('click', () => { const c = CEN[+li.dataset.k]; ponerLocal(c.lat, c.lon); mapaSim.setView([c.lat, c.lon], 14); }));
    return;
  }
  capaSim.setStyle(f => { const k = G.features.indexOf(f), c = res ? SIM_COL(res.prob[k]) : null;
    return { weight: 0.4, color: '#fffdf9', fillOpacity: c ? 0.65 : 0, fillColor: c || '#fff' }; });
  el.innerHTML = res ? resultadoHtml(res) : `<p class="nota">Elige la industria y el tamaño, y da clic en el mapa. Los puntos son los competidores; su tamaño indica su personal.</p>`;
}

function resultadoHtml(r) {
  const B = huffBase(simInd), veces = r.total / B.mediana, cerca = CEN.map((c, i) => ({ i, d: km(c.lat, c.lon, simPunto[0], simPunto[1]) })).sort((a, b) => a.d - b.d)[0];
  const pa = CEN[cerca.i].p, ip = pa[ABR[simInd] + '_ip'];
  const col = {}; r.aporte.forEach(x => { const c = CEN[x.i].p.colonia || 'AGEB ' + CEN[x.i].p.clave; col[c] = (col[c] || 0) + x.h; });
  const origen = Object.entries(col).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const radio = r.aporte.length ? (() => { let s = 0, o = [...r.aporte].sort((a, b) => a.d - b.d); for (const x of o) { s += x.h; if (s >= r.total * 0.8) return x.d; } return o[o.length - 1].d; })() : 0;
  return `<div class="sim-num"><b>${fmt(Math.round(r.total / 10) * 10)}</b><span>hogares A/B y C+ captaría tu local</span></div>
    <p class="sim-comp">${veces >= 1.15 ? `<b>${veces.toFixed(1)} veces</b> lo que capta un negocio típico de la industria` : veces <= 0.85 ? `<b>${Math.round(veces * 100)}%</b> de lo que capta un negocio típico de la industria` : 'Parecido a lo que capta un negocio típico de la industria'} (${fmt(Math.round(B.mediana))} hogares).</p>
    <div class="sim-mini"><div><b>${Math.round(100 * r.total / Math.max(r.alcance, 1))}%</b><span>de los ${fmt(r.alcance)} hogares objetivo a 5 km</span></div><div><b>${radio.toFixed(1)} km</b><span>radio de donde viene el 80% de tus clientes</span></div></div>
    <p class="nota">AGEB más cercana: <b>${esc(pa.colonia || 'AGEB ' + pa.clave)}</b>${ip != null ? ` · índice de potencial ${ip} de 100` : ''}</p>
    <div class="sim-bloque"><h5>De dónde vendrían tus clientes</h5>${origen.map(([c, h]) => `<div class="sim-fila"><span>${esc(c)}</span><b>${fmt(Math.round(h))}</b></div>`).join('')}</div>
    <div class="sim-bloque"><h5>A quién le quitarías más clientes</h5>${r.perdida.slice(0, 4).map(x => { const k = B.comp[x.j];
      return `<div class="sim-fila"><span>${esc(k.nombre)}<small>${k.per} personas · hoy capta ${fmt(Math.round(B.capt[x.j]))}</small></span><b>−${fmt(Math.round(x.p))}</b></div>`; }).join('') || '<p class="nota">No hay competidores cerca.</p>'}</div>`;
}

/* ===================== EXPLORADOR ===================== */
let mapa, capaAgeb, capaPuntos;
const NSE_COL = { 'A/B': '#1f3d33', 'C+': '#3f6b55', 'C': '#8fb09b', 'C-': '#d5e2d6', 'D+': '#f0d9b5', 'D': '#dba26b', 'E': '#b5543c', 'Sin dato': '#eeeeee' };
const indMapa = () => (sel.length === 1 ? sel[0] : sel.includes('Servicios para mascotas') ? 'Servicios para mascotas' : sel[0]);

let expInd = 'Servicios para mascotas';
const MIX = R.industrias_mezcla;
const PCT_COL = [['#f6f3ee', 'Menos de 10 negocios en la AGEB'], ['#ece6da', '0%'], ['#d6e4ef', 'Menos de 1%'], ['#9cc3dd', '1% a 3%'], ['#4f8fbf', '3% a 6%'], ['#1f4f7a', '6% o más']];
function pctInd(p) { const tot = p.mix.reduce((a, b) => a + b, 0); return { tot, n: p.mix[MIX.indexOf(expInd)], pct: tot ? 100 * p.mix[MIX.indexOf(expInd)] / tot : 0 }; }
function colorPct(p) {
  const { tot, n, pct } = pctInd(p);
  return tot < 10 ? PCT_COL[0][0] : n === 0 ? PCT_COL[1][0] : pct < 1 ? PCT_COL[2][0] : pct < 3 ? PCT_COL[3][0] : pct < 6 ? PCT_COL[4][0] : PCT_COL[5][0];
}
function mezclaHtml(p) {
  const tot = p.mix.reduce((a, b) => a + b, 0), n3 = INDS.map(i => p.mix[MIX.indexOf(i)]), suma = n3.reduce((a, b) => a + b, 0);
  if (!suma) return `<div class="mezcla"><b>Nuestras 3 industrias en esta AGEB</b><br><i>Ningún negocio de las 3 industrias${tot ? ` (hay ${fmt(tot)} negocios de otros giros)` : ''}</i></div>`;
  const pct = n => (100 * n / suma).toFixed(1);
  return `<div class="mezcla"><b>Nuestras 3 industrias en esta AGEB · ${suma} negocios</b>` +
    `<div class="apilada">${INDS.map((i, k) => n3[k] ? `<i title="${i}: ${pct(n3[k])}%" style="width:${100 * n3[k] / suma}%;background:${COL[i]}"></i>` : '').join('')}</div>` +
    `<div class="mz3">${INDS.map((i, k) => `<span><i class="punto ${ABR[i]}"></i>${CORTO[i]} <b>${pct(n3[k])}%</b> · ${n3[k]}</span>`).join('')}</div>` +
    `<small class="mz-nota">Son ${Math.round(100 * suma / tot)}% de los ${fmt(tot)} negocios de la AGEB</small></div>`;
}

function colorOport(p) {
  const t = ABR[expInd], est = p[t + '_est'], idx = p[t + '_idx'];
  if (p.objetivo === 0 && p.viviendas < 100) return '#f1ede6';
  if (est === 'recomendada') return '#2f7a4b';
  if (est === 'saturada') return '#c2412d';
  return idx >= 1 ? '#9cc7a6' : idx >= 0.5 ? '#f0d58c' : '#e8a77f';
}
function estilo(f) {
  const p = f.properties;
  const fill = capaMapa === 'nse' ? NSE_COL[p.nse] || '#eee' : capaMapa === 'perfil' ? PCOL[p.perfil] || '#ebe6dd'
    : capaMapa === 'mezcla' ? colorPct(p) : colorOport(p);
  return { weight: 0.6, color: '#fffdf9', fillOpacity: capaMapa === 'perfil' && !p.perfil ? 0.4 : 0.75, fillColor: fill };
}
function popupAgeb(p) {
  const i = expInd, t = ABR[i], est = { recomendada: 'zona recomendada', saturada: 'zona saturada', neutral: 'sin señal clara' }[p[t + '_est']];
  return `<b>${esc(p.colonia || 'AGEB ' + p.clave)}</b><br>Tipo de territorio: ${p.perfil ? p.perfil + ' · ' + PERFILES[p.perfil][0] : 'sin perfil (menos de 30 negocios)'}<br>` +
    `Nivel socioeconómico: ${p.nse} · ${fmt(p.viviendas)} viviendas (${fmt(p.objetivo)} A/B o C+)<hr style="margin:6px 0;border:0;border-top:1px solid #ddd">` +
    `<b>${i}</b> a 1.5 km: ${fmt(p[t + '_hog'])} hogares objetivo y ${p[t + '_neg']} negocios → ${p[t + '_idx']}x el promedio, ${est}` +
    (p[t + '_ip'] != null ? `<br>Índice de potencial: <b>${p[t + '_ip']}</b> de 100` : '') +
    `<hr style="margin:6px 0;border:0;border-top:1px solid #ddd">` + mezclaHtml(p);
}
function leyenda() {
  const filas = capaMapa === 'nse' ? Object.entries(NSE_COL).map(([k, v]) => [v, k])
    : capaMapa === 'perfil' ? Object.entries(PERFILES).map(([k, v]) => [PCOL[k], `${k} · ${v[0]}`]).concat([['#ebe6dd', 'Sin perfil']])
    : capaMapa === 'mezcla' ? PCT_COL.map(([c, t]) => [c, t])
    : [['#2f7a4b', 'Recomendada'], ['#9cc7a6', 'Arriba del promedio'], ['#f0d58c', '0.5 a 1 vez el promedio'], ['#e8a77f', 'Menos de la mitad'], ['#c2412d', 'Saturada'], ['#f1ede6', 'Casi sin viviendas']];
  document.getElementById('leyenda').innerHTML = 
    filas.map(([c, t]) => `<div class="fila"><span class="caja-l" style="background:${c}"></span>${t}</div>`).join('');
  document.getElementById('nota-mapa').textContent = capaMapa === 'oportunidad'
    ? 'Oportunidad: hogares de nivel A/B y C+ por negocio en 1.5 km, comparado con el promedio de la ciudad. Recomendada: 3,000+ hogares objetivo, 1.5 veces o más el promedio y estable con radios de 1 a 2 km. Saturada: mucha oferta y menos de la mitad del promedio.'
    : capaMapa === 'mezcla' ? `Porcentaje de los negocios de cada AGEB que son de ${expInd} (DENUE 2026). Da clic en una AGEB para ver cómo se reparten sus negocios entre las 10 industrias.`
    : capaMapa === 'perfil' ? 'Tipos de territorio de la Etapa 1: agrupamiento k-means de las AGEB con 30 o más negocios, ordenados del más central (A) al más periférico (D).'
    : 'Nivel socioeconómico predominante de cada AGEB según la regla AMAI, con base en el Censo 2020.';
}
function indicadores() {
  const t = ABR[expInd], cuenta = e => G.features.filter(f => f.properties[t + '_est'] === e).length;
  document.getElementById('indicadores').innerHTML =
    `<div><b>${fmt(N.filas.filter(f => N.industrias[f[2]] === expInd).length)}</b><span>negocios de ${CORTO[expInd].toLowerCase()}</span></div>` +
    `<div><b>${fmt(G.features.reduce((a, f) => a + f.properties.objetivo, 0))}</b><span>viviendas A/B y C+</span></div>` +
    (capaMapa === 'mezcla' ? `<div><b>${(100 * N.filas.filter(f => N.industrias[f[2]] === expInd).length / G.features.reduce((a, f) => a + f.properties.mix.reduce((x, y) => x + y, 0), 0)).toFixed(1)}%</b><span>de los negocios de Mérida son de esta industria</span></div><div><b>${G.features.filter(f => pctInd(f.properties).n > 0).length}</b><span>AGEB con al menos uno</span></div>`
      : `<div><b>${cuenta('recomendada')}</b><span>AGEB recomendadas</span></div><div><b>${cuenta('saturada')}</b><span>AGEB saturadas</span></div>`);
}
function listaZonas() {
  const el = document.getElementById('lista-zonas'), i = expInd, t = ABR[i];
  if (capaMapa === 'oportunidad') {
    const li = f => `<li data-clave="${f.properties.clave}">${esc(f.properties.colonia || f.properties.clave)} · ${f.properties[t + '_idx']}x</li>`;
    el.innerHTML = `<h5>Mejores zonas</h5><ol>${topZonas(i, 'recomendada', 6).map(li).join('')}</ol><h5>Saturadas</h5><ol>${topZonas(i, 'saturada', 5).map(li).join('')}</ol>`;
  } else if (capaMapa === 'mezcla') {
    const top = G.features.filter(f => pctInd(f.properties).tot >= 30).sort((a, b) => pctInd(b.properties).pct - pctInd(a.properties).pct).slice(0, 8);
    el.innerHTML = `<h5>Mayor porcentaje <small>(AGEB con 30+ negocios)</small></h5><ol>${top.map(f => `<li data-clave="${f.properties.clave}">${esc(f.properties.colonia || f.properties.clave)} · ${pctInd(f.properties).pct.toFixed(1)}%</li>`).join('')}</ol>`;
  } else { el.innerHTML = ''; return; }
  el.querySelectorAll('li').forEach(x => x.addEventListener('click', () => capaAgeb.eachLayer(l => {
    if (l.feature.properties.clave === x.dataset.clave) { mapa.fitBounds(l.getBounds(), { maxZoom: 15 }); l.openPopup(); } })));
}
// Solo los negocios de la industria elegida, y apagados al inicio para que se lean los colores de las zonas
function puntos() {
  if (capaPuntos) mapa.removeLayer(capaPuntos);
  const n = N.filas.filter(f => N.industrias[f[2]] === expInd).length;
  document.getElementById('ver-puntos-txt').textContent = `Mostrar los ${fmt(n)} negocios de ${CORTO[expInd].toLowerCase()}`;
  if (!document.getElementById('ver-puntos').checked) return;
  capaPuntos = L.layerGroup();
  N.filas.forEach(([lat, lon, ii, si, nom, per, zona]) => {
    if (N.industrias[ii] !== expInd) return;
    L.circleMarker([lat, lon], { radius: 4, weight: 1.2, color: '#fff', fillColor: COL[expInd], fillOpacity: 1 })
      .bindPopup(`<b>${esc(nom)}</b><br>${esc(N.subcategorias[si])}<br>${per} personas · zona ${zona}`).addTo(capaPuntos);
  });
  capaPuntos.addTo(mapa);
}
function iniciarMapa() {
  // Abre centrado en la mancha urbana (no en todo el municipio); se deja espacio a la derecha para el panel
  mapa = L.map('mapa', { scrollWheelZoom: false, zoomControl: true, zoomSnap: 0.25 }).setView([20.985, -89.585], 12.25);
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Mapa base &copy; Esri, HERE, Garmin, &copy; OpenStreetMap', maxZoom: 16 }).addTo(mapa);
  capaAgeb = L.geoJSON(G, { style: estilo, onEachFeature: (f, l) => l.bindPopup(() => popupAgeb(f.properties), { maxWidth: 360, minWidth: 300 }) }).addTo(mapa);
  document.getElementById('ver-puntos').addEventListener('change', puntos);
  document.querySelectorAll('#exp-ind button').forEach(b => b.addEventListener('click', () => {
    expInd = b.dataset.i; document.querySelectorAll('#exp-ind button').forEach(x => x.classList.toggle('on', x === b)); actualizarMapa(); }));
}
function actualizarMapa() {
  document.querySelectorAll('#seg-capa button').forEach(b => b.classList.toggle('on', b.dataset.c === capaMapa));
  capaAgeb.setStyle(estilo); leyenda(); indicadores(); listaZonas(); puntos();
}

/* ===================== CLIENTES TIPO ===================== */
function personas() {
  document.getElementById('personas').innerHTML = P.map(p => {
    const ini = p.nombre.split(' ').map(x => x[0]).slice(0, 2).join(''), sec = p.secciones;
    return `<article class="persona ${activa(p.industria) ? '' : 'fuera'}" style="--c:${COL[p.industria]}">
      <div class="p-cab"><div class="p-ini">${ini}</div><div><small>${p.subcategoria}</small><h3>${esc(p.nombre)}</h3><small>${esc(p.rol)}</small></div></div>
      <div class="p-chips">${p.datos.map(d => `<span>${esc(d.etiqueta)}: ${esc(d.valor)}</span>`).join('')}</div>
      <div class="p-cuerpo">
        ${sec.slice(1, 3).map(s => `<h5>${esc(s.titulo)}</h5><ul>${s.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}
        <details><summary>Ver ficha completa</summary>
          ${[sec[0], ...sec.slice(3)].map(s => `<h5>${esc(s.titulo)}</h5><ul>${s.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}
          <h5>Datos que la respaldan</h5>
          ${p.barras.map(b => `<div class="p-dato"><span>${esc(b.texto)}</span><b>${b.valor}%</b><div class="b"><i style="width:${b.valor}%"></i></div></div>`).join('')}
          <div class="p-fuente">${esc(p.fuente)}</div>
        </details></div></article>`;
  }).join('');
}

/* ===================== NAVEGACIÓN ===================== */
function pintar() {
  if (vista === 'decision') { matriz(); podio(); comparativa(); }
  if (vista === 'territorio') { grafZonas(); anatomia(); }
  if (vista === 'atractividad') { grafTam(); grafRanking(); grafCrec(); clienteIdeal(); }
  if (vista === 'competencia') { grafHhi(); dondeEntrar(); }
  if (vista === 'voz') { cifrasVoz(); semaforo(); grafSent(); nube(); ejemplos(); }
  if (vista === 'modelo') { cifrasPotencial(); pesosPotencial(); mapaPotencial(); mejoresPotencial(); validacionPotencial(); }
  if (vista === 'explorador') { if (!mapa) iniciarMapa(); mapa.invalidateSize(); actualizarMapa(); }
  if (vista === 'clientes') personas();
  if (vista === 'mapa3d') { if (!mapa3d && !libs3d) iniciar3d(); else if (mapa3d) { mapa3d.resize(); pintar3d(); } }
  if (vista === 'simulador') { if (!mapaSim) iniciarSim(); else mapaSim.invalidateSize(); pintarSim(); }
}
function ir(v, inicio) {
  if (!document.getElementById('v-' + v)) v = 'decision';
  vista = v;
  document.querySelectorAll('.vista').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  document.querySelectorAll('.recorrido a').forEach(a => a.classList.toggle('on', a.dataset.v === v));
  pintar();
  if (!inicio) window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.addEventListener('hashchange', () => ir(location.hash.slice(1)));
document.querySelectorAll('a.ir[data-capa]').forEach(a => a.addEventListener('click', () => { capaMapa = a.dataset.capa; }));
document.querySelectorAll('.toggle input').forEach(c => c.addEventListener('change', () => {
  const marcadas = [...document.querySelectorAll('.toggle input:checked')].map(x => x.value);
  if (!marcadas.length) { c.checked = true; return; } // siempre al menos una industria
  sel = INDS.filter(i => marcadas.includes(i)); pintar();
}));
document.querySelectorAll('#seg-capa button').forEach(b => b.addEventListener('click', () => { capaMapa = b.dataset.c; actualizarMapa(); }));
document.querySelectorAll('#seg-nube button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('#seg-nube button').forEach(x => x.classList.toggle('on', x === b)); sentNube = b.dataset.s; nube(); }));
document.querySelectorAll('#seg-ej button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('#seg-ej button').forEach(x => x.classList.toggle('on', x === b)); sentEj = b.dataset.s; pagEj = 0; ejemplos(); }));
document.getElementById('buscar').addEventListener('input', ejemplos);
document.getElementById('ej-ant').addEventListener('click', () => { pagEj--; ejemplos(); });
document.getElementById('ej-sig').addEventListener('click', () => { pagEj++; ejemplos(); });
document.querySelectorAll('#m3-ind button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('#m3-ind button').forEach(x => x.classList.toggle('on', x === b)); m3Ind = b.dataset.i; pintar3d(); }));
document.querySelectorAll('#m3-modo button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('#m3-modo button').forEach(x => x.classList.toggle('on', x === b)); m3Modo = b.dataset.m; pintar3d(); }));

ir((location.hash || '#decision').slice(1), true);
