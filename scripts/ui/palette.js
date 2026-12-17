/* ==========================================================================
   COMMAND PALETTE — Ctrl+K 3D Command Interface
   Keyboard-driven navigation, search, actions
   ========================================================================== */

import { getDict, currentLang } from '../i18n.js';
import { toggleDjPlay, toggle8D, copyWaNumber, openLightbox } from '../main.js';

export class CommandPalette {
  constructor() {
    this.modal = document.getElementById('cmdModal');
    this.input = document.getElementById('cmdInput');
    this.list = document.getElementById('cmdList');
    this.isOpen = false;
    this.selectedIndex = 0;
    this.commands = [];

    this.bindEvents();
    this.buildCommands();
  }

  buildCommands() {
    const dict = getDict();

    this.commands = [
      { label: dict.nav_home, key: 'H', action: () => this.navigate('#hero') },
      { label: dict.nav_about, key: 'A', action: () => this.navigate('#about') },
      { label: dict.nav_web, key: 'W', action: () => this.navigate('#websites') },
      { label: dict.nav_apps, key: 'P', action: () => this.navigate('#apps') },
      { label: dict.nav_contact, key: 'C', action: () => this.navigate('#contact') },
      { label: currentLang === 'ar' ? 'تبديل اللغة (AR / EN)' : 'Toggle Language (AR / EN)', key: 'L', action: () => this.toggleLanguage() },
      { label: currentLang === 'ar' ? 'تشغيل / إيقاف Mix DJ Beat' : 'Toggle Mix DJ Studio Beat', key: 'D', action: () => { this.close(); toggleDjPlay(); } },
      { label: currentLang === 'ar' ? 'تفعيل / إيقاف صوت 8D' : 'Toggle 8D Spatial Audio', key: '8D', action: () => { this.close(); toggle8D(); } },
      { label: currentLang === 'ar' ? 'فتح معرض الصور بملء الشاشة' : 'Open Photo Story Lightbox', key: 'G', action: () => { this.close(); openLightbox(); } },
      { label: currentLang === 'ar' ? 'نسخ رقم واتساب 01027607988' : 'Copy WhatsApp Number (01027607988)', key: 'WA', action: () => { this.close(); copyWaNumber(); } },
      { label: 'Mix DJ Studio — APKPure', key: '↗', action: () => { this.close(); window.open('https://apkpure.com/mix-dj-studio/com.mixdj.studio', '_blank', 'noopener'); } },
      { label: 'Mix Ogra — APKPure', key: '↗', action: () => { this.close(); window.open('https://apkpure.com/mix-ogra/com.mixogra.app', '_blank', 'noopener'); } }
    ];
  }

  bindEvents() {
    this.input.addEventListener('input', () => this.filterCommands());
    this.input.addEventListener('keydown', (e) => this.onKeyDown(e));

    document.getElementById('cmdOpenBtn')?.addEventListener('click', () => this.open());
    document.getElementById('dockCmdBtn')?.addEventListener('click', () => this.open());

    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) this.close();
    });

    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        this.isOpen ? this.close() : this.open();
      } else if (e.key === 'Escape') {
        this.close();
      }
    });
  }

  open() {
    this.isOpen = true;
    this.selectedIndex = 0;
    this.input.value = '';
    this.filterCommands();
    this.modal.hidden = false;
    this.modal.classList.add('open');
    setTimeout(() => this.input.focus(), 20);
  }

  close() {
    this.isOpen = false;
    this.modal.classList.remove('open');
    this.modal.hidden = true;
    this.input.blur();
  }

  filterCommands() {
    const query = this.input.value.trim().toLowerCase();
    const filtered = this.commands.filter(cmd =>
      cmd.label.toLowerCase().includes(query) || cmd.key.toLowerCase().includes(query)
    );

    this.selectedIndex = 0;
    this.renderList(filtered);
  }

  renderList(commands) {
    this.list.innerHTML = '';
    commands.forEach((cmd, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cmd-item' + (i === this.selectedIndex ? ' selected' : '');
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', i === this.selectedIndex);
      btn.innerHTML = `<span>${cmd.label}</span><span class="cmd-key">${cmd.key}</span>`;
      btn.addEventListener('click', () => {
        this.close();
        cmd.action();
      });
      this.list.appendChild(btn);
    });
  }

  onKeyDown(e) {
    const items = this.list.querySelectorAll('.cmd-item');
    if (!items.length) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.selectedIndex = (this.selectedIndex + 1) % items.length;
      this.updateSelection(items);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.selectedIndex = (this.selectedIndex - 1 + items.length) % items.length;
      this.updateSelection(items);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (items[this.selectedIndex]) items[this.selectedIndex].click();
    }
  }

  updateSelection(items) {
    items.forEach((item, i) => {
      item.classList.toggle('selected', i === this.selectedIndex);
      item.setAttribute('aria-selected', i === this.selectedIndex);
    });
    // Scroll into view
    items[this.selectedIndex].scrollIntoView({ block: 'nearest' });
  }

  navigate(hash) {
    const section = document.querySelector(hash);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  }

  toggleLanguage() {
    // This will be implemented in main.js
    window.dispatchEvent(new CustomEvent('toggle-language'));
  }
}