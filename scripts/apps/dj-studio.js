/* ==========================================================================
   DJ STUDIO — Web Audio API + Three.js Visualization
   Real-time beat synthesis, 8D spatial audio, EQ visualization
   ========================================================================== */

import * as THREE from 'three';

const SHADER_VERTEX = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const SHADER_FRAGMENT = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uBass;
  uniform float uMid;
  uniform float uTreble;
  uniform float u8d;

  float noise(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime;

    // Circular waveform
    float dist = length(uv - 0.5);
    float angle = atan(uv.y - 0.5, uv.x - 0.5);

    // Bass rings
    float bassRing = sin(dist * 40.0 - t * 3.0) * uBass * 0.5;
    // Mid waves
    float midWave = sin(angle * 8.0 + t * 2.0) * uMid * 0.3;
    // Treble noise
    float trebleNoise = noise(uv * 50.0 + t * 10.0) * uTreble * 0.2;

    float wave = bassRing + midWave + trebleNoise;

    // 8D rotation effect
    if (u8d > 0.5) {
      float rot = sin(t * 0.5) * 0.3;
      float ca = cos(rot), sa = sin(rot);
      vec2 centered = uv - 0.5;
      uv = vec2(ca * centered.x - sa * centered.y, sa * centered.x + ca * centered.y) + 0.5;
    }

    // Color
    vec3 color = vec3(0.0);
    color.r = 0.05 + wave * 1.5;
    color.g = 0.02 + wave * 0.8;
    color.b = 0.01 + wave * 0.3;

    // Center glow
    float centerGlow = 1.0 - smoothstep(0.0, 0.4, dist);
    color += vec3(1.0, 0.7, 0.2) * centerGlow * 0.3 * uBass;

    // Vignette
    float vig = 1.0 - dist * 1.2;
    color *= vig;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export class DJStudio {
  constructor(canvasId, eqContainerId) {
    this.canvas = document.getElementById(canvasId);
    this.eqContainer = document.getElementById(eqContainerId);
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Audio
    this.audioCtx = null;
    this.masterGain = null;
    this.panner8D = null;
    this.filterNode = null;
    this.analyser = null;
    this.dataArray = null;

    // State
    this.playing = false;
    this.enabled8D = false;
    this.bpm = 124;
    this.stepIndex = 0;
    this.beatTimer = null;
    this.panPhase = 0;

    // Three.js
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.mesh = null;
    this.material = null;
    this.time = 0;

    // EQ Bars
    this.eqBars = [];
    this.eqValues = new Array(16).fill(0.12);
    this.targetEqValues = new Array(16).fill(0.12);

    // DOM Elements
    this.playBtn = document.getElementById('djPlayBtn');
    this.btn8d = document.getElementById('dj8dBtn');
    this.bpmSlider = document.getElementById('bpmSlider');
    this.bpmVal = document.getElementById('bpmVal');
    this.fxPads = document.querySelectorAll('.fx-pad');

    this.initThree();
    this.createEQBars();
    this.bindEvents();
    this.animate();
  }

  initThree() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);

    this.scene = new THREE.Scene();

    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    this.camera.position.z = 1;

    // Fullscreen quad
    const geo = new THREE.PlaneGeometry(2, 2);
    this.material = new THREE.ShaderMaterial({
      vertexShader: SHADER_VERTEX,
      fragmentShader: SHADER_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uBass: { value: 0 },
        uMid: { value: 0 },
        uTreble: { value: 0 },
        u8d: { value: 0 }
      },
      transparent: true
    });

    this.mesh = new THREE.Mesh(geo, this.material);
    this.scene.add(this.mesh);
  }

  createEQBars() {
    this.eqContainer.innerHTML = '';
    this.eqBars = [];

    for (let i = 0; i < 16; i++) {
      const bar = document.createElement('div');
      bar.className = 'eq-bar';
      bar.style.height = '12%';
      this.eqContainer.appendChild(bar);
      this.eqBars.push(bar);
    }
  }

  ensureAudio() {
    if (this.audioCtx) return;

    const AC = window.AudioContext || window.webkitAudioContext;
    this.audioCtx = new AC();

    this.masterGain = this.audioCtx.createGain();
    this.masterGain.gain.value = 0.6;

    this.filterNode = this.audioCtx.createBiquadFilter();
    this.filterNode.type = 'lowpass';
    this.filterNode.frequency.value = 18000;

    this.panner8D = this.audioCtx.createStereoPanner();
    this.panner8D.pan.value = 0;

    this.analyser = this.audioCtx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.8;
    this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);

    this.filterNode.connect(this.panner8D);
    this.panner8D.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.audioCtx.destination);

    if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
  }

  bindEvents() {
    this.playBtn?.addEventListener('click', () => this.togglePlay());
    this.btn8d?.addEventListener('click', () => this.toggle8D());

    this.bpmSlider?.addEventListener('input', (e) => {
      this.bpm = Number(e.target.value);
      this.bpmVal.textContent = this.bpm;
      this.updateSpinSpeed();
      if (this.playing) this.restartBeatTimer();
    });

    this.fxPads.forEach(pad => {
      pad.addEventListener('click', () => this.playFx(pad.dataset.fx));
      pad.addEventListener('pointerdown', () => pad.classList.add('hit'));
      pad.addEventListener('pointerup', () => pad.classList.remove('hit'));
      pad.addEventListener('pointerleave', () => pad.classList.remove('hit'));
    });

    window.addEventListener('resize', () => this.onResize(), { passive: true });
  }

  onResize() {
    if (this.renderer && this.canvas) {
      this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
    }
  }

  togglePlay() {
    this.ensureAudio();
    this.playing = !this.playing;

    if (this.playing) {
      this.stepIndex = 0;
      this.playBtn.innerHTML = `<span class="btn-icon">⏸</span><span data-i18n="dj_pause">Pause Beat</span>`;
      this.startBeatTimer();
      if (!this.reducedMotion) this.mesh.material.uniforms.u8d.value = this.enabled8D ? 1 : 0;
    } else {
      this.playBtn.innerHTML = `<span class="btn-icon">▶</span><span data-i18n="dj_play">Play Beat</span>`;
      this.stopBeatTimer();
      if (!this.reducedMotion) this.mesh.material.uniforms.u8d.value = 0;
    }
  }

  toggle8D() {
    this.ensureAudio();
    this.enabled8D = !this.enabled8D;

    if (!this.enabled8D) {
      this.panner8D.pan.value = 0;
      this.filterNode.frequency.value = 18000;
      this.btn8d.innerHTML = `<span class="btn-icon">🎧</span><span data-i18n="dj_8d_off">8D Audio: OFF</span>`;
      this.btn8d.style.borderColor = '';
    } else {
      this.btn8d.innerHTML = `<span class="btn-icon">🎧</span><span data-i18n="dj_8d_on">8D Audio: ON</span>`;
      this.btn8d.style.borderColor = 'var(--cyan)';
    }

    if (!this.reducedMotion) {
      this.mesh.material.uniforms.u8d.value = this.enabled8D ? 1 : 0;
    }
  }

  startBeatTimer() {
    this.stepBeat();
    this.beatTimer = setInterval(() => this.stepBeat(), (60 / this.bpm / 2) * 1000);
  }

  stopBeatTimer() {
    clearInterval(this.beatTimer);
    this.beatTimer = null;
  }

  restartBeatTimer() {
    this.stopBeatTimer();
    if (this.playing) this.startBeatTimer();
  }

  stepBeat() {
    if (!this.playing) return;

    const step = this.stepIndex % 8;
    if (step === 0 || step === 4) this.playFx('kick');
    if (step === 2 || step === 6) this.playFx('snare');
    if (step % 2 === 1) this.playFx('synth');

    this.stepIndex++;
  }

  playFx(type) {
    this.ensureAudio();
    const t = this.audioCtx.currentTime;

    if (type === 'kick') {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      gain.gain.setValueAtTime(0.95, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain).connect(this.filterNode);
      osc.start(t);
      osc.stop(t + 0.25);
      this.spikeEQ(2, 0.98);
    } else if (type === 'snare') {
      const buffer = this.audioCtx.createBuffer(1, this.audioCtx.sampleRate * 0.14, this.audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const source = this.audioCtx.createBufferSource();
      source.buffer = buffer;
      const hp = this.audioCtx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1100;
      const gain = this.audioCtx.createGain();
      gain.gain.setValueAtTime(0.45, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.13);
      source.connect(hp).connect(gain).connect(this.filterNode);
      source.start(t);
      this.spikeEQ(9, 0.88);
    } else if (type === 'synth') {
      const notes = [261.63, 311.13, 392.0, 466.16, 523.25];
      const freq = notes[this.stepIndex % notes.length];
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      osc.connect(gain).connect(this.filterNode);
      osc.start(t);
      osc.stop(t + 0.22);
      this.spikeEQ(12, 0.84);
    } else if (type === 'laser') {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(980, t);
      osc.frequency.exponentialRampToValueAtTime(110, t + 0.35);
      gain.gain.setValueAtTime(0.32, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain).connect(this.filterNode);
      osc.start(t);
      osc.stop(t + 0.38);
      this.spikeEQ(6, 0.95);
    }
  }

  spikeEQ(center, power) {
    this.eqBars.forEach((bar, i) => {
      const dist = Math.abs(i - center);
      const target = Math.max(0.18, power - dist * 0.13 + Math.random() * 0.14);
      this.targetEqValues[i] = Math.min(1, Math.max(this.targetEqValues[i], target));
    });
  }

  updateSpinSpeed() {
    const vinyl = document.getElementById('vinylDisc');
    if (vinyl) {
      const dur = (60 / this.bpm) * 3.6;
      vinyl.style.setProperty('--spin-dur', dur.toFixed(2) + 's');
    }
  }

  animate() {
    this.time += 1/60;

    // Analyser data
    if (this.analyser && this.dataArray) {
      this.analyser.getByteFrequencyData(this.dataArray);

      // Bass (0-2), Mid (3-8), Treble (9+)
      let bass = 0, mid = 0, treble = 0;
      for (let i = 0; i < this.dataArray.length; i++) {
        const val = this.dataArray[i] / 255;
        if (i < 3) bass += val;
        else if (i < 9) mid += val;
        else treble += val;
      }
      bass /= 3; mid /= 6; treble /= (this.dataArray.length - 9);

      if (!this.reducedMotion) {
        this.material.uniforms.uTime.value = this.time;
        this.material.uniforms.uBass.value = bass;
        this.material.uniforms.uMid.value = mid;
        this.material.uniforms.uTreble.value = treble;
        this.material.uniforms.u8d.value = this.enabled8D && this.playing ? 1 : 0;
      }
    }

    // 8D panning
    if (this.enabled8D && this.playing && this.panner8D && this.filterNode) {
      this.panPhase += 0.032;
      this.panner8D.pan.value = Math.sin(this.panPhase);
      this.filterNode.frequency.value = 4200 + Math.cos(this.panPhase) * 3200;
    }

    // EQ Bar Animation
    this.eqValues.forEach((val, i) => {
      this.targetEqValues[i] = Math.max(0.12, this.targetEqValues[i] * 0.92);
      const target = this.targetEqValues[i];
      this.eqValues[i] += (target - this.eqValues[i]) * 0.3;
      if (this.eqBars[i]) {
        this.eqBars[i].style.height = (this.eqValues[i] * 100) + '%';
      }
    });

    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(() => this.animate());
  }

  destroy() {
    this.stopBeatTimer();
    if (this.audioCtx) this.audioCtx.close();
    if (this.renderer) this.renderer.dispose();
  }
}