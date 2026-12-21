import * as THREE from 'three';
import { loadConfig, saveConfig, calculateLoveDays } from './config.js';
import { AudioController } from './audio.js';
import { SceneManager } from './scene.js';
import { Stage } from './stage.js';
import { BirthdayCake } from './cake.js';
import { Balloons } from './balloons.js';
import { CelebrationParticles } from './particles.js';
import { MemoryGallery } from './memories.js';
import { SkyLanterns } from './lanterns.js';

const CHAPTERS = [
  'intro',
  'lights',
  'music',
  'decorate',
  'balloons',
  'cake',
  'candles',
  'celebrate',
  'memories',
];

const CHAPTER_META = {
  intro: {
    subtitle: 'Một điều bất ngờ nhỏ dành riêng cho em...',
    cta: '✨ Bật Đèn',
    hint: '',
  },
  lights: {
    subtitle: 'Ánh đèn đã sáng lên rồi — thêm một chút giai điệu nhé?',
    cta: '🎵 Bật Nhạc',
    hint: 'Kéo chuột để xoay góc nhìn 360°',
  },
  music: {
    subtitle: 'Giai điệu vang lên rồi, cùng trang hoàng buổi tiệc nào!',
    cta: '🎀 Trang Trí',
    hint: 'Có thể đổi Hộp nhạc 🎹 / MP3 🎵 ở góc trên bên phải',
  },
  decorate: {
    subtitle: 'Mọi thứ đẹp hơn nhiều rồi! Thả bóng bay lên nhé?',
    cta: '🎈 Thả Bóng Bay',
    hint: 'Bấm vào quả bóng để tương tác',
  },
  balloons: {
    subtitle: 'Nhân vật chính đang chờ để xuất hiện...',
    cta: '🎂 Mang Bánh Ra',
    hint: 'Bấm vào quả bóng để tương tác',
  },
  cake: {
    subtitle: 'Chiếc bánh kem dành riêng cho em — cùng thắp nến nào!',
    cta: '🕯️ Thắp Nến',
    hint: 'Kéo chuột để ngắm bánh 360° • Cuộn để phóng to',
  },
  candles: {
    subtitle: 'Nhắm mắt lại, ước một điều thật đẹp rồi thổi nến nhé ✨',
    cta: '🌬️ Ước & Thổi Nến',
    hint: 'Mẹo: bấm trực tiếp vào ngọn nến hoặc dùng Mic để thổi',
  },
  celebrate: {
    subtitle: 'Cánh hoa hồng đã rơi — cùng ngắm những kỷ niệm & đèn lồng nhé?',
    cta: '🏮 Đèn Lồng & Kỷ Niệm',
    hint: 'Chạm vào bầu trời để bắn pháo hoa • Bấm bóng bay để nảy',
  },
  memories: {
    subtitle: 'Chạm ảnh Polaroid để lật xem ghi chú • Chạm đèn lồng để đọc lời thương',
    cta: '💌 Mở Phong Bì Thư',
    hint: 'Kéo chuột xoay 360° ngắm bầu trời đèn lồng & sao băng',
  },
};

/**
 * Downscale uploaded images so they stay lightweight inside localStorage.
 */
function resizeImageFileToDataUrl(file, maxDim = 480, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không đọc được ảnh'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Tệp không phải ảnh hợp lệ'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const cw = Math.max(1, Math.round(img.width * scale));
        const ch = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, cw, ch);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

class BirthdayApp {
  constructor() {
    this.config = loadConfig();
    this.chapter = 'intro';
    this.letterOpen = false;
    this.envelopeOpen = false;
    this.polaroidOpen = false;
    this.activePhotoIdx = 0;
    this.wishTimer = null;
    this.lanternQuoteIdx = 0;

    this.draftPhotos = [];
    this.draftVoiceUrl = this.config.voiceDataUrl || '';

    this.micStream = null;
    this.micRaf = null;
    this.micActive = false;

    this._cacheDOM();
    this._initScene();
    this._bindEvents();
    this._updateLoveCounter();
    this._updateMusicModeButton();
    this._renderChapterUI();
    this._buildProgressDots();

    // Refresh canvas textures once webfonts finish loading (with safe timeout)
    const fontWait = Promise.race([
      document.fonts?.ready || Promise.resolve(),
      new Promise((res) => setTimeout(res, 1500)),
    ]);
    fontWait.then(() => {
      this.stage.refreshBannerText(this.config.bannerText);
      this.balloons.updateLetters(this.config.balloonLetters);
      this.memories.refreshPhotos(this.config.photos);
    });

    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  _cacheDOM() {
    this.container = document.getElementById('canvas-container');
    this.loveCounterEl = document.getElementById('love-counter');
    this.heroTitle = document.getElementById('hero-title');
    this.heroSubtitle = document.getElementById('hero-subtitle');
    this.lanternQuoteBanner = document.getElementById('lantern-quote-banner');

    this.ctaBtn = document.getElementById('cta-btn');
    this.micBtn = document.getElementById('mic-btn');
    this.releaseLanternBtn = document.getElementById('release-lantern-btn');
    this.fireworkBtn = document.getElementById('firework-btn');
    this.relightBtn = document.getElementById('relight-btn');
    this.hintEl = document.getElementById('interaction-hint');
    this.toastEl = document.getElementById('toast');
    this.progressDots = document.getElementById('progress-dots');

    this.musicModeBtn = document.getElementById('music-mode-btn');
    this.muteBtn = document.getElementById('mute-btn');
    this.customizeBtn = document.getElementById('customize-btn');

    // Polaroid 3D Flip modal
    this.polaroidOverlay = document.getElementById('polaroid-overlay');
    this.polaroidFlipCard = document.getElementById('polaroid-flip-card');
    this.polFrontImg = document.getElementById('pol-front-img');
    this.polBackDate = document.getElementById('pol-back-date');
    this.polBackTitle = document.getElementById('pol-back-title');
    this.polBackNote = document.getElementById('pol-back-note');
    this.polPrevBtn = document.getElementById('pol-prev-btn');
    this.polFlipBtn = document.getElementById('pol-flip-btn');
    this.polNextBtn = document.getElementById('pol-next-btn');
    this.polCloseBtn = document.getElementById('pol-close-btn');

    // Wish lantern modal
    this.wishLanternOverlay = document.getElementById('wish-lantern-overlay');
    this.wishLanternInput = document.getElementById('wish-lantern-input');
    this.wishLanternSendBtn = document.getElementById('wish-lantern-send-btn');
    this.wishLanternCancelBtn = document.getElementById('wish-lantern-cancel-btn');

    // Wax-seal envelope modal
    this.envelopeOverlay = document.getElementById('envelope-overlay');
    this.envelopeWrap = document.getElementById('envelope-wrap');
    this.waxSealBtn = document.getElementById('wax-seal-btn');
    this.envelopeTo = document.getElementById('envelope-to');
    this.envelopeCloseBtn = document.getElementById('envelope-close-btn');

    // Letter modal
    this.letterOverlay = document.getElementById('letter-overlay');
    this.letterRecipient = document.getElementById('letter-recipient');
    this.voicePlayBtn = document.getElementById('voice-play-btn');
    this.letterLines = document.getElementById('letter-lines');
    this.letterSender = document.getElementById('letter-sender');
    this.letterCloseBtn = document.getElementById('letter-close-btn');
    this.replayBtn = document.getElementById('replay-btn');

    // Customize modal
    this.customOverlay = document.getElementById('custom-overlay');
    this.inputName = document.getElementById('input-name');
    this.inputBanner = document.getElementById('input-banner');
    this.inputSender = document.getElementById('input-sender');
    this.inputAnniversary = document.getElementById('input-anniversary');
    this.inputShowCounter = document.getElementById('input-show-counter');
    this.inputWishes = document.getElementById('input-wishes');
    this.inputVoiceFile = document.getElementById('input-voice-file');
    this.voiceFileStatus = document.getElementById('voice-file-status');
    this.voiceClearBtn = document.getElementById('voice-clear-btn');
    this.photoEditorList = document.getElementById('photo-editor-list');
    this.inputLanternMsgs = document.getElementById('input-lantern-msgs');
    this.customSaveBtn = document.getElementById('custom-save-btn');
    this.customCopyBtn = document.getElementById('custom-copy-btn');
    this.customCancelBtn = document.getElementById('custom-cancel-btn');
  }

  _initScene() {
    this.audio = new AudioController('./assets/hbd.mp3', this.config.musicMode);
    this.audio.setVoiceSource(this.config.voiceDataUrl);
    this.audio.onVoiceStateChange = (playing) => {
      this.voicePlayBtn.textContent = playing ? '⏸ Dừng ghi âm' : '🎙️ Nghe lời nhắn giọng nói';
      this.voicePlayBtn.classList.toggle('playing', playing);
    };

    this.sceneMgr = new SceneManager(this.container);
    this.stage = new Stage(this.sceneMgr.scene);
    this.cake = new BirthdayCake(this.sceneMgr.scene);
    this.balloons = new Balloons(this.sceneMgr.scene, this.config.balloonLetters);
    this.particles = new CelebrationParticles(this.sceneMgr.scene, this.audio);
    this.memories = new MemoryGallery(this.sceneMgr.scene, this.config.photos);
    this.lanterns = new SkyLanterns(this.sceneMgr.scene);

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };
    this.skyPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 4.5);
  }

  _buildProgressDots() {
    this.progressDots.innerHTML = '';
    CHAPTERS.forEach((ch) => {
      const dot = document.createElement('span');
      dot.className = 'progress-dot';
      dot.dataset.chapter = ch;
      this.progressDots.appendChild(dot);
    });
    this._updateProgressDots();
  }

  _updateProgressDots() {
    const activeIdx = CHAPTERS.indexOf(this.chapter);
    this.progressDots.querySelectorAll('.progress-dot').forEach((dot, idx) => {
      dot.classList.toggle('done', idx < activeIdx);
      dot.classList.toggle('active', idx === activeIdx);
    });
  }

  _updateLoveCounter() {
    const days = this.config.showLoveCounter
      ? calculateLoveDays(this.config.anniversaryDate)
      : null;

    if (days !== null) {
      this.loveCounterEl.innerHTML = `<span class="heart-beat">♥</span> Đã bên nhau <strong>${days.toLocaleString('vi-VN')}</strong> ngày`;
      this.loveCounterEl.classList.remove('hidden');
    } else {
      this.loveCounterEl.classList.add('hidden');
    }
  }

  _updateMusicModeButton() {
    const isBox = this.audio.getMode() === 'musicbox';
    this.musicModeBtn.textContent = isBox ? '🎹' : '🎵';
    this.musicModeBtn.title = isBox
      ? 'Đang phát: Hộp nhạc êm dịu (bấm để chuyển sang MP3)'
      : 'Đang phát: Nhạc MP3 (bấm để chuyển sang Hộp nhạc)';
  }

  _bindEvents() {
    this.ctaBtn.addEventListener('click', () => this._advance());

    this.micBtn.addEventListener('click', () => {
      if (this.micActive) {
        this._stopMicListening();
      } else {
        this._startMicListening();
      }
    });

    this.releaseLanternBtn.addEventListener('click', () => this._openWishLanternModal());
    this.wishLanternCancelBtn.addEventListener('click', () => this._closeWishLanternModal());
    this.wishLanternOverlay.addEventListener('click', (e) => {
      if (e.target === this.wishLanternOverlay) this._closeWishLanternModal();
    });
    this.wishLanternSendBtn.addEventListener('click', () => this._submitWishLantern());
    this.wishLanternInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this._submitWishLantern();
    });

    this.fireworkBtn.addEventListener('click', () => {
      this.particles.launchBarrage(3);
      this.particles.burstConfetti();
    });

    this.relightBtn.addEventListener('click', () => {
      this.cake.relightCandles();
      this.audio.playFlameIgnite();
      this.audio.setSoftened(false);
      this.particles.stopAutoShow();
      this.sceneMgr.setAtmosphere('wish');
      this.sceneMgr.setCandleWarmBoost(1.0);
      this.chapter = 'candles';
      this._renderChapterUI();
      this._updateProgressDots();
    });

    this.musicModeBtn.addEventListener('click', () => {
      const next = this.audio.toggleMode();
      this.config = saveConfig({ musicMode: next });
      this._updateMusicModeButton();
      this._showToast(
        next === 'musicbox'
          ? '🎹 Chế độ: Giai điệu Hộp Nhạc êm dịu'
          : '🎵 Chế độ: Nhạc MP3 riêng (assets/hbd.mp3)'
      );
    });

    this.muteBtn.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.muteBtn.textContent = muted ? '🔇' : '🔊';
      this.muteBtn.title = muted ? 'Bật âm thanh' : 'Tắt âm thanh';
    });

    // Polaroid 3D flip events
    this.polaroidFlipCard.addEventListener('click', () => {
      this.polaroidFlipCard.classList.toggle('flipped');
    });
    this.polFlipBtn.addEventListener('click', () => {
      this.polaroidFlipCard.classList.toggle('flipped');
    });
    this.polPrevBtn.addEventListener('click', () => this._stepPolaroid(-1));
    this.polNextBtn.addEventListener('click', () => this._stepPolaroid(1));
    this.polCloseBtn.addEventListener('click', () => this._closePolaroid());
    this.polaroidOverlay.addEventListener('click', (e) => {
      if (e.target === this.polaroidOverlay) this._closePolaroid();
    });

    // Wax-seal envelope events
    this.waxSealBtn.addEventListener('click', () => this._breakWaxSeal());
    this.envelopeCloseBtn.addEventListener('click', () => this._closeEnvelope());
    this.envelopeOverlay.addEventListener('click', (e) => {
      if (e.target === this.envelopeOverlay) this._closeEnvelope();
    });

    // Letter & voice events
    this.voicePlayBtn.addEventListener('click', () => {
      this.audio.toggleVoice();
    });
    this.letterCloseBtn.addEventListener('click', () => this._closeLetter());
    this.letterOverlay.addEventListener('click', (e) => {
      if (e.target === this.letterOverlay) this._closeLetter();
    });
    this.replayBtn.addEventListener('click', () => this._replayAll());

    // Customize modal & tabs
    this.customizeBtn.addEventListener('click', () => this._openCustomizeModal());
    this.customCancelBtn.addEventListener('click', () => this._closeCustomizeModal());
    this.customOverlay.addEventListener('click', (e) => {
      if (e.target === this.customOverlay) this._closeCustomizeModal();
    });
    this.customSaveBtn.addEventListener('click', () => this._saveCustomize());
    this.customCopyBtn.addEventListener('click', () => this._copyShareLink());

    this.customOverlay.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => this._switchCustomTab(btn.dataset.tab));
    });

    this.inputVoiceFile.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size <= 1.6 * 1024 * 1024) {
        const reader = new FileReader();
        reader.onload = () => {
          this.draftVoiceUrl = String(reader.result || '');
          this.voiceFileStatus.textContent = `Đã chọn: ${file.name} (sẽ lưu cục bộ)`;
        };
        reader.readAsDataURL(file);
      } else {
        this.draftVoiceUrl = URL.createObjectURL(file);
        this.voiceFileStatus.textContent = `Đã chọn: ${file.name} (phát trong phiên này)`;
      }
    });
    this.voiceClearBtn.addEventListener('click', () => {
      this.draftVoiceUrl = '';
      this.inputVoiceFile.value = '';
      this.voiceFileStatus.textContent = 'Chưa chọn file ghi âm';
    });

    // Pointer click vs orbit drag detection on WebGL canvas
    const dom = this.sceneMgr.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => {
      this.pointerDownPos.x = e.clientX;
      this.pointerDownPos.y = e.clientY;
    });
    dom.addEventListener('pointerup', (e) => {
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (Math.hypot(dx, dy) < 6) {
        this._handleSceneClick(e);
      }
    });
  }

  _handleSceneClick(e) {
    if (this.letterOpen || this.envelopeOpen || this.polaroidOpen) return;

    const rect = this.sceneMgr.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.sceneMgr.camera);

    // 1. Check candles when lit
    if (this.chapter === 'candles' && this.cake.candlesLit) {
      const hits = this.raycaster.intersectObjects(this.cake.candleHitTargets, false);
      if (hits.length > 0) {
        this._triggerBlowOut();
        return;
      }
    }

    // 2. Check 3D Polaroid memories
    if (this.memories.visible) {
      const pHits = this.raycaster.intersectObjects(this.memories.hitTargets, false);
      if (pHits.length > 0) {
        const idx = pHits[0].object.userData.index;
        this.memories.pulsePhoto(idx);
        this.audio.playChime(1.18);
        this._openPolaroid(idx);
        return;
      }
    }

    // 3. Check 3D Sky Lanterns
    if (this.lanterns.active) {
      const lHits = this.raycaster.intersectObjects(this.lanterns.hitTargets, false);
      if (lHits.length > 0) {
        const idx = lHits[0].object.userData.index;
        this.lanterns.pulseLantern(idx);
        this.audio.playLanternRelease();
        this.particles.launchMiniSpark(lHits[0].point, 0xffd175);
        this._showLanternQuote();
        return;
      }
    }

    // 4. Check balloons
    if (this.balloons.mode !== 'hidden') {
      const bHits = this.raycaster.intersectObjects(this.balloons.hitTargets, false);
      if (bHits.length > 0) {
        const idx = bHits[0].object.userData.index;
        this.balloons.nudge(idx);
        this.audio.playChime(0.95 + (idx % 5) * 0.12);
        this.particles.launchMiniSpark(bHits[0].point);
        return;
      }
    }

    // 5. During celebration or memories, clicking sky launches a 3D firework!
    if ((this.chapter === 'celebrate' || this.chapter === 'memories') && !this.letterOpen) {
      const targetPt = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.skyPlane, targetPt)) {
        targetPt.y = Math.max(2.5, Math.min(8.5, targetPt.y));
        targetPt.x = Math.max(-9.0, Math.min(9.0, targetPt.x));
        this.particles.launchFirework(targetPt);
      }
    }
  }

  _advance() {
    switch (this.chapter) {
      case 'intro':
        this.chapter = 'lights';
        this.stage.igniteLights();
        this.sceneMgr.setAtmosphere('lit');
        this.sceneMgr.moveCamera([0, 3.0, 10.6], [0, 2.0, 0], 1.6);
        this.audio.playChime(1.0);
        break;

      case 'lights':
        this.chapter = 'music';
        this.audio.playMusic();
        this.stage.setMusicPulse(true);
        this.sceneMgr.setAtmosphere('warm');
        this.audio.playChime(1.15);
        break;

      case 'music':
        this.chapter = 'decorate';
        this.stage.showBanner();
        this.sceneMgr.moveCamera([0, 3.05, 11.2], [0, 2.35, -0.4], 1.5);
        this.audio.playChime(1.25);
        break;

      case 'decorate':
        this.chapter = 'balloons';
        this.balloons.launch();
        this.audio.playChime(1.05);
        break;

      case 'balloons':
        this.chapter = 'cake';
        this.cake.revealCake();
        this.sceneMgr.moveCamera([0.8, 2.85, 8.2], [0, 1.85, 0], 1.7);
        this.audio.playChime(1.32);
        break;

      case 'cake':
        this.chapter = 'candles';
        this.cake.lightCandles();
        this.balloons.arrangeArc();
        this.sceneMgr.setAtmosphere('wish');
        this.sceneMgr.setCandleWarmBoost(1.0);
        this.sceneMgr.moveCamera([0.4, 3.05, 7.2], [0, 2.25, 0], 1.6);
        for (let i = 0; i < 5; i++) {
          setTimeout(() => this.audio.playFlameIgnite(), i * 260);
        }
        break;

      case 'candles':
        this._triggerBlowOut();
        return;

      case 'celebrate':
        this.chapter = 'memories';
        this.sceneMgr.setAtmosphere('romanticNight');
        this.sceneMgr.moveCamera([0, 3.35, 12.2], [0, 2.55, -0.4], 1.85);
        this.memories.show();
        this.lanterns.activate();
        this.particles.startRosePetals();
        this.particles.stopAutoShow();
        this.audio.setSoftened(true);
        this.audio.playLanternRelease();
        this._showToast('Chạm ảnh Polaroid để lật xem • Chạm đèn lồng để đọc lời thương ✨');
        break;

      case 'memories':
        this._openEnvelope();
        return;
    }

    this._renderChapterUI();
    this._updateProgressDots();
  }

  _triggerBlowOut() {
    this._stopMicListening();
    const didBlow = this.cake.blowOutCandles();
    if (!didBlow && (this.chapter === 'celebrate' || this.chapter === 'memories')) return;

    this.audio.playBlowOut();
    this.chapter = 'celebrate';
    this.sceneMgr.setCandleWarmBoost(0.0);
    this.sceneMgr.setAtmosphere('warm');
    this.sceneMgr.moveCamera([0, 3.15, 10.2], [0, 2.5, -0.5], 1.7);

    setTimeout(() => {
      this.particles.burstConfetti();
      this.particles.startRosePetals();
      this.particles.launchBarrage(4);
      this.particles.startAutoShow();
    }, 320);

    this._renderChapterUI();
    this._updateProgressDots();
  }

  _renderChapterUI() {
    const meta = CHAPTER_META[this.chapter] || CHAPTER_META.intro;
    this.ctaBtn.textContent = meta.cta;
    this.heroSubtitle.textContent = meta.subtitle;
    this.hintEl.textContent = meta.hint;

    const isCelebrate = this.chapter === 'celebrate';
    const isMemories = this.chapter === 'memories';
    const isCandles = this.chapter === 'candles';
    const showTitle = isCelebrate || isMemories;

    this.heroTitle.textContent = showTitle
      ? `Chúc Mừng Sinh Nhật ${this.config.recipientName}!`
      : '';
    this.heroTitle.classList.toggle('visible', showTitle);
    this.heroSubtitle.classList.toggle('hidden', !meta.subtitle);

    this.micBtn.classList.toggle('hidden', !isCandles);
    this.releaseLanternBtn.classList.toggle('hidden', !isMemories);
    this.fireworkBtn.classList.toggle('hidden', !(isCelebrate || isMemories));
    this.relightBtn.classList.toggle('hidden', !(isCelebrate || isMemories));
  }

  // --- Lantern Quotes & Wish Release ---
  _showLanternQuote() {
    const msgs = this.config.lanternMessages;
    if (!msgs || msgs.length === 0) return;
    const text = msgs[this.lanternQuoteIdx % msgs.length];
    this.lanternQuoteIdx++;

    this.lanternQuoteBanner.textContent = `🏮 “${text}”`;
    this.lanternQuoteBanner.classList.add('show');
    clearTimeout(this._lanternQuoteTimer);
    this._lanternQuoteTimer = setTimeout(() => {
      this.lanternQuoteBanner.classList.remove('show');
    }, 4800);
  }

  _openWishLanternModal() {
    this.wishLanternInput.value = '';
    this.wishLanternOverlay.classList.add('open');
    setTimeout(() => this.wishLanternInput.focus(), 180);
  }

  _closeWishLanternModal() {
    this.wishLanternOverlay.classList.remove('open');
  }

  _submitWishLantern() {
    const text = this.wishLanternInput.value.trim() || 'Mong em luôn bình an & hạnh phúc ♥';
    this._closeWishLanternModal();
    this.lanterns.releaseWishLantern(text);
    this.audio.playLanternRelease();
    this._showToast('🏮 Đèn ước nguyện của em đang bay lên bầu trời đêm...');
  }

  // --- Polaroid 3D Flip Inspector ---
  _openPolaroid(index) {
    this.activePhotoIdx = (index + this.config.photos.length) % this.config.photos.length;
    this.polaroidOpen = true;
    this.polaroidFlipCard.classList.remove('flipped');
    this._populatePolaroidCard();
    this.polaroidOverlay.classList.add('open');
  }

  _stepPolaroid(delta) {
    this.activePhotoIdx =
      (this.activePhotoIdx + delta + this.config.photos.length) % this.config.photos.length;
    this.polaroidFlipCard.classList.remove('flipped');
    this._populatePolaroidCard();
    this.audio.playChime(delta > 0 ? 1.15 : 0.98);
  }

  _populatePolaroidCard() {
    const photo = this.config.photos[this.activePhotoIdx];
    if (!photo) return;
    this.polFrontImg.src = this.memories.getPreviewDataUrl(this.activePhotoIdx);
    this.polBackDate.textContent = photo.date || '';
    this.polBackTitle.textContent = photo.title || 'Kỷ niệm đẹp';
    this.polBackNote.textContent = photo.note || '';
  }

  _closePolaroid() {
    this.polaroidOpen = false;
    this.polaroidOverlay.classList.remove('open');
  }

  // --- Red Wax-Seal Envelope Ritual ---
  _openEnvelope() {
    this.envelopeOpen = true;
    this.envelopeTo.textContent = `Gửi ${this.config.recipientName} ♥`;
    this.envelopeWrap.classList.remove('opening');
    this.envelopeOverlay.classList.add('open');
  }

  _breakWaxSeal() {
    if (this.envelopeWrap.classList.contains('opening')) return;
    this.envelopeWrap.classList.add('opening');
    this.audio.playWaxSealOpen();
    this.particles.burstRosePetals?.();

    setTimeout(() => {
      this._closeEnvelope();
      this._openLetter();
    }, 820);
  }

  _closeEnvelope() {
    this.envelopeOpen = false;
    this.envelopeOverlay.classList.remove('open');
  }

  // --- Birthday Letter ---
  _openLetter() {
    this.letterOpen = true;
    this.letterRecipient.textContent = `Gửi ${this.config.recipientName},`;
    this.letterSender.textContent = `— ${this.config.senderName}`;
    this.letterLines.innerHTML = '';

    const hasVoice = this.audio.hasVoice();
    this.voicePlayBtn.classList.toggle('hidden', !hasVoice);
    this.voicePlayBtn.textContent = '🎙️ Nghe lời nhắn giọng nói';
    this.voicePlayBtn.classList.remove('playing');

    if (this.wishTimer) {
      clearInterval(this.wishTimer);
      this.wishTimer = null;
    }

    const lines = this.config.wishes;
    lines.forEach((text) => {
      const p = document.createElement('p');
      p.textContent = text;
      p.className = 'wish-line';
      this.letterLines.appendChild(p);
    });

    this.letterOverlay.classList.add('open');

    const pEls = Array.from(this.letterLines.querySelectorAll('.wish-line'));
    let idx = 0;
    const revealNext = () => {
      if (idx < pEls.length) {
        pEls[idx].classList.add('shown');
        pEls[idx].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        idx++;
      } else if (this.wishTimer) {
        clearInterval(this.wishTimer);
        this.wishTimer = null;
      }
    };
    setTimeout(revealNext, 160);
    this.wishTimer = setInterval(revealNext, 850);
  }

  _closeLetter() {
    this.letterOpen = false;
    this.audio.stopVoice();
    this.letterOverlay.classList.remove('open');
    if (this.wishTimer) {
      clearInterval(this.wishTimer);
      this.wishTimer = null;
    }
  }

  _replayAll() {
    this._closeLetter();
    this._closeEnvelope();
    this._closePolaroid();
    this._stopMicListening();
    this.audio.pauseMusic();
    this.audio.setSoftened(false);
    this.particles.reset();
    this.memories.reset();
    this.lanterns.reset();
    this.cake.reset();
    this.balloons.reset();
    this.stage.reset();
    this.lanternQuoteBanner.classList.remove('show');
    this.sceneMgr.setAtmosphere('void');
    this.sceneMgr.setCandleWarmBoost(0);
    this.sceneMgr.moveCamera([0, 3.2, 11.5], [0, 1.8, 0], 1.4);

    this.chapter = 'intro';
    this._renderChapterUI();
    this._updateProgressDots();
  }

  // --- Mic Blow Detection ---
  async _startMicListening() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this._showToast('Trình duyệt không hỗ trợ Mic — hãy bấm nút Thổi Nến nhé!');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.micStream = stream;
      const ctx = this.audio.ensureContext();
      if (!ctx) {
        this._stopMicListening();
        return;
      }

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      this.micActive = true;
      this.micBtn.textContent = '🎤 Đang nghe... (thổi nhẹ)';
      this.micBtn.classList.add('listening');

      const check = () => {
        if (!this.micActive) return;
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        if (rms > 0.16 && this.chapter === 'candles') {
          this._triggerBlowOut();
          return;
        }
        this.micRaf = requestAnimationFrame(check);
      };
      this.micRaf = requestAnimationFrame(check);
    } catch {
      this._showToast('Không thể truy cập Mic — bạn có thể bấm trực tiếp vào nến để thổi!');
    }
  }

  _stopMicListening() {
    this.micActive = false;
    if (this.micRaf) {
      cancelAnimationFrame(this.micRaf);
      this.micRaf = null;
    }
    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
    }
    this.micBtn.textContent = '🎤 Thổi bằng Mic';
    this.micBtn.classList.remove('listening');
  }

  // --- Tabbed Customize Modal ---
  _switchCustomTab(tabName) {
    this.customOverlay.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    this.customOverlay.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.dataset.panel === tabName);
    });
  }

  _renderPhotoEditors() {
    this.photoEditorList.innerHTML = '';
    this.draftPhotos.forEach((photo, idx) => {
      const card = document.createElement('div');
      card.className = 'photo-editor-item';

      const thumbSrc = photo.src || this.memories.getPreviewDataUrl(idx);
      card.innerHTML = `
        <img class="photo-thumb" src="${thumbSrc}" alt="Polaroid ${idx + 1}" />
        <div class="photo-editor-fields">
          <div class="photo-editor-head">
            <strong>Polaroid #${idx + 1}</strong>
            <div class="photo-editor-btns">
              <label class="mini-btn upload-label">
                Tải ảnh
                <input type="file" accept="image/*" hidden data-photo-file="${idx}" />
              </label>
              <button type="button" class="mini-btn ghost" data-photo-reset="${idx}">Mặc định</button>
            </div>
          </div>
          <div class="two-col">
            <input type="text" data-photo-date="${idx}" placeholder="Ngày" value="${photo.date.replace(/"/g, '&quot;')}" />
            <input type="text" data-photo-title="${idx}" placeholder="Tiêu đề ngắn" value="${photo.title.replace(/"/g, '&quot;')}" />
          </div>
          <textarea rows="2" data-photo-note="${idx}" placeholder="Lời nhắn kỷ niệm mặt sau...">${photo.note}</textarea>
        </div>
      `;

      const fileInput = card.querySelector(`[data-photo-file="${idx}"]`);
      const thumbImg = card.querySelector('.photo-thumb');
      fileInput.addEventListener('change', async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        try {
          const dataUrl = await resizeImageFileToDataUrl(f, 480, 0.82);
          this.draftPhotos[idx].src = dataUrl;
          thumbImg.src = dataUrl;
        } catch {
          this._showToast('Không tải được ảnh này, thử chọn ảnh JPG/PNG khác nhé!');
        }
      });

      card.querySelector(`[data-photo-reset="${idx}"]`).addEventListener('click', () => {
        this.draftPhotos[idx].src = '';
        thumbImg.src = this.memories.getPreviewDataUrl(idx);
      });
      card.querySelector(`[data-photo-date="${idx}"]`).addEventListener('input', (e) => {
        this.draftPhotos[idx].date = e.target.value;
      });
      card.querySelector(`[data-photo-title="${idx}"]`).addEventListener('input', (e) => {
        this.draftPhotos[idx].title = e.target.value;
      });
      card.querySelector(`[data-photo-note="${idx}"]`).addEventListener('input', (e) => {
        this.draftPhotos[idx].note = e.target.value;
      });

      this.photoEditorList.appendChild(card);
    });
  }

  _openCustomizeModal() {
    this.inputName.value = this.config.recipientName;
    this.inputBanner.value = this.config.bannerText;
    this.inputSender.value = this.config.senderName;
    this.inputAnniversary.value = this.config.anniversaryDate || '';
    this.inputShowCounter.checked = Boolean(this.config.showLoveCounter);
    this.inputWishes.value = this.config.wishes.join('\n');
    this.inputLanternMsgs.value = this.config.lanternMessages.join('\n');

    this.draftVoiceUrl = this.config.voiceDataUrl || '';
    this.inputVoiceFile.value = '';
    this.voiceFileStatus.textContent = this.draftVoiceUrl
      ? 'Đã đính kèm một file ghi âm'
      : 'Chưa chọn file ghi âm';

    this.draftPhotos = this.config.photos.map((p) => ({ ...p }));
    this._renderPhotoEditors();
    this._switchCustomTab('general');
    this.customOverlay.classList.add('open');
  }

  _closeCustomizeModal() {
    this.customOverlay.classList.remove('open');
  }

  _saveCustomize() {
    const wishes = this.inputWishes.value
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const lanternMessages = this.inputLanternMsgs.value
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    this.config = saveConfig({
      recipientName: this.inputName.value,
      bannerText: this.inputBanner.value,
      senderName: this.inputSender.value,
      anniversaryDate: this.inputAnniversary.value,
      showLoveCounter: this.inputShowCounter.checked,
      voiceDataUrl: this.draftVoiceUrl,
      photos: this.draftPhotos,
      lanternMessages: lanternMessages.length > 0 ? lanternMessages : this.config.lanternMessages,
      wishes: wishes.length > 0 ? wishes : this.config.wishes,
    });

    this.audio.setVoiceSource(this.draftVoiceUrl);
    this.stage.refreshBannerText(this.config.bannerText);
    this.balloons.updateLetters(this.config.balloonLetters);
    this.memories.refreshPhotos(this.config.photos);
    this._updateLoveCounter();
    this._renderChapterUI();
    this._closeCustomizeModal();
    this._showToast(
      this.config.persisted === false
        ? 'Đã cập nhật (một số tệp lớn chỉ lưu trong phiên này)'
        : 'Đã cập nhật thiệp sinh nhật 3D ✨'
    );
  }

  async _copyShareLink() {
    const url = new URL(window.location.href);
    url.searchParams.set('name', this.inputName.value.trim() || this.config.recipientName);
    url.searchParams.set('from', this.inputSender.value.trim() || this.config.senderName);
    if (this.inputAnniversary.value.trim()) {
      url.searchParams.set('since', this.inputAnniversary.value.trim());
    }
    const link = url.toString();

    try {
      await navigator.clipboard.writeText(link);
      this._showToast('Đã copy link gửi tặng 🔗');
    } catch {
      this._showToast('Link: ' + link);
    }
  }

  _showToast(msg) {
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this.toastEl.classList.remove('show');
    }, 3200);
  }

  _loop() {
    requestAnimationFrame(this._loop);
    const dt = Math.min(0.05, this.clock.getDelta());
    this.elapsed += dt;

    this.stage.update(dt, this.elapsed);
    this.cake.update(dt, this.elapsed);
    this.balloons.update(dt, this.elapsed);
    this.particles.update(dt, this.elapsed);
    this.memories.update(dt, this.elapsed, this.sceneMgr.camera.position);
    this.lanterns.update(dt, this.elapsed);
    this.sceneMgr.update(dt, this.elapsed);
    this.sceneMgr.render();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__birthdayApp = new BirthdayApp();
});
