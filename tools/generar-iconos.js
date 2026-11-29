/* ==========================================================
   generar-iconos.js — Genera los íconos PNG de la app.
   Uso: node tools/generar-iconos.js
   Crea: img/icons/icon-192.png e img/icons/icon-512.png
   ========================================================== */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const CARPETA_SALIDA = path.join(__dirname, '..', 'img', 'icons');
const TAMANOS = [192, 512];
const FONDO = [0x1f, 0x4d, 0x3a];
const FIGURA = [0xf4, 0xf1, 0xe8];
const SUBMUESTRAS = 4;

const FORMAS = [
  { cx: 0.5, cy: 0.62, rx: 0.19, ry: 0.15, giro: 0 },
  { cx: 0.29, cy: 0.47, rx: 0.06, ry: 0.085, giro: -0.4 },
  { cx: 0.41, cy: 0.34, rx: 0.065, ry: 0.09, giro: -0.12 },
  { cx: 0.59, cy: 0.34, rx: 0.065, ry: 0.09, giro: 0.12 },
  { cx: 0.71, cy: 0.47, rx: 0.06, ry: 0.085, giro: 0.4 }
];

function dentro(x, y) {
  return FORMAS.some((forma) => {
    const dx = x - forma.cx;
    const dy = y - forma.cy;
    const u = dx * Math.cos(forma.giro) + dy * Math.sin(forma.giro);
    const v = -dx * Math.sin(forma.giro) + dy * Math.cos(forma.giro);
    return (u / forma.rx) ** 2 + (v / forma.ry) ** 2 <= 1;
  });
}

function dibujar(tamano) {
  const rgb = Buffer.alloc(tamano * tamano * 3);
  for (let py = 0; py < tamano; py++) {
    for (let px = 0; px < tamano; px++) {
      let cubierto = 0;
      for (let sy = 0; sy < SUBMUESTRAS; sy++) {
        for (let sx = 0; sx < SUBMUESTRAS; sx++) {
          const x = (px + (sx + 0.5) / SUBMUESTRAS) / tamano;
          const y = (py + (sy + 0.5) / SUBMUESTRAS) / tamano;
          if (dentro(x, y)) cubierto++;
        }
      }
      const parte = cubierto / (SUBMUESTRAS * SUBMUESTRAS);
      const posicion = (py * tamano + px) * 3;
      for (let canal = 0; canal < 3; canal++) {
        rgb[posicion + canal] = Math.round(FONDO[canal] + (FIGURA[canal] - FONDO[canal]) * parte);
      }
    }
  }
  return rgb;
}

const TABLA_CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = TABLA_CRC[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function bloque(tipo, datos) {
  const largo = Buffer.alloc(4);
  largo.writeUInt32BE(datos.length);
  const cuerpo = Buffer.concat([Buffer.from(tipo, 'ascii'), datos]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(cuerpo));
  return Buffer.concat([largo, cuerpo, crc]);
}

function codificarPng(tamano, rgb) {
  const bytesFila = tamano * 3;
  const filas = Buffer.alloc((bytesFila + 1) * tamano);
  for (let y = 0; y < tamano; y++) {
    const inicio = y * (bytesFila + 1);
    filas[inicio] = 0;
    rgb.copy(filas, inicio + 1, y * bytesFila, (y + 1) * bytesFila);
  }

  const encabezado = Buffer.alloc(13);
  encabezado.writeUInt32BE(tamano, 0);
  encabezado.writeUInt32BE(tamano, 4);
  encabezado[8] = 8;
  encabezado[9] = 2;

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bloque('IHDR', encabezado),
    bloque('IDAT', zlib.deflateSync(filas)),
    bloque('IEND', Buffer.alloc(0))
  ]);
}

fs.mkdirSync(CARPETA_SALIDA, { recursive: true });
for (const tamano of TAMANOS) {
  const archivo = path.join(CARPETA_SALIDA, `icon-${tamano}.png`);
  fs.writeFileSync(archivo, codificarPng(tamano, dibujar(tamano)));
  console.log(`icon-${tamano}.png  ${fs.statSync(archivo).size} bytes`);
}
