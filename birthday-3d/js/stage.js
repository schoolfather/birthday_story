import * as THREE from 'three';

function createSoftCircleTexture(size = 128, innerColor = 'rgba(255,255,255,1)', outerColor = 'rgba(255,255,255,0)') {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.35, 'rgba(255,244,225,0.65)');
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMarbleTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Deep velvety plum-obsidian marble base
  const grad = ctx.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, size * 0.55);
  grad.addColorStop(0, '#2c183c');
  grad.addColorStop(0.55, '#1d102a');
  grad.addColorStop(1, '#12091b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Delicate rose-gold & pearlescent marble veins
  ctx.save();
  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    let x = Math.random() * size;
    let y = Math.random() * size;
    ctx.moveTo(x, y);
    const steps = 10 + Math.floor(Math.random() * 10);
    for (let s = 0; s < steps; s++) {
      x += (Math.random() - 0.5) * 90;
      y += (Math.random() - 0.5) * 90;
      ctx.quadraticCurveTo(
        x + (Math.random() - 0.5) * 30,
        y + (Math.random() - 0.5) * 30,
        x,
        y
      );
    }
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(245, 202, 160, 0.14)' : 'rgba(255, 190, 220, 0.08)';
    ctx.lineWidth = 0.8 + Math.random() * 2.2;
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPennantTexture(char, colorHex, accentHex) {
  const w = 256;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);

  // Scalloped pennant shape
  ctx.beginPath();
  ctx.moveTo(12, 10);
  ctx.lineTo(w - 12, 10);
  ctx.lineTo(w - 12, 185);
  ctx.quadraticCurveTo(w - 18, 250, w / 2, h - 14);
  ctx.quadraticCurveTo(18, 250, 12, 185);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, colorHex);
  grad.addColorStop(1, accentHex);
  ctx.fillStyle = grad;
  ctx.fill();

  // Golden border trim
  ctx.lineWidth = 9;
  ctx.strokeStyle = '#f6d18a';
  ctx.stroke();

  // Subtle top bar
  ctx.fillStyle = 'rgba(255, 240, 205, 0.55)';
  ctx.fillRect(14, 12, w - 28, 16);

  // Letter
  ctx.font = '700 132px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#fff5dc';
  ctx.fillText(char, w / 2, 148);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export class Stage {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.lightsIgnited = false;
    this.lightIgniteTime = 0;
    this.musicPulse = false;

    this.bannerVisible = false;
    this.bannerProgress = 0;
    this.bannerText = 'HAPPY BIRTHDAY';

    this.bulbs = [];
    this.garlandLights = [];
    this.pennantGroups = [];

    this._buildPedestal();
    this._buildStarfield();
    this._buildFairyGarlands();
    this._buildBanner(this.bannerText);
  }

  _buildPedestal() {
    const marbleTex = createMarbleTexture();
    const topMat = new THREE.MeshStandardMaterial({
      map: marbleTex,
      roughness: 0.34,
      metalness: 0.16,
    });
    const sideMat = new THREE.MeshStandardMaterial({
      color: 0x1a0e26,
      roughness: 0.45,
      metalness: 0.25,
    });

    const tableGeo = new THREE.CylinderGeometry(4.4, 4.75, 0.42, 64);
    const table = new THREE.Mesh(tableGeo, [sideMat, topMat, sideMat]);
    table.position.y = -0.21;
    table.receiveShadow = true;
    this.group.add(table);

    // Lower stepped plinth
    const baseGeo = new THREE.CylinderGeometry(3.2, 3.6, 0.55, 48);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x13091d,
      roughness: 0.55,
      metalness: 0.3,
    });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = -0.68;
    base.receiveShadow = true;
    this.group.add(base);

    // Brushed champagne-gold trim rings
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf4cf8e,
      metalness: 0.92,
      roughness: 0.2,
    });
    const upperRim = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.045, 16, 96), goldMat);
    upperRim.rotation.x = Math.PI / 2;
    upperRim.position.y = -0.01;
    this.group.add(upperRim);

    const lowerRim = new THREE.Mesh(new THREE.TorusGeometry(4.74, 0.035, 12, 96), goldMat);
    lowerRim.rotation.x = Math.PI / 2;
    lowerRim.position.y = -0.4;
    this.group.add(lowerRim);

    // Soft glowing halo disc on floor beneath table
    const haloTex = createSoftCircleTexture(
      256,
      'rgba(255,165,205,0.45)',
      'rgba(255,120,180,0)'
    );
    const haloMat = new THREE.MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.floorHalo = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), haloMat);
    this.floorHalo.rotation.x = -Math.PI / 2;
    this.floorHalo.position.y = -0.94;
    this.group.add(this.floorHalo);

    // Subtle reflective dark floor horizon
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0b0512,
      roughness: 0.68,
      metalness: 0.22,
    });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(42, 48), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.96;
    floor.receiveShadow = true;
    this.group.add(floor);
  }

  _buildStarfield() {
    const count = 780;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);

    const palette = [
      new THREE.Color(0xfff1d0), // ivory gold
      new THREE.Color(0xffb8d1), // rose pink
      new THREE.Color(0xd7c1ff), // soft lavender
      new THREE.Color(0xffd78a), // warm champagne
      new THREE.Color(0xffffff), // pure star
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const radius = 5.5 + Math.random() * 24;
      const theta = Math.random() * Math.PI * 2;
      const y = -1.5 + Math.random() * 18;

      positions[i3] = Math.cos(theta) * radius;
      positions[i3 + 1] = y;
      positions[i3 + 2] = Math.sin(theta) * radius;

      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;

      phases[i] = Math.random() * Math.PI * 2;
      speeds[i] = 0.08 + Math.random() * 0.22;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const starTex = createSoftCircleTexture(64);
    const mat = new THREE.PointsMaterial({
      size: 0.26,
      map: starTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    this.starPoints = new THREE.Points(geo, mat);
    this.starPhases = phases;
    this.starSpeeds = speeds;
    this.group.add(this.starPoints);
    this.starMat = mat;

    // Larger dreamy bokeh motes closer to the stage
    const bokehCount = 55;
    const bPos = new Float32Array(bokehCount * 3);
    const bCol = new Float32Array(bokehCount * 3);
    for (let i = 0; i < bokehCount; i++) {
      const i3 = i * 3;
      const angle = Math.random() * Math.PI * 2;
      const r = 3.2 + Math.random() * 6.5;
      bPos[i3] = Math.cos(angle) * r;
      bPos[i3 + 1] = 0.2 + Math.random() * 6.2;
      bPos[i3 + 2] = Math.sin(angle) * r - 1.5;

      const c = palette[i % 4];
      bCol[i3] = c.r;
      bCol[i3 + 1] = c.g;
      bCol[i3 + 2] = c.b;
    }
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
    bGeo.setAttribute('color', new THREE.BufferAttribute(bCol, 3));
    const bMat = new THREE.PointsMaterial({
      size: 0.75,
      map: createSoftCircleTexture(128, 'rgba(255,245,230,0.45)', 'rgba(255,190,215,0)'),
      vertexColors: true,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.bokehPoints = new THREE.Points(bGeo, bMat);
    this.bokehMat = bMat;
    this.group.add(this.bokehPoints);
  }

  _buildFairyGarlands() {
    const wireMat = new THREE.MeshStandardMaterial({
      color: 0x3b2c40,
      roughness: 0.6,
      metalness: 0.4,
    });
    const socketMat = new THREE.MeshStandardMaterial({
      color: 0xd9b370,
      metalness: 0.85,
      roughness: 0.28,
    });

    const bulbPalette = [
      0xffd175, // warm gold
      0xff9fc2, // rose champagne
      0xffb78a, // soft peach
      0xd8b4ff, // romantic lavender
      0xfff0c4, // ivory warm
    ];

    const strands = [
      {
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(-8.2, 6.4, -2.5),
          new THREE.Vector3(-4.2, 5.2, -3.5),
          new THREE.Vector3(0.0, 4.9, -3.9),
          new THREE.Vector3(4.2, 5.2, -3.5),
          new THREE.Vector3(8.2, 6.4, -2.5),
        ]),
        count: 14,
      },
      {
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(-7.4, 4.9, -2.8),
          new THREE.Vector3(-3.6, 3.85, -3.8),
          new THREE.Vector3(0.0, 3.55, -4.15),
          new THREE.Vector3(3.6, 3.85, -3.8),
          new THREE.Vector3(7.4, 4.9, -2.8),
        ]),
        count: 12,
      },
    ];

    const bulbGeo = new THREE.SphereGeometry(0.115, 16, 14);
    const socketGeo = new THREE.CylinderGeometry(0.045, 0.055, 0.1, 10);

    let globalIdx = 0;
    strands.forEach((strand) => {
      const tubeGeo = new THREE.TubeGeometry(strand.curve, 56, 0.018, 6, false);
      const wire = new THREE.Mesh(tubeGeo, wireMat);
      this.group.add(wire);

      for (let i = 0; i < strand.count; i++) {
        const u = (i + 0.5) / strand.count;
        const pt = strand.curve.getPointAt(u);
        const colorHex = bulbPalette[globalIdx % bulbPalette.length];

        const holder = new THREE.Group();
        holder.position.copy(pt);

        const socket = new THREE.Mesh(socketGeo, socketMat);
        socket.position.y = -0.05;
        holder.add(socket);

        const mat = new THREE.MeshStandardMaterial({
          color: colorHex,
          emissive: colorHex,
          emissiveIntensity: 0.0,
          roughness: 0.2,
          metalness: 0.1,
        });
        const bulb = new THREE.Mesh(bulbGeo, mat);
        bulb.position.y = -0.18;
        holder.add(bulb);

        this.group.add(holder);
        this.bulbs.push({
          mat,
          baseColor: colorHex,
          index: globalIdx,
          delay: globalIdx * 0.068,
          current: 0,
          phase: Math.random() * Math.PI * 2,
        });
        globalIdx++;
      }
    });

    // Warm garland point lights casting ambient glow over stage
    const lightPositions = [
      [-4.2, 4.8, -2.6, 0xffc68f],
      [0.0, 5.1, -3.0, 0xffaac8],
      [4.2, 4.8, -2.6, 0xffd29e],
    ];
    lightPositions.forEach(([x, y, z, color]) => {
      const pl = new THREE.PointLight(color, 0, 18, 1.5);
      pl.position.set(x, y, z);
      this.group.add(pl);
      this.garlandLights.push(pl);
    });
  }

  _buildBanner(text) {
    if (this.bannerGroup) {
      this.group.remove(this.bannerGroup);
      this.bannerGroup.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (obj.material.map) obj.material.map.dispose();
          obj.material.dispose();
        }
      });
    }

    this.bannerText = text || 'HAPPY BIRTHDAY';
    this.bannerGroup = new THREE.Group();
    this.bannerGroup.position.set(0, 8.8, -2.25);
    this.bannerGroup.visible = this.bannerVisible;
    this.group.add(this.bannerGroup);
    this.pennantGroups = [];

    const chars = Array.from(this.bannerText.toUpperCase()).filter((c) => c !== ' ');
    const n = Math.max(1, chars.length);

    // Curved golden cord spanning cleanly above the cake
    const span = Math.min(8.2, Math.max(5.6, n * 0.56));
    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-span / 2 - 0.6, 5.2, 0.3),
      new THREE.Vector3(-span / 4, 4.75, 0.05),
      new THREE.Vector3(0, 4.6, -0.05),
      new THREE.Vector3(span / 4, 4.75, 0.05),
      new THREE.Vector3(span / 2 + 0.6, 5.2, 0.3),
    ]);

    const cordGeo = new THREE.TubeGeometry(cordCurve, 48, 0.018, 6, false);
    const cordMat = new THREE.MeshStandardMaterial({
      color: 0xf4cf8e,
      metalness: 0.9,
      roughness: 0.25,
      emissive: 0x5c3e12,
      emissiveIntensity: 0.35,
    });
    this.bannerGroup.add(new THREE.Mesh(cordGeo, cordMat));

    const flagStyles = [
      ['#c93f73', '#8c204b'],
      ['#be822f', '#825014'],
      ['#7e43a8', '#4f2272'],
      ['#d14d5c', '#8f2638'],
    ];

    const flagW = Math.min(0.58, span / (n * 1.02));
    const flagH = flagW * 1.25;
    const planeGeo = new THREE.PlaneGeometry(flagW, flagH);

    chars.forEach((ch, idx) => {
      const u = (idx + 0.5) / n;
      const clampedU = 0.08 + u * 0.84;
      const pos = cordCurve.getPointAt(clampedU);
      const tangent = cordCurve.getTangentAt(clampedU);

      const [c1, c2] = flagStyles[idx % flagStyles.length];
      const tex = createPennantTexture(ch, c1, c2);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.08,
        side: THREE.DoubleSide,
        roughness: 0.5,
        metalness: 0.1,
        emissive: 0x1c0d18,
        emissiveIntensity: 0.14,
      });

      const pivot = new THREE.Group();
      pivot.position.copy(pos);
      pivot.rotation.z = Math.atan2(tangent.y, tangent.x) * 0.55;

      const mesh = new THREE.Mesh(planeGeo, mat);
      mesh.position.y = -flagH * 0.48;
      pivot.add(mesh);

      this.bannerGroup.add(pivot);
      this.pennantGroups.push({
        pivot,
        baseRotZ: pivot.rotation.z,
        phase: idx * 0.48,
      });
    });
  }

  refreshBannerText(text) {
    this._buildBanner(text);
    if (this.bannerVisible) {
      this.bannerGroup.visible = true;
      this.bannerGroup.position.y = 0;
    }
  }

  igniteLights() {
    this.lightsIgnited = true;
    this.lightIgniteTime = 0;
  }

  setMusicPulse(active) {
    this.musicPulse = active;
  }

  showBanner() {
    this.bannerVisible = true;
    this.bannerProgress = 0;
    this.bannerGroup.visible = true;
  }

  reset() {
    this.lightsIgnited = false;
    this.lightIgniteTime = 0;
    this.musicPulse = false;
    this.bannerVisible = false;
    this.bannerProgress = 0;
    this.bannerGroup.visible = false;
    this.bannerGroup.position.y = 8.8;
    this.bulbs.forEach((b) => {
      b.current = 0;
      b.mat.emissiveIntensity = 0;
    });
    this.garlandLights.forEach((pl) => {
      pl.intensity = 0;
    });
    this.floorHalo.material.opacity = 0;
  }

  update(dt, elapsed) {
    // Gentle starfield rotation & twinkle
    this.starPoints.rotation.y = elapsed * 0.015;
    this.bokehPoints.rotation.y = -elapsed * 0.025;

    const bPos = this.bokehPoints.geometry.attributes.position;
    for (let i = 0; i < bPos.count; i++) {
      let y = bPos.getY(i) + dt * (0.14 + (i % 5) * 0.03);
      if (y > 6.8) y = 0.1;
      bPos.setY(i, y);
    }
    bPos.needsUpdate = true;

    const targetBokehOpacity = this.musicPulse ? 0.22 : this.lightsIgnited ? 0.15 : 0.07;
    this.bokehMat.opacity += (targetBokehOpacity - this.bokehMat.opacity) * Math.min(1, dt * 2.0);
    this.starMat.opacity = 0.62 + Math.sin(elapsed * 1.1) * 0.12;

    // Floor halo glow
    const targetHalo = this.lightsIgnited ? (this.musicPulse ? 0.36 : 0.26) : 0.0;
    this.floorHalo.material.opacity += (targetHalo - this.floorHalo.material.opacity) * Math.min(1, dt * 2.0);

    // Fairy lights cascade & pulse
    if (this.lightsIgnited) {
      this.lightIgniteTime += dt;
      let litFraction = 0;
      this.bulbs.forEach((b) => {
        if (this.lightIgniteTime >= b.delay) {
          b.current = Math.min(1, b.current + dt * 3.8);
        }
        litFraction += b.current;
        const twinkle = this.musicPulse
          ? 0.85 + 0.32 * Math.sin(elapsed * 3.6 + b.phase)
          : 0.92 + 0.14 * Math.sin(elapsed * 1.9 + b.phase);
        b.mat.emissiveIntensity = b.current * 1.85 * twinkle;
      });
      const avg = litFraction / Math.max(1, this.bulbs.length);
      this.garlandLights.forEach((pl, i) => {
        const pulse = this.musicPulse ? 0.88 + 0.22 * Math.sin(elapsed * 2.6 + i * 1.2) : 1.0;
        pl.intensity = avg * 4.2 * pulse;
      });
    }

    // 3D Banner unfurl animation with gentle elastic overshoot
    if (this.bannerVisible) {
      if (this.bannerProgress < 1) {
        this.bannerProgress = Math.min(1, this.bannerProgress + dt * 0.72);
        const t = this.bannerProgress;
        // Elastic ease-out
        const c4 = (2 * Math.PI) / 3.4;
        const eased =
          t === 1 ? 1 : Math.pow(2, -8.5 * t) * Math.sin((t * 8.5 - 0.75) * c4) + 1;
        this.bannerGroup.position.y = 8.8 * (1 - eased);
      }

      // Gentle breeze sway on each pennant
      this.pennantGroups.forEach((p) => {
        p.pivot.rotation.x = Math.sin(elapsed * 1.85 + p.phase) * 0.11;
        p.pivot.rotation.z = p.baseRotZ + Math.cos(elapsed * 1.25 + p.phase) * 0.035;
      });
    }
  }
}
