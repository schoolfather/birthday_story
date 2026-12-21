import * as THREE from 'three';

/**
 * Draw one of 6 bespoke romantic watercolor illustrations onto a square 2D canvas.
 */
function drawRomanticArtwork(ctx, x, y, w, h, theme) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.translate(x, y);

  if (theme === 'sunset') {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#36215a');
    sky.addColorStop(0.38, '#a94877');
    sky.addColorStop(0.68, '#f18c7e');
    sky.addColorStop(1, '#ffd9a0');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Sun glow
    const sunG = ctx.createRadialGradient(w * 0.5, h * 0.62, 6, w * 0.5, h * 0.62, w * 0.36);
    sunG.addColorStop(0, '#fff8dd');
    sunG.addColorStop(0.35, 'rgba(255,214,145,0.7)');
    sunG.addColorStop(1, 'rgba(255,140,120,0)');
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 0, w, h);

    // Distant hills
    ctx.fillStyle = '#4a2451';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.quadraticCurveTo(w * 0.25, h * 0.61, w * 0.55, h * 0.7);
    ctx.quadraticCurveTo(w * 0.82, h * 0.62, w, h * 0.73);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Soft clouds
    ctx.fillStyle = 'rgba(255, 224, 210, 0.38)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(w * (0.2 + i * 0.22), h * (0.26 + (i % 2) * 0.1), w * 0.18, h * 0.03, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Two gentle silhouettes holding hands
    ctx.fillStyle = '#25102b';
    ctx.beginPath();
    ctx.arc(w * 0.45, h * 0.69, w * 0.042, 0, Math.PI * 2);
    ctx.arc(w * 0.55, h * 0.705, w * 0.038, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(w * 0.41, h * 0.73, w * 0.08, h * 0.28, 12);
    ctx.roundRect(w * 0.51, h * 0.745, w * 0.075, h * 0.26, 12);
    ctx.fill();

    // Twinkling stars at top
    ctx.fillStyle = 'rgba(255,248,230,0.85)';
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.arc(((i * 73) % w), ((i * 41) % (h * 0.32)), 1.5 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme === 'coffee') {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#4f2c3f');
    bg.addColorStop(0.55, '#8c4e5b');
    bg.addColorStop(1, '#e0a97a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Warm window bokeh lights
    for (let i = 0; i < 14; i++) {
      const bx = (i * 67 + 20) % w;
      const by = (i * 39 + 18) % (h * 0.55);
      const r = 10 + (i % 4) * 9;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 228, 175, 0.28)' : 'rgba(255, 178, 204, 0.22)';
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wooden cafe table
    ctx.fillStyle = '#381e24';
    ctx.fillRect(0, h * 0.7, w, h * 0.3);

    // Two cozy latte cups
    [0.34, 0.66].forEach((cx, idx) => {
      ctx.fillStyle = '#fff5ea';
      ctx.beginPath();
      ctx.roundRect(w * (cx - 0.11), h * 0.58, w * 0.22, h * 0.18, [4, 4, 18, 18]);
      ctx.fill();
      ctx.strokeStyle = '#fff5ea';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(w * (cx + (idx === 0 ? -0.12 : 0.12)), h * 0.66, w * 0.045, 0, Math.PI * 2);
      ctx.stroke();

      // Rising steam curls
      ctx.strokeStyle = 'rgba(255, 240, 225, 0.55)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(w * cx, h * 0.55);
      ctx.bezierCurveTo(w * (cx - 0.05), h * 0.45, w * (cx + 0.06), h * 0.39, w * cx, h * 0.31);
      ctx.stroke();
    });

    // Little heart between steam curls
    ctx.fillStyle = '#ffd1df';
    ctx.font = `700 ${Math.floor(w * 0.13)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('♥', w * 0.5, h * 0.43);
  } else if (theme === 'ferris') {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0f0c29');
    sky.addColorStop(0.55, '#302b63');
    sky.addColorStop(1, '#8c4775');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Stars
    ctx.fillStyle = '#fff6dc';
    for (let i = 0; i < 28; i++) {
      ctx.beginPath();
      ctx.arc((i * 59) % w, (i * 37) % (h * 0.58), 1.3 + (i % 2) * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing Ferris wheel
    const cx = w * 0.5;
    const cy = h * 0.46;
    const R = w * 0.3;
    const glow = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.45);
    glow.addColorStop(0, 'rgba(255, 195, 160, 0.35)');
    glow.addColorStop(1, 'rgba(255, 120, 175, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#ffd89b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    // Spokes + gondola lights
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(255, 224, 175, 0.5)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      ctx.stroke();

      ctx.fillStyle = i % 2 === 0 ? '#ff99be' : '#ffe399';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Support A-frame
    ctx.strokeStyle = '#ffd89b';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx - R * 0.5, h * 0.9);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + R * 0.5, h * 0.9);
    ctx.stroke();

    // City horizon
    ctx.fillStyle = '#18102b';
    ctx.fillRect(0, h * 0.84, w, h * 0.16);
  } else if (theme === 'beach') {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
    sky.addColorStop(0, '#0a1230');
    sky.addColorStop(0.65, '#1f2b5a');
    sky.addColorStop(1, '#5d4a7c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.62);

    // Moon & reflection
    const mx = w * 0.52;
    const my = h * 0.28;
    const mg = ctx.createRadialGradient(mx, my, 4, mx, my, w * 0.28);
    mg.addColorStop(0, 'rgba(255, 250, 224, 0.95)');
    mg.addColorStop(0.25, 'rgba(255, 224, 178, 0.35)');
    mg.addColorStop(1, 'rgba(255, 200, 180, 0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, w, h * 0.65);

    ctx.fillStyle = '#fff9df';
    ctx.beginPath();
    ctx.arc(mx, my, w * 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Ocean
    const sea = ctx.createLinearGradient(0, h * 0.62, 0, h);
    sea.addColorStop(0, '#2a3766');
    sea.addColorStop(1, '#121833');
    ctx.fillStyle = sea;
    ctx.fillRect(0, h * 0.62, w, h * 0.38);

    // Shimmering moonlight ripples on water
    for (let i = 0; i < 12; i++) {
      const rw = (w * 0.16) * (1 - i / 18) + 12;
      const ry = h * 0.64 + i * (h * 0.025);
      ctx.fillStyle = `rgba(255, 236, 195, ${0.42 - i * 0.025})`;
      ctx.beginPath();
      ctx.roundRect(mx - rw / 2, ry, rw, 3.5, 2);
      ctx.fill();
    }

    // Stars
    ctx.fillStyle = '#fff5e0';
    for (let i = 0; i < 32; i++) {
      ctx.beginPath();
      ctx.arc((i * 83) % w, (i * 29) % (h * 0.56), 1.2 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme === 'sakura') {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#f7c5da');
    sky.addColorStop(0.55, '#fde2ec');
    sky.addColorStop(1, '#e8a2c2');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Curved cherry blossom branch
    ctx.strokeStyle = '#5c3342';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.18);
    ctx.bezierCurveTo(w * 0.3, h * 0.28, w * 0.55, h * 0.16, w * 0.92, h * 0.34);
    ctx.stroke();

    // Soft blossom clusters
    const blossoms = [
      [0.14, 0.22, 26], [0.28, 0.27, 32], [0.46, 0.21, 34],
      [0.64, 0.24, 30], [0.8, 0.3, 28], [0.38, 0.15, 22], [0.56, 0.14, 24],
    ];
    blossoms.forEach(([bx, by, br], idx) => {
      ctx.fillStyle = idx % 2 === 0 ? 'rgba(255, 130, 175, 0.82)' : 'rgba(255, 210, 228, 0.9)';
      ctx.beginPath();
      ctx.arc(w * bx, h * by, br, 0, Math.PI * 2);
      ctx.fill();
    });

    // Floating petals
    for (let i = 0; i < 20; i++) {
      ctx.save();
      ctx.translate((i * 53 + 20) % w, h * 0.32 + ((i * 61) % (h * 0.62)));
      ctx.rotate(i * 0.7);
      ctx.fillStyle = i % 2 === 0 ? '#ff91b8' : '#fff0f6';
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else {
    // 'lanterns' night sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#090418');
    sky.addColorStop(0.6, '#1c103b');
    sky.addColorStop(1, '#4c2649');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Floating warm lanterns
    const pts = [
      [0.2, 0.3, 18], [0.36, 0.18, 12], [0.5, 0.42, 26],
      [0.72, 0.24, 19], [0.84, 0.5, 14], [0.24, 0.62, 14],
      [0.64, 0.66, 12], [0.46, 0.74, 10],
    ];
    pts.forEach(([lx, ly, lr]) => {
      const gx = w * lx;
      const gy = h * ly;
      const lg = ctx.createRadialGradient(gx, gy, 2, gx, gy, lr * 2.2);
      lg.addColorStop(0, 'rgba(255, 224, 145, 0.95)');
      lg.addColorStop(0.35, 'rgba(255, 150, 75, 0.45)');
      lg.addColorStop(1, 'rgba(255, 110, 40, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(gx, gy, lr * 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffe299';
      ctx.beginPath();
      ctx.roundRect(gx - lr * 0.42, gy - lr * 0.55, lr * 0.84, lr * 1.05, 5);
      ctx.fill();
    });
  }

  ctx.restore();
}

function renderPolaroidFrontCanvas(photo, loadedImg = null) {
  const w = 420;
  const h = 510;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Cream vintage Polaroid frame
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#fffdf9');
  bg.addColorStop(1, '#f4ebe1');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle inner photo border
  const pad = 26;
  const pw = w - pad * 2;
  const ph = 368;

  if (loadedImg) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(pad, pad, pw, ph);
    ctx.clip();
    // Cover fit
    const ir = loadedImg.width / Math.max(1, loadedImg.height);
    const fr = pw / ph;
    let dw = pw;
    let dh = ph;
    let dx = pad;
    let dy = pad;
    if (ir > fr) {
      dw = ph * ir;
      dx = pad - (dw - pw) / 2;
    } else {
      dh = pw / ir;
      dy = pad - (dh - ph) / 2;
    }
    ctx.drawImage(loadedImg, dx, dy, dw, dh);
    ctx.restore();
  } else {
    drawRomanticArtwork(ctx, pad, pad, pw, ph, photo.artTheme || 'sunset');
  }

  // Hairline frame shadow
  ctx.strokeStyle = 'rgba(120, 80, 95, 0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, pad, pw, ph);

  // Title caption in handwritten serif
  ctx.fillStyle = '#472838';
  ctx.font = '700 28px "Dancing Script", "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(photo.title || 'Kỷ niệm đẹp', w / 2, 434);

  // Date subtitle
  ctx.fillStyle = '#9c6e7e';
  ctx.font = '500 17px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(photo.date || '', w / 2, 472);

  return canvas;
}

function createPolaroidBackTexture(photo) {
  const w = 420;
  const h = 510;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8f0e6';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(190, 145, 130, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  ctx.fillStyle = '#c84b76';
  ctx.font = '700 38px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('♥', w / 2, 82);

  ctx.fillStyle = '#6d4152';
  ctx.font = '600 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText(photo.date || '', w / 2, 128);

  ctx.fillStyle = '#3b2130';
  ctx.font = '600 24px "Dancing Script", "Playfair Display", serif';
  const words = (photo.note || 'Chạm để đọc lời nhắn ♥').split(/\s+/);
  let line = '';
  let y = 185;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > w - 84 && line) {
      ctx.fillText(line, w / 2, y);
      line = words[i];
      y += 34;
      if (y > h - 70) break;
    } else {
      line = test;
    }
  }
  if (line && y <= h - 60) {
    ctx.fillText(line, w / 2, y);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export class MemoryGallery {
  constructor(scene, photos = []) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.visible = false;
    this.scene.add(this.group);

    this.visible = false;
    this.revealProgress = 0;
    this.orbitAngle = 0;

    this.cards = [];
    this.hitTargets = [];
    this.previewUrls = [];

    this.cardGeo = new THREE.BoxGeometry(1.18, 1.44, 0.032);
    this.sideMat = new THREE.MeshStandardMaterial({
      color: 0xf4ebe1,
      roughness: 0.72,
      metalness: 0.04,
    });

    this.build(photos);
  }

  build(photos) {
    this.cards.forEach((c) => {
      this.group.remove(c.pivot);
      c.frontMat.map?.dispose();
      c.frontMat.dispose();
      c.backMat.map?.dispose();
      c.backMat.dispose();
    });
    this.cards = [];
    this.hitTargets = [];
    this.previewUrls = [];

    const count = Math.max(1, photos.length);
    const radius = 4.65;

    photos.forEach((photo, idx) => {
      const pivot = new THREE.Group();

      const canvas = renderPolaroidFrontCanvas(photo, null);
      this.previewUrls[idx] = canvas.toDataURL('image/png');
      const frontTex = new THREE.CanvasTexture(canvas);
      frontTex.colorSpace = THREE.SRGBColorSpace;
      frontTex.anisotropy = 4;

      const frontMat = new THREE.MeshStandardMaterial({
        map: frontTex,
        roughness: 0.56,
        metalness: 0.02,
        emissive: 0x000000,
        emissiveIntensity: 0.0,
      });

      const backTex = createPolaroidBackTexture(photo);
      const backMat = new THREE.MeshStandardMaterial({
        map: backTex,
        roughness: 0.65,
        metalness: 0.02,
      });

      // If custom photo src is provided, load async and swap canvas texture safely
      if (photo.src && photo.src.trim()) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const updated = renderPolaroidFrontCanvas(photo, img);
          this.previewUrls[idx] = updated.toDataURL('image/png');
          const nextTex = new THREE.CanvasTexture(updated);
          nextTex.colorSpace = THREE.SRGBColorSpace;
          nextTex.anisotropy = 4;
          frontMat.map?.dispose();
          frontMat.map = nextTex;
          frontMat.needsUpdate = true;
        };
        img.src = photo.src;
      }

      // BoxGeometry material order: +x, -x, +y, -y, +z (front), -z (back)
      const mesh = new THREE.Mesh(this.cardGeo, [
        this.sideMat,
        this.sideMat,
        this.sideMat,
        this.sideMat,
        frontMat,
        backMat,
      ]);
      mesh.castShadow = true;
      mesh.userData = { type: 'polaroid', index: idx };
      pivot.add(mesh);
      this.hitTargets.push(mesh);

      const baseAngle = (idx / count) * Math.PI * 2 + 0.52;
      const baseY = 2.05 + (idx % 2 === 0 ? 0.55 : -0.15) + Math.sin(idx * 1.9) * 0.2;

      pivot.position.set(
        Math.cos(baseAngle) * radius,
        baseY - 1.5,
        Math.sin(baseAngle) * radius
      );
      pivot.scale.setScalar(0.001);

      this.group.add(pivot);
      this.cards.push({
        pivot,
        mesh,
        frontMat,
        backMat,
        baseAngle,
        baseY,
        radius,
        phase: idx * 1.15,
        pulse: 0,
      });
    });
  }

  refreshPhotos(photos) {
    this.build(photos);
    if (this.visible) {
      this.revealProgress = 1;
      this.group.visible = true;
      this.cards.forEach((c) => c.pivot.scale.setScalar(1));
    }
  }

  getPreviewDataUrl(index) {
    return this.previewUrls[index] || '';
  }

  show() {
    this.visible = true;
    this.revealProgress = 0;
    this.group.visible = true;
  }

  reset() {
    this.visible = false;
    this.revealProgress = 0;
    this.orbitAngle = 0;
    this.group.visible = false;
    this.cards.forEach((c) => {
      c.pivot.scale.setScalar(0.001);
      c.pulse = 0;
    });
  }

  pulsePhoto(index) {
    const c = this.cards[index];
    if (!c) return;
    c.pulse = 1.0;
  }

  update(dt, elapsed, cameraPos) {
    if (!this.visible) return;

    this.revealProgress = Math.min(1, this.revealProgress + dt * 0.72);
    const t = this.revealProgress;
    const ease = 1 - Math.pow(1 - t, 3);

    // Slow dreamy carousel rotation
    this.orbitAngle += dt * 0.085;

    this.cards.forEach((c) => {
      const a = c.baseAngle + this.orbitAngle;
      const x = Math.cos(a) * c.radius;
      const z = Math.sin(a) * c.radius;
      const bob = Math.sin(elapsed * 1.2 + c.phase) * 0.16;
      const y = c.baseY * ease + (c.baseY - 1.4) * (1 - ease) + bob;

      c.pivot.position.set(x, y, z);

      // Gentle billboard tilt so the front face always reads gracefully to the viewer
      if (cameraPos) {
        c.pivot.lookAt(cameraPos.x, y + 0.12, cameraPos.z);
      }
      c.mesh.rotation.z = Math.sin(elapsed * 0.85 + c.phase) * 0.06;

      c.pulse = Math.max(0, c.pulse - dt * 2.2);
      const s = ease * (1 + c.pulse * 0.16);
      c.pivot.scale.setScalar(Math.max(0.001, s));
    });
  }
}
