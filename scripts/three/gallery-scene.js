/* ==========================================================================
   GALLERY SCENE — Three.js Orbit Gallery for Websites
   Cards floating in 3D space, scroll-driven camera path
   ========================================================================== */

import * as THREE from 'three';

const vertexShader = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const fragmentShader = `
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform float uHover;
  uniform float uActive;
  uniform vec3 uGlowColor;

  void main() {
    vec4 tex = texture2D(uTexture, vUv);
    vec3 color = tex.rgb;

    // Hover glow
    float edge = 1.0 - max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)) * 2.0;
    float glow = smoothstep(0.3, 0.5, edge) * uHover * 0.3;
    color += uGlowColor * glow;

    // Active highlight
    if (uActive > 0.5) {
      color += vec3(1.0, 0.7, 0.2) * 0.2;
    }

    // Vignette
    float vig = 1.0 - length(vUv - 0.5) * 0.3;
    color *= vig;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export class GalleryScene {
  constructor(container, websitesData) {
    this.container = container;
    this.canvas = document.getElementById('galleryCanvas');
    this.websites = websitesData;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.scrollProgress = 0;
    this.targetScroll = 0;
    this.currentIndex = 0;
    this.targetIndex = 0;

    this.initThree();
    this.createCards();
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
    this.renderer.toneMappingExposure = 1;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(50, this.container.clientWidth / this.container.clientHeight, 0.1, 100);
    this.camera.position.set(0, 0, 6);

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xffb000, 0.4);
    dirLight.position.set(3, 4, 3);
    this.scene.add(dirLight);

    const dirLight2 = new THREE.DirectionalLight(0x00e5ff, 0.3);
    dirLight2.position.set(-3, -2, 2);
    this.scene.add(dirLight2);

    // Particle atmosphere
    this.createAtmosphere();
  }

  createAtmosphere() {
    const count = 800;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const r = 5 + Math.random() * 10;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.5;
      pos[i * 3 + 2] = r * Math.cos(phi) - 2;

      size[i] = 0.3 + Math.random() * 0.7;

      const c = Math.random() < 0.5 ? new THREE.Color(0xffb000) : new THREE.Color(0x00e5ff);
      col[i * 3] = c.r * 0.3;
      col[i * 3 + 1] = c.g * 0.3;
      col[i * 3 + 2] = c.b * 0.3;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const mat = new THREE.PointsMaterial({
      size: 1,
      vertexColors: true,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });

    this.atmosphere = new THREE.Points(geo, mat);
    this.scene.add(this.atmosphere);
  }

  createCards() {
    this.cards = [];
    this.cardData = [];

    const total = this.websites.length;
    const radius = 5.5;

    this.websites.forEach((site, i) => {
      const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = Math.sin(angle * 2) * 0.8;

      // Create placeholder texture (in real use, load actual screenshot)
      const texture = this.createPlaceholderTexture(site.title, site.color);

      const cardGeo = new THREE.PlaneGeometry(3.2, 2.0);
      const cardMat = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          uTexture: { value: texture },
          uHover: { value: 0 },
          uActive: { value: 0 },
          uGlowColor: { value: new THREE.Color(site.color) }
        },
        transparent: true,
        side: THREE.DoubleSide
      });

      const mesh = new THREE.Mesh(cardGeo, cardMat);
      mesh.position.set(x, y, z);
      mesh.lookAt(0, 0, 0);
      mesh.rotation.y += Math.PI; // Face center
      mesh.userData = { index: i, baseAngle: angle, baseRadius: radius, baseY: y };

      this.scene.add(mesh);
      this.cards.push(mesh);
      this.cardData.push({ mesh, angle, radius, y, texture, material: cardMat });

      // Add click interaction
      mesh.userData.clickable = true;
    });

    // Raycaster for hover/click
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
  }

  createPlaceholderTexture(title, colorHex) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, 512, 320);
    grad.addColorStop(0, '#0a0a12');
    grad.addColorStop(0.5, colorHex + '33');
    grad.addColorStop(1, '#0d0d15');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 320);

    // Grid pattern
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x < 512; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 320); ctx.stroke();
    }
    for (let y = 0; y < 320; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }

    // Accent lines
    ctx.strokeStyle = colorHex + '80';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(40, 160);
    ctx.lineTo(472, 160);
    ctx.stroke();

    // Title
    ctx.fillStyle = '#fafafa';
    ctx.font = 'bold 36px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 256, 170);

    // Subtitle
    ctx.fillStyle = 'rgba(255,176,0,0.8)';
    ctx.font = '16px "JetBrains Mono", monospace';
    ctx.fillText('WEB PROJECT', 256, 200);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    return texture;
  }

  bindEvents() {
    window.addEventListener('resize', () => this.onResize(), { passive: true });

    if (!this.reducedMotion) {
      this.canvas.addEventListener('pointermove', (e) => this.onPointerMove(e), { passive: true });
      this.canvas.addEventListener('click', (e) => this.onClick(e), { passive: true });
      this.canvas.addEventListener('pointerleave', () => this.onPointerLeave(), { passive: true });
    }

    window.addEventListener('gallery-scroll', (e) => this.setScrollProgress(e.detail));
  }

  onResize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  setScrollProgress(progress) {
    this.targetScroll = THREE.MathUtils.clamp(progress, 0, 1);
  }

  onPointerMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  onPointerLeave() {
    this.pointer.set(-10, -10);
  }

  onClick(e) {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const intersects = this.raycaster.intersectObjects(this.cards);

    if (intersects.length > 0) {
      const index = intersects[0].object.userData.index;
      this.openWebsiteDetail(index);
    }
  }

  openWebsiteDetail(index) {
    const event = new CustomEvent('open-website-detail', { detail: { index } });
    window.dispatchEvent(event);
  }

  animate() {
    // Smooth scroll lerp
    this.scrollProgress += (this.targetScroll - this.scrollProgress) * 0.05;

    // Camera path follows scroll
    const pathProgress = this.scrollProgress;
    const total = this.cards.length;

    // Camera orbits around the gallery
    const camAngle = pathProgress * Math.PI * 2 * 1.5 - Math.PI / 2;
    const camRadius = 6 + Math.sin(pathProgress * Math.PI) * 1.5;
    this.camera.position.x = Math.cos(camAngle) * camRadius;
    this.camera.position.z = Math.sin(camAngle) * camRadius;
    this.camera.position.y = Math.sin(pathProgress * Math.PI * 2) * 1.2;
    this.camera.lookAt(0, 0, 0);

    // Update cards - they orbit based on scroll
    this.cardData.forEach((data, i) => {
      const angle = data.angle + pathProgress * Math.PI * 2 * 0.8;
      const r = data.radius + Math.sin(pathProgress * Math.PI * 2 + i) * 0.3;
      const y = data.y + Math.cos(pathProgress * Math.PI * 4 + i) * 0.2;

      data.mesh.position.x = Math.cos(angle) * r;
      data.mesh.position.z = Math.sin(angle) * r;
      data.mesh.position.y = y;

      // Always face camera (billboard)
      data.mesh.lookAt(this.camera.position);
      data.mesh.rotation.y += Math.PI;

      // Scale based on distance to camera
      const dist = data.mesh.position.distanceTo(this.camera.position);
      const scale = THREE.MathUtils.clamp(3 / dist, 0.5, 1.2);
      data.mesh.scale.setScalar(scale);

      // Update hover/active uniforms
      data.material.uniforms.uHover.value *= 0.9;
      data.material.uniforms.uActive.value = (i === this.currentIndex) ? 1 : 0;
    });

    // Raycast for hover
    if (this.pointer.x > -1) {
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const intersects = this.raycaster.intersectObjects(this.cards);

      this.cards.forEach(card => {
        card.material.uniforms.uHover.value *= 0.9;
      });

      if (intersects.length > 0) {
        const card = intersects[0].object;
        card.material.uniforms.uHover.value = 1;
        this.currentIndex = card.userData.index;
      }
    }

    // Atmosphere rotation
    if (this.atmosphere) {
      this.atmosphere.rotation.y += 0.0001;
      this.atmosphere.rotation.x = Math.sin(this.scrollProgress * Math.PI) * 0.1;
    }

    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(() => this.animate());
  }

  destroy() {
    this.renderer.dispose();
    this.cards.forEach(card => {
      card.geometry.dispose();
      card.material.dispose();
      card.material.uniforms.uTexture.value.dispose();
    });
    if (this.atmosphere) {
      this.atmosphere.geometry.dispose();
      this.atmosphere.material.dispose();
    }
  }
}