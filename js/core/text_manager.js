/**
 * ============================================================================
 * ZORTEX: CYBER SURVIVOR - TEXT & DAMAGE NUMBER MANAGER
 * File: js/core/text_manager.js
 *
 * Havuzlanmis, Zero-GC hasar sayisi / bildirim metni yoneticisi.
 * `index.html` icinden cikarildi; bagimliliklar ZortexContext uzerinden okunur.
 * ============================================================================
 */
(function () {
  'use strict';

  const ctx = window.ZortexContext;
  if (ctx) {
    // pixiTextContainer Pixi kurulumundan sonra olusur; eksikligi normaldir,
    // add()/update() sirasinda tekrar denenir. Bu yuzden expect edilmez.
    ['hexToPixiColor'].forEach((n) =>
      ctx.expect(n, 'js/core/text_manager.js')
    );
  }

  const dep = (name, fallback) =>
    ctx ? ctx.get(name, fallback) : (typeof window[name] !== 'undefined' ? window[name] : fallback);

  class TextManager {
    constructor() {
      this.maxLimit = 40;
      this.pool = new Array(this.maxLimit);
      for (let i = 0; i < this.maxLimit; i++) {
        this.pool[i] = {
          text: '', x: 0, y: 0, color: '#00f3ff', size: 16, duration: 0, maxDuration: 1, vy: -1.8,
          sprite: null, isDamageNumber: false, damageVal: 0, isCrit: false
        };
      }
      this.activeCount = 0;
      this.initPixiSprites();
    }
    initPixiSprites() {
      const container = dep('pixiTextContainer');
      if (typeof PIXI === 'undefined' || !container) return;

      let useBitmapFont = false;
      if (typeof PIXI.BitmapFont !== 'undefined' && typeof PIXI.BitmapFont.install === 'function') {
        try {
          if (!PIXI.BitmapFont.hasFont?.('DamageBitmapFont')) {
            PIXI.BitmapFont.install({
              name: 'DamageBitmapFont',
              style: {
                fontFamily: "'Segoe UI', sans-serif",
                fontSize: 24,
                fontWeight: 'bold',
                fill: 0xffffff,
                stroke: { color: 0x000000, width: 3.5 }
              },
              chars: [['0', '9'], [' ', ' '], ['+', '+'], ['-', '-'], ['%', '%'], ['!', '!'], ['?', '?'], ['💥', '💥'], ['🛡', '🛡']]
            });
          }
          useBitmapFont = true;
        } catch (e) {
          useBitmapFont = false;
        }
      }

      for (let i = 0; i < this.maxLimit; i++) {
        if (!this.pool[i].sprite) {
          let sp = null;
          if (useBitmapFont && typeof PIXI.BitmapText === 'function') {
            try {
              sp = new PIXI.BitmapText({
                text: '',
                style: { fontFamily: 'DamageBitmapFont', fontSize: 20 }
              });
            } catch (e) { sp = null; }
          }
          if (!sp) {
            sp = new PIXI.Text({
              text: '',
              style: {
                fontFamily: "'Segoe UI', sans-serif",
                fontSize: 18,
                fill: 0xffffff,
                fontWeight: 'bold',
                align: 'center',
                stroke: { color: 0x000000, width: 3.5 }
              }
            });
          }
          sp.anchor.set(0.5);
          sp.visible = false;
          container.addChild(sp);
          this.pool[i].sprite = sp;
        } else if (this.pool[i].sprite.parent !== container) {
          container.addChild(this.pool[i].sprite);
        }
      }
    }
    get texts() {
      return this.pool.slice(0, this.activeCount);
    }
    add(text, x, y, color = '#00f3ff', size = 16, duration = 0.8) {
      if (!this.pool[0].sprite) this.initPixiSprites();

      // [FX] FAZ 5: Hasar Sayıları Birleştirme (Clumping / Rapid Hit Aggregation)
      const str = String(text);
      const rawNum = parseFloat(str.replace(/[^0-9.]/g, ''));
      const isPureDamage = !isNaN(rawNum) && rawNum > 0 && !str.includes('SEVİYE') && !str.includes('ESER') && !str.includes('CAN') && !str.includes('DEFLECT') && !str.includes('AKTİF');

      if (isPureDamage) {
        for (let i = 0; i < this.activeCount; i++) {
          const existing = this.pool[i];
          if (existing && existing.isDamageNumber && existing.duration > (existing.maxDuration * 0.70)) {
            const dx = existing.x - x;
            const dy = existing.y - y;
            if (dx * dx + dy * dy < 1024) { // 32px radius
              existing.damageVal = (existing.damageVal || 0) + rawNum;
              const isCrit = str.includes('💥') || existing.isCrit;
              existing.isCrit = isCrit;
              existing.text = Math.round(existing.damageVal).toString() + (isCrit ? ' 💥' : '');
              existing.duration = existing.maxDuration;
              existing.size = Math.min(26, existing.size + 1.2);
              if (existing.sprite) {
                existing.sprite.text = existing.text;
                existing.sprite.scale.set(existing.size / 18);
                existing.sprite.alpha = 1.0;
              }
              return;
            }
          }
        }
      }

      if (this.activeCount >= this.maxLimit) {
        this.activeCount--;
      }
      const t = this.pool[this.activeCount++];
      t.text = str;
      t.x = x;
      t.y = y;
      t.color = color;
      t.size = size;
      t.duration = duration;
      t.maxDuration = duration;
      t.vy = -1.8;
      t.isDamageNumber = isPureDamage;
      t.damageVal = isPureDamage ? rawNum : 0;
      t.isCrit = str.includes('💥');

      if (t.sprite) {
        t.sprite.text = str;
        t.sprite.x = x;
        t.sprite.y = y;
        t.sprite.scale.set(size / 18);
        const toColor = dep('hexToPixiColor');
        t.sprite.tint = typeof toColor === 'function' ? toColor(color) : 0xffffff;
        t.sprite.alpha = 1.0;
        t.sprite.visible = true;
      }
    }
    update(dt) {
      if (!this.pool[0].sprite) this.initPixiSprites();
      const dtNorm = dt * 60;
      for (let i = this.activeCount - 1; i >= 0; i--) {
        const t = this.pool[i];
        t.y += t.vy * dtNorm;
        t.duration -= dt;
        if (t.sprite) {
          t.sprite.y = t.y;
          t.sprite.alpha = Math.max(0, t.duration / t.maxDuration);
        }
        if (t.duration <= 0) {
          if (t.sprite) t.sprite.visible = false;
          this.activeCount--;
          const last = this.pool[this.activeCount];
          this.pool[this.activeCount] = t;
          this.pool[i] = last;
        }
      }
    }
    reset() {
      this.activeCount = 0;
      for (let i = 0; i < this.maxLimit; i++) {
        if (this.pool[i] && this.pool[i].sprite) {
          this.pool[i].sprite.visible = false;
        }
      }
    }
  }

  window.TextManager = TextManager;
})();
