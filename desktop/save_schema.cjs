'use strict';

/**
 * ZORTEX save semasi - Electron/Node tarafi.
 * Kurallar `save_schema.json` ve `js/core/save_schema.js` ile ayni olmalidir.
 */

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
    if (typeof data.savedAt !== 'number' || !Number.isFinite(data.savedAt)) return false;
  }

  for (const name of Object.keys(profiles)) {
    if (!isPlainObject(profiles[name])) return false;
  }

  return true;
}

module.exports = { SCHEMA_VERSION: 1, validate, isPlainObject };
