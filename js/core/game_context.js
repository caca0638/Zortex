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
 *   window.ZortexContext.set('screenShake', 8);
 * ============================================================================
 */
(function () {
  'use strict';

  const registry = new Map();
  // name -> Set<moduleName>; modul bu bagimliligi okumayi bekliyor.
  const expectations = new Map();
  // Uyarinin her bagimlilik icin yalnizca bir kez basilmasini saglar.
  const warned = new Set();

  function warnMissing(name, modules) {
    if (warned.has(name)) return;
    warned.add(name);
    console.warn(`[ZortexContext] eksik bagimlilik: "${name}" (kullanan: ${modules.join(', ')})`);
  }

  const ctx = {
    /** Test veya bootstrap sirasinda bagimlilik saglayicisi kaydeder. */
    register(name, getter) {
      if (typeof name !== 'string' || !name) throw new Error('[ZortexContext] gecersiz isim');
      if (typeof getter !== 'function') throw new Error('[ZortexContext] getter fonksiyon olmali');
      registry.set(name, getter);
      return ctx;
    },

    /**
     * Bir modulun okumayi bekledigi bagimliligi bildirir. Bagimlilik eksik
     * oldugunda get() sessizce undefined dondurmek yerine bir kez uyarir.
     * @param {string} name
     * @param {string} [moduleName]
     */
    expect(name, moduleName = 'bilinmeyen') {
      if (!expectations.has(name)) expectations.set(name, new Set());
      expectations.get(name).add(moduleName);
      return ctx;
    },

    /** Kayitli getter varsa onu, yoksa window uzerindeki degeri dondurur. */
    get(name, fallback = undefined) {
      const value = registry.has(name) ? registry.get(name)() : window[name];
      if (typeof value === 'undefined') {
        if (expectations.has(name)) warnMissing(name, [...expectations.get(name)]);
        return fallback;
      }
      return value;
    },

    /** Window uzerindeki bir degeri (screenShake gibi accessor dahil) yazar. */
    set(name, value) {
      window[name] = value;
      return ctx;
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

    /** Bildirilen ama henuz bulunmayan bagimliliklari dondurur (teshis icin). */
    missing() {
      const result = [];
      for (const name of expectations.keys()) {
        if (!ctx.has(name)) result.push(name);
      }
      return result;
    },

    /** Yalnizca testlerde kullanilir. */
    reset() {
      registry.clear();
      expectations.clear();
      warned.clear();
    }
  };

  window.ZortexContext = ctx;
  if (typeof module !== 'undefined' && module.exports) module.exports = ctx;
})();
