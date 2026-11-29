/* ==========================================================
   generar-audio.js — Genera los efectos de sonido de la app (archivos .wav).
   Uso: node tools/generar-audio.js
   Crea: audio/acierto.wav, audio/error.wav, audio/victoria.wav, audio/ficha.wav
   ========================================================== */

const fs = require('fs');
const path = require('path');

const TASA = 22050;
const CARPETA_SALIDA = path.join(__dirname, '..', 'audio');

const NOTAS = {
  DO4: 261.63,
  MI4: 329.63,
  DO5: 523.25,
  MI5: 659.25,
  SOL5: 783.99,
  LA5: 880.0,
  DO6: 1046.5
};

const NORMALIZAR = 1 + 0.25 + 0.1;

function nota(frecuencia, duracion, volumen) {
  const total = Math.floor(TASA * duracion);
  const muestras = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const t = i / TASA;
    const fase = 2 * Math.PI * frecuencia * t;
    const onda = (Math.sin(fase) + 0.25 * Math.sin(2 * fase) + 0.1 * Math.sin(3 * fase)) / NORMALIZAR;
    const ataque = Math.min(1, t / 0.005);
    const caida = Math.exp((-3 * t) / duracion);
    const final = Math.min(1, (total - i) / (TASA * 0.01));
    muestras[i] = onda * ataque * caida * final * volumen;
  }
  return muestras;
}

function unir(...tramos) {
  const salida = new Float32Array(tramos.reduce((suma, tramo) => suma + tramo.length, 0));
  let posicion = 0;
  for (const tramo of tramos) {
    salida.set(tramo, posicion);
    posicion += tramo.length;
  }
  return salida;
}

function mezclar(...tramos) {
  const salida = new Float32Array(Math.max(...tramos.map((tramo) => tramo.length)));
  for (const tramo of tramos) {
    for (let i = 0; i < tramo.length; i++) salida[i] += tramo[i];
  }
  return salida;
}

const SONIDOS = {
  acierto: unir(nota(NOTAS.MI5, 0.11, 0.5), nota(NOTAS.LA5, 0.22, 0.5)),
  error: unir(nota(NOTAS.MI4, 0.13, 0.45), nota(NOTAS.DO4, 0.25, 0.45)),
  victoria: unir(
    nota(NOTAS.DO5, 0.12, 0.45),
    nota(NOTAS.MI5, 0.12, 0.45),
    nota(NOTAS.SOL5, 0.12, 0.45),
    mezclar(
      nota(NOTAS.DO6, 0.6, 0.35),
      nota(NOTAS.SOL5, 0.6, 0.25),
      nota(NOTAS.MI5, 0.6, 0.25)
    )
  ),
  ficha: nota(NOTAS.MI5, 0.09, 0.3)
};

function escribirWav(archivo, muestras) {
  const datos = Buffer.alloc(muestras.length * 2);
  muestras.forEach((muestra, i) => {
    const limitada = Math.max(-1, Math.min(1, muestra));
    datos.writeInt16LE(Math.round(limitada * 32767), i * 2);
  });

  const cabecera = Buffer.alloc(44);
  cabecera.write('RIFF', 0);
  cabecera.writeUInt32LE(36 + datos.length, 4);
  cabecera.write('WAVE', 8);
  cabecera.write('fmt ', 12);
  cabecera.writeUInt32LE(16, 16);
  cabecera.writeUInt16LE(1, 20);
  cabecera.writeUInt16LE(1, 22);
  cabecera.writeUInt32LE(TASA, 24);
  cabecera.writeUInt32LE(TASA * 2, 28);
  cabecera.writeUInt16LE(2, 32);
  cabecera.writeUInt16LE(16, 34);
  cabecera.write('data', 36);
  cabecera.writeUInt32LE(datos.length, 40);

  fs.writeFileSync(archivo, Buffer.concat([cabecera, datos]));
}

fs.mkdirSync(CARPETA_SALIDA, { recursive: true });
for (const [nombre, muestras] of Object.entries(SONIDOS)) {
  const archivo = path.join(CARPETA_SALIDA, `${nombre}.wav`);
  escribirWav(archivo, muestras);
  console.log(`${nombre}.wav  ${(muestras.length / TASA).toFixed(2)} s  ${fs.statSync(archivo).size} bytes`);
}
