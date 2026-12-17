/* ==========================================================================
   OGRA CALCULATOR — Physics-based Input, Spring Animation
   Egyptian transit fare & change calculator
   ========================================================================== */

export class OgraCalculator {
  constructor() {
    this.seatsInput = document.getElementById('ograSeats');
    this.fareInput = document.getElementById('ograFare');
    this.paidInput = document.getElementById('ograPaid');
    this.totalEl = document.getElementById('ograTotal');
    this.changeEl = document.getElementById('ograChange');

    this.bindEvents();
    this.calculate();
  }

  bindEvents() {
    [this.seatsInput, this.fareInput, this.paidInput].forEach(input => {
      if (input) {
        input.addEventListener('input', () => this.animateCalculate());
        // Spring-like number input
        input.addEventListener('focus', () => input.parentElement.classList.add('focused'));
        input.addEventListener('blur', () => input.parentElement.classList.remove('focused'));
      }
    });

    // Wheel support for number inputs
    [this.seatsInput, this.fareInput, this.paidInput].forEach(input => {
      if (input) {
        input.addEventListener('wheel', (e) => {
          if (!input.matches(':focus')) return;
          e.preventDefault();
          const step = parseFloat(input.step) || 1;
          const delta = e.deltaY > 0 ? -step : step;
          input.value = Math.max(parseFloat(input.min) || 0, (parseFloat(input.value) || 0) + delta);
          this.animateCalculate();
        }, { passive: false });
      }
    });
  }

  calculate() {
    const seats = Math.max(1, parseInt(this.seatsInput?.value) || 1);
    const fare = Math.max(0, parseFloat(this.fareInput?.value) || 0);
    const paid = Math.max(0, parseFloat(this.paidInput?.value) || 0);

    const total = seats * fare;
    const change = paid - total;

    this.updateValue(this.totalEl, total, ' EGP');
    this.updateValue(this.changeEl, change, ' EGP', change < 0 ? '#f87171' : 'var(--emerald)');
  }

  animateCalculate() {
    this.calculate();
    // Add pulse animation
    [this.totalEl, this.changeEl].forEach(el => {
      if (el) {
        el.style.animation = 'none';
        el.offsetHeight; // Force reflow
        el.style.animation = 'countUp 0.4s var(--ease-spring)';
      }
    });
  }

  updateValue(element, value, suffix, color) {
    if (!element) return;
    element.textContent = value.toFixed(value % 1 === 0 ? 0 : 1) + suffix;
    if (color) element.style.color = color;
  }
}