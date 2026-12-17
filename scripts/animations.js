/* ==========================================================================
   ANIMATIONS HELPERS — WAAPI Spring Physics, Stagger, Reveal
   ========================================================================== */

const SPRING_PRESETS = {
  gentle: { stiffness: 120, damping: 18, mass: 1 },
  smooth: { stiffness: 180, damping: 22, mass: 1 },
  snappy: { stiffness: 280, damping: 26, mass: 1 },
  bouncy: { stiffness: 350, damping: 20, mass: 1 },
  ui: { stiffness: 200, damping: 24, mass: 1 },
};

const DEFAULT_SPRING = SPRING_PRESETS.smooth;

function spring(keyframes, options = {}) {
  const { duration, easing, ...springOpts } = options;
  const config = { ...DEFAULT_SPRING, ...springOpts };

  return new Animation(keyframes, {
    duration: 'auto',
    easing: (t) => {
      // Spring physics approximation for WAAPI
      const { stiffness, damping } = config;
      const omega = Math.sqrt(stiffness);
      const zeta = damping / (2 * Math.sqrt(stiffness));
      if (zeta < 1) {
        const omegaD = omega * Math.sqrt(1 - zeta * zeta);
        return 1 - Math.exp(-zeta * omega * t) * (Math.cos(omegaD * t) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(omegaD * t));
      }
      return 1 - Math.exp(-omega * t) * (1 + omega * t);
    },
    fill: 'both',
    ...options
  });
}

function stagger(elements, keyframes, options = {}) {
  const { staggerMs = 60, ...animOptions } = options;
  const animations = [];

  elements.forEach((el, i) => {
    const anim = el.animate(keyframes, {
      ...animOptions,
      delay: i * staggerMs,
      fill: 'both'
    });
    animations.push(anim);
  });

  return animations;
}

function fadeSlideUp(elements, options = {}) {
  return stagger(elements, [
    { opacity: 0, transform: 'translateY(24px)' },
    { opacity: 1, transform: 'translateY(0)' }
  ], { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', ...options });
}

function fadeIn(elements, options = {}) {
  return stagger(elements, [
    { opacity: 0 },
    { opacity: 1 }
  ], { duration: 500, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', ...options });
}

function slideInFromLeft(elements, options = {}) {
  return stagger(elements, [
    { opacity: 0, transform: 'translateX(-30px)' },
    { opacity: 1, transform: 'translateX(0)' }
  ], { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', ...options });
}

function scaleIn(elements, options = {}) {
  return stagger(elements, [
    { opacity: 0, transform: 'scale(0.95)' },
    { opacity: 1, transform: 'scale(1)' }
  ], { duration: 400, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', ...options });
}

function countUp(element, target, options = {}) {
  const { duration = 1200, decimals = 0, prefix = '', suffix = '' } = options;
  const start = 0;
  const startTime = performance.now();

  function tick(now) {
    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
    const current = start + (target - start) * eased;
    element.textContent = prefix + current.toFixed(decimals) + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

/* Intersection Observer Reveal */
function createRevealObserver(options = {}) {
  const {
    threshold = 0.12,
    rootMargin = '0px 0px -10% 0px',
    onReveal
  } = options;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        if (onReveal) onReveal(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold, rootMargin });

  return observer;
}

function observeElements(selector, options = {}) {
  const observer = createRevealObserver(options);
  document.querySelectorAll(selector).forEach(el => observer.observe(el));
  return observer;
}

/* Spring-based value interpolation for custom animations */
function springValue(from, to, config = {}) {
  const { stiffness = 180, damping = 22, mass = 1, precision = 0.01 } = config;
  let current = from;
  let velocity = 0;

  return function step(dt) {
    const force = -stiffness * (current - to);
    const dampingForce = -damping * velocity;
    const acceleration = (force + dampingForce) / mass;
    velocity += acceleration * dt;
    current += velocity * dt;

    if (Math.abs(current - to) < precision && Math.abs(velocity) < precision) {
      current = to;
      return { value: current, done: true };
    }
    return { value: current, done: false };
  };
}

/* Easing functions */
const Easing = {
  easeOutCubic: t => 1 - Math.pow(1 - t, 3),
  easeOutQuart: t => 1 - Math.pow(1 - t, 4),
  easeOutExpo: t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
  easeInOutCubic: t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  easeInOutQuart: t => t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2,
  spring: (t, stiffness = 180, damping = 22) => {
    const omega = Math.sqrt(stiffness);
    const zeta = damping / (2 * Math.sqrt(stiffness));
    if (zeta < 1) {
      const omegaD = omega * Math.sqrt(1 - zeta * zeta);
      return 1 - Math.exp(-zeta * omega * t) * (Math.cos(omegaD * t) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(omegaD * t));
    }
    return 1 - Math.exp(-omega * t) * (1 + omega * t);
  }
};

export {
  spring,
  stagger,
  fadeSlideUp,
  fadeIn,
  slideInFromLeft,
  scaleIn,
  countUp,
  createRevealObserver,
  observeElements,
  springValue,
  Easing,
  SPRING_PRESETS
};