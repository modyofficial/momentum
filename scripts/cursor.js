/* ==========================================================================
   CURSOR — Physics-based Custom Cursor with Magnetic Attraction
   Desktop only, respects prefers-reduced-motion
   ========================================================================== */

const CURSOR_SELECTORS = [
  'a', 'button', 'input', 'textarea', 'select',
  '[role="button"]', '.tab-btn', '.skill-pill', '.fx-pad',
  '.glass-card', '.dock-item', '.social-link',
  '.cmd-item', '.website-card', '.app-card'
].join(', ');

class PhysicsCursor {
  constructor() {
    this.dot = document.querySelector('.cursor-dot');
    this.ring = document.querySelector('.cursor-ring');
    this.cursorEl = document.getElementById('cursor');

    this.pos = { x: -100, y: -100 };
    this.target = { x: -100, y: -100 };
    this.magnetic = { x: 0, y: 0 };
    this.isActive = false;
    this.isVisible = false;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    this.init();
  }

  init() {
    if (!this.finePointer || this.reducedMotion) {
      this.disable();
      return;
    }

    this.bindEvents();
    this.animate();
  }

  bindEvents() {
    document.addEventListener('pointermove', (e) => this.onPointerMove(e), { passive: true });
    document.addEventListener('pointerleave', () => this.onPointerLeave(), { passive: true });

    // Magnetic attraction to interactive elements
    document.addEventListener('pointermove', (e) => this.checkMagnetic(e), { passive: true });

    // Click feedback
    document.addEventListener('pointerdown', () => this.onClick());
    document.addEventListener('pointerup', () => this.onRelease());
  }

  onPointerMove(e) {
    this.target.x = e.clientX;
    this.target.y = e.clientY;

    // Check if over interactive element
    const target = e.target.closest(CURSOR_SELECTORS);
    this.setActive(!!target);
  }

  onPointerLeave() {
    this.target.x = -100;
    this.target.y = -100;
    this.setActive(false);
  }

  checkMagnetic(e) {
    const interactive = e.target.closest(CURSOR_SELECTORS);
    if (!interactive) {
      this.magnetic = { x: 0, y: 0 };
      return;
    }

    const rect = interactive.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distX = centerX - e.clientX;
    const distY = centerY - e.clientY;
    const distance = Math.hypot(distX, distY);
    const maxDist = Math.max(rect.width, rect.height) * 0.8;

    if (distance < maxDist) {
      const force = (1 - distance / maxDist) * 0.3;
      this.magnetic.x = -distX * force;
      this.magnetic.y = -distY * force;
    } else {
      this.magnetic = { x: 0, y: 0 };
    }
  }

  setActive(active) {
    if (this.isActive !== active) {
      this.isActive = active;
      this.cursorEl.classList.toggle('active', active);
    }
  }

  onClick() {
    this.dot.style.transform = 'translate(-50%, -50%) scale(0.9)';
    this.ring.style.transform = 'translate(-50%, -50%) scale(0.8)';
  }

  onRelease() {
    this.dot.style.transform = 'translate(-50%, -50%) scale(1)';
    this.ring.style.transform = 'translate(-50%, -50%) scale(1)';
  }

  animate() {
    if (!this.finePointer) return;

    const lerp = 0.2;
    this.pos.x += (this.target.x + this.magnetic.x - this.pos.x) * lerp;
    this.pos.y += (this.target.y + this.magnetic.y - this.pos.y) * lerp;

    if (this.target.x > 0) {
      if (!this.isVisible) {
        this.cursorEl.style.opacity = '1';
        this.isVisible = true;
      }
      this.dot.style.left = this.pos.x + 'px';
      this.dot.style.top = this.pos.y + 'px';
      this.ring.style.left = this.pos.x + 'px';
      this.ring.style.top = this.pos.y + 'px';
    } else if (this.isVisible) {
      this.cursorEl.style.opacity = '0';
      this.isVisible = false;
    }

    requestAnimationFrame(() => this.animate());
  }

  disable() {
    if (this.cursorEl) this.cursorEl.style.display = 'none';
    document.body.style.cursor = '';
  }
}

export function initCursor() {
  return new PhysicsCursor();
}