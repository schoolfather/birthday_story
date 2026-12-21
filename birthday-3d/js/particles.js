import * as THREE from 'three';

function createSparkTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.28, 'rgba(255,245,220,0.85)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const FIREWORK_PALETTES = [
  [0xffd166, 0xff9f1c, 0xfff3c4], // warm gold
  [0xff70a6, 0xff99c8, 0xffd6e7], // romantic rose
  [0xc77dff, 0xe0aaff, 0xfff0ff], // lavender glow
  [0x72efdd, 0x80ffdb, 0xe0fbfc], // aqua diamond
  [0xff8fa3, 0xffccd5, 0xffd166], // blush & gold
];

const CONFETTI_COLORS = [
  0xf6cf86,
  0xff85ad,
  0xfff5e4,
  0xd0a8ff,
  0xffa37a,
  0xff5c8d,
];

const PETAL_COLORS = [
  0xd82b5a, // velvety crimson
  0xe84a76, // deep rose
  0xf786a7, // blush pink
  0xc91e4a, // ruby rose
  0xffb3c8, // pale petal
  0xef6c8e, // coral rose
];

function createRosePetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.09);
  shape.bezierCurveTo(0.085, -0.06, 0.115, 0.04, 0.045, 0.105);
  shape.quadraticCurveTo(0.0, 0.125, 0.0, 0.095);
  shape.quadraticCurveTo(0.0, 0.125, -0.045, 0.105);
  shape.bezierCurveTo(-0.115, 0.04, -0.085, -0.06, 0, -0.09);

  const geo = new THREE.ShapeGeometry(shape, 8);
  // Subtle organic cupping curvature along X and Y
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = (x * x) * 2.8 - (y * y) * 1.4;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export class CelebrationParticles {
  constructor(scene, audio = null) {
    this.scene = scene;
    this.audio = audio;

    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.sparkTex = createSparkTexture();
    this.rockets = [];
    this.bursts = [];

    this.autoShow = false;
    this.autoTimer = 0;

    this._initConfetti();
    this._initRosePetals();
  }

  _initRosePetals() {
    this.petalCount = 140;
    const geo = createRosePetalGeometry();
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.56,
      metalness: 0.04,
      side: THREE.DoubleSide,
      emissive: 0x260612,
      emissiveIntensity: 0.24,
    });

    this.petalMesh = new THREE.InstancedMesh(geo, mat, this.petalCount);
    this.petalMesh.visible = false;
    this.petalData = [];
    this.petalActive = false;

    for (let i = 0; i < this.petalCount; i++) {
      const c = new THREE.Color(PETAL_COLORS[i % PETAL_COLORS.length]);
      this.petalMesh.setColorAt(i, c);
      this.petalData.push({
        pos: new THREE.Vector3(),
        rot: new THREE.Euler(),
        rotVel: new THREE.Vector3(),
        fallSpeed: 0.65 + Math.random() * 0.65,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.5 + Math.random() * 0.65,
        scale: 0.8 + Math.random() * 0.58,
      });
    }
    this.petalMesh.instanceColor.needsUpdate = true;
    this.group.add(this.petalMesh);
  }

  startRosePetals() {
    if (this.petalActive) return;
    this.petalActive = true;
    this.petalMesh.visible = true;

    for (let i = 0; i < this.petalCount; i++) {
      const d = this.petalData[i];
      d.pos.set(
        (Math.random() - 0.5) * 14.5,
        2.5 + Math.random() * 8.5,
        (Math.random() - 0.5) * 10.0 - 0.8
      );
      d.rot.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      d.rotVel.set(
        (Math.random() - 0.5) * 1.9,
        (Math.random() - 0.5) * 2.2,
        (Math.random() - 0.5) * 1.6
      );
    }
  }

  stopRosePetals() {
    this.petalActive = false;
    this.petalMesh.visible = false;
  }

  _initConfetti() {
    this.confettiCount = 340;
    const geo = new THREE.PlaneGeometry(0.14, 0.068);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.8,
      side: THREE.DoubleSide,
      emissive: 0x221520,
      emissiveIntensity: 0.25,
    });

    this.confettiMesh = new THREE.InstancedMesh(geo, mat, this.confettiCount);
    this.confettiMesh.visible = false;
    this.confettiData = [];
    this.dummy = new THREE.Object3D();

    for (let i = 0; i < this.confettiCount; i++) {
      const c = new THREE.Color(CONFETTI_COLORS[i % CONFETTI_COLORS.length]);
      this.confettiMesh.setColorAt(i, c);
      this.confettiData.push({
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        rot: new THREE.Euler(),
        rotVel: new THREE.Vector3(),
        swayPhase: Math.random() * Math.PI * 2,
        life: 0,
        maxLife: 1,
        active: false,
      });
    }
    this.confettiMesh.instanceColor.needsUpdate = true;
    this.group.add(this.confettiMesh);
    this.confettiActive = false;
  }

  burstConfetti() {
    this.confettiActive = true;
    this.confettiMesh.visible = true;

    for (let i = 0; i < this.confettiCount; i++) {
      const d = this.confettiData[i];
      const angle = Math.random() * Math.PI * 2;
      const spread = 1.6 + Math.random() * 4.8;
      d.pos.set((Math.random() - 0.5) * 2.2, 2.2 + Math.random() * 1.4, (Math.random() - 0.5) * 1.8);
      d.vel.set(
        Math.cos(angle) * spread,
        4.6 + Math.random() * 5.2,
        Math.sin(angle) * spread * 0.85
      );
      d.rot.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      d.rotVel.set(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10
      );
      d.life = 0;
      d.maxLife = 4.6 + Math.random() * 2.8;
      d.active = true;
    }
  }

  launchFirework(targetPos = null, forceType = null) {
    const dest = targetPos
      ? targetPos.clone()
      : new THREE.Vector3(
          (Math.random() - 0.5) * 11.5,
          4.2 + Math.random() * 3.8,
          -4.5 - Math.random() * 4.0
        );

    const start = new THREE.Vector3(dest.x + (Math.random() - 0.5) * 1.6, -1.2, dest.z);
    const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
    const type = forceType || (Math.random() < 0.28 ? 'heart' : Math.random() < 0.5 ? 'ring' : 'sphere');

    const rocketGeo = new THREE.SphereGeometry(0.08, 8, 8);
    const rocketMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(palette[0]).multiplyScalar(2.2),
    });
    const mesh = new THREE.Mesh(rocketGeo, rocketMat);
    mesh.position.copy(start);
    this.group.add(mesh);

    this.rockets.push({
      mesh,
      start,
      dest,
      elapsed: 0,
      duration: 0.62 + Math.random() * 0.28,
      palette,
      type,
    });
  }

  launchMiniSpark(origin, colorHex = 0xffd166) {
    this._createBurst(origin, [colorHex, 0xfff3d4, 0xff9ec4], 'mini');
  }

  launchBarrage(count = 4) {
    // Always include one romantic heart firework in the center
    setTimeout(() => {
      this.launchFirework(new THREE.Vector3(0, 5.9, -4.6), 'heart');
    }, 80);

    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        this.launchFirework();
      }, 280 + i * 360);
    }
  }

  startAutoShow() {
    this.autoShow = true;
    this.autoTimer = 1.4;
  }

  stopAutoShow() {
    this.autoShow = false;
  }

  _createBurst(center, palette, type = 'sphere') {
    if (type !== 'mini') {
      this.audio?.playFireworkPop();
    }

    const count = type === 'mini' ? 28 : type === 'heart' ? 110 : 96;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);

    const cObjs = palette.map((hex) => new THREE.Color(hex));

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = center.x;
      positions[i3 + 1] = center.y;
      positions[i3 + 2] = center.z;

      let vx = 0;
      let vy = 0;
      let vz = 0;

      if (type === 'heart') {
        const t = (i / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy =
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t);
        const scale = 0.21 + (Math.random() - 0.5) * 0.03;
        vx = hx * scale;
        vy = hy * scale;
        vz = (Math.random() - 0.5) * 0.55;
      } else if (type === 'ring') {
        const a = (i / count) * Math.PI * 2;
        const spd = 2.8 + Math.random() * 0.9;
        vx = Math.cos(a) * spd;
        vy = Math.sin(a) * spd * 0.45;
        vz = Math.sin(a) * spd * 0.85;
      } else if (type === 'mini') {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const spd = 1.4 + Math.random() * 1.4;
        vx = Math.sin(phi) * Math.cos(theta) * spd;
        vy = Math.sin(phi) * Math.sin(theta) * spd + 0.6;
        vz = Math.cos(phi) * spd;
      } else {
        // Spherical burst
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const spd = 1.9 + Math.random() * 2.6;
        vx = Math.sin(phi) * Math.cos(theta) * spd;
        vy = Math.sin(phi) * Math.sin(theta) * spd;
        vz = Math.cos(phi) * spd;
      }

      velocities[i3] = vx;
      velocities[i3 + 1] = vy;
      velocities[i3 + 2] = vz;

      const c = cObjs[i % cObjs.length];
      // Boost color brightness > 1.0 to catch UnrealBloomPass cleanly
      colors[i3] = c.r * 2.1;
      colors[i3 + 1] = c.g * 2.1;
      colors[i3 + 2] = c.b * 2.1;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: type === 'mini' ? 0.2 : 0.34,
      map: this.sparkTex,
      vertexColors: true,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    this.group.add(points);

    this.bursts.push({
      points,
      velocities,
      age: 0,
      maxAge: type === 'mini' ? 0.75 : type === 'heart' ? 2.15 : 1.75,
      drag: type === 'heart' ? 0.22 : 0.32,
      gravity: type === 'heart' ? 0.65 : 1.6,
    });
  }

  reset() {
    this.autoShow = false;
    this.rockets.forEach((r) => {
      this.group.remove(r.mesh);
      r.mesh.geometry.dispose();
      r.mesh.material.dispose();
    });
    this.rockets = [];

    this.bursts.forEach((b) => {
      this.group.remove(b.points);
      b.points.geometry.dispose();
      b.points.material.dispose();
    });
    this.bursts = [];

    this.confettiActive = false;
    this.confettiMesh.visible = false;
    this.stopRosePetals();
  }

  update(dt, elapsed) {
    if (this.autoShow) {
      this.autoTimer -= dt;
      if (this.autoTimer <= 0) {
        this.launchFirework();
        this.autoTimer = 2.0 + Math.random() * 1.6;
      }
    }

    // Rockets ascending
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.elapsed += dt;
      const t = Math.min(1, r.elapsed / r.duration);
      const eased = 1 - Math.pow(1 - t, 2.2);
      r.mesh.position.lerpVectors(r.start, r.dest, eased);

      if (t >= 1) {
        this._createBurst(r.dest, r.palette, r.type);
        this.group.remove(r.mesh);
        r.mesh.geometry.dispose();
        r.mesh.material.dispose();
        this.rockets.splice(i, 1);
      }
    }

    // Bursts expanding & twinkling out
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.age += dt;
      const t = b.age / b.maxAge;

      if (t >= 1) {
        this.group.remove(b.points);
        b.points.geometry.dispose();
        b.points.material.dispose();
        this.bursts.splice(i, 1);
        continue;
      }

      const posAttr = b.points.geometry.attributes.position;
      const dragFactor = Math.pow(b.drag, dt);

      for (let p = 0; p < posAttr.count; p++) {
        const p3 = p * 3;
        b.velocities[p3] *= dragFactor;
        b.velocities[p3 + 1] = b.velocities[p3 + 1] * dragFactor - b.gravity * dt;
        b.velocities[p3 + 2] *= dragFactor;

        posAttr.array[p3] += b.velocities[p3] * dt;
        posAttr.array[p3 + 1] += b.velocities[p3 + 1] * dt;
        posAttr.array[p3 + 2] += b.velocities[p3 + 2] * dt;
      }
      posAttr.needsUpdate = true;

      const fade = Math.pow(1 - t, 1.35);
      b.points.material.opacity = fade * (0.86 + Math.sin(elapsed * 22 + i) * 0.14);
    }

    // Instanced 3D confetti ribbons
    if (this.confettiActive) {
      let alive = 0;
      for (let i = 0; i < this.confettiCount; i++) {
        const d = this.confettiData[i];
        if (!d.active) continue;

        d.life += dt;
        if (d.life >= d.maxLife || d.pos.y < -1.1) {
          d.active = false;
          this.dummy.scale.setScalar(0);
          this.dummy.updateMatrix();
          this.confettiMesh.setMatrixAt(i, this.dummy.matrix);
          continue;
        }

        alive++;
        d.vel.x *= Math.pow(0.28, dt);
        d.vel.z *= Math.pow(0.28, dt);
        d.vel.y = Math.max(-1.65, d.vel.y - 4.2 * dt);

        d.pos.x += (d.vel.x + Math.sin(elapsed * 3.8 + d.swayPhase) * 0.65) * dt;
        d.pos.y += d.vel.y * dt;
        d.pos.z += (d.vel.z + Math.cos(elapsed * 3.2 + d.swayPhase) * 0.45) * dt;

        d.rot.x += d.rotVel.x * dt;
        d.rot.y += d.rotVel.y * dt;
        d.rot.z += d.rotVel.z * dt;

        const fadeScale = d.life > d.maxLife - 0.8 ? Math.max(0, (d.maxLife - d.life) / 0.8) : 1;
        this.dummy.position.copy(d.pos);
        this.dummy.rotation.copy(d.rot);
        this.dummy.scale.setScalar(fadeScale);
        this.dummy.updateMatrix();
        this.confettiMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.confettiMesh.instanceMatrix.needsUpdate = true;
      if (alive === 0) {
        this.confettiActive = false;
        this.confettiMesh.visible = false;
      }
    }

    // Velvety 3D falling rose petals
    if (this.petalActive) {
      for (let i = 0; i < this.petalCount; i++) {
        const d = this.petalData[i];
        d.pos.y -= d.fallSpeed * dt;
        d.pos.x += Math.sin(elapsed * 1.15 + d.swayPhase) * d.swayAmp * dt;
        d.pos.z += Math.cos(elapsed * 0.9 + d.swayPhase) * (d.swayAmp * 0.55) * dt;

        d.rot.x += d.rotVel.x * dt;
        d.rot.y += d.rotVel.y * dt;
        d.rot.z += d.rotVel.z * dt;

        if (d.pos.y < -1.0) {
          d.pos.y = 7.8 + Math.random() * 2.8;
          d.pos.x = (Math.random() - 0.5) * 14.5;
          d.pos.z = (Math.random() - 0.5) * 10.0 - 0.8;
        }

        this.dummy.position.copy(d.pos);
        this.dummy.rotation.copy(d.rot);
        this.dummy.scale.setScalar(d.scale);
        this.dummy.updateMatrix();
        this.petalMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.petalMesh.instanceMatrix.needsUpdate = true;
    }
  }
}
