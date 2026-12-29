import * as THREE from 'three';
import { crearPanda } from '../core/personajes.js';

export const PANDAS = [
  { nombre: 'Panda', color: '#2ee87a' },
  { nombre: 'Byte', color: '#4db4ff' },
  { nombre: 'Píxel', color: '#ff7ab8' },
  { nombre: 'Nube', color: '#ffc53d' }
];

const TECLADOS = [
  { nombre: 'WASD + Espacio y E', x: ['KeyA', 'KeyD'], y: ['KeyS', 'KeyW'], a: ['Space'], b: ['KeyE'], teclas: { mover: 'W A S D', a: 'Espacio', b: 'E' } },
  { nombre: 'Flechas + Enter y Shift derecho', x: ['ArrowLeft', 'ArrowRight'], y: ['ArrowDown', 'ArrowUp'], a: ['Enter', 'NumpadEnter'], b: ['ShiftRight', 'Numpad0'], teclas: { mover: '← ↑ ↓ →', a: 'Enter', b: 'Shift der.' } }
];

// Un dispositivo es medio teclado o un mando. leer() se llama una vez por cuadro.
export function crearDispositivos() {
  const abajo = new Set(), nuevas = new Set();
  const kd = (e) => { if (['Enter', 'Space', 'ArrowUp', 'ArrowDown'].includes(e.code) && e.target.tagName !== 'BUTTON') e.preventDefault(); if (!e.repeat) { abajo.add(e.code); nuevas.add(e.code); } };
  const ku = (e) => abajo.delete(e.code), limpiar = () => abajo.clear();
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', limpiar);
  const s = (l, c) => l.some((k) => c.has(k));
  const tactil = matchMedia('(pointer: coarse)').matches;
  const lista = TECLADOS.map((k, n) => ({ id: `teclado${n}`, nombre: tactil && !n ? 'Palanca y botones' : k.nombre, teclas: k.teclas, estado: null, leer() {
    this.estado = { x: +abajo.has(k.x[1]) - +abajo.has(k.x[0]), y: +abajo.has(k.y[1]) - +abajo.has(k.y[0]), a: s(k.a, nuevas), b: s(k.b, nuevas), aSost: s(k.a, abajo), bSost: s(k.b, abajo) };
  } }));
  for (let n = 0; n < 4; n++) lista.push({ id: `mando${n}`, nombre: `Mando ${n + 1}: palanca, A y X`, teclas: { mover: 'Palanca', a: 'A', b: 'X' }, estado: null, leer() {
    const p = navigator.getGamepads?.()[n], z = (v) => (Math.abs(v ?? 0) > 0.2 ? v : 0), antes = this.estado;
    const a = !!p?.buttons[0]?.pressed, b = !!(p?.buttons[2]?.pressed || p?.buttons[1]?.pressed);
    this.estado = { x: z(p?.axes[0]), y: -z(p?.axes[1]), a: a && !antes?.aSost, b: b && !antes?.bSost, aSost: a, bSost: b };
  } });
  return {
    lista, leer() { lista.forEach((d) => d.leer()); nuevas.clear(); },
    cerrar() { removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', limpiar); }
  };
}

export class Luchador {
  constructor(i, { humano, escena, prenda = null }) {
    Object.assign(this, PANDAS[i], { i, humano, prenda });
    this.panda = crearPanda({ sudadera: prenda === 'dorado' ? '#ffc53d' : this.color, orejas: this.color, prenda });
    this.grupo = this.panda.grupo; this.pos = this.grupo.position;
    this.grupo.rotation.order = 'YXZ'; escena.add(this.grupo);
    // Aro de color bajo los pies: ayuda a encontrarse en pantalla
    this.aro = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.8, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: this.color, transparent: true, opacity: humano ? 0.95 : 0.35, depthWrite: false }));
    this.aro.position.y = 0.04; this.grupo.add(this.aro);
    this.vel = new THREE.Vector3(); this.puntos = 0; this.aturdido = 0; this.enSuelo = false; this.mira = Math.PI; this.modo = null;
    this.velocidad = 6; this.agarre = 12; this.salto = 8.5; this.radio = 0.45; this.alto = 1.8; this.gravedad = 22;
    this.mando = { x: 0, y: 0, a: false, b: false, aSost: false, bSost: false };
  }
  cero() { const m = this.mando; m.x = m.y = 0; m.a = m.b = m.aSost = m.bSost = false; }
  poner(x, y, z, mira = this.mira) { this.pos.set(x, y, z); this.vel.set(0, 0, 0); this.mira = this.grupo.rotation.y = mira; }
  sumar(n) { this.puntos = Math.max(0, this.puntos + n); }
  saltar() { if (!this.enSuelo) return false; this.vel.y = this.salto; this.enSuelo = false; return true; }
  empujar(x, y, z, aturdir = 0.4) { this.vel.set(x, y, z); this.aturdido = Math.max(this.aturdido, aturdir); this.enSuelo = false; }
  toca(b) {
    const p = this.pos, r = this.radio;
    return p.x + r > b.min.x && p.x - r < b.max.x && p.z + r > b.min.z && p.z - r < b.max.z && p.y + this.alto > b.min.y && p.y < b.max.y;
  }
  eje(e, d, cajas) {
    if (!d) return;
    this.pos[e] += d;
    for (const b of cajas) {
      if (!this.toca(b)) continue;
      if (e === 'y') { if (d < 0) { this.pos.y = b.max.y; this.enSuelo = true; } else this.pos.y = b.min.y - this.alto - 0.001; this.vel.y = 0; continue; }
      if (b.max.y - this.pos.y <= 0.36 && this.enSuelo) { this.pos.y = b.max.y + 0.001; continue; }
      this.pos[e] = d > 0 ? b.min[e] - this.radio - 0.001 : b.max[e] + this.radio + 0.001;
      this.vel[e] *= -0.2;
    }
  }
  mover(dt, cajas) {
    this.aturdido = Math.max(0, this.aturdido - dt);
    const libre = this.aturdido <= 0, m = this.mando, l = Math.max(1, Math.hypot(m.x, m.y));
    const tx = libre ? (m.x / l) * this.velocidad : 0, tz = libre ? (-m.y / l) * this.velocidad : 0;
    const k = Math.min(1, dt * (libre ? (this.enSuelo ? this.agarre : this.agarre * 0.4) : 2.2));
    this.vel.x += (tx - this.vel.x) * k; this.vel.z += (tz - this.vel.z) * k;
    this.vel.y = Math.max(-26, this.vel.y - this.gravedad * dt);
    const suelo = this.enSuelo;
    this.eje('x', this.vel.x * dt, cajas); this.eje('z', this.vel.z * dt, cajas);
    this.enSuelo = false; this.eje('y', this.vel.y * dt, cajas);
    if (libre && Math.hypot(m.x, m.y) > 0.2) this.mira = Math.atan2(tx, tz);
    const dif = Math.atan2(Math.sin(this.mira - this.grupo.rotation.y), Math.cos(this.mira - this.grupo.rotation.y));
    this.grupo.rotation.y += dif * Math.min(1, dt * 16);
    const v = Math.hypot(this.vel.x, this.vel.z);
    this.panda.animar(this.modo ?? (!this.enSuelo && !suelo ? 'saltar' : v > 0.6 && libre ? 'correr' : 'quieto'), dt, v);
  }
}
