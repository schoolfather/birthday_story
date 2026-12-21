import * as THREE from 'three';

function createSpiralCandleTexture(stripeColor = '#f48fb1') {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fff9f2';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = stripeColor;
  ctx.lineWidth = 20;
  for (let y = -h; y < h * 2; y += 52) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + 86);
    ctx.stroke();
  }

  // Thin metallic gold accent line
  ctx.strokeStyle = '#f5cb7a';
  ctx.lineWidth = 4;
  for (let y = -h + 24; y < h * 2; y += 52) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + 86);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createGlowSpriteTexture(inner = 'rgba(255,248,200,1)', mid = 'rgba(255,155,55,0.55)') {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.32, mid);
  g.addColorStop(1, 'rgba(255,110,20,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSmokeTexture() {
  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(235,228,245,0.55)');
  g.addColorStop(0.5, 'rgba(215,205,230,0.24)');
  g.addColorStop(1, 'rgba(200,190,220,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDripCollar(radius, yTop, color, emissiveColor, dripCount, maxDrop, metalness = 0.08, roughness = 0.12) {
  const group = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    emissive: emissiveColor,
    emissiveIntensity: 0.05,
    roughness,
    metalness,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  // Top frosting glaze disk
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.03, radius + 0.035, 0.09, 48),
    mat
  );
  cap.position.y = yTop - 0.01;
  cap.castShadow = true;
  cap.receiveShadow = true;
  group.add(cap);

  // Soft rounded outer lip
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.01, 0.055, 12, 56), mat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = yTop - 0.03;
  group.add(rim);

  // Procedural ganache drips around perimeter
  for (let i = 0; i < dripCount; i++) {
    const angle = (i / dripCount) * Math.PI * 2 + (Math.sin(i * 4.7) * 0.06);
    const wave = Math.abs(Math.sin(i * 2.3 + 0.7));
    const dropLen = 0.14 + wave * maxDrop;
    const thickness = 0.048 + (i % 3) * 0.014;

    const x = Math.cos(angle) * (radius + 0.016);
    const z = Math.sin(angle) * (radius + 0.016);

    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(thickness * 0.9, thickness, dropLen, 10),
      mat
    );
    cyl.position.set(x, yTop - 0.04 - dropLen / 2, z);
    group.add(cyl);

    const droplet = new THREE.Mesh(new THREE.SphereGeometry(thickness * 1.15, 12, 10), mat);
    droplet.position.set(x, yTop - 0.04 - dropLen, z);
    droplet.scale.set(1, 1.15, 1);
    group.add(droplet);
  }

  return group;
}

function createPipedBorder(radius, yPos, count, colorHex, beadScale = 0.095) {
  const geo = new THREE.SphereGeometry(beadScale, 12, 10);
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.45,
    metalness: 0.04,
  });
  const inst = new THREE.InstancedMesh(geo, mat, count);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * radius, yPos, Math.sin(a) * radius);
    dummy.scale.set(1.18, 0.78, 1.18);
    dummy.rotation.y = -a;
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.castShadow = true;
  inst.receiveShadow = true;
  return inst;
}

function createStrawberry() {
  const g = new THREE.Group();
  const points = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.055, 0.04),
    new THREE.Vector2(0.098, 0.12),
    new THREE.Vector2(0.11, 0.19),
    new THREE.Vector2(0.08, 0.25),
    new THREE.Vector2(0.0, 0.27),
  ];
  const berryMat = new THREE.MeshPhysicalMaterial({
    color: 0xd6244f,
    roughness: 0.28,
    clearcoat: 0.85,
    clearcoatRoughness: 0.18,
  });
  const berry = new THREE.Mesh(new THREE.LatheGeometry(points, 16), berryMat);
  berry.rotation.x = Math.PI; // plump top up
  berry.position.y = 0.26;
  berry.castShadow = true;
  g.add(berry);

  // Green calyx leaves
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3b8c4e, roughness: 0.55 });
  for (let i = 0; i < 5; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.12, 4), leafMat);
    const a = (i / 5) * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.045, 0.255, Math.sin(a) * 0.045);
    leaf.rotation.z = Math.cos(a) * -1.0;
    leaf.rotation.x = Math.sin(a) * 1.0;
    g.add(leaf);
  }
  return g;
}

function createMacaron(shellColor) {
  const g = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({
    color: shellColor,
    roughness: 0.42,
    metalness: 0.05,
  });
  const creamMat = new THREE.MeshStandardMaterial({
    color: 0xfff8eb,
    roughness: 0.5,
  });

  const bottom = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 10), shellMat);
  bottom.scale.set(1, 0.42, 1);
  bottom.position.y = 0.06;
  bottom.castShadow = true;
  g.add(bottom);

  const cream = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.045, 18), creamMat);
  cream.position.y = 0.105;
  g.add(cream);

  const top = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 10), shellMat);
  top.scale.set(1, 0.48, 1);
  top.position.y = 0.15;
  top.castShadow = true;
  g.add(top);

  return g;
}

export class BirthdayCake {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.visible = false;
    this.group.scale.setScalar(0.001);
    this.group.position.y = -0.8;
    this.scene.add(this.group);

    this.revealed = false;
    this.revealProgress = 0;

    this.candles = [];
    this.candleHitTargets = [];
    this.smokeParticles = [];
    this.candlesLit = false;
    this.lightSequenceActive = false;
    this.lightSequenceTimer = 0;

    this.glowTex = createGlowSpriteTexture();
    this.smokeTex = createSmokeTexture();

    this._buildStand();
    this._buildTiers();
    this._buildToppings();
    this._buildCandles();

    // Smoke sprite pool container (world-aligned inside cake group)
    this.smokeGroup = new THREE.Group();
    this.group.add(this.smokeGroup);
  }

  _buildStand() {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf4cf8e,
      metalness: 0.92,
      roughness: 0.2,
    });

    const profile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(1.22, 0.0),
      new THREE.Vector2(1.18, 0.08),
      new THREE.Vector2(0.86, 0.14),
      new THREE.Vector2(0.32, 0.25),
      new THREE.Vector2(0.22, 0.45),
      new THREE.Vector2(0.35, 0.56),
      new THREE.Vector2(1.98, 0.66),
      new THREE.Vector2(2.08, 0.72),
      new THREE.Vector2(0.0, 0.72),
    ];
    const stand = new THREE.Mesh(new THREE.LatheGeometry(profile, 48), goldMat);
    stand.castShadow = true;
    stand.receiveShadow = true;
    this.group.add(stand);

    // Translucent frosted glass serving plate rim
    const glassPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(2.14, 2.08, 0.04, 48),
      new THREE.MeshPhysicalMaterial({
        color: 0xfff5fa,
        roughness: 0.15,
        metalness: 0.05,
        transmission: 0.45,
        transparent: true,
        opacity: 0.85,
        clearcoat: 1.0,
      })
    );
    glassPlate.position.y = 0.71;
    glassPlate.receiveShadow = true;
    this.group.add(glassPlate);
  }

  _buildTiers() {
    // Bottom tier: creamy ivory vanilla fondant (y: 0.72 → 1.77)
    const bottomRadius = 1.75;
    const bottomHeight = 1.05;
    const bottomMat = new THREE.MeshStandardMaterial({
      color: 0xf4decb,
      roughness: 0.58,
      metalness: 0.02,
    });
    const bottomTier = new THREE.Mesh(
      new THREE.CylinderGeometry(bottomRadius, bottomRadius, bottomHeight, 56),
      bottomMat
    );
    bottomTier.position.y = 0.72 + bottomHeight / 2;
    bottomTier.castShadow = true;
    bottomTier.receiveShadow = true;
    this.group.add(bottomTier);

    // Bottom piped buttercream rosettes
    this.group.add(createPipedBorder(bottomRadius + 0.02, 0.79, 28, 0xffdde6, 0.105));

    // Metallic rose-gold pearl beads studded around bottom tier
    const pearlCount = 32;
    const pearlGeo = new THREE.SphereGeometry(0.046, 12, 10);
    const pearlMat = new THREE.MeshStandardMaterial({
      color: 0xf6c6aa,
      metalness: 0.88,
      roughness: 0.22,
    });
    const pearls = new THREE.InstancedMesh(pearlGeo, pearlMat, pearlCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < pearlCount; i++) {
      const a = (i / pearlCount) * Math.PI * 2;
      const yRow = i % 2 === 0 ? 1.15 : 1.0;
      dummy.position.set(
        Math.cos(a) * (bottomRadius + 0.015),
        yRow,
        Math.sin(a) * (bottomRadius + 0.015)
      );
      dummy.scale.setScalar(i % 2 === 0 ? 1.05 : 0.78);
      dummy.updateMatrix();
      pearls.setMatrixAt(i, dummy.matrix);
    }
    pearls.instanceMatrix.needsUpdate = true;
    this.group.add(pearls);

    // Glossy rose-berry chocolate ganache drip collar on bottom tier
    this.group.add(createDripCollar(bottomRadius, 1.77, 0xc73e72, 0x260512, 22, 0.42, 0.06, 0.12));

    // Top tier: soft blush-rose velvet frosting (y: 1.77 → 2.65)
    const topRadius = 1.18;
    const topHeight = 0.88;
    const topMat = new THREE.MeshStandardMaterial({
      color: 0xeaa3bc,
      roughness: 0.56,
      metalness: 0.02,
    });
    const topTier = new THREE.Mesh(
      new THREE.CylinderGeometry(topRadius, topRadius, topHeight, 48),
      topMat
    );
    topTier.position.y = 1.77 + topHeight / 2;
    topTier.castShadow = true;
    topTier.receiveShadow = true;
    this.group.add(topTier);

    // Piped cream border at base of top tier
    this.group.add(createPipedBorder(topRadius + 0.03, 1.84, 22, 0xfff7f0, 0.092));

    // Golden champagne glaze drip on top tier
    this.group.add(createDripCollar(topRadius, 2.65, 0xdf9e3d, 0x321c03, 16, 0.3, 0.32, 0.15));

    // Delicate cream rosette ring around top edge
    this.group.add(createPipedBorder(topRadius - 0.12, 2.71, 16, 0xfff9f2, 0.085));
  }

  _buildToppings() {
    const topY = 2.69;

    // Alternating strawberries & macarons around the cake crown
    const macaronColors = [0xffa6c1, 0xcab8ff, 0xffd49e, 0x9be7d0];
    for (let i = 0; i < 4; i++) {
      const aBerry = (i / 4) * Math.PI * 2 + 0.25;
      const berry = createStrawberry();
      berry.position.set(Math.cos(aBerry) * 0.86, topY - 0.02, Math.sin(aBerry) * 0.86);
      berry.rotation.y = aBerry;
      berry.rotation.z = -0.18;
      this.group.add(berry);

      const aMac = aBerry + Math.PI / 4;
      const mac = createMacaron(macaronColors[i % macaronColors.length]);
      mac.position.set(Math.cos(aMac) * 0.85, topY + 0.01, Math.sin(aMac) * 0.85);
      mac.rotation.y = -aMac + Math.PI / 2;
      mac.rotation.x = 0.32;
      this.group.add(mac);
    }

    // Subtle edible gold leaf pearls scattered on top surface
    const gPearlMat = new THREE.MeshStandardMaterial({
      color: 0xffe096,
      metalness: 0.95,
      roughness: 0.18,
    });
    const gPearlGeo = new THREE.SphereGeometry(0.032, 10, 8);
    for (let i = 0; i < 14; i++) {
      const r = 0.18 + Math.random() * 0.56;
      const a = Math.random() * Math.PI * 2;
      const p = new THREE.Mesh(gPearlGeo, gPearlMat);
      p.position.set(Math.cos(a) * r, topY + 0.01, Math.sin(a) * r);
      this.group.add(p);
    }
  }

  _buildCandles() {
    const baseY = 2.69;
    const candleConfigs = [
      { x: 0.0, z: 0.0, h: 0.82, color: '#f06292' },
      { x: 0.36, z: 0.26, h: 0.68, color: '#ba68c8' },
      { x: -0.36, z: 0.26, h: 0.72, color: '#ffb74d' },
      { x: 0.34, z: -0.28, h: 0.66, color: '#4dd0e1' },
      { x: -0.34, z: -0.28, h: 0.74, color: '#ff8a80' },
    ];

    const holderMat = new THREE.MeshStandardMaterial({
      color: 0xf6cf86,
      metalness: 0.92,
      roughness: 0.22,
    });
    const wickMat = new THREE.MeshStandardMaterial({ color: 0x261a14, roughness: 0.9 });

    // Teardrop flame geometry
    const flameProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.045, 0.04),
      new THREE.Vector2(0.056, 0.095),
      new THREE.Vector2(0.036, 0.175),
      new THREE.Vector2(0.012, 0.245),
      new THREE.Vector2(0.0, 0.275),
    ];
    const outerFlameGeo = new THREE.LatheGeometry(flameProfile, 14);
    const innerFlameGeo = new THREE.LatheGeometry(flameProfile, 12);

    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    candleConfigs.forEach((cfg, idx) => {
      const cGroup = new THREE.Group();
      cGroup.position.set(cfg.x, baseY, cfg.z);

      // Gold cup holder
      const holder = new THREE.Mesh(
        new THREE.CylinderGeometry(0.078, 0.058, 0.065, 16),
        holderMat
      );
      holder.position.y = 0.03;
      cGroup.add(holder);

      // Striped wax cylinder
      const tex = createSpiralCandleTexture(cfg.color);
      const wax = new THREE.Mesh(
        new THREE.CylinderGeometry(0.048, 0.052, cfg.h, 18),
        new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.42,
          metalness: 0.05,
        })
      );
      wax.position.y = 0.05 + cfg.h / 2;
      wax.castShadow = true;
      cGroup.add(wax);

      // Wick
      const wickY = 0.05 + cfg.h;
      const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.09, 6), wickMat);
      wick.position.y = wickY + 0.04;
      cGroup.add(wick);

      // Multi-layered flame group
      const flamePivot = new THREE.Group();
      flamePivot.position.y = wickY + 0.075;
      flamePivot.scale.setScalar(0.001);
      flamePivot.visible = false;

      const outerMat = new THREE.MeshBasicMaterial({
        color: 0xffa834,
        transparent: true,
        opacity: 0.92,
      });
      const outerFlame = new THREE.Mesh(outerFlameGeo, outerMat);
      flamePivot.add(outerFlame);

      const innerMat = new THREE.MeshBasicMaterial({
        color: 0xfffce0,
      });
      const innerFlame = new THREE.Mesh(innerFlameGeo, innerMat);
      innerFlame.scale.set(0.54, 0.62, 0.54);
      innerFlame.position.y = 0.015;
      flamePivot.add(innerFlame);

      const glowSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowTex,
          color: 0xffc66e,
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      glowSprite.scale.set(0.72, 0.72, 1);
      glowSprite.position.y = 0.13;
      flamePivot.add(glowSprite);

      cGroup.add(flamePivot);

      // Warm point light only on center + two side candles to stay fast
      let flameLight = null;
      if (idx === 0 || idx === 1 || idx === 4) {
        flameLight = new THREE.PointLight(0xffb55a, 0, 7.5, 1.5);
        flameLight.position.set(0, wickY + 0.25, 0);
        cGroup.add(flameLight);
      }

      // Generous invisible raycast hit cylinder
      const hitMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, cfg.h + 0.45, 8), hitMat);
      hitMesh.position.y = (cfg.h + 0.35) / 2;
      hitMesh.userData = { type: 'candle', index: idx };
      cGroup.add(hitMesh);
      this.candleHitTargets.push(hitMesh);

      this.group.add(cGroup);
      this.candles.push({
        group: cGroup,
        flamePivot,
        glowSprite,
        flameLight,
        wickTip: new THREE.Vector3(cfg.x, baseY + wickY + 0.09, cfg.z),
        lit: false,
        targetLit: false,
        igniteDelay: idx * 0.26,
        intensity: 0,
        phase: Math.random() * Math.PI * 2,
      });
    });
  }

  revealCake() {
    this.revealed = true;
    this.revealProgress = 0;
    this.group.visible = true;
  }

  lightCandles() {
    this.candlesLit = true;
    this.lightSequenceActive = true;
    this.lightSequenceTimer = 0;
    this.candles.forEach((c) => {
      c.targetLit = true;
    });
  }

  relightCandles() {
    this.lightCandles();
  }

  blowOutCandles() {
    if (!this.candlesLit && this.candles.every((c) => c.intensity < 0.05)) return false;
    this.candlesLit = false;
    this.lightSequenceActive = false;

    this.candles.forEach((c) => {
      c.targetLit = false;
      c.lit = false;
      this._spawnSmokeBurst(c.wickTip);
    });
    return true;
  }

  _spawnSmokeBurst(origin) {
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.smokeTex,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(origin);
      sprite.position.x += (Math.random() - 0.5) * 0.06;
      sprite.position.z += (Math.random() - 0.5) * 0.06;
      const startScale = 0.14 + Math.random() * 0.08;
      sprite.scale.setScalar(startScale);
      this.smokeGroup.add(sprite);

      this.smokeParticles.push({
        sprite,
        age: 0,
        maxAge: 1.8 + Math.random() * 1.1,
        delay: i * 0.08,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.22,
          0.55 + Math.random() * 0.35,
          (Math.random() - 0.5) * 0.22
        ),
        phase: Math.random() * Math.PI * 2,
        startScale,
      });
    }
  }

  reset() {
    this.revealed = false;
    this.revealProgress = 0;
    this.group.visible = false;
    this.group.scale.setScalar(0.001);
    this.group.position.y = -0.8;

    this.candlesLit = false;
    this.lightSequenceActive = false;
    this.candles.forEach((c) => {
      c.lit = false;
      c.targetLit = false;
      c.intensity = 0;
      c.flamePivot.visible = false;
      c.flamePivot.scale.setScalar(0.001);
      if (c.flameLight) c.flameLight.intensity = 0;
    });
  }

  update(dt, elapsed) {
    // Cake reveal bounce
    if (this.revealed && this.revealProgress < 1) {
      this.revealProgress = Math.min(1, this.revealProgress + dt * 0.92);
      const t = this.revealProgress;
      // Back ease-out overshoot
      const c1 = 1.70158;
      const c3 = c1 + 1;
      const eased = 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      const s = Math.max(0.001, eased);
      this.group.scale.set(s, s, s);
      this.group.position.y = -0.75 * (1 - Math.min(1, eased));
    }

    // Sequential candle ignition
    if (this.lightSequenceActive) {
      this.lightSequenceTimer += dt;
      let allLit = true;
      this.candles.forEach((c) => {
        if (!c.lit && c.targetLit && this.lightSequenceTimer >= c.igniteDelay) {
          c.lit = true;
          c.flamePivot.visible = true;
        }
        if (!c.lit) allLit = false;
      });
      if (allLit) this.lightSequenceActive = false;
    }

    // Update flames & warm flickering lighting
    let anyLit = false;
    this.candles.forEach((c) => {
      const target = c.lit ? 1 : 0;
      c.intensity += (target - c.intensity) * Math.min(1, dt * (c.lit ? 5.5 : 8.0));

      if (c.intensity > 0.01) {
        anyLit = true;
        c.flamePivot.visible = true;
        const flicker =
          1 +
          Math.sin(elapsed * 14.0 + c.phase) * 0.09 +
          Math.sin(elapsed * 23.0 + c.phase * 1.7) * 0.05;
        const swayX = Math.sin(elapsed * 7.5 + c.phase) * 0.08;
        const swayZ = Math.cos(elapsed * 6.2 + c.phase) * 0.07;

        c.flamePivot.scale.set(
          c.intensity * (0.94 + flicker * 0.06),
          c.intensity * flicker,
          c.intensity * (0.94 + flicker * 0.06)
        );
        c.flamePivot.rotation.x = swayX;
        c.flamePivot.rotation.z = swayZ;
        c.glowSprite.material.opacity = 0.68 * c.intensity * (0.9 + Math.sin(elapsed * 12 + c.phase) * 0.1);

        if (c.flameLight) {
          c.flameLight.intensity = c.intensity * 6.2 * (0.92 + Math.sin(elapsed * 11 + c.phase) * 0.12);
        }
      } else {
        c.flamePivot.visible = false;
        if (c.flameLight) c.flameLight.intensity = 0;
      }
    });

    // Update rising curling smoke puffs
    for (let i = this.smokeParticles.length - 1; i >= 0; i--) {
      const p = this.smokeParticles[i];
      if (p.delay > 0) {
        p.delay -= dt;
        continue;
      }
      p.age += dt;
      const t = p.age / p.maxAge;
      if (t >= 1) {
        this.smokeGroup.remove(p.sprite);
        p.sprite.material.dispose();
        this.smokeParticles.splice(i, 1);
        continue;
      }

      p.sprite.position.x += (p.vel.x + Math.sin(elapsed * 3.5 + p.phase) * 0.18) * dt;
      p.sprite.position.y += p.vel.y * (1 - t * 0.4) * dt;
      p.sprite.position.z += (p.vel.z + Math.cos(elapsed * 3.0 + p.phase) * 0.14) * dt;
      const s = p.startScale + t * 0.72;
      p.sprite.scale.setScalar(s);
      p.sprite.material.opacity = 0.48 * Math.pow(1 - t, 1.5);
    }

    return anyLit;
  }
}
