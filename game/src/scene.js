// scene.js — panggung 3D Rantai Kata: meja kayu senja, kubus huruf bertekstur
// kanvas, bayangan lembut, partikel ledakan ubin, dan animasi ubin.

import * as THREE from 'three';
import { SIZE } from './board.js';
import { LETTER_VALUE } from './words.js';

const TILE = 1;
const GAP = 0.14;
const STEP = TILE + GAP;

export function cellPos(i) {
  const x = i % SIZE, y = Math.floor(i / SIZE);
  return new THREE.Vector3((x - (SIZE - 1) / 2) * STEP, 0, (y - (SIZE - 1) / 2) * STEP);
}

const textureCache = new Map();
function letterTexture(letter, golden, forbidden) {
  const key = letter + (golden ? 'g' : '') + (forbidden ? 'f' : '');
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 256);
  if (golden) { grad.addColorStop(0, '#ffe9a3'); grad.addColorStop(1, '#f5b921'); }
  else if (forbidden) { grad.addColorStop(0, '#ffd9d2'); grad.addColorStop(1, '#f1948a'); }
  else { grad.addColorStop(0, '#fff6e3'); grad.addColorStop(1, '#f3ddba'); }
  g.fillStyle = grad;
  g.beginPath(); g.roundRect(6, 6, 244, 244, 34); g.fill();
  g.strokeStyle = golden ? '#b97e10' : forbidden ? '#c0392b' : '#c9a86a';
  g.lineWidth = 7; g.stroke();
  g.fillStyle = forbidden ? '#922b21' : '#4a2f14';
  g.font = '900 138px Georgia, serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(letter.toUpperCase(), 128, 122);
  g.font = '700 44px Georgia, serif';
  g.fillStyle = golden ? '#8a5d00' : '#9a7b4f';
  g.fillText(String(LETTER_VALUE[letter] || 1), 216, 216);
  if (golden) {
    g.font = '900 40px Georgia, serif'; g.fillStyle = '#8a5d00';
    g.fillText('x2', 44, 44);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}

function woodTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#6e4525'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = `rgba(${40 + Math.random() * 60},${22 + Math.random() * 34},10,${0.16 + Math.random() * 0.22})`;
    g.lineWidth = 1 + Math.random() * 3;
    g.beginPath();
    const y = Math.random() * 512;
    g.moveTo(0, y);
    g.bezierCurveTo(170, y + Math.random() * 14 - 7, 340, y + Math.random() * 14 - 7, 512, y);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

export class WordScene {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1d2440);
    this.scene.fog = new THREE.Fog(0x1d2440, 26, 60);
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
    this.camera.position.set(0, 10.6, 9.4);
    this.camera.lookAt(0, -0.4, 0.6);
    this.clock = new THREE.Clock();
    this.tweens = [];
    this.tiles = new Map();
    this.particles = [];
    this.deco = [];
    this.raycaster = new THREE.Raycaster();
    this.buildLights();
    this.buildStage();
    this.resize();
  }

  buildLights() {
    const hemi = new THREE.HemisphereLight(0xbfd4ff, 0x5a3a22, 0.85);
    this.scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffd9a0, 2.4);
    sun.position.set(7, 13, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -8; sun.shadow.camera.right = 8;
    sun.shadow.camera.top = 8; sun.shadow.camera.bottom = -8;
    sun.shadow.bias = -0.0004;
    this.scene.add(sun);
    const fill = new THREE.PointLight(0xff9a5c, 26, 30);
    fill.position.set(-8, 4, 7);
    this.scene.add(fill);
    const rim = new THREE.PointLight(0x6fb7ff, 18, 30);
    rim.position.set(8, 3, -7);
    this.scene.add(rim);
  }

  buildStage() {
    const table = new THREE.Mesh(
      new THREE.CylinderGeometry(7.6, 8.1, 0.55, 48),
      new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.82, metalness: 0.04 }),
    );
    table.position.y = -0.62;
    table.receiveShadow = true;
    this.scene.add(table);
    const rimRing = new THREE.Mesh(
      new THREE.TorusGeometry(7.6, 0.09, 12, 72),
      new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.32, metalness: 0.75 }),
    );
    rimRing.rotation.x = Math.PI / 2;
    rimRing.position.y = -0.36;
    this.scene.add(rimRing);
    const boardBase = new THREE.Mesh(
      new THREE.BoxGeometry(SIZE * STEP + 0.5, 0.34, SIZE * STEP + 0.5),
      new THREE.MeshStandardMaterial({ color: 0x2e4a3a, roughness: 0.55, metalness: 0.08 }),
    );
    boardBase.position.y = -0.34;
    boardBase.receiveShadow = true;
    boardBase.castShadow = true;
    this.scene.add(boardBase);
    // Bintang latar.
    const starGeo = new THREE.BufferGeometry();
    const pos = [];
    for (let i = 0; i < 420; i++) {
      const a = Math.random() * Math.PI * 2, r = 30 + Math.random() * 22;
      pos.push(Math.cos(a) * r, Math.random() * 22 - 2, Math.sin(a) * r - 8);
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    this.scene.add(new THREE.Points(starGeo,
      new THREE.PointsMaterial({ color: 0xcfe0ff, size: 0.14, transparent: true, opacity: 0.85 })));
    // Kubus huruf dekorasi melayang.
    const decoLetters = 'RANTAIKATA';
    for (let i = 0; i < decoLetters.length; i++) {
      const m = this.makeTileMesh(decoLetters[i].toLowerCase(), i % 3 === 0, false);
      const a = (i / decoLetters.length) * Math.PI * 2;
      m.position.set(Math.cos(a) * 10.5, 1.6 + Math.sin(i * 1.7) * 1.3, Math.sin(a) * 10.5 - 2);
      m.rotation.set(Math.random(), Math.random(), Math.random());
      m.scale.setScalar(0.72);
      this.scene.add(m);
      this.deco.push({ mesh: m, phase: i * 0.9, baseY: m.position.y });
    }
  }

  makeTileMesh(letter, golden, forbidden) {
    const face = new THREE.MeshStandardMaterial({
      map: letterTexture(letter, golden, forbidden), roughness: 0.42, metalness: golden ? 0.35 : 0.05,
    });
    const side = new THREE.MeshStandardMaterial({
      color: golden ? 0xd99a1f : forbidden ? 0xc46a5e : 0xd8b98a, roughness: 0.6,
    });
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(TILE, 0.34, TILE),
      [side, side, face, side, side, side],
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  syncTiles(cells, forbiddenLetter) {
    for (const [i, mesh] of this.tiles) { this.scene.remove(mesh); }
    this.tiles.clear();
    cells.forEach((cell, i) => {
      const mesh = this.makeTileMesh(cell.letter, cell.golden, cell.letter === forbiddenLetter);
      mesh.position.copy(cellPos(i));
      mesh.userData.cell = i;
      this.scene.add(mesh);
      this.tiles.set(i, mesh);
    });
  }

  setTileFace(i, cell, forbiddenLetter) {
    const mesh = this.tiles.get(i);
    if (!mesh) return;
    const fresh = this.makeTileMesh(cell.letter, cell.golden, cell.letter === forbiddenLetter);
    mesh.material = fresh.material;
  }

  highlight(path, chainLetter, cells) {
    const inPath = new Set(path);
    for (const [i, mesh] of this.tiles) {
      const target = inPath.has(i) ? 0.34 : 0;
      const scale = inPath.has(i) ? 1.09 : 1;
      this.tween(mesh.position, 'y', target, 0.14);
      this.tween(mesh.scale, 'x', scale, 0.14);
      this.tween(mesh.scale, 'z', scale, 0.14);
      const emissive = inPath.has(i) ? 0x2f9e44
        : (chainLetter && cells[i].letter === chainLetter && !path.length ? 0x1d4d2e : 0x000000);
      for (const m of mesh.material) if (m.emissive) m.emissive.setHex(emissive);
    }
  }

  burst(i, color = 0xffd166) {
    const origin = cellPos(i); origin.y = 0.4;
    const geo = new THREE.BufferGeometry();
    const n = 26, pos = new Float32Array(n * 3), vel = [];
    for (let k = 0; k < n; k++) {
      pos.set([origin.x, origin.y, origin.z], k * 3);
      vel.push(new THREE.Vector3((Math.random() - 0.5) * 3.4, 2 + Math.random() * 2.6, (Math.random() - 0.5) * 3.4));
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const points = new THREE.Points(geo, new THREE.PointsMaterial({
      color, size: 0.16, transparent: true, opacity: 1,
    }));
    this.scene.add(points);
    this.particles.push({ points, vel, life: 0 });
  }

  tween(obj, prop, to, dur, delay = 0, onDone = null) {
    this.tweens = this.tweens.filter((t) => !(t.obj === obj && t.prop === prop));
    this.tweens.push({ obj, prop, from: obj[prop], to, dur, delay, t: 0, onDone });
  }

  dropIn(i, fromAbove = 2.6) {
    const mesh = this.tiles.get(i);
    if (!mesh) return;
    mesh.position.y = fromAbove;
    this.tween(mesh.position, 'y', 0, 0.42, Math.random() * 0.08);
  }

  pick(clientX, clientY, canvas) {
    const rect = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObjects([...this.tiles.values()]);
    return hits.length ? hits[0].object.userData.cell : null;
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  frame() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;
    for (const tw of [...this.tweens]) {
      if (tw.delay > 0) { tw.delay -= dt; continue; }
      tw.t += dt;
      const k = Math.min(tw.t / tw.dur, 1);
      const ease = 1 - Math.pow(1 - k, 3);
      tw.obj[tw.prop] = tw.from + (tw.to - tw.from) * ease;
      if (k >= 1) {
        this.tweens.splice(this.tweens.indexOf(tw), 1);
        if (tw.onDone) tw.onDone();
      }
    }
    for (const p of [...this.particles]) {
      p.life += dt;
      const attr = p.points.geometry.getAttribute('position');
      for (let k = 0; k < p.vel.length; k++) {
        p.vel[k].y -= 7.5 * dt;
        attr.array[k * 3] += p.vel[k].x * dt;
        attr.array[k * 3 + 1] += p.vel[k].y * dt;
        attr.array[k * 3 + 2] += p.vel[k].z * dt;
      }
      attr.needsUpdate = true;
      p.points.material.opacity = Math.max(0, 1 - p.life / 0.85);
      if (p.life > 0.85) {
        this.scene.remove(p.points);
        this.particles.splice(this.particles.indexOf(p), 1);
      }
    }
    for (const d of this.deco) {
      d.mesh.position.y = d.baseY + Math.sin(t * 0.8 + d.phase) * 0.32;
      d.mesh.rotation.y += dt * 0.35;
      d.mesh.rotation.x += dt * 0.12;
    }
    this.camera.position.x = Math.sin(t * 0.07) * 0.55;
    this.camera.lookAt(0, -0.4, 0.6);
    this.renderer.render(this.scene, this.camera);
  }
}
