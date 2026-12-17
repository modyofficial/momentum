/* ==========================================================================
   HERO SCENE — Three.js Core Geometry with Custom Shader
   Iridescent torus knot + particle field, scroll & mouse reactive
   ========================================================================== */

import * as THREE from 'three';

// Vertex Shader
const vertexShader = `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  uniform float uMorph;

  // Simplex 3D noise
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0/7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;

    // Morph factor based on scroll
    float morph = uMorph * uScroll;

    // Noise displacement
    float noise = snoise(position * 1.5 + uTime * 0.3) * 0.15 * morph;
    float noise2 = snoise(position * 3.0 - uTime * 0.2) * 0.08 * morph;

    // Mouse influence
    float mouseDist = distance(vec2(vWorldPos.x, vWorldPos.z), uMouse * 2.0);
    float mouseInfluence = smoothstep(3.0, 0.0, mouseDist) * 0.1 * (1.0 - morph);

    vec3 newPos = position + normal * (noise + noise2 + mouseInfluence);

    // Idle rotation
    float idleRot = uTime * 0.15;
    mat3 rotY = mat3(cos(idleRot), 0, sin(idleRot), 0, 1, 0, -sin(idleRot), 0, cos(idleRot));
    newPos = rotY * newPos;

    gl_Position = projectionMatrix * viewMatrix * vec4(newPos, 1.0);
  }
`;

// Fragment Shader - Iridescent Thin Film
const fragmentShader = `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  uniform float uTime;
  uniform float uScroll;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;

  // Thin-film interference
  float thinFilm(float thickness, vec3 viewDir, vec3 normal) {
    float cosTheta = dot(normalize(viewDir), normal);
    float sinTheta2 = 1.0 - cosTheta * cosTheta;
    float eta = 1.33; // IOR of film
    float cosThetaT = sqrt(1.0 - sinTheta2 / (eta * eta));
    float opticalPath = 2.0 * thickness * eta * cosThetaT;
    float phase = opticalPath * 6.28318;

    vec3 color = vec3(0.0);
    color.r = sin(phase * 0.65 + 0.0);
    color.g = sin(phase * 0.75 + 2.1);
    color.b = sin(phase * 0.85 + 4.2);
    return dot(color, vec3(1.0)) * 0.5 + 0.5;
  }

  void main() {
    vec3 viewDir = normalize(vWorldPos - cameraPosition);
    float thickness = 200.0 + sin(vWorldPos.x * 0.1 + uTime) * 50.0 + cos(vWorldPos.z * 0.1) * 50.0;
    float film = thinFilm(thickness, viewDir, vNormal);

    // Base color gradient
    float gradient = (vNormal.y + 1.0) * 0.5;
    vec3 baseColor = mix(uColorA, uColorB, gradient);
    baseColor = mix(baseColor, uColorC, vUv.x);

    // Fresnel
    float fresnel = pow(1.0 - abs(dot(vNormal, viewDir)), 3.0);

    // Combine
    vec3 color = baseColor * (0.3 + film * 0.7) + vec3(1.0, 0.8, 0.3) * fresnel * 0.4;
    color += vec3(0.02, 0.01, 0.0) * sin(vWorldPos.x * 2.0 + uTime * 2.0); // Subtle scanlines

    // Vignette
    float vig = 1.0 - length(vUv - 0.5) * 0.8;
    color *= vig;

    // Gamma correction
    color = pow(color, vec3(0.9));

    gl_FragColor = vec4(color, 1.0);
  }
`;

// Particle Vertex Shader
const particleVertexShader = `
  attribute float size;
  attribute vec3 customColor;
  varying vec3 vColor;
  varying float vSize;

  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;

  float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
                   mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                   mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }

  void main() {
    vColor = customColor;
    vSize = size;

    vec3 pos = position;

    // Flow field animation
    float t = uTime * 0.2;
    float flow = noise(pos * 0.5 + vec3(t, t * 0.7, t * 0.3)) * 0.3;
    pos += normalize(pos) * flow * (1.0 - uScroll * 0.5);

    // Mouse attraction
    vec2 mouse3d = uMouse * 3.0;
    float dist = distance(pos.xz, mouse3d);
    if (dist < 2.0) {
      float force = (1.0 - dist / 2.0) * 0.5 * (1.0 - uScroll);
      pos.x += (mouse3d.x - pos.x) * force;
      pos.z += (mouse3d.y - pos.z) * force;
    }

    // Idle drift
    pos.y += sin(t + pos.x * 0.5) * 0.1;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = size * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

// Particle Fragment Shader
const particleFragmentShader = `
  varying vec3 vColor;
  varying float vSize;

  void main() {
    float dist = length(gl_PointCoord - 0.5);
    float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
    alpha *= 0.6;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

export class HeroScene {
  constructor(container) {
    this.container = container;
    this.canvas = document.getElementById('heroCanvas');
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    this.scrollProgress = 0;
    this.mouse = new THREE.Vector2(0, 0);
    this.targetMouse = new THREE.Vector2(0, 0);
    this.time = 0;

    this.initThree();
    this.createGeometry();
    this.createParticles();
    this.bindEvents();

    if (!this.reducedMotion) this.animate();
  }

  initThree() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(45, this.container.clientWidth / this.container.clientHeight, 0.1, 100);
    this.camera.position.set(0, 0, 4.5);

    // Subtle ambient light
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambient);

    // Directional light for rim
    const dirLight = new THREE.DirectionalLight(0xffb000, 0.6);
    dirLight.position.set(2, 3, 2);
    this.scene.add(dirLight);

    const dirLight2 = new THREE.DirectionalLight(0x00e5ff, 0.4);
    dirLight2.position.set(-2, -1, 1);
    this.scene.add(dirLight2);
  }

  createGeometry() {
    // Torus Knot Geometry
    this.geometry = new THREE.TorusKnotGeometry(1, 0.35, 180, 24, 3, 4);

    // Custom Shader Material
    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uMorph: { value: 1 },
        uColorA: { value: new THREE.Color(0x0a0a1a) },
        uColorB: { value: new THREE.Color(0x1a0a2a) },
        uColorC: { value: new THREE.Color(0x2a1a0a) }
      },
      side: THREE.DoubleSide,
      transparent: false
    });

    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.rotation.x = -0.15;
    this.scene.add(this.mesh);

    // Wireframe overlay (subtle)
    const wireGeom = new THREE.TorusKnotGeometry(1.02, 0.36, 120, 16, 3, 4);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xffb000,
      wireframe: true,
      transparent: true,
      opacity: 0.08,
      depthWrite: false
    });
    this.wireMesh = new THREE.Mesh(wireGeom, wireMat);
    this.wireMesh.rotation.x = -0.15;
    this.scene.add(this.wireMesh);

    // Outer glow ring
    const ringGeom = new THREE.RingGeometry(2.2, 2.4, 64);
    const ringMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        void main() {
          float ring = length(vUv - 0.5);
          float pulse = sin(uTime * 2.0) * 0.02;
          float alpha = smoothstep(0.5, 0.5 - pulse, ring) * 0.15;
          gl_FragColor = vec4(1.0, 0.7, 0.2, alpha);
        }
      `,
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.ring = new THREE.Mesh(ringGeom, ringMat);
    this.ring.rotation.x = -Math.PI / 2;
    this.scene.add(this.ring);
  }

  createParticles() {
    const count = this.reducedMotion ? 0 : (this.finePointer ? 1500 : 800);
    if (count === 0) return;

    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const colorA = new THREE.Color(0xffb000);
    const colorB = new THREE.Color(0x00e5ff);
    const colorC = new THREE.Color(0xff6b00);

    for (let i = 0; i < count; i++) {
      const radius = 2.5 + Math.random() * 2.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      sizes[i] = 0.5 + Math.random() * 1.5;

      const colorMix = Math.random();
      let color;
      if (colorMix < 0.4) color = colorA;
      else if (colorMix < 0.7) color = colorB;
      else color = colorC;

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    this.particleGeo = new THREE.BufferGeometry();
    this.particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.particleGeo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    this.particleGeo.setAttribute('customColor', new THREE.BufferAttribute(colors, 3));

    this.particleMat = new THREE.ShaderMaterial({
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true
    });

    this.particles = new THREE.Points(this.particleGeo, this.particleMat);
    this.scene.add(this.particles);
  }

  bindEvents() {
    window.addEventListener('resize', () => this.onResize(), { passive: true });

    if (this.finePointer) {
      this.container.addEventListener('pointermove', (e) => this.onPointerMove(e), { passive: true });
      this.container.addEventListener('pointerleave', () => this.onPointerLeave(), { passive: true });
    }

    // Scroll progress from main
    window.addEventListener('hero-scroll', (e) => this.setScrollProgress(e.detail));
  }

  onResize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  onPointerMove(e) {
    const rect = this.container.getBoundingClientRect();
    this.targetMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.targetMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  onPointerLeave() {
    this.targetMouse.set(0, 0);
  }

  setScrollProgress(progress) {
    this.scrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  animate() {
    this.time += 1/60;

    // Smooth mouse lerp
    this.mouse.lerp(this.targetMouse, 0.08);

    // Update uniforms
    this.material.uniforms.uTime.value = this.time;
    this.material.uniforms.uScroll.value = this.scrollProgress;
    this.material.uniforms.uMouse.value.copy(this.mouse);

    this.wireMesh.material.uniforms.uTime.value = this.time;

    if (this.particles) {
      this.particleMat.uniforms.uTime.value = this.time;
      this.particleMat.uniforms.uScroll.value = this.scrollProgress;
      this.particleMat.uniforms.uMouse.value.copy(this.mouse);
    }

    // Idle rotation
    if (this.scrollProgress < 0.1) {
      this.mesh.rotation.y += 0.0008;
      this.wireMesh.rotation.y += 0.0008;
      if (this.particles) this.particles.rotation.y += 0.0003;
    }

    // Morph geometry based on scroll
    const morphFactor = this.scrollProgress;
    this.material.uniforms.uMorph.value = 1 - morphFactor * 0.5;

    // Camera movement on scroll
    this.camera.position.z = 4.5 + this.scrollProgress * 2;
    this.camera.position.y = this.scrollProgress * 0.5;
    this.camera.lookAt(0, 0, 0);

    // Color shift on scroll
    const r = this.material.uniforms.uColorA.value;
    const g = this.material.uniforms.uColorB.value;
    const b = this.material.uniforms.uColorC.value;
    r.lerpColors(new THREE.Color(0x0a0a1a), new THREE.Color(0x1a0a0a), this.scrollProgress * 0.5);
    g.lerpColors(new THREE.Color(0x1a0a2a), new THREE.Color(0x2a1a0a), this.scrollProgress * 0.5);
    b.lerpColors(new THREE.Color(0x2a1a0a), new THREE.Color(0x0a2a1a), this.scrollProgress * 0.5);

    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(() => this.animate());
  }

  destroy() {
    this.renderer.dispose();
    this.geometry.dispose();
    this.material.dispose();
    if (this.particles) {
      this.particleGeo.dispose();
      this.particleMat.dispose();
    }
  }
}