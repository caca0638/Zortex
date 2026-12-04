/**
 * ============================================================================
 * ZORTEX: CYBER SURVIVOR - GAME CONTEXT (BAGIMLILIK ERISIM KATMANI)
 * File: js/core/game_context.js
 *
 * Amac: modullerin global degiskenlere dogrudan erismesi yerine tek bir
 * kayitli erisim noktasi kullanmasi. Boylece birim testlerinde bagimliliklar
 * taklit edilebilir ve eksik bagimlilik sessizce undefined olmaz.
 *
 * Kullanim:
 *   const particles = window.ZortexContext.get('particles');
 *   const player = window.ZortexContext.require('player');
 * ============================================================================
 */
(function () {
  'use strict';

  const registry = new Map();

  const ctx = {
    /** Test veya bootstrap sirasinda bagimlilik saglayicisi kaydeder. */
    register(name, getter) {
      if (typeof name !== 'string' || !name) throw new Error('[ZortexContext] gecersiz isim');
      if (typeof getter !== 'function') throw new Error('[ZortexContext] getter fonksiyon olmali');
      registry.set(name, getter);
      return ctx;
    },

    /** Kayitli getter varsa onu, yoksa window uzerindeki degeri dondurur. */
    get(name, fallback = undefined) {
      if (registry.has(name)) return registry.get(name)();
      const value = window[name];
      return typeof value === 'undefined' ? fallback : value;
    },

    has(name) {
      return registry.has(name) || typeof window[name] !== 'undefined';
    },

    /** Bagimlilik yoksa sessizce devam etmek yerine hata verir. */
    require(name) {
      const value = ctx.get(name);
      if (typeof value === 'undefined' || value === null) {
        throw new Error(`[ZortexContext] eksik bagimlilik: ${name}`);
      }
      return value;
    },

    /** Yalnizca testlerde kullanilir. */
    reset() {
      registry.clear();
    }
  };

  window.ZortexContext = ctx;
  if (typeof module !== 'undefined' && module.exports) module.exports = ctx;
})();
