/* Draws the 8-bit home-screen icons. No image library required. */
var fs = require("fs");
var path = require("path");
var zlib = require("zlib");

var SRC = 32;

function crc32(buf) {
  var table = crc32.table;
  if (!table) {
    table = crc32.table = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      table[n] = c >>> 0;
    }
  }
  var crc = 0xffffffff;
  for (var i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  var len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  var name = Buffer.from(type);
  var crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])), 0);
  return Buffer.concat([len, name, data, crc]);
}

function png(w, h, rgba) {
  var ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  var raw = Buffer.alloc((w * 4 + 1) * h);
  for (var y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  var sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

function hex(color) {
  var n = parseInt(color.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
}

var plate = new Uint8Array(SRC * SRC * 4);
function put(x, y, color) {
  if (x < 0 || y < 0 || x >= SRC || y >= SRC) return;
  var p = hex(color);
  var i = (y * SRC + x) * 4;
  plate[i] = p[0];
  plate[i + 1] = p[1];
  plate[i + 2] = p[2];
  plate[i + 3] = p[3];
}
function fill(x, y, w, h, color) {
  for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) put(x + xx, y + yy, color);
}

fill(0, 0, 32, 32, "#0c0a10");
fill(1, 1, 30, 2, "#e2b656");
fill(1, 29, 30, 2, "#e2b656");
fill(1, 1, 2, 30, "#e2b656");
fill(29, 1, 2, 30, "#e2b656");
fill(7, 7, 18, 16, "#f3ead7");
fill(8, 8, 7, 14, "#d8c8a4");
fill(17, 8, 7, 14, "#c4b48a");
fill(15, 7, 2, 16, "#8a5a32");
fill(9, 10, 4, 1, "#6e6458");
fill(9, 13, 4, 1, "#6e6458");
fill(9, 16, 3, 1, "#6e6458");
fill(18, 10, 4, 1, "#6e6458");
fill(18, 13, 4, 1, "#6e6458");
fill(18, 16, 3, 1, "#6e6458");
fill(12, 24, 8, 3, "#7a3030");
fill(14, 23, 4, 1, "#e6b48a");

function scale(size) {
  var out = Buffer.alloc(size * size * 4);
  var step = size / SRC;
  for (var y = 0; y < size; y++) {
    var sy = Math.min(SRC - 1, Math.floor(y / step));
    for (var x = 0; x < size; x++) {
      var sx = Math.min(SRC - 1, Math.floor(x / step));
      var from = (sy * SRC + sx) * 4;
      var to = (y * size + x) * 4;
      out[to] = plate[from];
      out[to + 1] = plate[from + 1];
      out[to + 2] = plate[from + 2];
      out[to + 3] = plate[from + 3];
    }
  }
  return out;
}

var dir = path.join(__dirname, "..", "icons");
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "icon-192.png"), png(192, 192, scale(192)));
fs.writeFileSync(path.join(dir, "icon-512.png"), png(512, 512, scale(512)));
console.log("icons written");
