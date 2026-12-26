import * as THREE from 'three';
import { crearPanda } from './personajes.js';

const GRAVEDAD = 22;
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), rayo = new THREE.Ray(), choque = new THREE.Vector3();

export class Jugador {
  constructor(ctx, { pos = [0, 0, 0], traje = false, camara = {} } = {}) {
    this.ctx = ctx;
    this.panda = crearPanda();
    this.panda.ponerTraje(traje);
    this.pos = this.panda.grupo.position;
    this.pos.set(...pos);
    ctx.escena.add(this.panda.grupo);
    this.vel = new THREE.Vector3();
    this.colisiones = [];
    this.enSuelo = false;
    this.activo = true;
    this.seguirCamara = true;
    this.radio = 0.42; this.alto = 1.8;
    this.velocidad = 5.5; this.velocidadCorrer = 8.5; this.salto = 9.2;
    this.giroCamara = 0; this.inclinacion = 0;
    this.distancia = camara.distancia ?? 7; this.alturaCamara = camara.altura ?? 3.2;
    this.coyote = 0; this.memoriaSalto = 0; this.empuje = 0;
    this.primera = true;
  }

  teletransportar(x, y, z) { this.pos.set(x, y, z); this.vel.set(0, 0, 0); this.primera = true; }
  empujar(vx, vy, vz) { this.vel.set(vx, vy, vz); this.empuje = 0.35; this.enSuelo = false; }

  toca(b) {
    const p = this.pos, r = this.radio;
    return p.x + r > b.min.x && p.x - r < b.max.x && p.z + r > b.min.z && p.z - r < b.max.z && p.y + this.alto > b.min.y && p.y < b.max.y;
  }

  moverEje(eje, d) {
    if (!d) return;
    this.pos[eje] += d;
    for (const b of this.colisiones) {
      if (!this.toca(b)) continue;
      if (eje === 'y') {
        if (d < 0) { this.pos.y = b.max.y; this.enSuelo = true; } else this.pos.y = b.min.y - this.alto - 0.001;
        this.vel.y = 0;
        continue;
      }
      // Sube solo los escalones bajos
      const alto = b.max.y - this.pos.y;
      if (alto <= 0.36 && this.enSuelo) { this.pos.y = b.max.y + 0.001; continue; }
      this.pos[eje] = d > 0 ? b.min[eje] - this.radio - 0.001 : b.max[eje] + this.radio + 0.001;
      this.vel[eje] = 0;
    }
  }

  update(dt) {
    const { input, audio } = this.ctx;
    const libre = this.activo && this.empuje <= 0;
    this.empuje -= dt;
    this.giroCamara -= input.arrastreX * 0.005;
    this.inclinacion = THREE.MathUtils.clamp(this.inclinacion + input.arrastreY * 0.012, -1.8, 4);

    const ex = libre ? input.ejeX : 0, ey = libre ? input.ejeY : 0;
    const s = Math.sin(this.giroCamara), c = Math.cos(this.giroCamara);
    const max = input.sostenido('correr') ? this.velocidadCorrer : this.velocidad;
    const largo = Math.max(1, Math.hypot(ex, ey));
    const tx = ((ex * c - ey * s) / largo) * max, tz = ((-ex * s - ey * c) / largo) * max;
    if (this.empuje <= 0) {
      const k = Math.min(1, dt * (this.enSuelo ? 14 : 6));
      this.vel.x += (tx - this.vel.x) * k; this.vel.z += (tz - this.vel.z) * k;
    }

    this.coyote = this.enSuelo ? 0.11 : this.coyote - dt;
    this.memoriaSalto = libre && input.pulsado('saltar') ? 0.13 : this.memoriaSalto - dt;
    if (this.memoriaSalto > 0 && this.coyote > 0) {
      this.vel.y = this.salto; this.coyote = this.memoriaSalto = 0; audio.efecto('salto');
    }
    this.vel.y = Math.max(-26, this.vel.y - GRAVEDAD * dt);

    const estabaEnSuelo = this.enSuelo;
    this.enSuelo = estabaEnSuelo;
    this.moverEje('x', this.vel.x * dt);
    this.moverEje('z', this.vel.z * dt);
    this.enSuelo = false;
    this.moverEje('y', this.vel.y * dt);

    const rapidez = Math.hypot(this.vel.x, this.vel.z);
    if (rapidez > 0.4 && this.empuje <= 0) {
      const g = this.panda.grupo, meta = Math.atan2(this.vel.x, this.vel.z);
      let dif = meta - g.rotation.y; dif = Math.atan2(Math.sin(dif), Math.cos(dif));
      g.rotation.y += dif * Math.min(1, dt * 14);
    }
    this.panda.animar(!this.enSuelo && this.coyote < 0.02 ? 'saltar' : rapidez > 0.5 ? 'correr' : 'quieto', dt, rapidez);
    if (this.seguirCamara) this.moverCamara(dt);
  }

  moverCamara(dt) {
    const cam = this.ctx.camara, d = this.distancia;
    v1.set(this.pos.x, this.pos.y + 1.5, this.pos.z);
    v2.set(Math.sin(this.giroCamara) * d, this.alturaCamara - 1.5 + this.inclinacion, Math.cos(this.giroCamara) * d);
    // Acerca la cámara si una pared la taparía
    let tope = v2.length();
    rayo.origin.copy(v1); rayo.direction.copy(v2).normalize();
    for (const b of this.colisiones) {
      if (rayo.intersectBox(b, choque)) { const k = choque.distanceTo(v1) - 0.3; if (k > 0.2 && k < tope) tope = k; }
    }
    v2.setLength(Math.max(1.6, tope)).add(v1);
    if (this.primera) { cam.position.copy(v2); this.primera = false; } else cam.position.lerp(v2, 1 - Math.exp(-dt * 9));
    cam.lookAt(v1);
  }
}
