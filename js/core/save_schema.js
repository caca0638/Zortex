/**
 * ============================================================================
 * ZORTEX: CYBER SURVIVOR - SAVE SCHEMA (TEK KAYNAK)
 * File: js/core/save_schema.js
 *
 * Kurallar `save_schema.json` ile ayni olmalidir. Ayni fixture seti
 * (tests/fixtures/save_cases.json) hem bu modul hem desktop/main.cjs hem
 * app.py tarafindan dogrulanir.
 * ============================================================================
 */
(function () {
  'use strict';

  function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function validate(data) {
    if (!isPlainObject(data)) return false;

    const profiles = data.profiles;
    if (!isPlainObject(profiles)) return false;

    if ('activeProfile' in data) {
      const ap = data.activeProfile;
      if (!(ap === null || typeof ap === 'string')) return false;
    }

    if ('savedAt' in data) {
      if (typeof data.savedAt !== 'number' || !isFinite(data.savedAt)) return false;
    }

    for (const name of Object.keys(profiles)) {
      if (!isPlainObject(profiles[name])) return false;
    }

    return true;
  }

  const api = {
    SCHEMA_VERSION: 1,
    validate,
    isPlainObject
  };

  window.ZortexSaveSchema = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
