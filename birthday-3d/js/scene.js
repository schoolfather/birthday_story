import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export class SceneManager {
  constructor(container) {
    this.container = container;
    this.width = Math.max(1, container.clientWidth || window.innerWidth);
    this.height = Math.max(1, container.clientHeight || window.innerHeight);

    this.scene = new THREE.Scene();
    this.bgVoid = new THREE.Color(0x040208);
    this.bgMidnight = new THREE.Color(0x0d061a);
    this.bgDusk = new THREE.Color(0x140822);
    this.currentBg = this.bgVoid.clone();
    this.targetBg = this.bgVoid.clone();

    this.scene.background = this.currentBg;
    this.scene.fog = new THREE.FogExp2(this.currentBg.getHex(), 0.022);

    this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 120);
    this.camera.position.set(0, 3.2, 11.5);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(this.width, this.height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    // Subtle PBR reflections via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.03;
    roomEnv.dispose();
    pmrem.dispose();

    // Post-processing with calibrated selective bloom
    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(this.renderPass);

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(this.width, this.height),
      0.26, // crisp selective strength
      0.34, // tight glow radius
      1.05  // HDR threshold: only flames, bulbs, fireworks bloom — frosting & balloons stay razor sharp
    );
    this.composer.addPass(this.bloomPass);

    this.outputPass = new OutputPass();
    this.composer.addPass(this.outputPass);

    // OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 1.8, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.enablePan = false;
    this.controls.minDistance = 4.5;
    this.controls.maxDistance = 16.5;
    this.controls.minPolarAngle = Math.PI * 0.12;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.update();

    // Camera transition state
    this.transition = null;
    this.controls.addEventListener('start', () => {
      // User takes control immediately
      this.transition = null;
    });

    // Lighting rig
    this.roomLightLevel = 0;
    this.targetRoomLightLevel = 0;
    this.candleWarmBoost = 0;
    this.targetCandleWarmBoost = 0;

    this.hemiLight = new THREE.HemisphereLight(0xfde6f4, 0x1a102b, 0.06);
    this.scene.add(this.hemiLight);

    this.keySpot = new THREE.SpotLight(0xfff0dc, 0.2, 34, Math.PI * 0.3, 0.65, 1.2);
    this.keySpot.position.set(4.5, 9.5, 6.2);
    this.keySpot.castShadow = true;
    this.keySpot.shadow.mapSize.set(1024, 1024);
    this.keySpot.shadow.bias = -0.0005;
    this.keySpot.shadow.normalBias = 0.02;
    this.keySpot.target.position.set(0, 1.1, 0);
    this.scene.add(this.keySpot);
    this.scene.add(this.keySpot.target);

    this.rimLight = new THREE.DirectionalLight(0xffb6d1, 0.08);
    this.rimLight.position.set(-5.8, 4.8, -5.0);
    this.scene.add(this.rimLight);

    this.coolFill = new THREE.DirectionalLight(0x9ea8ff, 0.04);
    this.coolFill.position.set(6.0, 3.0, -4.5);
    this.scene.add(this.coolFill);

    this.underGlow = new THREE.PointLight(0xff89b8, 0.0, 12, 1.6);
    this.underGlow.position.set(0, -1.6, 0.6);
    this.scene.add(this.underGlow);

    this.onResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.onResize);
  }

  setAtmosphere(mode) {
    if (mode === 'void') {
      this.targetBg.copy(this.bgVoid);
      this.targetRoomLightLevel = 0.0;
    } else if (mode === 'lit') {
      this.targetBg.copy(this.bgMidnight);
      this.targetRoomLightLevel = 0.85;
    } else if (mode === 'warm') {
      this.targetBg.copy(this.bgDusk);
      this.targetRoomLightLevel = 1.0;
    } else if (mode === 'wish') {
      this.targetBg.setHex(0x11071e);
      this.targetRoomLightLevel = 0.58;
    } else if (mode === 'romanticNight') {
      this.targetBg.setHex(0x0a0518);
      this.targetRoomLightLevel = 0.68;
    }
  }

  setCandleWarmBoost(amount) {
    this.targetCandleWarmBoost = amount;
  }

  moveCamera(pos, target, duration = 1.6) {
    this.transition = {
      startPos: this.camera.position.clone(),
      endPos: new THREE.Vector3(pos[0], pos[1], pos[2]),
      startTarget: this.controls.target.clone(),
      endTarget: new THREE.Vector3(target[0], target[1], target[2]),
      duration: Math.max(0.1, duration),
      elapsed: 0,
    };
  }

  update(dt, elapsed) {
    // Smooth atmosphere & lights
    const lerpSpeed = Math.min(1, dt * 1.9);
    this.roomLightLevel += (this.targetRoomLightLevel - this.roomLightLevel) * lerpSpeed;
    this.candleWarmBoost += (this.targetCandleWarmBoost - this.candleWarmBoost) * Math.min(1, dt * 2.5);

    this.currentBg.lerp(this.targetBg, Math.min(1, dt * 1.4));
    this.scene.background.copy(this.currentBg);
    this.scene.fog.color.copy(this.currentBg);

    const lvl = this.roomLightLevel;
    const warm = this.candleWarmBoost;

    this.scene.environmentIntensity = 0.02 + lvl * 0.22;
    this.hemiLight.intensity = 0.06 + lvl * 0.36 + warm * 0.12;
    this.keySpot.intensity = 0.3 + lvl * 18.0;
    this.rimLight.intensity = 0.06 + lvl * 0.85 + warm * 0.2;
    this.coolFill.intensity = 0.04 + lvl * 0.4;
    this.underGlow.intensity = lvl * 3.8 + Math.sin(elapsed * 1.4) * 0.45 * lvl;

    // Smooth camera director transition
    if (this.transition) {
      this.transition.elapsed += dt;
      const t = Math.min(1, this.transition.elapsed / this.transition.duration);
      const e = easeInOutCubic(t);
      this.camera.position.lerpVectors(this.transition.startPos, this.transition.endPos, e);
      this.controls.target.lerpVectors(this.transition.startTarget, this.transition.endTarget, e);
      if (t >= 1) {
        this.transition = null;
      }
    }

    this.controls.update();
  }

  render() {
    this.composer.render();
  }

  handleResize() {
    this.width = Math.max(1, this.container.clientWidth || window.innerWidth);
    this.height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height);
    this.composer.setSize(this.width, this.height);
    this.bloomPass.setSize(this.width, this.height);
  }

  dispose() {
    window.removeEventListener('resize', this.onResize);
    this.controls.dispose();
    this.envRT?.dispose();
    this.renderer.dispose();
  }
}
