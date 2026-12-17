/* ==========================================================================
   MAIN ENTRY — Mix Portfolio v2
   Initializes all systems, coordinates between modules
   ========================================================================== */

import { initLang, getDict, setLang, currentLang } from './i18n.js';
import { initCursor } from './cursor.js';
import { observeElements } from './animations.js';
import { HeroScene } from './three/hero-scene.js';
import { GalleryScene } from './three/gallery-scene.js';
import { DJStudio } from './apps/dj-studio.js';
import { OgraCalculator } from './apps/ogra.js';
import { CommandPalette } from './ui/palette.js';

// Export functions for other modules
export let djStudioInstance = null;
export let ograCalcInstance = null;

// Website data for gallery
const WEBSITES_DATA = [
  { id: 'nexus', title: 'Nexus Luxury Platform', color: '#ffb000', url: 'https://nexus-ui.mix.dev',
    descEn: 'Modular glassmorphic storefront & SaaS landing architecture engineered for fluid 60fps transitions and instant theme tokens.',
    descAr: 'هندسة واجهات متاجر ومنصات SaaS بزجاجية داكنة وحركات 60fps وتوافق كامل مع العربية.',
    tags: ['HTML5', 'CSS Bento', 'Vanilla JS', 'RTL/LTR'] },
  { id: 'pulsewave', title: 'PulseWave Audio Lab', color: '#00e5ff', url: 'https://pulsewave.mix.dev',
    descEn: 'Browser-native audio workstation & spectrum visualizer powered by Web Audio API, stereo panning, and real-time Canvas rendering.',
    descAr: 'بيئة صوتية داخل المتصفح مع رسم طيفي مباشر عبر Canvas ومعالجة Web Audio API.',
    tags: ['Web Audio API', 'HTML5 Canvas', 'DSP', 'UI/UX'] },
  { id: 'obsidian', title: 'Obsidian Design System', color: '#a855f7', url: 'https://obsidian-ds.mix.dev',
    descEn: 'Dark-mode UI component library pairing Apple-grade spacing with cyber glow borders, keyboard command palettes, and accessibility tokens.',
    descAr: 'مكتبة مكونات داكنة تجمع بساطة Apple مع حدود متوهجة ولوحات أوامر Ctrl+K.',
    tags: ['Design System', 'CSS Variables', 'A11y', 'Ctrl+K'] },
  { id: 'alex', title: 'Alexandria Dev Hub', color: '#00ff88', url: 'https://studio.mix.dev',
    descEn: 'Interactive developer showcase featuring reactive spider-web particle physics, 3D card tilt, and live regional telemetry.',
    descAr: 'بوابة مطورين تفاعلية تضم شبكة عنكبوتية متفاعلة مع المؤشر وبطاقات ثلاثية الأبعاد.',
    tags: ['Canvas 2D', 'CSS 3D', 'Zero-Overflow', 'EET Live'] }
];

// Skills data
const SKILLS = [
  { name: 'HTML5 / Semantic Web', cat: 'web' },
  { name: 'CSS3 / Bento & Glass UI', cat: 'web' },
  { name: 'JavaScript ES2024', cat: 'web' },
  { name: 'UI/UX Systems & RTL', cat: 'web' },
  { name: 'HTML5 Canvas & 3D', cat: 'web' },
  { name: 'Android App Craft', cat: 'mobile' },
  { name: 'Web Audio API & DSP', cat: 'mobile' },
  { name: 'Mobile Audio Engines', cat: 'mobile' },
  { name: 'Python & FastAPI', cat: 'sys' },
  { name: 'Networking & Linux', cat: 'sys' },
  { name: 'REST APIs & SQLite', cat: 'sys' },
  { name: 'Performance Tuning', cat: 'sys' }
];

// Global instances
let heroScene = null;
let galleryScene = null;
let djStudio = null;
let ograCalc = null;
let commandPalette = null;
let currentLangState = 'en';

// Export DJ Studio controls for palette
export function toggleDjPlay() {
  if (djStudio) djStudio.togglePlay();
}

export function toggle8D() {
  if (djStudio) djStudio.toggle8D();
}

// Export for palette
export function copyWaNumber() {
  const num = '01027607988';
  const dict = getDict();

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(num).then(() => showToast(dict.copied_toast)).catch(() => showToast(num));
  } else {
    showToast(num);
  }
}

export function openLightbox(index = 0) {
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCaption = document.getElementById('lbCaption');
  const lbCounter = document.getElementById('lbCounter');

  const storyImages = [
    { src: '', captionEn: 'Late-Night Engineering · Purple Rig', captionAr: 'برمجة ليلية · منصة التطوير' },
    { src: '', captionEn: 'Monochrome Studio Portrait', captionAr: 'بورتريه استوديو أحادي اللون' },
    { src: '', captionEn: 'Terminal & Architecture Session', captionAr: 'جلسة تطوير الأنظمة والواجهات' },
    { src: '', captionEn: 'Alexandria Night Café', captionAr: 'أمسية في الإسكندرية' },
    { src: '', captionEn: 'Coffee & Product Design', captionAr: 'تصميم المنتجات والواجهات' },
    { src: '', captionEn: 'Alexandria Sea Horizon', captionAr: 'أفق بحر الإسكندرية' }
  ];

  const currentIndex = (index + storyImages.length) % storyImages.length;
  const item = storyImages[currentIndex];

  lbImg.src = generateArtDataUri(item.captionEn, item.captionEn);
  lbCaption.textContent = currentLangState === 'ar' ? item.captionAr : item.captionEn;
  lbCounter.textContent = `${currentIndex + 1} / ${storyImages.length}`;

  lightbox.hidden = false;
  lightbox.classList.add('open');
}

function generateArtDataUri(title, subtitle) {
  const c = document.createElement('canvas');
  c.width = 640; c.height = 800;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 640, 800);
  grd.addColorStop(0, '#07070c');
  grd.addColorStop(0.55, '#1e103b');
  grd.addColorStop(1, '#091f2c');
  g.fillStyle = grd;
  g.fillRect(0, 0, 640, 800);

  g.strokeStyle = 'rgba(255,255,255,0.12)';
  g.lineWidth = 1.5;
  for (let r = 80; r <= 360; r += 55) {
    g.beginPath(); g.arc(320, 340, r, 0, Math.PI * 2); g.stroke();
  }
  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI * 2;
    g.beginPath(); g.moveTo(320, 340); g.lineTo(320 + Math.cos(ang) * 380, 340 + Math.sin(ang) * 380); g.stroke();
  }
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.font = '800 118px "Syne", sans-serif';
  g.textAlign = 'center';
  g.fillText('MIX', 320, 365);
  g.fillStyle = 'rgba(0,229,255,0.95)';
  g.font = '600 24px monospace';
  g.fillText(subtitle, 320, 425);
  g.fillStyle = 'rgba(255,255,255,0.6)';
  g.font = '500 20px "Space Grotesk", sans-serif';
  g.fillText(title, 320, 725);
  return c.toDataURL('image/jpeg', 0.88);
}

// Initialize everything
async function init() {
  // 1. Language
  currentLangState = initLang();
  applyLanguage(currentLangState);

  // 2. Preloader
  runPreloader();

  // 3. Wait for DOM ready
  await waitForDOM();

  // 4. Initialize systems
  initCursor();
  initScrollProgress();
  initRevealObserver();
  initNavigation();
  initLanguageToggle();
  initWhatsAppComposer();
  initCopyWhatsApp();
  initModals();
  initLightbox();
  initClock();
  initStatsCounter();
  initSkills();
  initPageLoadAnimation();

  // 5. Initialize Three.js scenes (after DOM ready)
  initHeroScene();
  initGalleryScene();

  // 6. Initialize Apps
  initDJStudio();
  initOgra();

  // 7. Command Palette
  initCommandPalette();

  // 8. Mark page loaded
  document.body.classList.add('page-load', 'loaded');
}

function waitForDOM() {
  return new Promise(resolve => {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', resolve, { once: true });
    } else resolve();
  });
}

/* ---- Preloader ---- */
function runPreloader() {
  const preloader = document.getElementById('preloader');
  const progressBar = document.getElementById('progressBar');
  const progressText = document.getElementById('progressText');

  if (!preloader) return;

  let progress = 0;
  const interval = setInterval(() => {
    progress = Math.min(100, progress + Math.floor(Math.random() * 12 + 6));
    if (progressBar) progressBar.style.width = progress + '%';
    if (progressText) progressText.textContent = progress + '%';

    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        preloader.classList.add('done');
        document.documentElement.style.overflow = '';
      }, 300);
    }
  }, 80);

  // Skip button
  document.getElementById('skipPreloader')?.addEventListener('click', () => {
    clearInterval(interval);
    preloader.classList.add('done');
    document.documentElement.style.overflow = '';
  });

  // Fallback timeout
  setTimeout(() => {
    clearInterval(interval);
    preloader.classList.add('done');
    document.documentElement.style.overflow = '';
  }, 3000);
}

/* ---- Language ---- */
function applyLanguage(lang) {
  currentLangState = lang;
  const dict = getDict();

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  // Update all data-i18n elements
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (dict[key]) {
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = dict[key];
      } else {
        el.textContent = dict[key];
      }
    }
  });

  // Hero title special handling
  updateHeroTitle(lang);

  // Update dynamic elements
  updateDynamicText(lang);

  // Re-render skills
  renderSkills();

  // Re-render websites gallery (if using fallback)
  renderWebsitesFallback();

  // Update clock
  updateAlexClock();
}

function updateHeroTitle(lang) {
  const titleEl = document.getElementById('heroTitle');
  if (!titleEl) return;

  const words = lang === 'ar'
    ? [{ t: 'محمد', accent: false }, { t: 'حسن', accent: false }, { t: 'بخيت', accent: true }]
    : [{ t: 'Mohamed', accent: false }, { t: 'Hasan', accent: false }, { t: 'Bekhit', accent: true }];

  titleEl.innerHTML = words.map((w, i) =>
    `<span class="title-line"><span class="kinetic-word${w.accent ? ' accent' : ''}" style="animation-delay:${i * 100}ms">${w.t}</span></span>`
  ).join('');
}

function updateDynamicText(lang) {
  const dict = getDict();

  // DJ Studio buttons
  const djPlayBtn = document.getElementById('djPlayBtn');
  const dj8dBtn = document.getElementById('dj8dBtn');
  if (djPlayBtn && window.djStudio) {
    djPlayBtn.innerHTML = window.djStudio.playing
      ? `<span class="btn-icon">⏸</span><span>${dict.dj_pause}</span>`
      : `<span class="btn-icon">▶</span><span>${dict.dj_play}</span>`;
  }
  if (dj8dBtn && window.djStudio) {
    dj8dBtn.innerHTML = window.djStudio.enabled8D
      ? `<span class="btn-icon">🎧</span><span>${dict.dj_8d_on}</span>`
      : `<span class="btn-icon">🎧</span><span>${dict.dj_8d_off}</span>`;
  }

  // Command palette placeholder
  const cmdInput = document.getElementById('cmdInput');
  if (cmdInput) cmdInput.placeholder = dict.cmd_ph;

  // WhatsApp preset active
  const activePreset = document.querySelector('#waPresets .tab-btn.active');
  if (activePreset) {
    const waMessage = document.getElementById('waMessage');
    if (waMessage) {
      waMessage.value = lang === 'ar' ? activePreset.dataset.msgAr : activePreset.dataset.msgEn;
      syncWaHref();
    }
  }

  // Dock labels
  document.querySelectorAll('.dock-item[data-sec]').forEach(item => {
    const key = item.dataset.sec;
    const label = item.querySelector('.dock-label');
    if (label) {
      const navKey = `nav_${key === 'hero' ? 'home' : key}`;
      if (dict[navKey]) label.textContent = dict[navKey];
    }
  });
}

/* ---- Hero Scene ---- */
function initHeroScene() {
  const container = document.getElementById('visualStage');
  if (!container) return;

  heroScene = new HeroScene(container);

  // Listen for scroll progress
  window.addEventListener('scroll', () => {
    const heroSection = document.getElementById('hero');
    if (!heroSection) return;

    const rect = heroSection.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const progress = 1 - Math.max(0, Math.min(1, rect.bottom / viewportHeight));

    window.dispatchEvent(new CustomEvent('hero-scroll', { detail: progress }));

    // Parallax for hero content
    const heroContent = document.querySelector('.hero-content');
    if (heroContent && progress < 1) {
      heroContent.style.transform = `translateY(${progress * 50}px)`;
      heroContent.style.opacity = 1 - progress * 0.5;
    }
  }, { passive: true });
}

/* ---- Gallery Scene ---- */
function initGalleryScene() {
  const container = document.getElementById('galleryStage');
  if (!container) return;

  galleryScene = new GalleryScene(container, WEBSITES_DATA);

  // Scroll progress for gallery
  window.addEventListener('scroll', () => {
    const section = document.getElementById('websites');
    if (!section) return;

    const rect = section.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const progress = 1 - Math.max(0, Math.min(1, rect.bottom / viewportHeight));

    window.dispatchEvent(new CustomEvent('gallery-scroll', { detail: progress }));
  }, { passive: true });

  // Handle website detail modal
  window.addEventListener('open-website-detail', (e) => openWebsiteModal(e.detail.index));

  // Also render fallback grid
  renderWebsitesFallback();
}

/* ---- Fallback Websites Grid ---- */
function renderWebsitesFallback() {
  const grid = document.getElementById('websitesGrid');
  if (!grid) return;

  const dict = getDict();
  const lang = currentLangState;

  grid.innerHTML = WEBSITES_DATA.map(site => `
    <article class="website-card glass-card" data-site="${site.id}">
      <div class="website-frame">
        <div class="browser-bar">
          <div class="dots"><span></span><span></span><span></span></div>
          <div class="url-pill">${site.url}</div>
          <span class="mono" style="font-size:0.68rem;color:var(--emerald)">HTTPS</span>
        </div>
        <div class="browser-viewport">
          <div class="mini-ui-bars">
            <div class="mini-panel">
              <div class="mini-line accent"></div>
              <div class="mini-line" style="width:90%"></div>
              <div class="mini-line" style="width:60%"></div>
              <div style="display:flex;gap:6px;margin-top:auto">
                <span style="width:26px;height:14px;border-radius:6px;background:var(--amber)"></span>
                <span style="width:42px;height:14px;border-radius:6px;background:rgba(255,255,255,0.12)"></span>
              </div>
            </div>
            <div class="mini-panel" style="background:linear-gradient(155deg,rgba(255,176,0,0.18),rgba(0,229,255,0.12))">
              <div class="mono" style="font-size:0.66rem;color:#ffb000">${site.tags[0]}</div>
              <div style="height:44px;border-radius:10px;border:1px dashed rgba(255,255,255,0.2);display:grid;place-items:center;font-size:0.7rem;color:#fff">UI PREVIEW</div>
            </div>
          </div>
        </div>
      </div>
      <div class="website-body">
        <h3 style="font-size:1.25rem">${lang === 'ar' ? 'مشروع ويب' : site.title}</h3>
        <p style="color:var(--muted);font-size:0.9rem">${lang === 'ar' ? site.descAr : site.descEn}</p>
        <div class="tag-row">${site.tags.map(t => `<span class="tech-tag">${t}</span>`).join('')}</div>
        <div style="padding-top:0.35rem">
          <button class="btn btn-ghost" type="button" data-web="${site.id}" style="min-height:42px;padding:0.45rem 1rem;font-size:0.84rem">${dict.btn_details} →</button>
        </div>
      </div>
    </article>
  `).join('');

  // Bind click events
  grid.querySelectorAll('[data-web]').forEach(btn => {
    btn.addEventListener('click', () => openWebsiteModal(btn.dataset.web));
  });
}

function openWebsiteModal(siteId) {
  const site = WEBSITES_DATA.find(s => s.id === siteId);
  if (!site) return;

  const lang = currentLangState;
  const dict = getDict();

  const modal = document.getElementById('detailModal');
  const kicker = document.getElementById('modalKicker');
  const title = document.getElementById('modalTitle');
  const body = document.getElementById('modalBody');

  kicker.textContent = site.url;
  title.textContent = lang === 'ar' ? 'مشروع ويب' : site.title;
  body.innerHTML = `
    <p>${lang === 'ar' ? site.descAr : site.descEn}</p>
    <div class="tag-row">${site.tags.map(t => `<span class="tech-tag">${t}</span>`).join('')}</div>
    <a class="btn btn-primary" href="${site.url}" target="_blank" rel="noopener noreferrer" style="margin-top:1rem">${dict.btn_download}</a>
  `;

  modal.hidden = false;
  modal.classList.add('open');
}

/* ---- DJ Studio ---- */
function initDJStudio() {
  window.djStudio = new DJStudio('djCanvas', 'eqContainer');
}

/* ---- Ogra Calculator ---- */
function initOgra() {
  window.ograCalc = new OgraCalculator();
}

/* ---- Command Palette ---- */
function initCommandPalette() {
  window.commandPalette = new CommandPalette();

  // Listen for language toggle from palette
  window.addEventListener('toggle-language', () => {
    const newLang = currentLangState === 'en' ? 'ar' : 'en';
    setLang(newLang);
    applyLanguage(newLang);
    updateLangButton(newLang);
  });
}

function updateLangButton(lang) {
  const label = document.getElementById('langLabel');
  if (label) label.textContent = lang === 'ar' ? 'EN' : 'AR';
}

/* ---- Scroll Progress ---- */
function initScrollProgress() {
  const progressBar = document.getElementById('scrollProgress');
  const dockItems = document.querySelectorAll('.dock-item[data-sec]');
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  window.addEventListener('scroll', () => {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docH > 0) {
      progressBar.style.transform = `scaleX(${Math.min(1, window.scrollY / docH)})`;
    }

    // Update active dock item
    let current = 'hero';
    for (const sec of sections) {
      if (window.scrollY >= sec.offsetTop - 200) current = sec.id;
    }
    dockItems.forEach(d => d.classList.toggle('active', d.dataset.sec === current));
  }, { passive: true });
}

/* ---- Reveal Observer ---- */
function initRevealObserver() {
  observeElements('.reveal', {
    threshold: 0.12,
    onReveal: (el) => {
      // Trigger stagger for bento cards
      if (el.id === 'bentoGrid') {
        setTimeout(() => {
          el.querySelectorAll('.bento-card').forEach((card, i) => {
            card.style.transitionDelay = `${i * 80}ms`;
            card.classList.add('in');
          });
        }, 100);
      }
    }
  });
}

/* ---- Navigation ---- */
function initNavigation() {
  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

/* ---- Language Toggle ---- */
function initLanguageToggle() {
  const toggle = document.getElementById('langToggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const newLang = currentLangState === 'en' ? 'ar' : 'en';
      setLang(newLang);
      applyLanguage(newLang);
      updateLangButton(newLang);
    });
  }
  updateLangButton(currentLangState);
}

/* ---- WhatsApp Composer ---- */
function initWhatsAppComposer() {
  const waMessage = document.getElementById('waMessage');
  const waSendLink = document.getElementById('waSendLink');
  const waPresets = document.getElementById('waPresets');

  function syncWaHref() {
    if (waMessage && waSendLink) {
      waSendLink.href = 'https://wa.me/201027607988?text=' + encodeURIComponent(waMessage.value.trim());
    }
  }

  waMessage?.addEventListener('input', syncWaHref);

  waPresets?.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;

    waPresets.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const lang = currentLangState;
    waMessage.value = lang === 'ar' ? btn.dataset.msgAr : btn.dataset.msgEn;
    syncWaHref();
  });

  syncWaHref();
}

/* ---- Copy WhatsApp ---- */
function initCopyWhatsApp() {
  const copyBtn = document.getElementById('copyWaBtn');
  copyBtn?.addEventListener('click', copyWaNumber);
}

/* ---- Modals ---- */
function initModals() {
  const detailModal = document.getElementById('detailModal');
  const modalClose = document.getElementById('modalCloseBtn');

  modalClose?.addEventListener('click', () => closeModal(detailModal));
  detailModal?.addEventListener('click', (e) => { if (e.target === detailModal) closeModal(detailModal); });

  // App detail buttons
  window.openAppModal = function(appId) {
    const lang = currentLangState;
    const dict = getDict();
    const modal = document.getElementById('detailModal');
    const kicker = document.getElementById('modalKicker');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');

    if (appId === 'mixdj') {
      kicker.textContent = 'PACKAGE · com.mixdj.studio';
      title.textContent = 'Mix DJ Studio';
      body.innerHTML = `
        <p>${lang === 'ar'
          ? 'استوديو DJ متكامل للأندرويد مصمم لتقديم تجربة مزج صوتي سلسة، تحكم في الإيقاع BPM، مؤثرات صوت 8D، وواجهة داكنة مريحة للتحكم السريع.'
          : 'A full-featured Android DJ mixing studio crafted for live beat blending, responsive BPM tempo control, 8D spatial audio effects, and dark-mode tactile ergonomics.'}</p>
        <div class="tag-row">
          <span class="tech-tag">com.mixdj.studio</span>
          <span class="tech-tag">8D Audio FX</span>
          <span class="tech-tag">BPM Engine</span>
          <span class="tech-tag">Equalizer UI</span>
        </div>
        <div><a class="btn btn-primary" href="https://apkpure.com/mix-dj-studio/com.mixdj.studio" target="_blank" rel="noopener noreferrer">${dict.btn_download}</a></div>
      `;
    } else {
      kicker.textContent = 'PACKAGE · com.mixogra.app';
      title.textContent = 'Mix Ogra';
      body.innerHTML = `
        <p>${lang === 'ar'
          ? 'تطبيق Mix Ogra لحساب الأجرة والباقي بسرعة ودقة في المواصلات اليومية، بواجهة عربية وإنجليزية نظيفة وأداء فوري بدون تعقيد.'
          : 'Mix Ogra is a lightweight Egyptian transit fare and change utility designed for instant multi-passenger calculation with zero-clutter mobile ergonomics.'}</p>
        <div class="tag-row">
          <span class="tech-tag">com.mixogra.app</span>
          <span class="tech-tag">Instant Math UI</span>
          <span class="tech-tag">Offline Ready</span>
        </div>
        <div><a class="btn btn-accent" href="https://apkpure.com/mix-ogra/com.mixogra.app" target="_blank" rel="noopener noreferrer">${dict.btn_download}</a></div>
      `;
    }

    modal.hidden = false;
    modal.classList.add('open');
  };
}

function closeModal(modal) {
  if (modal) {
    modal.classList.remove('open');
    setTimeout(() => { modal.hidden = true; }, 300);
  }
}

/* ---- Lightbox ---- */
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCaption = document.getElementById('lbCaption');
  const lbCounter = document.getElementById('lbCounter');

  const storyImages = [
    { src: '', captionEn: 'Late-Night Engineering · Purple Rig', captionAr: 'برمجة ليلية · منصة التطوير' },
    { src: '', captionEn: 'Monochrome Studio Portrait', captionAr: 'بورتريه استوديو أحادي اللون' },
    { src: '', captionEn: 'Terminal & Architecture Session', captionAr: 'جلسة تطوير الأنظمة والواجهات' },
    { src: '', captionEn: 'Alexandria Night Café', captionAr: 'أمسية في الإسكندرية' },
    { src: '', captionEn: 'Coffee & Product Design', captionAr: 'تصميم المنتجات والواجهات' },
    { src: '', captionEn: 'Alexandria Sea Horizon', captionAr: 'أفق بحر الإسكندرية' }
  ];

  let currentIndex = 0;

  function openLightboxLocal(index = 0) {
    currentIndex = (index + storyImages.length) % storyImages.length;
    const item = storyImages[currentIndex];

    lbImg.src = generateArtDataUri(item.captionEn, item.captionEn);
    lbCaption.textContent = currentLangState === 'ar' ? item.captionAr : item.captionEn;
    lbCounter.textContent = `${currentIndex + 1} / ${storyImages.length}`;

    lightbox.hidden = false;
    lightbox.classList.add('open');
  }

  function generateArtDataUri(title, subtitle) {
    const c = document.createElement('canvas');
    c.width = 640; c.height = 800;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 640, 800);
    grd.addColorStop(0, '#07070c');
    grd.addColorStop(0.55, '#1e103b');
    grd.addColorStop(1, '#091f2c');
    g.fillStyle = grd;
    g.fillRect(0, 0, 640, 800);

    g.strokeStyle = 'rgba(255,255,255,0.12)';
    g.lineWidth = 1.5;
    for (let r = 80; r <= 360; r += 55) {
      g.beginPath(); g.arc(320, 340, r, 0, Math.PI * 2); g.stroke();
    }
    for (let a = 0; a < 12; a++) {
      const ang = (a / 12) * Math.PI * 2;
      g.beginPath(); g.moveTo(320, 340); g.lineTo(320 + Math.cos(ang) * 380, 340 + Math.sin(ang) * 380); g.stroke();
    }
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.font = '800 118px "Syne", sans-serif';
    g.textAlign = 'center';
    g.fillText('MIX', 320, 365);
    g.fillStyle = 'rgba(0,229,255,0.95)';
    g.font = '600 24px monospace';
    g.fillText(subtitle, 320, 425);
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.font = '500 20px "Space Grotesk", sans-serif';
    g.fillText(title, 320, 725);
    return c.toDataURL('image/jpeg', 0.88);
  }

  document.getElementById('openLightboxBtn')?.addEventListener('click', () => openLightboxLocal(currentIndex));
  document.getElementById('heroPortrait')?.addEventListener('click', () => openLightboxLocal(currentIndex));

  document.getElementById('lbPrev')?.addEventListener('click', () => openLightboxLocal(currentIndex - 1));
  document.getElementById('lbNext')?.addEventListener('click', () => openLightboxLocal(currentIndex + 1));
  document.getElementById('lbClose')?.addEventListener('click', () => {
    lightbox.classList.remove('open');
    setTimeout(() => { lightbox.hidden = true; }, 300);
  });

  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      lightbox.classList.remove('open');
      setTimeout(() => { lightbox.hidden = true; }, 300);
    }
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('open')) {
      if (e.key === 'ArrowRight') openLightboxLocal(currentIndex + 1);
      if (e.key === 'ArrowLeft') openLightboxLocal(currentIndex - 1);
      if (e.key === 'Escape') {
        lightbox.classList.remove('open');
        setTimeout(() => { lightbox.hidden = true; }, 300);
      }
    }
  });
}

/* ---- Clock ---- */
function initClock() {
  updateAlexClock();
  setInterval(updateAlexClock, 1000);
}

function updateAlexClock() {
  const now = new Date();
  const timeStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Cairo',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  }).format(now);
  const topStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Cairo',
    hour: '2-digit', minute: '2-digit', hour12: false
  }).format(now);
  const dateStr = new Intl.DateTimeFormat(currentLangState === 'ar' ? 'ar-EG' : 'en-US', {
    timeZone: 'Africa/Cairo',
    weekday: 'long', month: 'short', day: 'numeric', year: 'numeric'
  }).format(now);

  const alexClock = document.getElementById('alexClock');
  const topClock = document.getElementById('topClock');
  const alexDate = document.getElementById('alexDate');

  if (alexClock) alexClock.textContent = timeStr;
  if (topClock) topClock.textContent = topStr + ' EET';
  if (alexDate) alexDate.textContent = dateStr + ' · Alexandria';
}

/* ---- Stats Counter ---- */
function initStatsCounter() {
  const statWeb = document.getElementById('statWeb');
  const statMobile = document.getElementById('statMobile');
  const statProjects = document.getElementById('statProjects');
  const statApps = document.getElementById('statApps');
  const statYears = document.getElementById('statYears');
  const statStack = document.getElementById('statStack');

  // Animate on reveal
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(statWeb, 12);
        animateCount(statMobile, 2);
        animateCount(statProjects, 4);
        animateCount(statApps, 2);
        animateCount(statYears, 3);
        animateCount(statStack, 12);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  const clockCard = document.getElementById('clockCard');
  if (clockCard) observer.observe(clockCard);
}

function animateCount(element, target) {
  if (!element) return;
  const duration = 1200;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(target * eased);
    element.textContent = current + (target > 10 ? '+' : '+');
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* ---- Skills ---- */
function initSkills() {
  renderSkills();

  // Filter tabs
  const tabs = document.getElementById('skillTabs');
  tabs?.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;

    tabs.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderSkills(btn.dataset.filter);
  });
}

function renderSkills(filter = 'all') {
  const wrap = document.getElementById('skillsWrap');
  if (!wrap) return;

  wrap.innerHTML = SKILLS
    .filter(s => filter === 'all' || s.cat === filter)
    .map(s => `<span class="skill-pill"><span class="skill-dot"></span><span>${s.name}</span></span>`)
    .join('');
}

/* ---- DJ Studio ---- */
function initDJStudio() {
  djStudio = new DJStudio('djCanvas', 'eqContainer');
}

/* ---- Ogra Calculator ---- */
function initOgra() {
  ograCalc = new OgraCalculator();
}

/* ---- Page Load Animation ---- */
function initPageLoadAnimation() {
  document.body.classList.add('page-load');

  // Stagger hero elements
  const heroElements = [
    document.querySelector('.hero-badge'),
    ...document.querySelectorAll('.kinetic-word'),
    document.querySelector('.hero-alias'),
    document.querySelector('.hero-role'),
    document.querySelector('.hero-bio'),
    document.querySelector('.hero-cta'),
    document.querySelector('.terminal-strip'),
    document.querySelector('.visual-meta'),
    document.querySelector('.scroll-indicator')
  ].filter(Boolean);

  heroElements.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.7s var(--ease-smooth), transform 0.7s var(--ease-smooth)';
    el.style.transitionDelay = `${i * 80}ms`;
  });

  // Trigger on preloader done
  const preloader = document.getElementById('preloader');
  const checkPreloader = setInterval(() => {
    if (preloader && preloader.classList.contains('done')) {
      clearInterval(checkPreloader);
      heroElements.forEach(el => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      });
    }
  }, 50);
}

/* ---- Toast ---- */
export function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.hidden = false;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => { toast.hidden = true; }, 300);
  }, 2500);
}

// Start initialization
init();