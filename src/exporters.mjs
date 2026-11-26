/**
 * Экспорт маршрута порт→порт в форматы, которые открывают судовые программы.
 *
 * Позиции здесь всегда [lat, lon] в градусах — как их отдаёт движок после
 * переворота из GeoJSON. Внутри KML порядок обратный (lon,lat), это требование
 * самого формата, а не ошибка.
 *
 * Форматы:
 *   gpx    — GPX 1.1 с <rte> (OpenCPN, qtVlm, Garmin, Navionics)
 *   rtz11  — CIRM/IEC RTZ: файл .rtz с XML внутри (см. CIRM Wiki: .rtz — это XML,
 *            zip-контейнер .rtzp — отдельный, необязательный формат)
 *   rtzp   — тот же маршрут в контейнере .rtzp (zip с .rtz внутри) — для съёмных носителей
 *   furuno — Furuno FMD-3200/3300, RTZ 1.0 + manufacturer-расширения
 *   jrc    — JRC Route Sheet CSV (Route → Export/Import)
 *   csv    — простая таблица точек
 *   kml    — Google Earth
 */

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ buf[i]) & 0xff];
  return (crc ^ 0xffffffff) >>> 0;
}

/** Zip без сжатия: RTZ — это архив, внутри которого лежит route.xml. */
export function zipStore(files) {
  const enc = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  // Фиксированная дата (1980-01-01 00:00) — чтобы одинаковый маршрут давал
  // побайтно одинаковый файл.
  const dosTime = 0;
  const dosDate = 0x0021;

  for (const f of files) {
    const name = enc.encode(f.name);
    const data = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
    const crc = crc32(data);

    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // имена в UTF-8
    lv.setUint16(8, 0, true); // store
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, name.length, true);
    lv.setUint16(28, 0, true);
    local.set(name, 30);
    parts.push(local, data);

    const cd = new Uint8Array(46 + name.length);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true);
    cv.setUint32(42, offset, true);
    cd.set(name, 46);
    central.push(cd);

    offset += local.length + data.length;
  }

  const cdSize = central.reduce((s, c) => s + c.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);

  const total = offset + cdSize + end.length;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const p of parts) { out.set(p, pos); pos += p.length; }
  for (const c of central) { out.set(c, pos); pos += c.length; }
  out.set(end, pos);
  return out;
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeName(s) {
  return String(s || 'route').replace(/[^\w\-. ]+/g, '_').trim() || 'route';
}

// ── GPX 1.1 ───────────────────────────────────────────────────────────
export function gpxRoute(positions, name) {
  const pts = (positions || []).map((p, i) =>
    '  <rtept lat="' + p[0].toFixed(8) + '" lon="' + p[1].toFixed(8) + '">\n' +
    '    <name>WP' + (i + 1) + '</name>\n' +
    '  </rtept>');
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<gpx version="1.1" creator="floten.app" xmlns="http://www.topografix.com/GPX/1/1">\n' +
    '  <metadata><name>' + esc(name) + '</name></metadata>\n' +
    '<rte>\n  <name>' + esc(name) + '</name>\n' + pts.join('\n') + '\n</rte>\n</gpx>\n';
}

// ── KML ───────────────────────────────────────────────────────────────
export function kmlRoute(positions, name) {
  const pts = (positions || []).map((p) => p[1].toFixed(8) + ',' + p[0].toFixed(8) + ',0');
  const marks = (positions || []).map((p, i) =>
    '    <Placemark><name>WP' + (i + 1) + '</name><Point><coordinates>' +
    p[1].toFixed(8) + ',' + p[0].toFixed(8) + ',0</coordinates></Point></Placemark>');
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<kml xmlns="http://www.opengis.net/kml/2.2"><Document>\n' +
    '  <name>' + esc(name) + '</name>\n' +
    '  <Style id="route"><LineStyle><color>ffd8c82e</color><width>3</width></LineStyle></Style>\n' +
    '  <Placemark><name>' + esc(name) + '</name><styleUrl>#route</styleUrl>\n' +
    '    <LineString><tessellate>1</tessellate><coordinates>\n      ' + pts.join('\n      ') +
    '\n    </coordinates></LineString></Placemark>\n' +
    marks.join('\n') + '\n</Document></kml>\n';
}

// ── CSV ───────────────────────────────────────────────────────────────
export function csvRoute(positions, name) {
  const rows = ['wp,lat,lon'];
  (positions || []).forEach((p, i) => rows.push((i + 1) + ',' + p[0].toFixed(6) + ',' + p[1].toFixed(6)));
  rows[0] = '# ' + safeName(name).replace(/,/g, ' ') + '\r\n' + rows[0];
  return rows.join('\r\n') + '\r\n';
}

// ── CIRM RTZ 1.1 ──────────────────────────────────────────────────────
export function rtz11Xml(positions, name) {
  const wps = (positions || []).map((p, i) =>
    '    <waypoint id="' + (i + 1) + '" name="WP' + (i + 1) + '">\n' +
    '      <position lat="' + p[0].toFixed(6) + '" lon="' + p[1].toFixed(6) + '"/>\n' +
    '    </waypoint>');
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<route version="1.1" xmlns="http://www.cirm.org/RTZ/1/1">\n' +
    '  <routeInfo routeName="' + esc(name) + '"/>\n' +
    '  <waypoints>\n' + wps.join('\n') + '\n  </waypoints>\n</route>\n';
}

// ── Furuno FMD-3200/3300 (RTZ 1.0 + extensions) ───────────────────────
export function furunoRtz10Xml(positions, name, speedKn) {
  const DEF = {
    radius: 0.2, xtd: 0.5, contour: 30, ukc: 2.0,
    speed: Number(speedKn) > 0 ? Number(speedKn) : 12.0,
    draught: 10.0, margin: 40.0,
  };
  const leg =
    '      <leg portsideXTD="' + DEF.xtd.toFixed(6) + '" starboardXTD="' + DEF.xtd.toFixed(6) +
    '" safetyContour="' + DEF.contour + '" geometryType="Loxodrome"' +
    ' speedMax="' + DEF.speed.toFixed(6) + '" draughtForward="' + DEF.draught.toFixed(6) +
    '" draughtAft="' + DEF.draught.toFixed(6) + '" staticUKC="' + DEF.ukc.toFixed(6) + '"/>\n' +
    '      <extensions>\n' +
    '        <extension manufacturer="Furuno" name="AdditionalLegInfo" version="1.0">\n' +
    '          <property margin="' + DEF.margin.toFixed(6) + '" parallelLine1="0.000000" parallelLine2="0.000000"/>\n' +
    '        </extension>\n      </extensions>\n';
  const wps = (positions || []).map((p, i) =>
    '    <!--No.' + (i + 1) + ' waypoint-->\n' +
    '    <waypoint id="' + (i + 1) + '" name="" radius="' + DEF.radius.toFixed(6) + '">\n' +
    '      <position lat="' + p[0].toFixed(6) + '" lon="' + p[1].toFixed(6) + '"/>\n' +
    (i === 0 ? '' : leg) + '    </waypoint>');
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<!--route node-->\n' +
    '<route version="1.0" xmlns="http://www.cirm.org/RTZ/1/0">\n' +
    '  <routeInfo routeName="' + esc(name) + '" optimizationMethod="MAX speed">\n' +
    '    <extensions>\n' +
    '      <extension manufacturer="Furuno" name="AdditionalRouteInfo" version="1.0">\n' +
    '        <property income="0" channelLimitMode="0" safetyContour="' + DEF.contour +
    '" ukcLimit="' + DEF.ukc.toFixed(6) + '"/>\n' +
    '      </extension>\n    </extensions>\n  </routeInfo>\n' +
    '  <waypoints>\n' + wps.join('\n') + '\n  </waypoints>\n  <schedules/>\n</route>\n';
}

// ── JRC Route Sheet CSV ───────────────────────────────────────────────
function pad2(n) { const s = String(Math.floor(n)); return s.length < 2 ? '0' + s : s; }
function pad3(n) { const s = String(Math.floor(n)); return s.length >= 3 ? s : ('000' + s).slice(-3); }
function pad3d(n) {
  const s = Number(n).toFixed(1);
  const dot = s.indexOf('.');
  return ('000' + s.slice(0, dot)).slice(-3) + s.slice(dot);
}
function degMin(v, pos, neg) {
  const a = Math.abs(Number(v) || 0);
  const d = Math.floor(a);
  const m = (a - d) * 60;
  const mm = m.toFixed(3);
  return pad2(d) + ',' + (Number(mm) < 10 ? '0' + mm : mm) + ',' + (v >= 0 ? pos : neg);
}

export function jrcRouteSheetCsv(positions, name, speedKn) {
  const spd = Number(speedKn) > 0 ? Number(speedKn) : 12.5;
  const title = String(name || 'route').replace(/[\r\n,]/g, ' ').slice(0, 64);
  const lines = [
    '// ROUTE SHEET exported by JRC ECDIS.',
    '// <<NOTE>>This strings // indicate comment column/cells. You can edit freely.',
    '// ' + title + ',<Normal>,',
    '// WPT No.,LAT,,,LON,,,PORT[NM],STBD[NM],Arr. Rad[NM],Speed[kn],Sail(RL/GC),ROT[deg/min],Turn Rad[NM],Time Zone,,Name',
  ];
  (positions || []).forEach((p, i) => {
    const lat = degMin(p[0], 'N', 'S');
    const lon = degMin(p[1], 'E', 'W');
    if (i === 0) {
      lines.push(pad3(i) + ',' + lat + ',' + lon + ',***,***,***,***,***,***,***,00:00,E,');
    } else {
      lines.push(pad3(i) + ',' + lat + ',' + lon +
        ',0.50,0.50,0.50,' + pad3d(spd) + ',RL,23.87,0.50,00:00,E,');
    }
  });
  return lines.join('\r\n') + '\r\n';
}

const FORMATS = {
  gpx: { ext: '.gpx', mime: 'application/gpx+xml', build: (p, n) => gpxRoute(p, n) },
  rtz11: { ext: '.rtz', mime: 'application/xml', build: (p, n) => rtz11Xml(p, n) },
  rtzp: { ext: '.rtzp', mime: 'application/zip', build: (p, n) => zipStore([{ name: safeName(n) + '.rtz', data: rtz11Xml(p, n) }]) },
  furuno: { ext: '.rtz', mime: 'application/xml', build: (p, n, o) => furunoRtz10Xml(p, n, o.speed) },
  jrc: { ext: '.csv', mime: 'text/csv', build: (p, n, o) => jrcRouteSheetCsv(p, n, o.speed) },
  csv: { ext: '.csv', mime: 'text/csv', build: (p, n) => csvRoute(p, n) },
  kml: { ext: '.kml', mime: 'application/vnd.google-earth.kml+xml', build: (p, n) => kmlRoute(p, n) },
};

export const EXPORT_FORMATS = Object.keys(FORMATS);

/** Собирает файл: { fileName, mime, bytes } — bytes это Uint8Array. */
export function buildExport(format, positions, name, opts) {
  const f = FORMATS[format] || FORMATS.gpx;
  const built = f.build(positions || [], name || 'route', opts || {});
  const tag = format === 'furuno' ? '_furuno' : format === 'jrc' ? '_jrc' : '';
  return {
    fileName: safeName(name) + tag + f.ext,
    mime: f.mime,
    bytes: typeof built === 'string' ? new TextEncoder().encode(built) : built,
  };
}
