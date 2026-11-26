import test from 'node:test';
import assert from 'node:assert/strict';
import {
  crc32, zipStore, gpxRoute, kmlRoute, csvRoute,
  rtz11Xml, furunoRtz10Xml, jrcRouteSheetCsv, buildExport, EXPORT_FORMATS,
} from '../src/exporters.mjs';

const PTS = [
  [51.95, 4.12],   // Rotterdam [lat, lon]
  [52.4, 3.9],
  [53.55, 9.97],   // Hamburg
];

/** Минимальный разбор store-архива: достаточно, чтобы проверить структуру. */
function unzip(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let eocd = -1;
  for (let i = buf.length - 22; i >= 0; i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  assert.ok(eocd >= 0, 'EOCD не найден');
  const count = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const dec = new TextDecoder();
  const files = {};
  for (let n = 0; n < count; n++) {
    assert.equal(dv.getUint32(p, true), 0x02014b50, 'битый central directory');
    const crc = dv.getUint32(p + 16, true);
    const size = dv.getUint32(p + 20, true);
    const nameLen = dv.getUint16(p + 28, true);
    const off = dv.getUint32(p + 42, true);
    const name = dec.decode(buf.subarray(p + 46, p + 46 + nameLen));
    assert.equal(dv.getUint32(off, true), 0x04034b50, 'битый local header');
    const lNameLen = dv.getUint16(off + 26, true);
    const data = buf.subarray(off + 30 + lNameLen, off + 30 + lNameLen + size);
    assert.equal(crc32(data), crc, 'CRC не сходится для ' + name);
    files[name] = dec.decode(data);
    p += 46 + nameLen;
  }
  return files;
}

test('crc32 совпадает с эталоном', () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
});

test('GPX: все точки на месте, широта первая', () => {
  const xml = gpxRoute(PTS, 'Rotterdam - Hamburg');
  assert.match(xml, /<gpx version="1.1" creator="floten\.app"/);
  assert.equal((xml.match(/<rtept /g) || []).length, 3);
  assert.match(xml, /<rtept lat="51\.95000000" lon="4\.12000000">/);
  assert.match(xml, /<rtept lat="53\.55000000" lon="9\.97000000">/);
});

test('KML: координаты в порядке lon,lat (требование формата)', () => {
  const xml = kmlRoute(PTS, 'Rotterdam - Hamburg');
  assert.equal((xml.match(/<Placemark>/g) || []).length, 4); // линия + 3 точки
  const line = xml.split('<LineString>')[1].split('</LineString>')[0];
  assert.match(line, /4\.12000000,51\.95000000,0/);
});

test('CSV: заголовок и три строки', () => {
  const csv = csvRoute(PTS, 'R-H');
  const lines = csv.trim().split('\r\n');
  assert.equal(lines.length, 5); // комментарий, шапка, 3 точки
  assert.equal(lines[2], '1,51.950000,4.120000');
});

test('RTZ: .rtz — это XML (по CIRM), а не архив', () => {
  const { bytes, fileName, mime } = buildExport('rtz11', PTS, 'Rotterdam - Hamburg');
  assert.equal(fileName, 'Rotterdam - Hamburg.rtz');
  assert.equal(mime, 'application/xml');
  const xml = new TextDecoder().decode(bytes);
  assert.ok(xml.startsWith('<?xml'), 'файл должен начинаться с XML-заголовка');
  assert.match(xml, /xmlns="http:\/\/www\.cirm\.org\/RTZ\/1\/1"/);
  assert.equal((xml.match(/<waypoint /g) || []).length, 3);
  assert.match(xml, /<position lat="51\.950000" lon="4\.120000"\/>/);
});

test('RTZ-контейнер .rtzp: zip, внутри один .rtz', () => {
  const { bytes, fileName, mime } = buildExport('rtzp', PTS, 'Rotterdam - Hamburg');
  assert.equal(fileName, 'Rotterdam - Hamburg.rtzp');
  assert.equal(mime, 'application/zip');
  const files = unzip(bytes);
  assert.deepEqual(Object.keys(files), ['Rotterdam - Hamburg.rtz']);
  assert.match(files['Rotterdam - Hamburg.rtz'], /cirm\.org\/RTZ\/1\/1/);
});

test('Furuno: RTZ 1.0 с расширениями и leg у всех точек кроме первой', () => {
  const { bytes } = buildExport('furuno', PTS, 'Rotterdam - Hamburg');
  const xml = new TextDecoder().decode(bytes);
  assert.match(xml, /<route version="1\.0" xmlns="http:\/\/www\.cirm\.org\/RTZ\/1\/0">/);
  assert.match(xml, /manufacturer="Furuno" name="AdditionalRouteInfo"/);
  assert.equal((xml.match(/<leg /g) || []).length, 2);
  assert.match(xml, /<schedules\/>/);
  assert.match(xml, /<position lat="53\.550000" lon="9\.970000"\/>/);
});

test('JRC route sheet: градусы-минуты и знаки N/E', () => {
  const csv = jrcRouteSheetCsv([[51.95, 4.12], [-33.9, 18.42]], 'R-H');
  const lines = csv.trim().split('\r\n');
  assert.equal(lines[0], '// ROUTE SHEET exported by JRC ECDIS.');
  assert.match(lines[4], /^000,51,57\.000,N,04,07\.200,E,\*\*\*,/);
  assert.match(lines[5], /^001,33,54\.000,S,18,25\.200,E,0\.50,0\.50,0\.50,012\.5,RL,23\.87,0\.50,00:00,E,$/);
});

test('скорость из панели попадает в Furuno и JRC', () => {
  const f = new TextDecoder().decode(buildExport('furuno', PTS, 'x', { speed: 14.5 }).bytes);
  assert.match(f, /speedMax="14\.500000"/);
  const j = jrcRouteSheetCsv(PTS, 'x', 14.5);
  assert.match(j, /014\.5,RL/);
  // без параметра остаются прежние дефолты
  assert.match(jrcRouteSheetCsv(PTS, 'x'), /012\.5,RL/);
});

test('все форматы собираются и дают непустой файл', () => {
  for (const f of EXPORT_FORMATS) {
    const out = buildExport(f, PTS, 'test');
    assert.ok(out.bytes.length > 40, f + ' пустой');
    assert.ok(out.fileName.startsWith('test'), f + ' имя файла');
  }
});

test('имя файла чистится от опасных символов', () => {
  const out = buildExport('gpx', PTS, '../etc/passwd');
  assert.equal(out.fileName, '.._etc_passwd.gpx');
});
