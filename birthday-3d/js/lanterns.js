import * as THREE from 'three';

function createLanternPaperTexture(warmTint = '#ffae4f', topTint = '#d86c4f') {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Warm radiant gradient brightest at bottom flame source
  const grad = ctx.createLinearGradient(0, h, 0, 0);
  grad.addColorStop(0, '#fff2c2');
  grad.addColorStop(0.28, warmTint);
  grad.addColorStop(0.75, topTint);
  grad.addColorStop(1, '#b84b40');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical paper ribs
  ctx.strokeStyle = 'rgba(130, 52, 22, 0.25)';
  ctx.lineWidth = 3;
  for (let x = 0; x <= w; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Faint horizontal paper folds
  ctx.strokeStyle = 'rgba(255, 225, 165, 0.16)';
  ctx.lineWidth = 2;
  for (let y = 32; y < h; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWishTagTexture(text) {
  const w = 320;
  const h = 96;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(34, 16, 44, 0.8)';
  ctx.strokeStyle = '#f6d28b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(8, 12, w - 16, h - 24, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff5dc';
  ctx.font = '600 22px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const short = text.length > 26 ? text.slice(0, 25) + '…' : text;
  ctx.fillText(short, w / 2, h / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class SkyLanterns {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.visible = false;
    this.scene.add(this.group);

    this.active = false;
    this.lanterns = [];
    this.wishLanterns = [];
    this.hitTargets = [];

    this.shootingStars = [];
    this.starSpawnTimer = 2.0;

    this._initSharedAssets();
    this._buildLanterns();
  }

  _initSharedAssets() {
    // Classic Tangled-style slightly tapered paper lantern silhouette
    const pts = [
      new THREE.Vector2(0.18, 0.0),
      new THREE.Vector2(0.26, 0.14),
      new THREE.Vector2(0.32, 0.36),
      new THREE.Vector2(0.31, 0.56),
      new THREE.Vector2(0.24, 0.72),
      new THREE.Vector2(0.08, 0.78),
      new THREE.Vector2(0.0, 0.78),
    ];
    this.shellGeo = new THREE.LatheGeometry(pts, 20);
    this.rimGeo = new THREE.TorusGeometry(0.18, 0.018, 8, 18);
    this.coreGeo = new THREE.SphereGeometry(0.08, 10, 8);

    this.paperTex = createLanternPaperTexture('#ffa847', '#de6a4b');
    this.wishPaperTex = createLanternPaperTexture('#ffcb75', '#ff7b9c');

    this.rimMat = new THREE.MeshStandardMaterial({
      color: 0x452a1d,
      roughness: 0.7,
      metalness: 0.3,
    });
    this.coreMat = new THREE.MeshBasicMaterial({
      color: 0xfff5c0,
    });
  }

  _createLanternMesh(isHero = false, index = 0) {
    const root = new THREE.Group();
    const scale = isHero ? 1.45 : 0.72 + Math.random() * 0.48;
    root.scale.setScalar(scale);

    const shellMat = new THREE.MeshStandardMaterial({
      map: isHero ? this.wishPaperTex : this.paperTex,
      emissive: isHero ? 0xffa66b : 0xff9438,
      emissiveMap: isHero ? this.wishPaperTex : this.paperTex,
      emissiveIntensity: isHero ? 1.38 : 1.18,
      roughness: 0.85,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    const shell = new THREE.Mesh(this.shellGeo, shellMat);
    shell.userData = { type: 'lantern', index };
    root.add(shell);

    const rim = new THREE.Mesh(this.rimGeo, this.rimMat);
    rim.rotation.x = Math.PI / 2;
    root.add(rim);

    const core = new THREE.Mesh(this.coreGeo, this.coreMat);
    core.position.y = 0.09;
    root.add(core);

    return { root, shell, shellMat, baseScale: scale };
  }

  _buildLanterns() {
    const count = 20;
    for (let i = 0; i < count; i++) {
      const built = this._createLanternMesh(false, i);
      const { root, shell, shellMat, baseScale } = built;

      // Distribute across a wide romantic dome behind & beside the cake
      const pos = this._randomLanternPosition(true);
      root.position.copy(pos);
      this.group.add(root);
      this.hitTargets.push(shell);

      this.lanterns.push({
        root,
        shellMat,
        baseScale,
        pos,
        riseSpeed: 0.42 + Math.random() * 0.42,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.35 + Math.random() * 0.45,
        pulse: 0,
      });
    }
  }

  _randomLanternPosition(spreadY = false) {
    // Keep center cake corridor open while surrounding the sky
    const side = Math.random() < 0.5 ? -1 : 1;
    let x = (Math.random() - 0.5) * 18.0;
    let z = -3.8 - Math.random() * 11.5;

    if (Math.random() < 0.32) {
      // Soft side lanterns closer in Z
      x = side * (5.2 + Math.random() * 4.5);
      z = -2.2 + Math.random() * 4.2;
    }

    const y = spreadY ? 0.2 + Math.random() * 11.5 : -1.4 - Math.random() * 1.5;
    return new THREE.Vector3(x, y, z);
  }

  releaseWishLantern(wishText = 'Điều ước nhỏ ♥') {
    if (!this.group.visible) {
      this.group.visible = true;
    }
    const built = this._createLanternMesh(true, 100 + this.wishLanterns.length);
    const { root, shellMat, baseScale } = built;
    root.position.set((Math.random() - 0.5) * 1.8, 2.4, -2.0);

    // Floating wish label hanging gently below lantern
    const tagTex = createWishTagTexture(wishText);
    const tagMat = new THREE.SpriteMaterial({
      map: tagTex,
      transparent: true,
      depthWrite: false,
    });
    const tag = new THREE.Sprite(tagMat);
    tag.scale.set(2.1, 0.62, 1);
    tag.position.y = -0.58;
    root.add(tag);

    this.group.add(root);
    this.wishLanterns.push({
      root,
      shellMat,
      tagMat,
      baseScale,
      age: 0,
      maxAge: 16.0,
      swayPhase: Math.random() * Math.PI * 2,
    });
  }

  pulseLantern(index) {
    const l = this.lanterns[index];
    if (!l) return;
    l.pulse = 1.0;
  }

  _spawnShootingStar() {
    const startX = -12 + Math.random() * 16;
    const startY = 8.5 + Math.random() * 5.0;
    const startZ = -12 - Math.random() * 8;

    const dir = new THREE.Vector3(1.15, -0.52, 0.12).normalize();
    const len = 3.2 + Math.random() * 2.0;
    const start = new THREE.Vector3(startX, startY, startZ);
    const end = start.clone().addScaledVector(dir, len);

    const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color(0xfff4d4).multiplyScalar(1.95),
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    });
    const line = new THREE.Line(geo, mat);
    this.group.add(line);

    this.shootingStars.push({
      line,
      dir,
      speed: 14.5 + Math.random() * 6.0,
      age: 0,
      maxAge: 0.85 + Math.random() * 0.4,
    });
  }

  activate() {
    this.active = true;
    this.group.visible = true;
    this.starSpawnTimer = 1.2;
  }

  reset() {
    this.active = false;
    this.group.visible = false;

    this.wishLanterns.forEach((w) => {
      this.group.remove(w.root);
      w.shellMat.dispose();
      w.tagMat.map?.dispose();
      w.tagMat.dispose();
    });
    this.wishLanterns = [];

    this.shootingStars.forEach((s) => {
      this.group.remove(s.line);
      s.line.geometry.dispose();
      s.line.material.dispose();
    });
    this.shootingStars = [];
  }

  update(dt, elapsed) {
    if (!this.active && this.wishLanterns.length === 0) return;

    // Regular floating sky lanterns
    if (this.active) {
      this.lanterns.forEach((l) => {
        l.pos.y += l.riseSpeed * dt;
        const swayX = Math.sin(elapsed * 0.65 + l.swayPhase) * l.swayAmp * dt;
        l.pos.x += swayX;

        if (l.pos.y > 14.0) {
          l.pos.copy(this._randomLanternPosition(false));
        }

        l.root.position.copy(l.pos);
        l.root.rotation.y += dt * 0.22;
        l.root.rotation.z = Math.sin(elapsed * 0.85 + l.swayPhase) * 0.06;

        l.pulse = Math.max(0, l.pulse - dt * 2.0);
        const flicker = 0.94 + Math.sin(elapsed * 5.2 + l.swayPhase) * 0.08;
        l.shellMat.emissiveIntensity = (1.16 + l.pulse * 0.75) * flicker;
        l.root.scale.setScalar(l.baseScale * (1 + l.pulse * 0.24));
      });

      // Occasional diagonal shooting stars
      this.starSpawnTimer -= dt;
      if (this.starSpawnTimer <= 0) {
        this._spawnShootingStar();
        this.starSpawnTimer = 3.6 + Math.random() * 3.0;
      }
    }

    // Released personal wish lanterns
    for (let i = this.wishLanterns.length - 1; i >= 0; i--) {
      const w = this.wishLanterns[i];
      w.age += dt;
      const t = w.age / w.maxAge;
      if (t >= 1) {
        this.group.remove(w.root);
        w.shellMat.dispose();
        w.tagMat.map?.dispose();
        w.tagMat.dispose();
        this.wishLanterns.splice(i, 1);
        continue;
      }

      w.root.position.y += dt * 0.95;
      w.root.position.x += Math.sin(elapsed * 1.1 + w.swayPhase) * 0.25 * dt;
      w.root.position.z -= dt * 0.45;
      w.root.rotation.z = Math.sin(elapsed * 1.0 + w.swayPhase) * 0.05;
      if (t > 0.72) {
        const fade = (1 - t) / 0.28;
        w.tagMat.opacity = fade;
        w.root.scale.setScalar(w.baseScale * Math.max(0.2, fade));
      }
    }

    // Shooting star streaks
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const s = this.shootingStars[i];
      s.age += dt;
      const t = s.age / s.maxAge;
      if (t >= 1) {
        this.group.remove(s.line);
        s.line.geometry.dispose();
        s.line.material.dispose();
        this.shootingStars.splice(i, 1);
        continue;
      }
      s.line.position.addScaledVector(s.dir, s.speed * dt);
      s.line.material.opacity = Math.sin(t * Math.PI) * 0.95;
    }
  }
}
