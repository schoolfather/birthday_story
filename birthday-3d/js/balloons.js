import * as THREE from 'three';

const BALLOON_PALETTE = [
  { body: 0xe65383, badgeBg: '#fff8fb', badgeText: '#a81e52' }, // rose berry
  { body: 0xdca03c, badgeBg: '#fffaf0', badgeText: '#855209' }, // champagne gold
  { body: 0x9b66e8, badgeBg: '#faf7ff', badgeText: '#55219e' }, // dreamy lilac
  { body: 0xe6456b, badgeBg: '#fff6f8', badgeText: '#9c1738' }, // coral crimson
  { body: 0xe88354, badgeBg: '#fff8f4', badgeText: '#9c3c13' }, // warm peach
  { body: 0xe89ec0, badgeBg: '#fffafd', badgeText: '#99285b' }, // blush pink
  { body: 0x5ab2d6, badgeBg: '#f2fbff', badgeText: '#175a78' }, // cerulean mist
  { body: 0xc26eb8, badgeBg: '#fdf5fb', badgeText: '#752468' }, // orchid
  { body: 0xe6b84e, badgeBg: '#fffcf2', badgeText: '#855608' }, // honey gold
];

function createBadgeTexture(letter, bgHex, textHex) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);

  // Outer soft glow ring
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 14, 0, Math.PI * 2);
  ctx.fillStyle = bgHex;
  ctx.fill();

  // Golden border ring
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#f2c879';
  ctx.stroke();

  // Inner thin ring
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 30, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(242, 200, 121, 0.55)';
  ctx.stroke();

  // Letter / symbol
  ctx.fillStyle = textHex;
  ctx.font =
    letter === '♥'
      ? '700 132px Georgia, serif'
      : '700 128px "Playfair Display", "Be Vietnam Pro", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, size / 2, size / 2 + (letter === '♥' ? 8 : 6));

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createBalloonGeometry() {
  // Realistic pear-shaped silhouette via LatheGeometry
  const pts = [
    new THREE.Vector2(0.0, -0.78),
    new THREE.Vector2(0.06, -0.75),
    new THREE.Vector2(0.11, -0.62),
    new THREE.Vector2(0.28, -0.44),
    new THREE.Vector2(0.46, -0.18),
    new THREE.Vector2(0.56, 0.12),
    new THREE.Vector2(0.55, 0.36),
    new THREE.Vector2(0.44, 0.58),
    new THREE.Vector2(0.25, 0.72),
    new THREE.Vector2(0.08, 0.78),
    new THREE.Vector2(0.0, 0.79),
  ];
  return new THREE.LatheGeometry(pts, 32);
}

function createRibbonCurve() {
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const y = -0.82 - t * 2.2;
    const x = Math.sin(t * Math.PI * 2.5) * 0.14;
    const z = Math.cos(t * Math.PI * 2.0) * 0.08;
    pts.push(new THREE.Vector3(x, y, z));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.012, 6, false);
}

export class Balloons {
  constructor(scene, letters = ['H', 'B', 'D', '♥', 'Y', 'O', 'U']) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.items = [];
    this.hitTargets = [];
    this.mode = 'hidden'; // 'hidden' | 'floating' | 'arc'

    this.balloonGeo = createBalloonGeometry();
    this.knotGeo = new THREE.ConeGeometry(0.08, 0.12, 12);
    this.ribbonGeo = createRibbonCurve();
    this.badgeGeo = new THREE.CircleGeometry(0.25, 28);

    this.ribbonMat = new THREE.MeshStandardMaterial({
      color: 0xf6d594,
      metalness: 0.78,
      roughness: 0.3,
    });

    this.build(letters);
  }

  build(letters) {
    // Clear existing balloons
    this.items.forEach((b) => {
      this.group.remove(b.root);
      b.badgeMat.map?.dispose();
      b.badgeMat.dispose();
      b.bodyMat.dispose();
    });
    this.items = [];
    this.hitTargets = [];

    const safeLetters = Array.isArray(letters) && letters.length > 0
      ? letters.slice(0, 9)
      : ['H', 'B', 'D', '♥', 'Y', 'O', 'U'];

    safeLetters.forEach((letter, idx) => {
      const style = BALLOON_PALETTE[idx % BALLOON_PALETTE.length];

      const root = new THREE.Group();
      root.visible = this.mode !== 'hidden';

      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: style.body,
        roughness: 0.2,
        metalness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.09,
        emissive: style.body,
        emissiveIntensity: 0.02,
      });

      const body = new THREE.Mesh(this.balloonGeo, bodyMat);
      body.castShadow = true;
      body.userData = { type: 'balloon', index: idx };
      root.add(body);
      this.hitTargets.push(body);

      const knot = new THREE.Mesh(this.knotGeo, bodyMat);
      knot.position.y = -0.82;
      root.add(knot);

      const ribbon = new THREE.Mesh(this.ribbonGeo, this.ribbonMat);
      root.add(ribbon);

      // Front circular letter medallion
      const badgeTex = createBadgeTexture(letter, style.badgeBg, style.badgeText);
      const badgeMat = new THREE.MeshStandardMaterial({
        map: badgeTex,
        transparent: true,
        roughness: 0.55,
        metalness: 0.02,
        emissive: 0x000000,
        emissiveIntensity: 0.0,
      });
      const badgeFront = new THREE.Mesh(this.badgeGeo, badgeMat);
      badgeFront.position.set(0, 0.16, 0.568);
      badgeFront.userData = { type: 'balloon', index: idx };
      root.add(badgeFront);

      // Subtle matching badge on the back so orbiting 360° still looks great
      const badgeBack = new THREE.Mesh(this.badgeGeo, badgeMat);
      badgeBack.position.set(0, 0.16, -0.568);
      badgeBack.rotation.y = Math.PI;
      root.add(badgeBack);

      // Compute default floating anchor around the stage
      const count = safeLetters.length;
      const spread = Math.min(9.6, Math.max(7.2, count * 1.15));
      const norm = count === 1 ? 0 : idx / (count - 1) - 0.5;
      const floatTarget = new THREE.Vector3(
        norm * spread + (Math.random() - 0.5) * 0.65,
        2.55 + Math.random() * 1.85,
        -1.35 + (idx % 2 === 0 ? 1.15 : -0.75) + (Math.random() - 0.5) * 0.55
      );

      // Compute flanking crescent wings so the HAPPY BIRTHDAY banner stays unobstructed in the center
      const half = Math.ceil(count / 2);
      const isLeft = idx < half;
      const sideIdx = isLeft ? idx : idx - half;
      const sideCount = isLeft ? half : count - half;
      const sideNorm = sideCount <= 1 ? 0 : sideIdx / (sideCount - 1);
      const sign = isLeft ? -1 : 1;

      const arcX = sign * (2.55 + (isLeft ? 1 - sideNorm : sideNorm) * 3.55);
      const arcY = 1.95 + (isLeft ? sideNorm : 1 - sideNorm) * 2.05;
      const arcZ = -1.65 + (sideIdx % 2 === 0 ? 0.35 : -0.45) + Math.abs(arcX) * 0.14;
      const arcTarget = new THREE.Vector3(arcX, arcY, arcZ);

      // Start below the stage when hidden
      root.position.set(floatTarget.x, -4.5 - idx * 0.45, floatTarget.z);
      if (this.mode === 'arc') {
        root.position.copy(arcTarget);
      } else if (this.mode === 'floating') {
        root.position.copy(floatTarget);
      }

      this.group.add(root);
      this.items.push({
        root,
        bodyMat,
        badgeMat,
        floatTarget,
        arcTarget,
        phase: idx * 0.92 + Math.random() * 0.5,
        velY: 0,
        spinVel: 0,
        bounceScale: 1,
        launchDelay: idx * 0.14,
        launchElapsed: 0,
      });
    });
  }

  updateLetters(letters) {
    this.build(letters);
  }

  launch() {
    this.mode = 'floating';
    this.items.forEach((b, idx) => {
      b.root.visible = true;
      b.root.position.set(b.floatTarget.x, -3.5 - idx * 0.35, b.floatTarget.z);
      b.launchElapsed = 0;
      b.velY = 0;
    });
  }

  arrangeArc() {
    this.mode = 'arc';
    this.items.forEach((b) => {
      b.root.visible = true;
    });
  }

  nudge(index) {
    const b = this.items[index];
    if (!b) return;
    b.velY = 3.2;
    b.spinVel = (Math.random() > 0.5 ? 1 : -1) * 4.5;
    b.bounceScale = 1.24;
  }

  reset() {
    this.mode = 'hidden';
    this.items.forEach((b, idx) => {
      b.root.visible = false;
      b.root.position.set(b.floatTarget.x, -4.5 - idx * 0.45, b.floatTarget.z);
      b.velY = 0;
      b.spinVel = 0;
      b.bounceScale = 1;
      b.launchElapsed = 0;
    });
  }

  update(dt, elapsed) {
    if (this.mode === 'hidden') return;

    this.items.forEach((b) => {
      b.launchElapsed += dt;
      if (this.mode === 'floating' && b.launchElapsed < b.launchDelay) return;

      const baseTarget = this.mode === 'arc' ? b.arcTarget : b.floatTarget;
      const bobY = Math.sin(elapsed * 1.45 + b.phase) * (this.mode === 'arc' ? 0.16 : 0.32);
      const bobX = Math.cos(elapsed * 0.85 + b.phase) * (this.mode === 'arc' ? 0.08 : 0.24);

      const tx = baseTarget.x + bobX;
      const ty = baseTarget.y + bobY;
      const tz = baseTarget.z;

      const speed = this.mode === 'arc' ? 2.4 : 1.35;
      b.root.position.x += (tx - b.root.position.x) * Math.min(1, dt * speed);
      b.root.position.y += (ty - b.root.position.y) * Math.min(1, dt * speed) + b.velY * dt;
      b.root.position.z += (tz - b.root.position.z) * Math.min(1, dt * speed);

      // Decay playful nudge impulse
      b.velY *= Math.pow(0.08, dt);
      b.spinVel *= Math.pow(0.05, dt);
      b.bounceScale += (1 - b.bounceScale) * Math.min(1, dt * 8.0);
      b.root.scale.setScalar(b.bounceScale);

      // Gentle sway & turn slightly toward camera viewer
      b.root.rotation.z = Math.sin(elapsed * 1.15 + b.phase) * 0.09;
      b.root.rotation.x = Math.cos(elapsed * 0.9 + b.phase) * 0.05;
      const targetRotY = Math.sin(elapsed * 0.55 + b.phase) * 0.14;
      b.root.rotation.y += b.spinVel * dt + (targetRotY - b.root.rotation.y) * Math.min(1, dt * 2.5);
    });
  }
}
