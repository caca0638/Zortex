/**
 * ==============================================================================
 * ZORTEX: META PROGRESSION & RUN SETUP SYSTEM (v2.0)
 * ==============================================================================
 * 20 Minutes Till Dawn mimarisinden ilham alan Roguelite Sefer Hazırlığı:
 * - 10 Eşsiz Savaş Gemisi (Özgün roller, pasifler ve Hurda kilitleri)
 * - 13 Başlangıç Silahı (3 Ücretsiz + 10 Hurda ile açılan özel silah)
 * - 16 Nöral Yonga / Kuantum Matrisi (Rün Sistemi: Taarruz ve Savunma dalları)
 * - Kalıcı Hurda (Scrap) Ekonomisi ve Profil Senkronizasyonu
 * - 144Hz Zero-GC Uyumlu Stat Enjeksiyonu
 * ==============================================================================
 */

(function (window) {
  'use strict';

  // [CONTEXT] Bagimliliklar tek noktadan okunur (dogrudan global erisim yerine).
  const ctx = window.ZortexContext;
  if (ctx) {
    ['audio', 'meta', 'weaponManager', 'gameState', 'getActiveProfile', 'saveAllProfiles', 'saveMeta', 'startGame', 'selectedShipClass', 'ZortexSave', 'GamepadUI'].forEach(
      (n) => ctx.expect(n, 'js/gameplay/zortex_meta_progression.js')
    );
  }
  const dep = (name, fallback) =>
    ctx ? ctx.get(name, fallback) : (typeof window[name] !== 'undefined' ? window[name] : fallback);
  const depSet = (name, value) => {
    if (ctx) ctx.set(name, value);
    else window[name] = value;
    return value;
  };

  // ============================================================================
  // 1. GEMİ KATALOĞU (10 SAVAŞ GEMİSİ)
  // ============================================================================
  const SHIPS_CATALOG = {
    interceptor: {
      id: 'interceptor',
      name: 'INTERCEPTOR',
      role: 'Seri Avcı',
      cost: 0,
      unlockedByDefault: true,
      icon: '⚡',
      color: '#00f3ff',
      canopyColor: '#ff007f',
      hpMod: 0.85,
      shieldMod: 1.0,
      speedMod: 1.25,
      critMod: 0.15,
      passiveName: 'Siber Saptırma',
      passiveDesc: 'Dash atarken yakınındaki düşman mermilerini saptırır. Dash bekleme süresi %15 daha kısadır.',
      stats: { hp: 85, shield: 50, speed: 125, crit: 15 }
    },
    titan: {
      id: 'titan',
      name: 'TITAN DREADNOUGHT',
      role: 'Ağır Zırhlı Tank',
      cost: 350,
      unlockedByDefault: false,
      icon: '🛡️',
      color: '#ffb300',
      canopyColor: '#00f3ff',
      hpMod: 1.60,
      shieldMod: 1.50,
      speedMod: 0.85,
      critMod: 0.0,
      passiveName: 'Aegis Reaktif Şok',
      passiveDesc: 'Kalkan kırıldığında 220px yarıçapa ölümcül EMP şok dalgası yayar. Gelen tüm hasarları 2 puan azaltır.',
      stats: { hp: 160, shield: 100, speed: 85, crit: 5 }
    },
    spectre: {
      id: 'spectre',
      name: 'SPECTRE',
      role: 'Siber Suikastçı',
      cost: 600,
      unlockedByDefault: false,
      icon: '🔮',
      color: '#a855f7',
      canopyColor: '#22c55e',
      hpMod: 0.95,
      shieldMod: 0.90,
      speedMod: 1.15,
      critMod: 0.25,
      passiveName: 'Gölge Darbesi',
      passiveDesc: 'Dash attığında 1.2 saniye tam görünmezlik kazanır. Görünmezlikten çıkışta yapılan ilk vuruş %100 Kritik hasar vurur.',
      stats: { hp: 95, shield: 50, speed: 115, crit: 25 }
    },
    tesla_storm: {
      id: 'tesla_storm',
      name: 'TESLA STORM',
      role: 'Voltaj Fırtınası',
      cost: 900,
      unlockedByDefault: false,
      icon: '🌩️',
      color: '#38bdf8',
      canopyColor: '#ffffff',
      hpMod: 1.0,
      shieldMod: 1.10,
      speedMod: 1.05,
      critMod: 0.10,
      passiveName: 'Statik Boşalım Aurası',
      passiveDesc: 'Her 1.5 saniyede çevresindeki en yakın 3 düşmana otomatik zincirleme elektrik arkı atarak şok hasarı verir.',
      stats: { hp: 100, shield: 60, speed: 105, crit: 15 }
    },
    hive_carrier: {
      id: 'hive_carrier',
      name: 'HIVE CARRIER',
      role: 'Kovan Taşıyıcı',
      cost: 1200,
      unlockedByDefault: false,
      icon: '🛸',
      color: '#10b981',
      canopyColor: '#facc15',
      hpMod: 1.10,
      shieldMod: 1.15,
      speedMod: 0.95,
      critMod: 0.05,
      passiveName: 'Otonom Drone Filosu',
      passiveDesc: 'Sefere 2 adet otomatik ateş eden koruyucu drone ile başlar. Tüm drone ve çağırma hasarları +%30 artar.',
      stats: { hp: 110, shield: 65, speed: 95, crit: 10 }
    },
    cryo_warden: {
      id: 'cryo_warden',
      name: 'CRYO WARDEN',
      role: 'Kriyo Muhafızı',
      cost: 1500,
      unlockedByDefault: false,
      icon: '❄️',
      color: '#67e8f9',
      canopyColor: '#0284c7',
      hpMod: 1.15,
      shieldMod: 1.25,
      speedMod: 0.95,
      critMod: 0.10,
      passiveName: 'Mutlak Sıfır Parçalanması',
      passiveDesc: 'Tüm mermileri hedefleri %20 yavaşlatır. Donmuş hedefler yok edildiğinde çevreye 6 parçalı buz şarapneli saçar.',
      stats: { hp: 115, shield: 75, speed: 95, crit: 15 }
    },
    overclocker: {
      id: 'overclocker',
      name: 'OVERCLOCKER',
      role: 'Aşırı Yükleme',
      cost: 1800,
      unlockedByDefault: false,
      icon: '🔥',
      color: '#ef4444',
      canopyColor: '#f97316',
      hpMod: 0.75,
      shieldMod: 0.80,
      speedMod: 1.20,
      critMod: 0.20,
      passiveName: 'Aşırı Isınma Salvosu',
      passiveDesc: 'Atış hızı +%35 artar. Sürekli ateş ettikçe ısınma barı dolar; zirveye ulaştığında 3 sn sınırsız aşırı salvo sıkar.',
      stats: { hp: 75, shield: 40, speed: 120, crit: 20 }
    },
    pyromancer: {
      id: 'pyromancer',
      name: 'PYROMANCER',
      role: 'Alev Avcısı',
      cost: 2200,
      unlockedByDefault: false,
      icon: '💥',
      color: '#f97316',
      canopyColor: '#fde047',
      hpMod: 1.05,
      shieldMod: 1.0,
      speedMod: 1.10,
      critMod: 0.10,
      passiveName: 'Termal Cehennem İzi',
      passiveDesc: 'Gemi arkasında 2.5 saniye süren alev izi bırakır. Mermileri düşmanları tutuşturarak saniye başına yanma DoT hasarı verir.',
      stats: { hp: 105, shield: 55, speed: 110, crit: 15 }
    },
    scavenger: {
      id: 'scavenger',
      name: 'SCAVENGER',
      role: 'Hurdacı Avcı',
      cost: 2500,
      unlockedByDefault: false,
      icon: '🔩',
      color: '#eab308',
      canopyColor: '#ca8a04',
      hpMod: 1.0,
      shieldMod: 1.0,
      speedMod: 1.15,
      critMod: 0.05,
      passiveName: 'Hurda Girdabı & Manyetizma',
      passiveDesc: 'Hasarı %10 daha azdır ancak düşmanlardan ve dalgalardan 2X HURDA kazanır. Eşya çekim alanı +%45 daha geniştir.',
      stats: { hp: 100, shield: 50, speed: 115, crit: 10 }
    },
    singularity: {
      id: 'singularity',
      name: 'SINGULARITY',
      role: 'Kozmik Tekillik',
      cost: 4000,
      unlockedByDefault: false,
      icon: '🌌',
      color: '#9333ea',
      canopyColor: '#1e1b4b',
      hpMod: 1.10,
      shieldMod: 1.30,
      speedMod: 1.05,
      critMod: 0.20,
      passiveName: 'Kozmik Çekim Girdabı',
      passiveDesc: 'Kritik vuruşlar hedefin üzerinde 1.5 saniye süren mini karadelik açarak çevredeki tüm düşmanları merkeze vakumlar.',
      stats: { hp: 110, shield: 70, speed: 105, crit: 25 }
    }
  };

  // ============================================================================
  // 2. SİLAH KATALOĞU (13 SİLAH - 3 Ücretsiz + 10 Kilitli)
  // ============================================================================
  const WEAPONS_CATALOG = {
    blaster: {
      id: 'blaster',
      name: 'Pulse Blaster',
      category: 'starter',
      cost: 0,
      unlockedByDefault: true,
      icon: '⚡',
      color: '#00f3ff',
      desc: 'Klasik çift namlulu enerji topu. Güvenilir atış hızı, orta menzil ve dengeli hasar.',
      stats: { damage: 65, rate: 80, range: 75, aoe: 20 }
    },
    spread: {
      id: 'spread',
      name: 'Scattergun',
      category: 'starter',
      cost: 0,
      unlockedByDefault: true,
      icon: '💥',
      color: '#ff0055',
      desc: 'Geniş konik alana yayılan 5 parçalı saçma. Yakın mesafede ölümcül sürpriz hasarı.',
      stats: { damage: 85, rate: 45, range: 50, aoe: 60 }
    },
    plasma_beam: {
      id: 'plasma_beam',
      name: 'Plazma Küresi',
      category: 'starter',
      cost: 0,
      unlockedByDefault: true,
      icon: '🔥',
      color: '#ffaa00',
      desc: 'Çarptığı yerde patlayarak 85px yarıçapa yoğun termonükleer alan hasarı bırakan plazma küresi.',
      stats: { damage: 75, rate: 60, range: 70, aoe: 85 }
    },
    railgun: {
      id: 'railgun',
      name: 'Ağır Railgun',
      category: 'arsenal',
      cost: 300,
      unlockedByDefault: false,
      icon: '🚀',
      color: '#9d00ff',
      desc: 'Tüm engelleri ve düşman sıralarını delip geçen yüksek hızlı manyetik iyon ışını.',
      stats: { damage: 100, rate: 35, range: 100, aoe: 40 }
    },
    homing_missiles: {
      id: 'homing_missiles',
      name: 'Güdümlü Mikro Füzeler',
      category: 'arsenal',
      cost: 500,
      unlockedByDefault: false,
      icon: '🎯',
      color: '#38bdf8',
      desc: 'Spiral çizerek uçan ve menzildeki en tehlikeli hedeflere otomatik kilitlenen mikro füzeler.',
      stats: { damage: 70, rate: 55, range: 90, aoe: 50 }
    },
    tesla_coil: {
      id: 'tesla_coil',
      name: 'Tesla Şimşek Bobini',
      category: 'arsenal',
      cost: 750,
      unlockedByDefault: false,
      icon: '🌩️',
      color: '#60a5fa',
      desc: 'İlk hedefe vurduktan sonra yakındaki 3 düşmana zincirleme atlayan elektro-şok arkları.',
      stats: { damage: 60, rate: 70, range: 65, aoe: 75 }
    },
    orbit_blades: {
      id: 'orbit_blades',
      name: 'Yörünge Bıçakları',
      category: 'arsenal',
      cost: 900,
      unlockedByDefault: false,
      icon: '⚔️',
      color: '#00ffcc',
      desc: 'Gemi etrafında yüksek hızla dönerek yaklaşan her temaslı düşmanı biçen enerji testereleri.',
      stats: { damage: 75, rate: 90, range: 35, aoe: 70 }
    },
    gravity_cannon: {
      id: 'gravity_cannon',
      name: 'Kozmik Tekillik Topu',
      category: 'arsenal',
      cost: 1200,
      unlockedByDefault: false,
      icon: '🌌',
      color: '#c084fc',
      desc: 'Patladığı noktada düşmanları içine hapseden ve ezen 2 saniyelik yerçekimi girdabı açar.',
      stats: { damage: 85, rate: 40, range: 80, aoe: 95 }
    },
    mine_layer: {
      id: 'mine_layer',
      name: 'Siber Mayın Dağıtıcı',
      category: 'arsenal',
      cost: 1500,
      unlockedByDefault: false,
      icon: '💣',
      color: '#f43f5e',
      desc: 'Arkasında siber mayınlar bırakır; yaklaşan düşmanlar temas ettiğinde zincirleme infilak eder.',
      stats: { damage: 95, rate: 50, range: 45, aoe: 85 }
    },
    orbital_satellite: {
      id: 'orbital_satellite',
      name: 'Savunma Uydusu',
      category: 'arsenal',
      cost: 1800,
      unlockedByDefault: false,
      icon: '🛰️',
      color: '#34d399',
      desc: 'Gemiyi koruyan, düşman mermilerini yutan ve bağımsız plazma salvo ateşi açan ağır uydu.',
      stats: { damage: 65, rate: 65, range: 60, aoe: 50 }
    },
    hologram_prism: {
      id: 'hologram_prism',
      name: 'Holo-Lazer Prizması',
      category: 'arsenal',
      cost: 2200,
      unlockedByDefault: false,
      icon: '💎',
      color: '#2dd4bf',
      desc: 'Gemi önünde konumlanan prizma, sıktığınız tüm mermileri 3 farklı açıya kırarak çoğaltır.',
      stats: { damage: 80, rate: 60, range: 85, aoe: 65 }
    },
    shadow_clone: {
      id: 'shadow_clone',
      name: 'Gölge Savaşçı Klonu',
      category: 'arsenal',
      cost: 2500,
      unlockedByDefault: false,
      icon: '👥',
      color: '#e879f9',
      desc: 'Geminizin hareketlerini takip eden ve sizinle aynı anda aynı hedefe ateş açan kuantum klon.',
      stats: { damage: 90, rate: 75, range: 80, aoe: 55 }
    },
    gatling_vulcan: {
      id: 'gatling_vulcan',
      name: 'Döner Namlulu Gatling',
      category: 'arsenal',
      cost: 3000,
      unlockedByDefault: false,
      icon: '🌪️',
      color: '#fbbf24',
      desc: 'Ateş ettikçe dakikada 900 mermiye kadar hızlanan, durdurulamaz kinetik kurşun yağmuru.',
      stats: { damage: 95, rate: 100, range: 75, aoe: 30 }
    }
  };

  // ============================================================================
  // 3. NÖRAL YONGA MATRİSİ (RÜN SİSTEMİ - 2 Dal x 4 Kademe = 16 Yonga)
  // ============================================================================
  const CHIPS_CATALOG = {
    // --- TAARRUZ DALI (Kırmızı / Saldırı) ---
    off_t1_speed: {
      id: 'off_t1_speed',
      branch: 'offense',
      tier: 1,
      name: 'Akım Hızlandırıcı',
      code: 'OFF-01',
      cost: 150,
      color: '#fb7185',
      summary: '+%12 Mermi Hızı, +%6 Silah Hasarı',
      desc: '+%12 Mermi Hızı ve +%6 Temel Silah Hasarı.',
      apply: (p) => { p.bulletSpeedMultiplier = (p.bulletSpeedMultiplier || 1.0) * 1.12; p.damageMultiplier = (p.damageMultiplier || 1.0) * 1.06; }
    },
    off_t1_rate: {
      id: 'off_t1_rate',
      branch: 'offense',
      tier: 1,
      name: 'Siber Tetikleyici',
      code: 'OFF-02',
      cost: 150,
      color: '#fb7185',
      summary: '+%10 Atış Hızı',
      desc: '+%10 Genel Atış Hızı.',
      apply: (p) => { p.fireRateMultiplier = (p.fireRateMultiplier || 1.0) * 0.90; }
    },
    off_t2_crit: {
      id: 'off_t2_crit',
      branch: 'offense',
      tier: 2,
      name: 'Kritik Odaklayıcı',
      code: 'OFF-03',
      cost: 300,
      color: '#f43f5e',
      summary: '+%12 Kritik Şans, +%25 Kritik Hasar',
      desc: '+%12 Kritik Vuruş Şansı ve +%25 Kritik Hasar Çarpanı.',
      apply: (p) => { p.critChance = (p.critChance || 0.05) + 0.12; p.critDamage = (p.critDamage || 1.5) + 0.25; }
    },
    off_t2_pierce: {
      id: 'off_t2_pierce',
      branch: 'offense',
      tier: 2,
      name: 'Zırh Delici Çekirdek',
      code: 'OFF-04',
      cost: 300,
      color: '#f43f5e',
      summary: '+1 Mermi Delme & Zırh Parçalama',
      desc: '+1 Mermi Delip Geçme (Pierce) ve zırhlı düşmanlara +%15 Hasar.',
      apply: (p) => { p.pierceCount = (p.pierceCount || 0) + 1; p.armorShred = true; }
    },
    off_t3_elem: {
      id: 'off_t3_elem',
      branch: 'offense',
      tier: 3,
      name: 'Elementel Rezonans',
      code: 'OFF-05',
      cost: 600,
      color: '#fda4af',
      summary: '+%35 Elementel Hasar/Süre',
      desc: 'Alev, Buz ve Şok durum efektlerinin süresi ve hasarı +%35 artar.',
      apply: (p) => { p.elementalBonus = 1.35; }
    },
    off_t3_momentum: {
      id: 'off_t3_momentum',
      branch: 'offense',
      tier: 3,
      name: 'Momentum Reaktörü',
      code: 'OFF-06',
      cost: 600,
      color: '#fda4af',
      summary: '+%20\'ye Varan Hız-Hasar Bonusu',
      desc: 'Gemi hareket halindeyken hızına oranla +%20\'ye varan Hasar Bonusu.',
      apply: (p) => { p.hasMomentumBuff = true; }
    },
    off_t4_execute: {
      id: 'off_t4_execute',
      branch: 'offense',
      tier: 4,
      name: 'İnfazcı Matrisi',
      code: 'OFF-07',
      cost: 1200,
      color: '#fca5a5',
      summary: 'Düşük Can (<%30) 2X İnfaz Hasarı',
      desc: 'Canı %30\'un altına inmiş tüm düşmanlara 2X HASAR verir.',
      apply: (p) => { p.hasExecuteBonus = true; }
    },
    off_t4_overvolt: {
      id: 'off_t4_overvolt',
      branch: 'offense',
      tier: 4,
      name: 'Aşırı Voltaj İğnesi',
      code: 'OFF-08',
      cost: 1200,
      color: '#fca5a5',
      summary: 'Kritik Vuruşlarda Alan Şoku',
      desc: 'Kritik vuruşlar hedefin etrafındaki 90px alana şok patlaması saçar.',
      apply: (p) => { p.hasCritOvervolt = true; }
    },

    // --- SAVUNMA & SİSTEM DALI (Mavi / Savunma & Fayda) ---
    def_t1_shield: {
      id: 'def_t1_shield',
      branch: 'defense',
      tier: 1,
      name: 'Nano Kompozit Zırh',
      code: 'DEF-01',
      cost: 150,
      color: '#38bdf8',
      summary: '+20 Kalkan, -1 Hasar Direnci',
      desc: '+20 Maksimum Kalkan ve alınan tüm hasarları 1 puan azaltır.',
      apply: (p) => { p.maxShield = (p.maxShield || 50) + 20; p.shield = p.maxShield; p.flatDamageReduction = (p.flatDamageReduction || 0) + 1; }
    },
    def_t1_vitality: {
      id: 'def_t1_vitality',
      branch: 'defense',
      tier: 1,
      name: 'Biyo-Hücresel Doku',
      code: 'DEF-02',
      cost: 150,
      color: '#38bdf8',
      summary: '+25 Can Kapasitesi',
      desc: '+25 Maksimum Can Kapasitesi.',
      apply: (p) => { p.maxHealth = (p.maxHealth || 100) + 25; p.health = Math.min(p.maxHealth, p.health + 25); }
    },
    def_t2_dash: {
      id: 'def_t2_dash',
      branch: 'defense',
      tier: 2,
      name: 'İtici Soğutucu',
      code: 'DEF-03',
      cost: 300,
      color: '#67e8f9',
      summary: '-%20 Dash Bekleme Süresi',
      desc: 'Dash (Siber Kaçış) bekleme süresi %20 daha hızlı dolar.',
      apply: (p) => { p.dashCooldownMultiplier = (p.dashCooldownMultiplier || 1.0) * 0.80; }
    },
    def_t2_reflex: {
      id: 'def_t2_reflex',
      branch: 'defense',
      tier: 2,
      name: 'Acil Durum İticisi',
      code: 'DEF-04',
      cost: 300,
      color: '#67e8f9',
      summary: 'Darbe Alınca +%50 Hız Patlaması',
      desc: 'Hasar alındığında 1.5 saniye boyunca +%50 Hareket Hızı artışı kazanılır.',
      apply: (p) => { p.hasEmergencyThruster = true; }
    },
    def_t3_magnet: {
      id: 'def_t3_magnet',
      branch: 'defense',
      tier: 3,
      name: 'Kuantum Manyetik Halka',
      code: 'DEF-05',
      cost: 600,
      color: '#7dd3fc',
      summary: '+%45 Manyetik Çekim Menzili',
      desc: 'Hurda ve XP kristalleri çekim yarıçapı +%45 daha genişler.',
      apply: (p) => { p.pickupRadiusMultiplier = (p.pickupRadiusMultiplier || 1.0) * 1.45; }
    },
    def_t3_recycler: {
      id: 'def_t3_recycler',
      branch: 'defense',
      tier: 3,
      name: 'Geri Dönüşüm İşlemcisi',
      code: 'DEF-06',
      cost: 600,
      color: '#7dd3fc',
      summary: '+%25 Dalga Sonu Hurda Bonusu',
      desc: 'Her dalga başarıyla tamamlandığında +%25 Ekstra Hurda bonusu kazandırır.',
      apply: (p) => { p.waveBonusScrapMultiplier = (p.waveBonusScrapMultiplier || 1.0) * 1.25; }
    },
    def_t4_lifevest: {
      id: 'def_t4_lifevest',
      branch: 'defense',
      tier: 4,
      name: 'Kuantum Can Yeleği',
      code: 'DEF-07',
      cost: 1200,
      color: '#93c5fd',
      summary: 'Ölümcül Darbede Can Kurtarma (1 Hak)',
      desc: 'Ölümcül darbe alındığında ölmek yerine 2.5 sn hasar almazlık ve %25 Can yeniler (Koşu başına 1 hak).',
      apply: (p) => { p.hasQuantumLifevest = true; p.lifevestUsed = false; }
    },
    def_t4_aegis: {
      id: 'def_t4_aegis',
      branch: 'defense',
      tier: 4,
      name: 'Aegis EMP Boşalımı',
      code: 'DEF-08',
      cost: 1200,
      color: '#93c5fd',
      summary: 'Kalkan Kırılınca EMP Şok Dalgası',
      desc: 'Kalkan kırıldığı anda ekrandaki tüm düşman mermilerini anında siler ve düşmanları 1.5 sn sersemletir.',
      apply: (p) => { p.hasAegisEmp = true; }
    }
  };

  // ============================================================================
  // 4. VERİ YÖNETİMİ & KALICILIK (LOCAL STORAGE SENKRONİZASYONU)
  // ============================================================================
  const STORAGE_KEY = 'zortex_meta_progression_v2';

  function getDefaultProgressionData() {
    return {
      unlockedShips: ['interceptor'],
      selectedShip: 'interceptor',
      unlockedWeapons: ['blaster', 'spread', 'plasma_beam'],
      selectedWeapon: 'blaster',
      unlockedChips: [],
      equippedChips: {
        offense: { 1: null, 2: null, 3: null, 4: null },
        defense: { 1: null, 2: null, 3: null, 4: null }
      }
    };
  }

  /**
   * [P1-9] Loadout'un tek otoritesi: zortex_profiles[aktif].loadout
   * Eski zortex_meta_progression_v2 yalnızca migrasyon/fallback olarak okunur.
   */
  function readProfileLoadout() {
    try {
      const activeName = localStorage.getItem('zortex_active_profile');
      const profiles = JSON.parse(localStorage.getItem('zortex_profiles') || 'null');
      const prof = activeName && profiles ? profiles[activeName] : null;
      if (prof && prof.loadout && typeof prof.loadout === 'object') {
        return prof.loadout;
      }
    } catch (e) {}
    return null;
  }

  function loadProgression() {
    let data = readProfileLoadout();
    if (!data || typeof data !== 'object') {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) data = JSON.parse(raw);
      } catch (e) {
        data = null;
      }
    }

    if (!data || typeof data !== 'object') {
      data = getDefaultProgressionData();
    }

    // Default güvenceleri
    if (!Array.isArray(data.unlockedShips) || !data.unlockedShips.includes('interceptor')) {
      data.unlockedShips = ['interceptor'];
    }
    if (!SHIPS_CATALOG[data.selectedShip] || !data.unlockedShips.includes(data.selectedShip)) {
      data.selectedShip = 'interceptor';
    }

    if (!Array.isArray(data.unlockedWeapons)) {
      data.unlockedWeapons = ['blaster', 'spread', 'plasma_beam'];
    }
    // İlk 3 silah her zaman açık olmalı
    ['blaster', 'spread', 'plasma_beam'].forEach(w => {
      if (!data.unlockedWeapons.includes(w)) data.unlockedWeapons.push(w);
    });

    if (!WEAPONS_CATALOG[data.selectedWeapon] || !data.unlockedWeapons.includes(data.selectedWeapon)) {
      data.selectedWeapon = 'blaster';
    }

    if (!Array.isArray(data.unlockedChips)) {
      data.unlockedChips = [];
    }
    if (!data.equippedChips || typeof data.equippedChips !== 'object') {
      data.equippedChips = {
        offense: { 1: null, 2: null, 3: null, 4: null },
        defense: { 1: null, 2: null, 3: null, 4: null }
      };
    }
    return data;
  }

  function saveProgression(data) {
    // Öncelik: profil mağazası (tek otorite). Yoksa eski anahtara yaz (fallback).
    let savedToProfile = false;
    if (dep('ZortexSave') && typeof dep('ZortexSave').saveLoadout === 'function') {
      try {
        dep('ZortexSave').saveLoadout(data);
        savedToProfile = true;
      } catch (e) {
        console.warn('[ZortexMetaProgression] Profile loadout save failed:', e);
      }
    }
    if (!savedToProfile) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (e) {
        console.warn('[ZortexMetaProgression] Save failed:', e);
      }
    }
  }

  let state = loadProgression();

  // [P1-9] Aktif profildeki Hurda miktarına tek otorite (ZortexSave / zortex_profiles) üzerinden erişim
  function getScrap() {
    if (dep('ZortexSave') && typeof dep('ZortexSave').getScrap === 'function') {
      return dep('ZortexSave').getScrap();
    }
    if (typeof dep('meta') !== 'undefined' && dep('meta') && typeof dep('meta').scrap === 'number') {
      return dep('meta').scrap;
    }
    try {
      const activeName = localStorage.getItem('zortex_active_profile');
      const profiles = JSON.parse(localStorage.getItem('zortex_profiles') || '{}');
      if (activeName && profiles[activeName] && profiles[activeName].meta) {
        return Math.max(0, Math.floor(Number(profiles[activeName].meta.scrap) || 0));
      }
      const p = JSON.parse(localStorage.getItem('zortex_meta') || '{}');
      return Math.max(0, Math.floor(Number(p.scrap) || 0));
    } catch (e) {
      return 0;
    }
  }

  function modifyScrap(delta) {
    let n;
    if (dep('ZortexSave') && typeof dep('ZortexSave').addScrap === 'function') {
      n = dep('ZortexSave').addScrap(delta);
    } else {
      let cur = getScrap();
      n = Math.max(0, cur + delta);
      if (typeof dep('meta') !== 'undefined' && dep('meta')) {
        dep('meta').scrap = n;
        if (typeof dep('saveMeta') === 'function') dep('saveMeta')();
      }
    }

    // Ekranlardaki Hurda sayaçlarını güncelle
    updateAllScrapDisplays(n);
    return n;
  }

  /**
   * [P1-9] Atomik hurda harcama. Yetersiz bakiyede hiçbir şey değiştirmez.
   * modifyScrap() 0'a clamp ettiği için dönüş değeri başarı göstergesi
   * olarak kullanılamaz; satın alma akışları bu fonksiyonu kullanmalıdır.
   */
  function spendScrap(cost) {
    const c = Math.max(0, Math.floor(Number(cost) || 0));
    const cur = getScrap();
    if (cur < c) return false;
    modifyScrap(-c);
    return true;
  }

  function updateAllScrapDisplays(amt) {
    const ids = ['menuScrap', 'hangarScrap', 'runSetupScrapValue'];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = amt.toLocaleString();
    });
  }

  // ============================================================================
  // 5. ARAYÜZ (RUN SETUP MODAL & CSS ENJEKSİYONU)
  // ============================================================================
  let currentTab = 'ships'; // 'ships' | 'weapons' | 'chips'
  let inspectingShipId = state.selectedShip;
  let inspectingWeaponId = state.selectedWeapon;

  function injectStyles() {
    if (document.getElementById('zortex-meta-styles')) return;
    const style = document.createElement('style');
    style.id = 'zortex-meta-styles';
    style.textContent = `
      /* === ZORTEX RUN SETUP OVERLAY === */
      #runSetupOverlay {
        position: fixed;
        inset: 0;
        z-index: 9999;
        background: radial-gradient(circle at center, rgba(3, 8, 22, 0.96) 0%, rgba(1, 4, 12, 0.99) 100%);
        backdrop-filter: blur(16px);
        display: flex;
        flex-direction: column;
        color: #e2e8f0;
        font-family: 'Rajdhani', 'Segoe UI', sans-serif;
        user-select: none;
        overflow: hidden;
      }
      #runSetupOverlay.hidden {
        display: none !important;
      }

      /* Üst Başlık & Sekmeler */
      .rso-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 18px 32px;
        background: rgba(2, 6, 18, 0.85);
        border-bottom: 1px solid rgba(0, 243, 255, 0.25);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
      }
      .rso-title-group {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      .rso-title {
        font-size: 24px;
        font-weight: 900;
        letter-spacing: 2.5px;
        color: #fff;
        text-shadow: 0 0 12px rgba(0, 243, 255, 0.8);
      }
      .rso-scrap-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: rgba(255, 179, 0, 0.12);
        border: 1px solid rgba(255, 179, 0, 0.5);
        border-radius: 20px;
        padding: 5px 14px;
        font-size: 14px;
        font-weight: 800;
        color: #ffb300;
        box-shadow: 0 0 10px rgba(255, 179, 0, 0.2);
      }

      /* Sekme Düğmeleri */
      .rso-tabs {
        display: flex;
        gap: 8px;
        background: rgba(0, 0, 0, 0.4);
        padding: 4px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.1);
      }
      .rso-tab-btn {
        background: transparent;
        border: none;
        color: #94a3b8;
        padding: 8px 18px;
        border-radius: 8px;
        font-size: 13px;
        font-weight: 800;
        letter-spacing: 1px;
        cursor: pointer;
        transition: all 0.2s ease;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .rso-tab-btn:hover {
        color: #fff;
        background: rgba(255, 255, 255, 0.05);
      }
      .rso-tab-btn.active {
        color: #00f3ff;
        background: rgba(0, 243, 255, 0.15);
        box-shadow: 0 0 12px rgba(0, 243, 255, 0.3);
      }

      /* Ana İçerik Gövdesi */
      .rso-body {
        flex: 1;
        display: flex;
        overflow: hidden;
        padding: 24px 32px;
        gap: 24px;
      }

      /* Sol Liste / Grid Bölgesi */
      .rso-left-pane {
        flex: 1.35;
        overflow-y: auto;
        padding-right: 12px;
      }
      .rso-left-pane::-webkit-scrollbar {
        width: 6px;
      }
      .rso-left-pane::-webkit-scrollbar-thumb {
        background: rgba(0, 243, 255, 0.3);
        border-radius: 4px;
      }

      .rso-grid-2col {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
        gap: 14px;
      }

      /* Kart Tasarımı */
      .rso-card {
        background: rgba(10, 18, 36, 0.7);
        border: 1px solid rgba(0, 243, 255, 0.2);
        border-radius: 10px;
        padding: 14px;
        cursor: pointer;
        transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        display: flex;
        flex-direction: column;
        gap: 8px;
        position: relative;
        overflow: hidden;
      }
      .rso-card:hover {
        border-color: #00f3ff;
        transform: translateY(-2px);
        background: rgba(15, 28, 55, 0.85);
        box-shadow: 0 4px 18px rgba(0, 243, 255, 0.25);
      }
      .rso-card.selected {
        border-color: #00f3ff;
        border-width: 2px;
        background: rgba(0, 243, 255, 0.12);
        box-shadow: 0 0 20px rgba(0, 243, 255, 0.35);
      }
      .rso-card.locked {
        opacity: 0.82;
        border-color: rgba(255, 255, 255, 0.12);
      }
      .rso-card.inspecting {
        outline: 2px solid #ffe600;
      }

      .rso-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .rso-card-title {
        font-size: 16px;
        font-weight: 800;
        letter-spacing: 1px;
        color: #fff;
      }
      .rso-card-badge {
        font-size: 11px;
        font-weight: 800;
        padding: 2px 8px;
        border-radius: 6px;
        text-transform: uppercase;
      }
      .rso-badge-active {
        background: #00f3ff;
        color: #000;
      }
      .rso-badge-unlocked {
        background: rgba(34, 197, 94, 0.2);
        color: #4ade80;
        border: 1px solid #22c55e;
      }
      .rso-badge-cost {
        background: rgba(255, 179, 0, 0.18);
        color: #ffb300;
        border: 1px solid #ffb300;
      }

      .rso-card-role {
        font-size: 12px;
        color: #94a3b8;
        font-weight: 600;
      }
      .rso-card-desc {
        font-size: 12px;
        color: #cbd5e1;
        line-height: 1.4;
      }

      /* Sağ Önizleme / Detay Bölgesi */
      .rso-right-pane {
        flex: 0.95;
        background: rgba(6, 12, 28, 0.85);
        border: 1px solid rgba(0, 243, 255, 0.3);
        border-radius: 14px;
        padding: 24px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        box-shadow: inset 0 0 30px rgba(0, 243, 255, 0.08);
      }

      .rso-preview-hero {
        text-align: center;
        padding: 20px 0 10px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      .rso-preview-icon {
        font-size: 56px;
        margin-bottom: 8px;
        filter: drop-shadow(0 0 16px rgba(0, 243, 255, 0.6));
      }
      .rso-preview-name {
        font-size: 24px;
        font-weight: 900;
        letter-spacing: 2px;
        color: #fff;
      }
      .rso-preview-sub {
        font-size: 13px;
        color: #00f3ff;
        font-weight: 700;
        letter-spacing: 1px;
        margin-top: 4px;
      }

      .rso-stat-bar-group {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin: 18px 0;
      }
      .rso-stat-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 13px;
        font-weight: 700;
      }
      .rso-stat-track {
        flex: 1;
        height: 6px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 3px;
        margin: 0 14px;
        overflow: hidden;
      }
      .rso-stat-fill {
        height: 100%;
        background: linear-gradient(90deg, #00f3ff, #ff00ea);
        border-radius: 3px;
      }

      .rso-passive-box {
        background: rgba(0, 243, 255, 0.05);
        border: 1px solid rgba(0, 243, 255, 0.2);
        border-radius: 8px;
        padding: 12px 14px;
        margin-top: 10px;
      }
      .rso-passive-title {
        font-size: 12px;
        font-weight: 800;
        color: #00f3ff;
        letter-spacing: 1px;
        margin-bottom: 4px;
      }
      .rso-passive-body {
        font-size: 13px;
        color: #e2e8f0;
        line-height: 1.45;
      }

      .rso-action-area {
        padding-top: 18px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
      }
      .rso-btn-buy {
        width: 100%;
        padding: 14px;
        background: linear-gradient(135deg, #f59e0b, #d97706);
        border: none;
        border-radius: 8px;
        color: #fff;
        font-size: 15px;
        font-weight: 900;
        letter-spacing: 1.5px;
        cursor: pointer;
        transition: all 0.2s ease;
        box-shadow: 0 4px 15px rgba(245, 158, 11, 0.35);
      }
      .rso-btn-buy:hover:not(:disabled) {
        filter: brightness(1.15);
        transform: translateY(-2px);
      }
      .rso-btn-buy:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        filter: grayscale(0.6);
      }

      .rso-btn-select {
        width: 100%;
        padding: 14px;
        background: linear-gradient(135deg, #00f3ff, #0099ff);
        border: none;
        border-radius: 8px;
        color: #000;
        font-size: 15px;
        font-weight: 900;
        letter-spacing: 1.5px;
        cursor: pointer;
        transition: all 0.2s ease;
        box-shadow: 0 4px 15px rgba(0, 243, 255, 0.35);
      }
      .rso-btn-select:hover {
        filter: brightness(1.2);
        transform: translateY(-2px);
      }
      .rso-btn-selected-already {
        width: 100%;
        padding: 14px;
        background: rgba(34, 197, 94, 0.15);
        border: 1px solid #22c55e;
        border-radius: 8px;
        color: #4ade80;
        font-size: 15px;
        font-weight: 900;
        letter-spacing: 1.5px;
        text-align: center;
      }

      /* Alt Çubuk (Navigation & Launch) */
      .rso-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px 32px;
        background: rgba(2, 6, 18, 0.95);
        border-top: 1px solid rgba(0, 243, 255, 0.25);
      }
      .rso-btn-back {
        background: transparent;
        border: 1px solid rgba(255, 255, 255, 0.2);
        color: #94a3b8;
        padding: 10px 22px;
        border-radius: 8px;
        font-weight: 800;
        font-size: 14px;
        cursor: pointer;
        transition: all 0.2s ease;
      }
      .rso-btn-back:hover {
        border-color: #fff;
        color: #fff;
      }

      .rso-summary-pills {
        display: flex;
        gap: 12px;
        align-items: center;
      }
      .rso-pill {
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.15);
        padding: 6px 14px;
        border-radius: 6px;
        font-size: 12px;
        font-weight: 700;
      }
      .rso-pill span {
        color: #00f3ff;
      }

      .rso-btn-launch {
        background: linear-gradient(135deg, #ff0055, #ff00aa);
        border: none;
        color: #fff;
        padding: 14px 38px;
        border-radius: 8px;
        font-size: 17px;
        font-weight: 900;
        letter-spacing: 2px;
        cursor: pointer;
        transition: all 0.22s ease;
        box-shadow: 0 0 25px rgba(255, 0, 85, 0.6);
        animation: rsoPulse 2s infinite alternate;
      }
      .rso-btn-launch:hover {
        transform: scale(1.04);
        box-shadow: 0 0 35px rgba(255, 0, 85, 0.9);
      }
      @keyframes rsoPulse {
        0% { box-shadow: 0 0 15px rgba(255, 0, 85, 0.4); }
        100% { box-shadow: 0 0 30px rgba(255, 0, 85, 0.8); }
      }

      /* === NÖRAL YONGA MATRİSİ ÖZEL DÜZENİ (KOMPAKT KOKPİT GRID - SIFIR SCROLL) === */
      .rso-chips-wrapper {
        display: flex;
        flex-direction: column;
        gap: 8px;
        width: 100%;
        height: 100%;
        min-height: 0;
        overflow: hidden;
      }
      /* Üst Soket Yuvaları Bölmesi (Socket Bay) */
      .rso-sockets-hub {
        background: rgba(10, 16, 32, 0.75);
        border: 1px solid rgba(56, 189, 248, 0.25);
        border-radius: 8px;
        padding: 6px 12px;
        flex-shrink: 0;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
      }
      .rso-hub-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 3px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        padding-bottom: 3px;
      }
      .rso-hub-title {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 1.5px;
        color: #38bdf8;
        text-transform: uppercase;
      }
      .rso-hub-counter {
        font-size: 10.5px;
        color: #94a3b8;
        font-weight: 700;
      }
      .rso-hub-counter b {
        color: #fbbf24;
      }
      .rso-sockets-grid {
        display: grid;
        grid-template-columns: repeat(8, 1fr);
        gap: 5px;
      }
      .rso-socket-slot {
        background: rgba(15, 23, 42, 0.6);
        border: 1px dashed rgba(255, 255, 255, 0.2);
        border-radius: 5px;
        padding: 3px 4px;
        text-align: center;
        transition: all 0.2s ease;
        position: relative;
        cursor: pointer;
      }
      .rso-socket-slot:hover {
        background: rgba(30, 41, 59, 0.85);
        border-color: rgba(255, 255, 255, 0.35);
      }
      .rso-socket-slot.filled-offense {
        border: 1px solid rgba(244, 63, 94, 0.7);
        background: rgba(244, 63, 94, 0.12);
        box-shadow: 0 0 10px rgba(244, 63, 94, 0.2);
      }
      .rso-socket-slot.filled-defense {
        border: 1px solid rgba(14, 165, 233, 0.7);
        background: rgba(14, 165, 233, 0.12);
        box-shadow: 0 0 10px rgba(14, 165, 233, 0.2);
      }
      .rso-slot-tier {
        font-size: 8.5px;
        font-weight: 900;
        letter-spacing: 0.6px;
        color: #94a3b8;
        margin-bottom: 1px;
      }
      .rso-socket-slot.filled-offense .rso-slot-tier { color: #fda4af; }
      .rso-socket-slot.filled-defense .rso-slot-tier { color: #7dd3fc; }
      .rso-slot-name {
        font-size: 10px;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        color: #fff;
      }
      .rso-slot-empty {
        font-size: 9.5px;
        color: #64748b;
        font-style: italic;
      }
      .rso-hub-stats-summary {
        margin-top: 4px;
        font-size: 10px;
        color: #cbd5e1;
        line-height: 1.25;
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        max-height: 38px;
        overflow: hidden;
      }
      .rso-stat-chip-pill {
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.12);
        padding: 1px 5px;
        border-radius: 3px;
        font-size: 9.5px;
        color: #e2e8f0;
      }
      .rso-stat-chip-pill.off { border-color: rgba(244, 63, 94, 0.35); color: #fda4af; }
      .rso-stat-chip-pill.def { border-color: rgba(56, 189, 248, 0.35); color: #7dd3fc; }

      /* Alt Ana Sütunlar (Taarruz & Savunma) - Tam Kokpit Grid (Sıfır Scroll) */
      .rso-chips-columns {
        display: flex;
        gap: 10px;
        width: 100%;
        flex: 1;
        min-height: 0;
        overflow: hidden;
        scrollbar-width: none;
        -ms-overflow-style: none;
      }
      .rso-chips-columns::-webkit-scrollbar {
        display: none;
        width: 0;
        height: 0;
      }
      .rso-chip-col {
        flex: 1;
        background: rgba(10, 16, 32, 0.65);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 8px;
        padding: 6px 10px;
        display: flex;
        flex-direction: column;
        gap: 5px;
        min-height: 0;
        overflow: hidden;
        scrollbar-width: none;
        -ms-overflow-style: none;
      }
      .rso-chip-col::-webkit-scrollbar {
        display: none;
        width: 0;
        height: 0;
      }
      .rso-col-offense {
        border-left: 3px solid #f43f5e;
      }
      .rso-col-defense {
        border-left: 3px solid #0ea5e9;
      }
      .rso-col-offense .rso-chip-col-header {
        color: #fda4af;
      }
      .rso-col-defense .rso-chip-col-header {
        color: #7dd3fc;
      }
      .rso-chip-col-header {
        font-size: 11.5px;
        font-weight: 900;
        letter-spacing: 1.2px;
        padding-bottom: 3px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        display: flex;
        justify-content: space-between;
        align-items: center;
        text-transform: uppercase;
        flex-shrink: 0;
      }
      .rso-chip-tier-box {
        background: rgba(0, 0, 0, 0.35);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 6px;
        padding: 4px 8px;
        display: flex;
        flex-direction: column;
        gap: 3px;
        flex: 1;
        min-height: 0;
        justify-content: space-between;
      }
      .rso-tier-label {
        font-size: 9.5px;
        font-weight: 800;
        letter-spacing: 0.8px;
        color: #94a3b8;
        display: flex;
        justify-content: space-between;
        flex-shrink: 0;
      }
      .rso-tier-label-status {
        color: #38bdf8;
      }
      .rso-chip-options-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
        flex: 1;
        min-height: 0;
      }
      .rso-chip-item {
        background: rgba(15, 23, 42, 0.75);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 6px;
        padding: 4px 8px;
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 8px;
        height: 100%;
        box-sizing: border-box;
        transition: all 0.15s ease;
      }
      .rso-chip-item:hover {
        background: rgba(30, 41, 59, 0.9);
        border-color: rgba(255, 255, 255, 0.25);
      }
      .rso-chip-item.equipped {
        border-color: #38bdf8;
        background: rgba(56, 189, 248, 0.1);
        box-shadow: 0 0 10px rgba(56, 189, 248, 0.2);
      }
      .rso-chip-main {
        display: flex;
        flex-direction: column;
        min-width: 0;
        flex: 1;
        gap: 1px;
      }
      .rso-chip-title-line {
        display: flex;
        align-items: center;
        gap: 4px;
        min-width: 0;
      }
      .rso-chip-badge {
        font-size: 8.5px;
        font-weight: 900;
        padding: 1px 4px;
        border-radius: 3px;
        background: rgba(255, 255, 255, 0.1);
        color: #94a3b8;
        flex-shrink: 0;
      }
      .rso-chip-name {
        font-size: 11px;
        font-weight: 800;
        line-height: 1.2;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .rso-chip-desc {
        font-size: 9px;
        color: #94a3b8;
        line-height: 1.2;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .rso-chip-side {
        flex-shrink: 0;
        display: flex;
        align-items: center;
      }
      .rso-chip-btn {
        margin: 0 !important;
        padding: 4px 8px !important;
        font-size: 9.5px !important;
        font-weight: 900 !important;
        letter-spacing: 0.5px;
        border-radius: 4px;
        cursor: pointer;
        transition: all 0.15s ease;
        line-height: 1.1;
        box-sizing: border-box;
        text-align: center;
        white-space: nowrap;
        border: 1px solid transparent;
        font-family: inherit;
      }
      .rso-btn-unequip {
        border-color: rgba(56, 189, 248, 0.6) !important;
        background: rgba(56, 189, 248, 0.2) !important;
        color: #38bdf8 !important;
      }
      .rso-btn-unequip:hover {
        border-color: rgba(244, 63, 94, 0.6) !important;
        background: rgba(244, 63, 94, 0.25) !important;
        color: #fb7185 !important;
      }
      .rso-btn-equip {
        border-color: rgba(56, 189, 248, 0.5) !important;
        background: rgba(56, 189, 248, 0.14) !important;
        color: #38bdf8 !important;
      }
      .rso-btn-equip:hover {
        background: rgba(56, 189, 248, 0.3) !important;
        color: #fff !important;
      }
      .rso-btn-buy {
        border-color: rgba(251, 191, 36, 0.5) !important;
        background: rgba(251, 191, 36, 0.14) !important;
        color: #fbbf24 !important;
      }
      .rso-btn-buy:hover:not(:disabled) {
        background: rgba(251, 191, 36, 0.3) !important;
        color: #fff !important;
      }
      .rso-btn-buy:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
    `;
    document.head.appendChild(style);
  }

  // ============================================================================
  // 6. MODAL DOM OLUŞTURMA & ENTEGRASYON
  // ============================================================================
  function createRunSetupOverlay() {
    injectStyles();
    let overlay = document.getElementById('runSetupOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'runSetupOverlay';
      overlay.className = 'hidden';
      overlay.innerHTML = `
        <!-- Üst Başlık & Sekmeler -->
        <div class="rso-header">
          <div class="rso-title-group">
            <div class="rso-title">SEFER HAZIRLIĞI</div>
            <div class="rso-scrap-badge">
              <span>🔩</span>
              <span id="runSetupScrapValue">0</span> HURDA
            </div>
          </div>

          <div class="rso-tabs">
            <button class="rso-tab-btn active" data-tab="ships">1. GEMİ SEÇİMİ</button>
            <button class="rso-tab-btn" data-tab="weapons">2. BAŞLANGIÇ SİLAHI</button>
            <button class="rso-tab-btn" data-tab="chips">3. NÖRAL YONGA MATRİSİ</button>
          </div>
        </div>

        <!-- Gövde -->
        <div class="rso-body" id="runSetupBody">
          <!-- Dinamik Render -->
        </div>

        <!-- Alt Gezinme & Başlat -->
        <div class="rso-footer">
          <button class="rso-btn-back" id="runSetupBackBtn">◀ ANA MENÜ</button>

          <div class="rso-summary-pills">
            <div class="rso-pill">Gemi: <span id="rsoSumShip">INTERCEPTOR</span></div>
            <div class="rso-pill">Silah: <span id="rsoSumWeapon">Pulse Blaster</span></div>
            <div class="rso-pill">Yongalar: <span id="rsoSumChips">0/8</span></div>
          </div>

          <button class="rso-btn-launch" id="runSetupLaunchBtn">SEFERİ BAŞLAT</button>
        </div>
      `;
      document.body.appendChild(overlay);
    }

    if (overlay.__wired) return overlay;
    overlay.__wired = true;

    // Event Listener Bağlantıları
    overlay.querySelectorAll('.rso-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tab = e.currentTarget.getAttribute('data-tab');
        switchTab(tab);
      });
    });

    const backBtn = document.getElementById('runSetupBackBtn');
    if (backBtn) {
      backBtn.onclick = () => handleBack();
    }

    const launchBtn = document.getElementById('runSetupLaunchBtn');
    if (launchBtn) {
      launchBtn.addEventListener('click', () => {
        launchRun();
      });
    }

    return overlay;
  }

  function handleBack() {
    if (currentTab === 'chips') {
      switchTab('weapons');
      if (dep('audio') && typeof dep('audio').playCancel === 'function') dep('audio').playCancel();
    } else if (currentTab === 'weapons') {
      switchTab('ships');
      if (dep('audio') && typeof dep('audio').playCancel === 'function') dep('audio').playCancel();
    } else {
      closeRunSetup();
    }
  }

  function switchTab(tab) {
    currentTab = tab;
    const overlay = document.getElementById('runSetupOverlay');
    if (!overlay) return;

    overlay.querySelectorAll('.rso-tab-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-tab') === tab);
    });

    renderCurrentTab();
  }

  function updateFooterNavigation() {
    const backBtn = document.getElementById('runSetupBackBtn');
    let navBtn = document.getElementById('rsoFooterNavBtn');
    const launchBtn = document.getElementById('runSetupLaunchBtn');

    if (!navBtn && launchBtn && launchBtn.parentNode) {
      navBtn = document.createElement('button');
      navBtn.id = 'rsoFooterNavBtn';
      navBtn.className = 'rso-btn-select';
      navBtn.style.marginRight = '8px';
      launchBtn.parentNode.insertBefore(navBtn, launchBtn);
    }

    if (currentTab === 'ships') {
      if (backBtn) {
        backBtn.textContent = '◀ ANA MENÜ';
        backBtn.onclick = () => handleBack();
      }
      if (navBtn) {
        navBtn.style.display = 'inline-block';
        navBtn.style.background = 'linear-gradient(135deg, #0284c7, #38bdf8)';
        navBtn.style.color = '#fff';
        navBtn.style.fontWeight = 'bold';
        navBtn.style.boxShadow = '0 0 14px rgba(2, 132, 199, 0.4)';
        navBtn.textContent = 'SİLAH SEÇİMİNE İLERLE ➔';
        navBtn.onclick = () => switchTab('weapons');
      }
      if (launchBtn) {
        launchBtn.textContent = 'HEMEN BAŞLAT [ENTER]';
        launchBtn.style.fontSize = '12px';
        launchBtn.style.padding = '8px 14px';
        launchBtn.style.opacity = '0.85';
      }
    } else if (currentTab === 'weapons') {
      if (backBtn) {
        backBtn.textContent = '◀ 1. GEMİ SEÇİMİ';
        backBtn.onclick = () => handleBack();
      }
      if (navBtn) {
        navBtn.style.display = 'inline-block';
        navBtn.style.background = 'linear-gradient(135deg, #a855f7, #c084fc)';
        navBtn.style.color = '#fff';
        navBtn.style.fontWeight = 'bold';
        navBtn.style.boxShadow = '0 0 14px rgba(168, 85, 247, 0.4)';
        navBtn.textContent = 'NÖRAL MATRİSE İLERLE ➔';
        navBtn.onclick = () => switchTab('chips');
      }
      if (launchBtn) {
        launchBtn.textContent = 'SEFERİ BAŞLAT [ENTER]';
        launchBtn.style.fontSize = '14px';
        launchBtn.style.padding = '10px 20px';
        launchBtn.style.opacity = '1.0';
      }
    } else if (currentTab === 'chips') {
      if (backBtn) {
        backBtn.textContent = '◀ 2. BAŞLANGIÇ SİLAHI';
        backBtn.onclick = () => handleBack();
      }
      if (navBtn) {
        navBtn.style.display = 'none';
      }
      if (launchBtn) {
        launchBtn.textContent = 'SEFERİ BAŞLAT (ENTER)';
        launchBtn.style.fontSize = '15px';
        launchBtn.style.padding = '11px 26px';
        launchBtn.style.background = 'linear-gradient(135deg, #0ea5e9, #2563eb)';
        launchBtn.style.boxShadow = '0 0 20px rgba(14, 165, 233, 0.45)';
        launchBtn.style.opacity = '1.0';
      }
    }
  }

  function renderCurrentTab() {
    const body = document.getElementById('runSetupBody');
    if (!body) return;

    updateAllScrapDisplays(getScrap());
    updateFooterSummary();
    updateFooterNavigation();

    if (currentTab === 'ships') {
      renderShipsTab(body);
    } else if (currentTab === 'weapons') {
      renderWeaponsTab(body);
    } else if (currentTab === 'chips') {
      renderChipsTab(body);
    }
  }

  // ============================================================================
  // 7. SEKME 1: GEMİ SEÇİMİ (10 SAVAŞ GEMİSİ)
  // ============================================================================
  function renderShipsTab(container) {
    const inspecting = SHIPS_CATALOG[inspectingShipId] || SHIPS_CATALOG.interceptor;
    const isUnlocked = state.unlockedShips.includes(inspecting.id);
    const isSelected = state.selectedShip === inspecting.id;
    const scrap = getScrap();
    const canAfford = scrap >= inspecting.cost;

    container.innerHTML = `
      <div class="rso-left-pane">
        <div class="rso-grid-2col">
          ${Object.values(SHIPS_CATALOG).map(ship => {
            const unlocked = state.unlockedShips.includes(ship.id);
            const active = state.selectedShip === ship.id;
            const isInsp = inspectingShipId === ship.id;
            return `
              <div class="rso-card ${active ? 'selected' : ''} ${!unlocked ? 'locked' : ''} ${isInsp ? 'inspecting' : ''}" data-ship-id="${ship.id}">
                <div class="rso-card-header">
                  <div class="rso-card-title">${ship.icon} ${ship.name}</div>
                  ${active ? '<div class="rso-card-badge rso-badge-active">SEÇİLDİ</div>' : 
                    (unlocked ? '<div class="rso-card-badge rso-badge-unlocked">AÇIK</div>' : 
                    `<div class="rso-card-badge rso-badge-cost">🔒 ${ship.cost} HURDA</div>`)}
                </div>
                <div class="rso-card-role" style="color: ${ship.color};">${ship.role.toUpperCase()}</div>
                <div class="rso-card-desc">${ship.passiveDesc}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="rso-right-pane">
        <div>
          <div class="rso-preview-hero">
            <div class="rso-preview-icon" style="color: ${inspecting.color};">${inspecting.icon}</div>
            <div class="rso-preview-name">${inspecting.name}</div>
            <div class="rso-preview-sub" style="color: ${inspecting.color};">SINIF: ${inspecting.role.toUpperCase()}</div>
          </div>

          <div class="rso-stat-bar-group">
            <div class="rso-stat-row">
              <span>CAN (HP)</span>
              <div class="rso-stat-track"><div class="rso-stat-fill" style="width: ${Math.min(100, (inspecting.stats.hp / 160) * 100)}%;"></div></div>
              <span>${inspecting.stats.hp}</span>
            </div>
            <div class="rso-stat-row">
              <span>KALKAN</span>
              <div class="rso-stat-track"><div class="rso-stat-fill" style="width: ${Math.min(100, (inspecting.stats.shield / 100) * 100)}%;"></div></div>
              <span>${inspecting.stats.shield}</span>
            </div>
            <div class="rso-stat-row">
              <span>ÇEVİKLİK (HIZ)</span>
              <div class="rso-stat-track"><div class="rso-stat-fill" style="width: ${Math.min(100, (inspecting.stats.speed / 130) * 100)}%;"></div></div>
              <span>%${inspecting.stats.speed}</span>
            </div>
            <div class="rso-stat-row">
              <span>KRİTİK ŞANSI</span>
              <div class="rso-stat-track"><div class="rso-stat-fill" style="width: ${Math.min(100, (inspecting.stats.crit / 30) * 100)}%;"></div></div>
              <span>%${inspecting.stats.crit}</span>
            </div>
          </div>

          <div class="rso-passive-box">
            <div class="rso-passive-title">⚡ ÖZEL PASİF: ${inspecting.passiveName.toUpperCase()}</div>
            <div class="rso-passive-body">${inspecting.passiveDesc}</div>
          </div>
        </div>

        <div class="rso-action-area">
          ${isSelected ? `
            <div style="display: flex; gap: 10px; width: 100%;">
              <div class="rso-btn-selected-already" style="flex: 1;">✔ AKTİF SAVAŞ GEMİSİ</div>
              <button class="rso-btn-select" id="rsoGoToWeaponsBtn" style="flex: 1; background: linear-gradient(135deg, #00f3ff, #38bdf8); color: #000; font-weight: bold; box-shadow: 0 0 15px rgba(0, 243, 255, 0.45);">
                SİLAH SEÇİMİNE İLERLE ➔
              </button>
            </div>
          ` : (isUnlocked ? `
            <div style="display: flex; gap: 10px; width: 100%;">
              <button class="rso-btn-select" id="rsoSelectShipBtn" style="flex: 1;">BU GEMİYİ SEÇ</button>
              <button class="rso-btn-select" id="rsoSelectAndGoBtn" style="flex: 1; background: linear-gradient(135deg, #00f3ff, #38bdf8); color: #000; font-weight: bold;">
                SEÇ & SİLAHA GEÇ ➔
              </button>
            </div>
          ` : `
            <button class="rso-btn-buy" id="rsoBuyShipBtn" ${!canAfford ? 'disabled' : ''}>
              🔒 ${inspecting.cost} HURDA İLE KİLİDİ AÇ ${!canAfford ? '(YETERSİZ HURDA)' : ''}
            </button>
          `)}
        </div>
      </div>
    `;

    // Tıklamalar
    container.querySelectorAll('[data-ship-id]').forEach(el => {
      el.addEventListener('click', () => {
        inspectingShipId = el.getAttribute('data-ship-id');
        renderShipsTab(container);
      });
    });

    const selectBtn = document.getElementById('rsoSelectShipBtn');
    if (selectBtn) {
      selectBtn.addEventListener('click', () => {
        state.selectedShip = inspecting.id;
        saveProgression(state);
        if (dep('audio') && dep('audio').playConfirm) dep('audio').playConfirm();
        renderShipsTab(container);
        updateFooterSummary();
      });
    }

    const goToWBtn = document.getElementById('rsoGoToWeaponsBtn');
    if (goToWBtn) {
      goToWBtn.addEventListener('click', () => {
        switchTab('weapons');
      });
    }

    const selectAndGoBtn = document.getElementById('rsoSelectAndGoBtn');
    if (selectAndGoBtn) {
      selectAndGoBtn.addEventListener('click', () => {
        state.selectedShip = inspecting.id;
        saveProgression(state);
        if (dep('audio') && dep('audio').playConfirm) dep('audio').playConfirm();
        switchTab('weapons');
      });
    }

    const buyBtn = document.getElementById('rsoBuyShipBtn');
    if (buyBtn) {
      buyBtn.addEventListener('click', () => {
        if (!state.unlockedShips.includes(inspecting.id) && spendScrap(inspecting.cost)) {
          state.unlockedShips.push(inspecting.id);
          state.selectedShip = inspecting.id;
          saveProgression(state);
          if (dep('audio') && dep('audio').playUpgrade) dep('audio').playUpgrade();
          renderShipsTab(container);
          updateFooterSummary();
        }
      });
    }
  }

  // ============================================================================
  // 8. SEKME 2: BAŞLANGIÇ SİLAHI (13 SİLAH)
  // ============================================================================
  function renderWeaponsTab(container) {
    const inspecting = WEAPONS_CATALOG[inspectingWeaponId] || WEAPONS_CATALOG.blaster;
    const isUnlocked = state.unlockedWeapons.includes(inspecting.id);
    const isSelected = state.selectedWeapon === inspecting.id;
    const scrap = getScrap();
    const canAfford = scrap >= inspecting.cost;

    container.innerHTML = `
      <div class="rso-left-pane">
        <div class="rso-grid-2col">
          ${Object.values(WEAPONS_CATALOG).map(w => {
            const unlocked = state.unlockedWeapons.includes(w.id);
            const active = state.selectedWeapon === w.id;
            const isInsp = inspectingWeaponId === w.id;
            return `
              <div class="rso-card ${active ? 'selected' : ''} ${!unlocked ? 'locked' : ''} ${isInsp ? 'inspecting' : ''}" data-weapon-id="${w.id}">
                <div class="rso-card-header">
                  <div class="rso-card-title">${w.icon} ${w.name}</div>
                  ${active ? '<div class="rso-card-badge rso-badge-active">SEÇİLDİ</div>' : 
                    (unlocked ? '<div class="rso-card-badge rso-badge-unlocked">AÇIK</div>' : 
                    `<div class="rso-card-badge rso-badge-cost">🔒 ${w.cost} HURDA</div>`)}
                </div>
                <div class="rso-card-role" style="color: ${w.color};">${w.category === 'starter' ? 'BAŞLANGIÇ SİLAHI (ÜCRETSİZ)' : 'ÖZEL CEPHANELİK'}</div>
                <div class="rso-card-desc">${w.desc}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="rso-right-pane">
        <div>
          <div class="rso-preview-hero">
            <div class="rso-preview-icon" style="color: ${inspecting.color};">${inspecting.icon}</div>
            <div class="rso-preview-name">${inspecting.name}</div>
            <div class="rso-preview-sub" style="color: ${inspecting.color};">${inspecting.category === 'starter' ? 'ÜCRETSİZ BAŞLANGIÇ SİLAHI' : 'AĞIR CEPHANELİK'}</div>
          </div>

          <div class="rso-stat-bar-group">
            <div class="rso-stat-row">
              <span>HASAR GÜCÜ</span>
              <div class="rso-stat-track"><div class="rso-stat-fill" style="width: ${inspecting.stats.damage}%;"></div></div>
              <span>${inspecting.stats.damage}</span>
            </div>
            <div class="rso-stat-row">
              <span>ATIŞ HIZI</span>
              <div class="rso-stat-track"><div class="rso-stat-fill" style="width: ${inspecting.stats.rate}%;"></div></div>
              <span>${inspecting.stats.rate}</span>
            </div>
            <div class="rso-stat-row">
              <span>ETKİLİ MENZİL</span>
              <div class="rso-stat-track"><div class="rso-stat-fill" style="width: ${inspecting.stats.range}%;"></div></div>
              <span>${inspecting.stats.range}</span>
            </div>
            <div class="rso-stat-row">
              <span>ALAN ETKİSİ (AOE)</span>
              <div class="rso-stat-track"><div class="rso-stat-fill" style="width: ${inspecting.stats.aoe}%;"></div></div>
              <span>${inspecting.stats.aoe}</span>
            </div>
          </div>

          <div class="rso-passive-box">
            <div class="rso-passive-title">🎯 SİLAH BALİSTİĞİ & TAKTİK</div>
            <div class="rso-passive-body">${inspecting.desc}</div>
          </div>
        </div>

        <div class="rso-action-area">
          ${isSelected ? `
            <div style="display: flex; gap: 10px; width: 100%;">
              <div class="rso-btn-selected-already" style="flex: 1;">✔ BAŞLANGIÇ SİLAHI AYARLANDI</div>
              <button class="rso-btn-select" id="rsoGoToChipsBtn" style="flex: 1; background: linear-gradient(135deg, #c084fc, #ec4899); color: #fff; font-weight: bold; box-shadow: 0 0 15px rgba(192, 132, 252, 0.45);">
                NÖRAL MATRİSE GEÇ ➔
              </button>
            </div>
          ` : (isUnlocked ? `
            <div style="display: flex; gap: 10px; width: 100%;">
              <button class="rso-btn-select" id="rsoSelectWeaponBtn" style="flex: 1;">BU SİLAHLA BAŞLA</button>
              <button class="rso-btn-select" id="rsoSelectWAndGoBtn" style="flex: 1; background: linear-gradient(135deg, #c084fc, #ec4899); color: #fff; font-weight: bold;">
                SEÇ & NÖRALE GEÇ ➔
              </button>
            </div>
          ` : `
            <button class="rso-btn-buy" id="rsoBuyWeaponBtn" ${!canAfford ? 'disabled' : ''}>
              🔒 ${inspecting.cost} HURDA İLE SATIN AL ${!canAfford ? '(YETERSİZ HURDA)' : ''}
            </button>
          `)}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-weapon-id]').forEach(el => {
      el.addEventListener('click', () => {
        inspectingWeaponId = el.getAttribute('data-weapon-id');
        renderWeaponsTab(container);
      });
    });

    const selectBtn = document.getElementById('rsoSelectWeaponBtn');
    if (selectBtn) {
      selectBtn.addEventListener('click', () => {
        state.selectedWeapon = inspecting.id;
        saveProgression(state);
        if (dep('audio') && dep('audio').playConfirm) dep('audio').playConfirm();
        renderWeaponsTab(container);
        updateFooterSummary();
      });
    }

    const goToChipsBtn = document.getElementById('rsoGoToChipsBtn');
    if (goToChipsBtn) {
      goToChipsBtn.addEventListener('click', () => {
        switchTab('chips');
      });
    }

    const selectWAndGoBtn = document.getElementById('rsoSelectWAndGoBtn');
    if (selectWAndGoBtn) {
      selectWAndGoBtn.addEventListener('click', () => {
        state.selectedWeapon = inspecting.id;
        saveProgression(state);
        if (dep('audio') && dep('audio').playConfirm) dep('audio').playConfirm();
        switchTab('chips');
      });
    }

    const buyBtn = document.getElementById('rsoBuyWeaponBtn');
    if (buyBtn) {
      buyBtn.addEventListener('click', () => {
        if (!state.unlockedWeapons.includes(inspecting.id) && spendScrap(inspecting.cost)) {
          state.unlockedWeapons.push(inspecting.id);
          state.selectedWeapon = inspecting.id;
          saveProgression(state);
          if (dep('audio') && dep('audio').playUpgrade) dep('audio').playUpgrade();
          renderWeaponsTab(container);
          updateFooterSummary();
        }
      });
    }
  }

  // ============================================================================
  // 9. SEKME 3: NÖRAL YONGA MATRİSİ (RÜN SİSTEMİ)
  // ============================================================================
  function renderChipsTab(container) {
    const scrap = getScrap();

    // Aktif Takılı Yongaları Topla
    const activeChips = [];
    ['offense', 'defense'].forEach(branchKey => {
      for (let t = 1; t <= 4; t++) {
        const equippedId = state.equippedChips[branchKey][t];
        if (equippedId && CHIPS_CATALOG[equippedId]) {
          activeChips.push(CHIPS_CATALOG[equippedId]);
        }
      }
    });

    // 1. ÜST SOKET BÖLMESİ (SOCKET BAY) & STAT HUB
    function renderSocketsHub() {
      const branches = [
        { key: 'offense', label: 'TAARRUZ', colorClass: 'filled-offense', textCol: '#f87171' },
        { key: 'defense', label: 'SAVUNMA', colorClass: 'filled-defense', textCol: '#38bdf8' }
      ];

      let slotsHtml = '';
      branches.forEach(b => {
        for (let t = 1; t <= 4; t++) {
          const eqId = state.equippedChips[b.key][t];
          const chip = eqId ? CHIPS_CATALOG[eqId] : null;
          if (chip) {
            slotsHtml += `
              <div class="rso-socket-slot ${b.colorClass} rso-socket-interactive" data-action="unequip" data-chip="${chip.id}" title="Soketten Çıkarmak İçin Tıkla">
                <div class="rso-slot-tier">${b.label} T${t}</div>
                <div class="rso-slot-name">${chip.name}</div>
              </div>
            `;
          } else {
            slotsHtml += `
              <div class="rso-socket-slot">
                <div class="rso-slot-tier">${b.label} T${t}</div>
                <div class="rso-slot-empty">[BOŞ SOKET]</div>
              </div>
            `;
          }
        }
      });

      // Kümülatif Stat Özeti
      let statsSummaryHtml = '';
      if (activeChips.length > 0) {
        statsSummaryHtml = activeChips.map(c => {
          const pillClass = c.branch === 'offense' ? 'off' : 'def';
          return `<span class="rso-stat-chip-pill ${pillClass}"><b>[${c.code || ('T' + c.tier)}]</b> ${c.summary || c.desc}</span>`;
        }).join('');
      } else {
        statsSummaryHtml = '<span style="color: #64748b; font-style: italic;">Matriste aktif yonga yok. Aşağıdaki kademelerden yonga takarak geminizi güçlendirin.</span>';
      }

      return `
        <div class="rso-sockets-hub">
          <div class="rso-hub-header">
            <span class="rso-hub-title">AKTİF NÖRAL SOKETLER</span>
            <span class="rso-hub-counter">DOLULUK: <b>${activeChips.length} / 8</b></span>
          </div>
          <div class="rso-sockets-grid">
            ${slotsHtml}
          </div>
          <div class="rso-hub-stats-summary">
            ${statsSummaryHtml}
          </div>
        </div>
      `;
    }

    // 2. MATRİS SÜTUNLARI (TAARRUZ & SAVUNMA)
    function renderBranchColumn(branchTitle, branchKey, colClass) {
      let tiersHtml = '';
      for (let t = 1; t <= 4; t++) {
        const chipsInTier = Object.values(CHIPS_CATALOG).filter(c => c.branch === branchKey && c.tier === t);
        const equippedId = state.equippedChips[branchKey][t];
        const equippedChip = equippedId ? CHIPS_CATALOG[equippedId] : null;

        tiersHtml += `
          <div class="rso-chip-tier-box">
            <div class="rso-tier-label">
              <span>KADEME ${t} SOKETİ</span>
              <span class="rso-tier-label-status">${equippedChip ? 'TAKILI: ' + equippedChip.name : 'DURUM: BOŞ'}</span>
            </div>
            <div class="rso-chip-options-grid">
              ${chipsInTier.map(chip => {
                const isUnlocked = state.unlockedChips.includes(chip.id);
                const isEquipped = equippedId === chip.id;
                const canAfford = scrap >= chip.cost;

                return `
                  <div class="rso-chip-item ${isEquipped ? 'equipped' : ''}" data-chip-id="${chip.id}">
                    <div class="rso-chip-main">
                      <div class="rso-chip-title-line">
                        <span class="rso-chip-badge">${chip.code || ('T' + chip.tier)}</span>
                        <span class="rso-chip-name" style="color: ${chip.color};">${chip.name}</span>
                      </div>
                      <div class="rso-chip-desc">${chip.summary || chip.desc}</div>
                    </div>
                    <div class="rso-chip-side">
                      ${isEquipped ? `
                        <button class="rso-chip-btn rso-chip-action-btn rso-btn-unequip" data-action="unequip" data-chip="${chip.id}" title="Soketten Çıkarmak İçin Tıkla">TAKILI</button>
                      ` : (isUnlocked ? `
                        <button class="rso-chip-btn rso-chip-action-btn rso-btn-equip" data-action="equip" data-chip="${chip.id}">TAK</button>
                      ` : `
                        <button class="rso-chip-btn rso-chip-action-btn rso-btn-buy" data-action="buy" data-chip="${chip.id}" ${!canAfford ? 'disabled' : ''}>
                          ${chip.cost} 🔩
                        </button>
                      `)}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }

      return `
        <div class="rso-chip-col ${colClass}">
          <div class="rso-chip-col-header">
            <span>${branchTitle}</span>
            <span style="font-size: 12px; color: #94a3b8; font-weight: 700;">4 KADEME</span>
          </div>
          ${tiersHtml}
        </div>
      `;
    }

    container.innerHTML = `
      <div class="rso-chips-wrapper">
        ${renderSocketsHub()}
        <div class="rso-chips-columns">
          ${renderBranchColumn('TAARRUZ MATRİSİ (SALDIRI SİSTEMLERİ)', 'offense', 'rso-col-offense')}
          ${renderBranchColumn('SAVUNMA & SİSTEM MATRİSİ (HAYATTA KALMA)', 'defense', 'rso-col-defense')}
        </div>
      </div>
    `;

    // Buton & Soket Eylemleri
    container.querySelectorAll('.rso-chip-action-btn, .rso-socket-interactive').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const act = btn.getAttribute('data-action');
        const cid = btn.getAttribute('data-chip');
        const chip = CHIPS_CATALOG[cid];
        if (!chip) return;

        if (act === 'buy') {
          if (!state.unlockedChips.includes(chip.id) && spendScrap(chip.cost)) {
            state.unlockedChips.push(chip.id);
            state.equippedChips[chip.branch][chip.tier] = chip.id;
            saveProgression(state);
            if (dep('audio') && dep('audio').playUpgrade) dep('audio').playUpgrade();
            renderChipsTab(container);
            updateFooterSummary();
          }
        } else if (act === 'equip') {
          state.equippedChips[chip.branch][chip.tier] = chip.id;
          saveProgression(state);
          if (dep('audio') && dep('audio').playPickup) dep('audio').playPickup();
          renderChipsTab(container);
          updateFooterSummary();
        } else if (act === 'unequip') {
          state.equippedChips[chip.branch][chip.tier] = null;
          saveProgression(state);
          if (dep('audio') && dep('audio').playConfirm) dep('audio').playConfirm();
          renderChipsTab(container);
          updateFooterSummary();
        }
      });
    });
  }

  function updateFooterSummary() {
    const sumShip = document.getElementById('rsoSumShip');
    const sumWeapon = document.getElementById('rsoSumWeapon');
    const sumChips = document.getElementById('rsoSumChips');

    const ship = SHIPS_CATALOG[state.selectedShip] || SHIPS_CATALOG.interceptor;
    const weapon = WEAPONS_CATALOG[state.selectedWeapon] || WEAPONS_CATALOG.blaster;

    if (sumShip) sumShip.textContent = ship.name;
    if (sumWeapon) sumWeapon.textContent = weapon.name;

    let count = 0;
    ['offense', 'defense'].forEach(b => {
      for (let t = 1; t <= 4; t++) {
        if (state.equippedChips[b][t]) count++;
      }
    });
    if (sumChips) sumChips.textContent = `${count}/8`;
  }

  // ============================================================================
  // 10. AÇMA, KAPATMA VE OYUNA BAŞLAMA AKIŞI
  // ============================================================================
  function cycleTab(dir = 1) {
    const tabs = ['ships', 'weapons', 'chips'];
    const idx = tabs.indexOf(currentTab || 'ships');
    const nextIdx = (idx + dir + tabs.length) % tabs.length;
    switchTab(tabs[nextIdx]);
    if (dep('audio') && typeof dep('audio').playFocusTick === 'function') dep('audio').playFocusTick();
  }

  function openRunSetup(targetTab = 'ships') {
    state = loadProgression();
    inspectingShipId = state.selectedShip;
    inspectingWeaponId = state.selectedWeapon;

    const overlay = createRunSetupOverlay();
    overlay.classList.remove('hidden');

    // Ana menü kutusunu arkada gizle/dondur
    const menu = document.getElementById('menuOverlay');
    if (menu) menu.classList.add('hidden');

    depSet('gameState', 'RUN_SETUP');
    if (typeof dep('GamepadUI') !== 'undefined' && dep('GamepadUI') && typeof dep('GamepadUI').clearFocus === 'function') {
      dep('GamepadUI').focusIndex = 0;
      dep('GamepadUI').clearFocus();
    }

    switchTab(targetTab || 'ships');
    if (dep('audio') && dep('audio').playConfirm) dep('audio').playConfirm();
  }

  function closeRunSetup() {
    const overlay = document.getElementById('runSetupOverlay');
    if (overlay) overlay.classList.add('hidden');

    depSet('gameState', 'MENU');
    const menu = document.getElementById('menuOverlay');
    if (menu) {
      menu.classList.remove('hidden');
    }
    if (dep('audio') && dep('audio').playCancel) dep('audio').playCancel();
  }

  function launchRun() {
    const overlay = document.getElementById('runSetupOverlay');
    if (overlay) overlay.classList.add('hidden');

    // 1) Gemi sınıfını senkronize et
    depSet('selectedShipClass', state.selectedShip);
    localStorage.setItem('zortex_ship', state.selectedShip);

    // 2) Aktif profili güncelle
    if (typeof dep('getActiveProfile') === 'function' && typeof dep('saveAllProfiles') === 'function') {
      const prof = dep('getActiveProfile')();
      if (prof) {
        prof.selectedShip = state.selectedShip;
        dep('saveAllProfiles')();
      }
    }

    // 3) Oyunu başlat!
    if (typeof dep('startGame') === 'function') {
      dep('startGame')();
    }
  }

  // ============================================================================
  // 11. OYUNCUYA LOADOUT UYGULAMA (STARTGAME ANINDA ÇAĞRILIR)
  // ============================================================================
  function applyActiveLoadout(player) {
    if (!player) return;

    state = loadProgression();
    const ship = SHIPS_CATALOG[state.selectedShip] || SHIPS_CATALOG.interceptor;
    const starterWeaponId = state.selectedWeapon || 'blaster';

    console.log(`[ZortexMetaProgression] Applying loadout: Ship=${ship.name}, StarterWeapon=${starterWeaponId}`);

    // A) Gemi Sınıfı Değerleri
    player.shipClassId = ship.id;
    player.shipClass = ship;
    player.maxHealth = Math.round(100 * ship.hpMod);
    player.health = player.maxHealth;
    player.maxShield = Math.round(50 * ship.shieldMod);
    player.shield = player.maxShield;
    const baseSpeed = 4.2;
    player.baseSpeed = baseSpeed;
    const techSpeed = (typeof hasTechNode === 'function' && hasTechNode('util_thruster')) ? 1.10 : 1.0;
    const hangarSpeed = (typeof getHangarBonus === 'function') ? (1 + getHangarBonus('speed')) : 1.0;
    player.speed = (baseSpeed * ship.speedMod) * hangarSpeed * techSpeed;
    player.critChance = (player.critChance || 0.05) + ship.critMod;

    // Özel Gemi Pasifleri
    if (ship.id === 'spectre') {
      player.hasShadowStrike = true;
    } else if (ship.id === 'tesla_storm') {
      player.hasTeslaAura = true;
    } else if (ship.id === 'hive_carrier') {
      player.hasCarrierSwarm = true;
      if (typeof player.addDrone === 'function') {
        player.addDrone();
        player.addDrone();
      }
    } else if (ship.id === 'cryo_warden') {
      player.hasCryoBullets = true;
    } else if (ship.id === 'overclocker') {
      player.hasOverclockerRage = true;
      player.fireRate = (player.fireRate || 0.16) * 0.74;
    } else if (ship.id === 'pyromancer') {
      player.hasInfernoTrail = true;
      player.hasBurnBullets = true;
    } else if (ship.id === 'scavenger') {
      player.scrapMultiplier = 2.0;
      player.pickupRadius = (player.pickupRadius || 100) * 1.45;
    } else if (ship.id === 'singularity') {
      player.hasVoidVortexCrit = true;
    }

    // B) Başlangıç Silahı Ayarlaması
    player.activeWeaponId = starterWeaponId;
    if (dep('weaponManager') && typeof dep('weaponManager').selectWeapon === 'function') {
      dep('weaponManager').selectWeapon(starterWeaponId);
    }

    // C) Donatılmış Nöral Yongaların Uygulanması
    player.equippedChips = [];
    ['offense', 'defense'].forEach(branch => {
      for (let t = 1; t <= 4; t++) {
        const chipId = state.equippedChips[branch][t];
        if (chipId && CHIPS_CATALOG[chipId]) {
          const chip = CHIPS_CATALOG[chipId];
          player.equippedChips.push(chip.id);
          try {
            chip.apply(player);
          } catch (err) {
            console.warn('[ZortexMetaProgression] Error applying chip:', chip.id, err);
          }
        }
      }
    });

    console.log(`[ZortexMetaProgression] Loadout applied with ${player.equippedChips.length} active neural chips.`);
  }

  /**
   * [P1-9] Profil değişiminde loadout'u yeni profilden yeniden yükle.
   * index.html profil seçimi / yedek içe aktarma sonrası çağırır.
   */
  function reloadForActiveProfile() {
    if (dep('ZortexSave') && typeof dep('ZortexSave').migrateLegacyLoadoutOnce === 'function') {
      try { dep('ZortexSave').migrateLegacyLoadoutOnce(); } catch (e) {}
    }
    state = loadProgression();
    inspectingShipId = state.selectedShip;
    inspectingWeaponId = state.selectedWeapon;
    return state;
  }

  // ============================================================================
  // 12. DIŞA AKTARMA (GLOBAL API)
  // ============================================================================
  const ZortexMetaProgression = {
    SHIPS_CATALOG,
    WEAPONS_CATALOG,
    CHIPS_CATALOG,
    getState: () => state,
    selectShip: (id) => {
      if (SHIPS_CATALOG[id]) {
        if (!state.unlockedShips.includes(id)) state.unlockedShips.push(id);
        state.selectedShip = id;
        saveProgression(state);
      }
    },
    selectWeapon: (id) => {
      if (WEAPONS_CATALOG[id]) {
        if (!state.unlockedWeapons.includes(id)) state.unlockedWeapons.push(id);
        state.selectedWeapon = id;
        saveProgression(state);
      }
    },
    getScrap,
    modifyScrap,
    openRunSetup,
    closeRunSetup,
    handleBack,
    launchRun,
    switchTab,
    cycleTab,
    applyActiveLoadout,
    reloadForActiveProfile,
    init: () => {
      // Eski v2 loadout'unu aktif profile tek seferlik taşı.
      if (dep('ZortexSave') && typeof dep('ZortexSave').migrateLegacyLoadoutOnce === 'function') {
        try { dep('ZortexSave').migrateLegacyLoadoutOnce(); } catch (e) {}
      }
      state = loadProgression();
      inspectingShipId = state.selectedShip;
      inspectingWeaponId = state.selectedWeapon;
      createRunSetupOverlay();
      updateAllScrapDisplays(getScrap());
    }
  };

  window.ZortexMetaProgression = ZortexMetaProgression;

  // DOM hazır olduğunda başlat
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => ZortexMetaProgression.init());
  } else {
    ZortexMetaProgression.init();
  }

})(window);
