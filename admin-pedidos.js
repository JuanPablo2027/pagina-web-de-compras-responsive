/* =========================================================
   Administrador Frescania · Historial de pedidos
   - Consulta, filtros, detalle y cambio de estado.
   - Exporta a Excel (.xlsx) y CSV.
   Los datos vienen de `Fuente`. Hoy es una fuente de DEMOSTRACIÓN
   con pedidos inventados; cuando se elija la base de datos solo hay
   que cambiar `Fuente` (listar / cambiarEstado).

   Forma de un pedido:
   { id, numero:"F-0001", creado: Date, estado:"nuevo|confirmado|entregado|cancelado",
     cliente:{ nombre, tel, dir }, entrega:"AAAA-MM-DD"|null, notas,
     items:[{ productoId, producto, categoria, presentacion, cantidad, precio, subtotal }],
     total }
   Usa $, esc, norm y fmt definidos en admin.html.
   ========================================================= */
(() => {
const ESTADOS = [
  { id:"nuevo",      label:"Nuevo" },
  { id:"confirmado", label:"Confirmado" },
  { id:"entregado",  label:"Entregado" },
  { id:"cancelado",  label:"Cancelado" },
];
const estadoLabel = id => ESTADOS.find(e => e.id === id)?.label || id;

/* ---------- Fuente de datos ---------- */
const Fuente = demoSource();

function demoSource(){
  let cache = null;
  return {
    demo: true,
    async listar(){ if (!cache) cache = demoOrders(); return cache; },
    async cambiarEstado(id, estado){ const o = cache?.find(x => x.id === id); if (o) o.estado = estado; },
  };
}
// Pedidos inventados, siempre iguales (semilla fija), sobre el catálogo real.
function demoOrders(){
  let seed = 20241;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const clientes = [
    ["Restaurante Ejemplo Uno", "300 000 0001", "Calle 1 # 2-03"],
    ["Café Demo", "300 000 0002", "Carrera 4 # 5-06"],
    ["Bistró de Prueba", "300 000 0003", "Avenida 7 # 8-09"],
    ["Hotel Muestra", "300 000 0004", "Calle 10 # 11-12"],
    ["Pastelería Ficticia", "300 000 0005", "Carrera 13 # 14-15"],
    ["Cliente de Ejemplo A", "300 000 0006", "Calle 16 # 17-18, apto 201"],
    ["Cliente de Ejemplo B", "300 000 0007", ""],
    ["Cocina Demo 21", "300 000 0008", "Diagonal 19 # 20-21"],
    ["Catering Prueba", "300 000 0009", "Transversal 22 # 23-24"],
  ];
  const notas = ["", "", "", "Entregar antes de las 10 a.m.", "Flores en tonos rosados", "Llamar al llegar", "Factura a nombre del restaurante"];
  const out = [], now = new Date(), N = 46;
  for (let i = 0; i < N; i++) {
    const daysAgo = Math.floor((N - 1 - i) * 1.4 + rnd() * 1.2);
    const d = new Date(now); d.setDate(d.getDate() - daysAgo);
    d.setHours(7 + Math.floor(rnd() * 12), Math.floor(rnd() * 60), 0, 0);
    if (d > now) d.setTime(now.getTime() - 3600e3 * (1 + rnd() * 3));
    const [nombre, tel, dir] = pick(clientes);
    const items = [], used = new Set(), n = 1 + Math.floor(rnd() * 4);
    while (items.length < n) {
      const p = pick(PRODUCTS); if (used.has(p.id)) continue; used.add(p.id);
      const s = rnd() < .7 || p.sizes.length === 1 ? 0 : 1, cantidad = 1 + Math.floor(rnd() * 3), precio = p.prices[s];
      items.push({ productoId:p.id, producto:p.name, categoria:catById[p.cat].name, presentacion:p.sizes[s], cantidad, precio, subtotal:precio * cantidad });
    }
    const estado = daysAgo <= 1 ? (rnd() < .7 ? "nuevo" : "confirmado")
      : daysAgo <= 4 ? pick(["confirmado", "entregado", "nuevo"])
      : rnd() < .1 ? "cancelado" : "entregado";
    const entrega = new Date(d); entrega.setDate(entrega.getDate() + 1 + Math.floor(rnd() * 2));
    out.push({ id:"demo-" + (i + 1), numero:"F-" + String(i + 1).padStart(4, "0"), creado:d, estado,
      cliente:{ nombre, tel, dir }, entrega: rnd() < .75 ? isoDate(entrega) : null, notas: pick(notas),
      items, total: items.reduce((a, x) => a + x.subtotal, 0) });
  }
  return out.sort((a, b) => b.creado - a.creado);
}

/* ---------- Utilidades de fecha ---------- */
function isoDate(d){ return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const fDate = d => d.toLocaleDateString("es-CO", { day:"2-digit", month:"short", year:"numeric" });
const fTime = d => d.toLocaleTimeString("es-CO", { hour:"numeric", minute:"2-digit" });
const fLong = iso => new Date(iso + "T12:00").toLocaleDateString("es-CO", { weekday:"long", day:"numeric", month:"long" });
const ddmmyyyy = d => `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
const hhmm = d => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

/* ---------- Estado de la vista ---------- */
let ALL = [], loaded = false, loading = null;
let q = "", range = "30", from = "", to = "", estado = "todos", shown = 50;

function rangeBounds(){
  const today = startOfDay(new Date()), dayMs = 864e5;
  switch (range) {
    case "today": return [today, null];
    case "7": return [new Date(today - 6 * dayMs), null];
    case "30": return [new Date(today - 29 * dayMs), null];
    case "month": return [new Date(today.getFullYear(), today.getMonth(), 1), null];
    case "prev": return [new Date(today.getFullYear(), today.getMonth() - 1, 1), new Date(today.getFullYear(), today.getMonth(), 1)];
    case "custom": return [from ? new Date(from + "T00:00") : null, to ? new Date(new Date(to + "T00:00").getTime() + dayMs) : null];
    default: return [null, null];
  }
}
function inRange(o){ const [a, b] = rangeBounds(); return (!a || o.creado >= a) && (!b || o.creado < b); }
function matches(o){
  if (!q) return true;
  const hay = norm([o.numero, o.cliente.nombre, o.cliente.tel, o.cliente.dir, o.notas, ...o.items.map(i => i.producto)].join(" "));
  return norm(q).split(/\s+/).every(w => hay.includes(w));
}
const filteredNoState = () => ALL.filter(o => inRange(o) && matches(o));
const filtered = () => filteredNoState().filter(o => estado === "todos" || o.estado === estado);

/* ---------- Render ---------- */
function itemsSummary(o){
  const t = o.items.map(i => `${i.cantidad} × ${i.producto} (${i.presentacion})`);
  return t.length > 2 ? `${t.slice(0, 2).join(", ")} y ${t.length - 2} más` : t.join(", ");
}
function renderPedidos(){
  const base = filteredNoState(), list = filtered();
  // chips de estado con conteo
  const count = id => base.filter(o => id === "todos" || o.estado === id).length;
  $("#oStates").innerHTML = [{ id:"todos", label:"Todos" }, ...ESTADOS].map(e =>
    `<button class="chip" data-st="${e.id}" aria-pressed="${estado === e.id}">${e.label} <span class="n">${count(e.id)}</span></button>`).join("");
  // resumen
  const valid = list.filter(o => o.estado !== "cancelado");
  const sales = valid.reduce((a, o) => a + o.total, 0);
  $("#oCount").textContent = list.length;
  $("#oSales").textContent = fmt(sales);
  $("#oAvg").textContent = fmt(valid.length ? Math.round(sales / valid.length) : 0);
  $("#oNew").textContent = ALL.filter(o => o.estado === "nuevo").length;
  $("#newCount").textContent = ALL.filter(o => o.estado === "nuevo").length || "";
  // tabla
  if (!list.length) {
    $("#oList").innerHTML = `<div class="oempty"><b>No hay pedidos</b>${ALL.length ? "Prueba con otro periodo, estado o búsqueda." : "Cuando los clientes envíen pedidos desde la tienda, aparecerán aquí."}</div>`;
    return;
  }
  const rows = list.slice(0, shown).map(o => `
    <tr data-o="${esc(o.id)}">
      <td class="num"><button data-open="${esc(o.id)}" aria-label="Ver pedido ${esc(o.numero)}">${esc(o.numero)}</button></td>
      <td class="when">${fDate(o.creado)}<small>${fTime(o.creado)}</small></td>
      <td class="cli"><b>${esc(o.cliente.nombre)}</b><small>${esc(o.cliente.tel)}</small></td>
      <td class="items">${esc(itemsSummary(o))}</td>
      <td class="tot">${fmt(o.total)}</td>
      <td class="stc"><span class="badge-st st-${o.estado}">${estadoLabel(o.estado)}</span></td>
    </tr>`).join("");
  $("#oList").innerHTML = `
    <table class="otable">
      <thead><tr><th>N°</th><th>Fecha</th><th>Cliente</th><th>Productos</th><th class="r">Total</th><th>Estado</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    ${list.length > shown ? `<div class="omore"><button class="btn btn-ghost" id="oMore">Ver más (${list.length - shown} restantes)</button></div>` : `<div class="omore"></div>`}`;
}

/* ---------- Detalle ---------- */
let openId = null, lastFocus = null;
function openOrder(id){
  const o = ALL.find(x => x.id === id); if (!o) return;
  openId = id; lastFocus = document.activeElement;
  $("#odTitle").innerHTML = `Pedido ${esc(o.numero)}<small>${fDate(o.creado)} · ${fTime(o.creado)}</small>`;
  const telDigits = o.cliente.tel.replace(/\D/g, "");
  const waNum = telDigits.length === 10 ? "57" + telDigits : telDigits;
  $("#odBody").innerHTML = `
    <div class="od-sec">
      <h3>Estado</h3>
      <div class="od-states" role="group" aria-label="Estado del pedido">
        ${ESTADOS.map(e => `<button class="st-${e.id}" data-setst="${e.id}" aria-pressed="${o.estado === e.id}">${e.label}</button>`).join("")}
      </div>
      ${Fuente.demo ? `<p class="od-note">En la demostración el estado cambia solo en esta pantalla.</p>` : ""}
    </div>
    <div class="od-sec">
      <h3>Cliente</h3>
      <dl class="kv">
        <dt>Nombre</dt><dd>${esc(o.cliente.nombre)}</dd>
        <dt>Teléfono</dt><dd>${esc(o.cliente.tel)}</dd>
        <dt>Dirección</dt><dd>${o.cliente.dir ? esc(o.cliente.dir) : "—"}</dd>
        <dt>Entrega</dt><dd>${o.entrega ? esc(fLong(o.entrega)) : "Sin fecha"}</dd>
        <dt>Notas</dt><dd>${o.notas ? esc(o.notas) : "—"}</dd>
      </dl>
    </div>
    <div class="od-sec">
      <h3>Productos</h3>
      <table class="od-items">
        ${o.items.map(i => `<tr><td>${i.cantidad} × ${esc(i.producto)}<small>${esc(i.categoria)} · ${esc(i.presentacion)} · ${fmt(i.precio)} c/u</small></td><td>${fmt(i.subtotal)}</td></tr>`).join("")}
      </table>
      <div class="od-total"><span>Total</span><strong>${fmt(o.total)}</strong></div>
    </div>
    <div class="od-actions">
      ${waNum ? `<a class="btn btn-wa" href="https://wa.me/${waNum}" target="_blank" rel="noopener">Escribir por WhatsApp</a>` : ""}
      ${telDigits ? `<a class="btn btn-ghost" href="tel:${telDigits}">Llamar</a>` : ""}
    </div>`;
  $("#oDrawer").classList.add("on"); $("#oScrim").classList.add("on");
  $("#oDrawer").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  setTimeout(() => $("#odClose").focus(), 50);
}
function closeOrder(){
  if (!openId) return;
  openId = null;
  $("#oDrawer").classList.remove("on"); $("#oScrim").classList.remove("on");
  $("#oDrawer").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  lastFocus?.focus?.();
}

/* ---------- Exportar ---------- */
const COLS_PEDIDOS = ["N° pedido", "Fecha", "Hora", "Estado", "Cliente", "Teléfono", "Dirección", "Fecha de entrega", "Notas", "Productos", "Artículos", "Total"];
const COLS_DETALLE = ["N° pedido", "Fecha", "Hora", "Estado", "Cliente", "Teléfono", "Categoría", "Producto", "Presentación", "Cantidad", "Precio unitario", "Subtotal"];
// Tipos por columna: s = texto, d = fecha, t = hora, n = número, m = dinero
const TYPES_PEDIDOS = "sdtssssdssnm".split("");
const TYPES_DETALLE = "sdtssssssnmm".split("");
const entregaDate = o => o.entrega ? new Date(o.entrega + "T00:00") : null;
const rowsPedidos = list => list.map(o => [o.numero, o.creado, o.creado, estadoLabel(o.estado), o.cliente.nombre, o.cliente.tel, o.cliente.dir,
  entregaDate(o), o.notas, o.items.map(i => `${i.cantidad} x ${i.producto} (${i.presentacion})`).join("; "),
  o.items.reduce((a, i) => a + i.cantidad, 0), o.total]);
const rowsDetalle = list => list.flatMap(o => o.items.map(i => [o.numero, o.creado, o.creado, estadoLabel(o.estado), o.cliente.nombre, o.cliente.tel,
  i.categoria, i.producto, i.presentacion, i.cantidad, i.precio, i.subtotal]));

function fileStem(){
  const [a, b] = rangeBounds();
  const end = b ? new Date(b - 1) : new Date();
  return `pedidos-frescania_${a ? isoDate(a) + "_a_" : "hasta_"}${isoDate(end)}`;
}
function download(blob, name){
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/* CSV: separador ";" y BOM UTF-8 para que Excel en español lo abra bien */
function toCSV(cols, types, rows){
  const cell = (v, t) => {
    if (v === null || v === undefined || v === "") return "";
    if (t === "d") v = ddmmyyyy(v);
    else if (t === "t") v = hhmm(v);
    else if (t === "n" || t === "m") return String(v);
    v = String(v);
    if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;            // evita fórmulas al abrir en Excel
    return /[";\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  };
  const lines = [cols.map(c => cell(c, "s")).join(";"), ...rows.map(r => r.map((v, i) => cell(v, types[i])).join(";"))];
  return new Blob(["\uFEFF" + lines.join("\r\n") + "\r\n"], { type:"text/csv;charset=utf-8" });
}

/* XLSX mínimo (sin librerías): ZIP sin compresión + SpreadsheetML */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b){ let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zip(files){   // files: [{ name, data: string }]
  const enc = new TextEncoder(), parts = [], central = [];
  const now = new Date();
  const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name), data = enc.encode(f.data), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint16(10, dosTime, true); h.setUint16(12, dosDate, true); h.setUint32(14, crc, true);
    h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
    parts.push(new Uint8Array(h.buffer), name, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
    c.setUint16(12, dosTime, true); c.setUint16(14, dosDate, true); c.setUint32(16, crc, true);
    c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true);
    c.setUint32(42, offset, true);
    central.push(new Uint8Array(c.buffer), name);
    offset += 30 + name.length + data.length;
  }
  const cdSize = central.reduce((a, b) => a + b.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
  e.setUint32(12, cdSize, true); e.setUint32(16, offset, true);
  return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
const xesc = s => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
const colName = i => { let s = ""; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
// Fecha/hora local → número de serie de Excel
const serial = d => (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()) - Date.UTC(1899, 11, 30)) / 864e5;
// estilos: 0 normal · 1 encabezado · 2 fecha · 3 hora · 4 dinero · 5 entero
const STYLE = { s:0, d:2, t:3, m:4, n:5 };
function sheetXML(cols, types, rows, widths){
  const last = colName(cols.length - 1) + (rows.length + 1);
  const cellXML = (v, t, ref) => {
    if (v === null || v === undefined || v === "") return "";
    if (t === "d" || t === "t") return `<c r="${ref}" s="${STYLE[t]}"><v>${t === "d" ? Math.floor(serial(v)) : serial(v)}</v></c>`;
    if (t === "n" || t === "m") return `<c r="${ref}" s="${STYLE[t]}"><v>${Number(v)}</v></c>`;
    return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xesc(v)}</t></is></c>`;
  };
  const head = `<row r="1">${cols.map((c, i) => `<c r="${colName(i)}1" t="inlineStr" s="1"><is><t>${xesc(c)}</t></is></c>`).join("")}</row>`;
  const body = rows.map((r, ri) => `<row r="${ri + 2}">${r.map((v, i) => cellXML(v, types[i], colName(i) + (ri + 2))).join("")}</row>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:${last}"/>
<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="15"/>
<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>
<sheetData>${head}${body}</sheetData>
<autoFilter ref="A1:${last}"/></worksheet>`;
}
function toXLSX(sheets){   // [{ name, cols, types, rows, widths }]
  const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheets>${sheets.map((s, i) => `<sheet name="${xesc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets>
<definedNames>${sheets.map((s, i) => `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${xesc(s.name)}'!$A$1:$${colName(s.cols.length - 1)}$${s.rows.length + 1}</definedName>`).join("")}</definedNames>
</workbook>`;
  const wbRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}
<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="3"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="hh:mm"/><numFmt numFmtId="166" formatCode="&quot;$&quot;\\ #,##0"/></numFmts>
<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF6B4A2B"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="6">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="166" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="1" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;
  const types = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}
</Types>`;
  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
  return zip([
    { name:"[Content_Types].xml", data:types },
    { name:"_rels/.rels", data:rels },
    { name:"xl/workbook.xml", data:wb },
    { name:"xl/_rels/workbook.xml.rels", data:wbRels },
    { name:"xl/styles.xml", data:styles },
    ...sheets.map((s, i) => ({ name:`xl/worksheets/sheet${i + 1}.xml`, data:sheetXML(s.cols, s.types, s.rows, s.widths) })),
  ]);
}

function exportar(kind){
  const list = filtered();
  if (!list.length) { oNotice("No hay pedidos en este filtro para exportar.", "err"); return; }
  const stem = fileStem();
  if (kind === "xlsx") {
    download(toXLSX([
      { name:"Pedidos", cols:COLS_PEDIDOS, types:TYPES_PEDIDOS, rows:rowsPedidos(list), widths:[11, 12, 8, 12, 28, 15, 30, 15, 30, 60, 10, 14] },
      { name:"Detalle", cols:COLS_DETALLE, types:TYPES_DETALLE, rows:rowsDetalle(list), widths:[11, 12, 8, 12, 28, 15, 20, 34, 14, 10, 15, 14] },
    ]), stem + ".xlsx");
  } else if (kind === "csv-pedidos") {
    download(toCSV(COLS_PEDIDOS, TYPES_PEDIDOS, rowsPedidos(list)), stem + ".csv");
  } else {
    download(toCSV(COLS_DETALLE, TYPES_DETALLE, rowsDetalle(list)), stem + "_detalle.csv");
  }
  oNotice(`Descargando ${list.length} ${list.length === 1 ? "pedido" : "pedidos"}${Fuente.demo ? " (datos de ejemplo)" : ""}.`, "ok");
}
function oNotice(text, kind){
  $("#oNotice").innerHTML = text ? `<div class="notice ${kind}">${kind === "ok" ? "✓" : "!"}<span>${esc(text)}</span></div>` : "";
  clearTimeout(oNotice.t); if (text) oNotice.t = setTimeout(() => oNotice(""), 5000);
}

/* ---------- Pestañas ---------- */
function setTab(tab, push){
  const ped = tab === "pedidos";
  $("#tabProductos").hidden = ped; $("#tabPedidos").hidden = !ped;
  $("#tabBtnProductos").setAttribute("aria-selected", !ped); $("#tabBtnPedidos").setAttribute("aria-selected", ped);
  if (push) history.replaceState(null, "", ped ? "#pedidos" : location.pathname + location.search);
  if (ped) ensureLoaded();
}
async function ensureLoaded(){
  if (loaded) return renderPedidos();
  if (!loading) {
    $("#oList").innerHTML = `<div class="oempty"><b>Cargando pedidos…</b></div>`;
    loading = Fuente.listar().then(list => { ALL = list; loaded = true; $("#oDemo").hidden = !Fuente.demo; renderPedidos(); })
      .catch(e => { $("#oList").innerHTML = `<div class="oempty"><b>No se pudieron cargar los pedidos</b>${esc(e.message || "")}</div>`; })
      .finally(() => { loading = null; });
  }
  return loading;
}

/* ---------- Eventos ---------- */
document.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => setTab(b.dataset.tab, true));
$("#oq").addEventListener("input", e => { q = e.target.value.trim(); shown = 50; renderPedidos(); });
$("#oRange").addEventListener("change", e => {
  range = e.target.value; shown = 50;
  $("#oDates").hidden = range !== "custom";
  if (range === "custom" && !from && !to) { const t = new Date(); $("#oTo").value = to = isoDate(t); t.setDate(t.getDate() - 29); $("#oFrom").value = from = isoDate(t); }
  renderPedidos();
});
$("#oFrom").addEventListener("change", e => { from = e.target.value; renderPedidos(); });
$("#oTo").addEventListener("change", e => { to = e.target.value; renderPedidos(); });
$("#oStates").addEventListener("click", e => { const b = e.target.closest("[data-st]"); if (b) { estado = b.dataset.st; shown = 50; renderPedidos(); } });
$("#oList").addEventListener("click", e => {
  if (e.target.closest("#oMore")) { shown += 50; renderPedidos(); return; }
  const tr = e.target.closest("[data-o]"); if (tr) openOrder(tr.dataset.o);
});
$("#odBody").addEventListener("click", async e => {
  const b = e.target.closest("[data-setst]"); if (!b || !openId) return;
  const id = openId, st = b.dataset.setst;
  try { await Fuente.cambiarEstado(id, st); } catch (err) { oNotice("No se pudo cambiar el estado: " + err.message, "err"); return; }
  const o = ALL.find(x => x.id === id); if (o) o.estado = st;
  document.querySelectorAll("#odBody [data-setst]").forEach(x => x.setAttribute("aria-pressed", x.dataset.setst === st));
  renderPedidos();
});
$("#odClose").onclick = closeOrder;
$("#oScrim").onclick = closeOrder;
// menú Exportar
const expBtn = $("#expBtn"), expMenu = $("#expMenu");
const setMenu = on => { expMenu.hidden = !on; expBtn.setAttribute("aria-expanded", on); if (on) expMenu.querySelector("button").focus(); };
expBtn.onclick = e => { e.stopPropagation(); setMenu(expMenu.hidden); };
expMenu.addEventListener("click", e => { const b = e.target.closest("[data-exp]"); if (!b) return; setMenu(false); exportar(b.dataset.exp); expBtn.focus(); });
document.addEventListener("click", e => { if (!expMenu.hidden && !e.target.closest(".exp")) setMenu(false); });
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (!expMenu.hidden) { setMenu(false); expBtn.focus(); } else closeOrder();
});

window.onPanelOpen = () => {
  setTab(location.hash === "#pedidos" ? "pedidos" : "productos");
  // Carga en segundo plano para mostrar el número de pedidos nuevos en la pestaña
  ensureLoaded();
};
window.onPanelClose = () => { closeOrder(); ALL = []; loaded = false; $("#newCount").textContent = ""; };
})();
